import { createHmac, timingSafeEqual } from "crypto";

/**
 * Signed, expiring download tokens for gated guides. The token is self-contained
 * (no database): base64url(JSON payload) + "." + base64url(HMAC-SHA256).
 */

export const GUIDE_LINK_TTL_DAYS = 7;

export interface GuideTokenPayload {
    lang: string;
    file: string;
    email: string;
}

interface EncodedPayload {
    l: string;
    f: string;
    e: string;
    x: number; // expiry, unix seconds
}

export type VerifyResult =
    | { ok: true; payload: GuideTokenPayload }
    | { ok: false; reason: "invalid" | "expired"; lang?: string };

function getSecret(): string {
    const secret = process.env.GUIDE_DOWNLOAD_SECRET;
    if (!secret) {
        throw new Error("GUIDE_DOWNLOAD_SECRET is not set");
    }
    return secret;
}

function sign(data: string): string {
    return createHmac("sha256", getSecret()).update(data).digest("base64url");
}

export function createGuideToken({ lang, file, email }: GuideTokenPayload): string {
    const payload: EncodedPayload = {
        l: lang,
        f: file,
        e: email,
        x: Math.floor(Date.now() / 1000) + GUIDE_LINK_TTL_DAYS * 24 * 60 * 60,
    };
    const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
    return `${data}.${sign(data)}`;
}

export function verifyGuideToken(token: string): VerifyResult {
    const [data, signature] = token.split(".");
    if (!data || !signature) return { ok: false, reason: "invalid" };

    const expected = Buffer.from(sign(data));
    const actual = Buffer.from(signature);
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
        return { ok: false, reason: "invalid" };
    }

    let payload: EncodedPayload;
    try {
        payload = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    } catch {
        return { ok: false, reason: "invalid" };
    }

    if (typeof payload.x !== "number" || payload.x < Math.floor(Date.now() / 1000)) {
        return { ok: false, reason: "expired", lang: payload.l };
    }

    return { ok: true, payload: { lang: payload.l, file: payload.f, email: payload.e } };
}
