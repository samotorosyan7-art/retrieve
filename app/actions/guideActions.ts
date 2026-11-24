"use server";

import { headers } from "next/headers";
import { Resend } from "resend";
import { createGuideToken, GUIDE_LINK_TTL_DAYS } from "@/lib/guide-token";
import { findLegalUpdatePDF } from "@/lib/legal-updates";
import enCommon from "@/locales/en/common.json";
import ruCommon from "@/locales/ru/common.json";
import hyCommon from "@/locales/hy/common.json";

const dictionaries = { en: enCommon, ru: ruCommon, hy: hyCommon } as const;

const resend = new Resend(process.env.RESEND_API_KEY);

// Must be an address on a domain verified in Resend. Resend's onboarding@resend.dev
// test sender only delivers to the Resend account owner, not to visitors.
const FROM_EMAIL = process.env.GUIDE_FROM_EMAIL || "Retrieve Legal & Tax <onboarding@resend.dev>";
// Optional: Resend segment that guide downloaders are added to.
const SEGMENT_ID = process.env.RESEND_GUIDES_SEGMENT_ID;

/** `message` is a translation key, rendered by the client in the visitor's language. */
export type GuideRequestState = {
    success: boolean;
    message: string;
} | null;

function escapeHtml(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function getBaseUrl(): string {
    if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
    const h = headers();
    const host = h.get("x-forwarded-host") ?? h.get("host") ?? "www.retrieve.am";
    const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
    return `${proto}://${host}`;
}

/**
 * Saves the email as a Resend contact. Marketing opt-in only ever upgrades an existing
 * contact (never unsubscribes someone who opted in earlier). Failures are logged but
 * don't block sending the guide.
 */
async function saveContact(email: string, marketingConsent: boolean) {
    try {
        const { error } = await resend.contacts.create({
            email,
            unsubscribed: !marketingConsent,
            ...(SEGMENT_ID && { segments: [{ id: SEGMENT_ID }] }),
        });
        if (!error) return;

        // Most likely the contact already exists: make sure it's in the segment and
        // record a fresh opt-in if one was given.
        if (SEGMENT_ID) {
            await resend.contacts.segments.add({ email, segmentId: SEGMENT_ID });
        }
        if (marketingConsent) {
            await resend.contacts.update({ email, unsubscribed: false });
        }
    } catch (err) {
        console.error("Guide request: failed to save contact", err);
    }
}

type EmailStrings = Pick<
    typeof enCommon,
    "guide_email_intro" | "guide_email_expiry" | "guide_email_button" | "guide_email_footer"
>;

function buildEmail(t: EmailStrings, guideTitle: string, link: string) {
    const title = escapeHtml(guideTitle);
    const days = String(GUIDE_LINK_TTL_DAYS);
    const intro = escapeHtml(t.guide_email_intro);
    const expiry = escapeHtml(t.guide_email_expiry.replace("{{days}}", days));
    const button = escapeHtml(t.guide_email_button);
    const footer = escapeHtml(t.guide_email_footer);

    const text = `${t.guide_email_intro}

${guideTitle}

${link}

${t.guide_email_expiry.replace("{{days}}", days)}

---
${t.guide_email_footer}
https://www.retrieve.am`;

    const html = `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6;">
    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f3f4f6; padding: 40px 20px;">
        <tr>
            <td align="center">
                <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; background-color: #ffffff; border-radius: 12px; overflow: hidden;">
                    <tr>
                        <td style="background-color: #004791; padding: 32px 30px; text-align: center;">
                            <p style="color: #93c5fd; font-size: 13px; margin: 0; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Retrieve &mdash; Legal &amp; Tax</p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 40px 30px;">
                            <p style="color: #374151; font-size: 15px; margin: 0 0 16px 0;">${intro}</p>
                            <h1 style="color: #111827; font-size: 18px; font-weight: 700; margin: 0 0 28px 0;">${title}</h1>
                            <table border="0" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="border-radius: 10px; background-color: #005CB9;">
                                        <a href="${link}" style="display: inline-block; padding: 14px 28px; color: #ffffff; font-size: 15px; font-weight: 700; text-decoration: none;">${button}</a>
                                    </td>
                                </tr>
                            </table>
                            <p style="color: #6b7280; font-size: 13px; margin: 28px 0 0 0;">${expiry}</p>
                        </td>
                    </tr>
                    <tr>
                        <td style="background-color: #f8fafc; padding: 24px 30px; text-align: center; border-top: 1px solid #e2e8f0;">
                            <p style="color: #64748b; font-size: 13px; margin: 0;">${footer}</p>
                            <p style="color: #94a3b8; font-size: 12px; margin: 8px 0 0 0;">&copy; ${new Date().getFullYear()} Retrieve LLC. <a href="https://www.retrieve.am" style="color: #005CB9; text-decoration: none;">retrieve.am</a></p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`;

    return { text, html };
}

export async function requestGuide(
    _prev: GuideRequestState,
    formData: FormData
): Promise<GuideRequestState> {
    const email = formData.get("email")?.toString().trim().toLowerCase() ?? "";
    const lang = formData.get("lang")?.toString() ?? "";
    const file = formData.get("file")?.toString() ?? "";
    const marketingConsent = formData.get("consent") === "on";
    const honeypot = formData.get("company")?.toString() ?? "";

    // Bots fill every field; pretend it worked so they don't retry.
    if (honeypot) return { success: true, message: "guide_form_success" };

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
        return { success: false, message: "guide_form_invalid_email" };
    }

    const guide = await findLegalUpdatePDF(lang, file);
    if (!guide) {
        return { success: false, message: "guide_form_error" };
    }

    const t = dictionaries[guide.lang as keyof typeof dictionaries] ?? dictionaries.en;

    try {
        await saveContact(email, marketingConsent);

        const token = createGuideToken({ lang: guide.lang, file: guide.file, email });
        const link = `${getBaseUrl()}/api/guides/download?token=${encodeURIComponent(token)}`;
        const { text, html } = buildEmail(t, guide.title, link);

        const { error } = await resend.emails.send({
            from: FROM_EMAIL,
            to: email,
            subject: t.guide_email_subject.replace("{{title}}", guide.title),
            text,
            html,
        });
        if (error) {
            console.error("Guide request: email send failed", error);
            return { success: false, message: "guide_form_error" };
        }

        return { success: true, message: "guide_form_success" };
    } catch (err) {
        console.error("Guide request error:", err);
        return { success: false, message: "guide_form_error" };
    }
}
