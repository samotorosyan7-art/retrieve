import fs from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { verifyGuideToken } from "@/lib/guide-token";
import { findLegalUpdatePDF, LEGAL_UPDATES_DIR, resolveLang } from "@/lib/legal-updates";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function backToGuides(request: NextRequest, lang: string | undefined, reason: string) {
    const url = new URL(`/${resolveLang(lang ?? "en")}/legal-updates`, request.url);
    url.searchParams.set("link", reason);
    return NextResponse.redirect(url);
}

export async function GET(request: NextRequest) {
    const token = request.nextUrl.searchParams.get("token") ?? "";
    const result = verifyGuideToken(token);

    if ("reason" in result) {
        return backToGuides(request, result.lang, result.reason);
    }

    const { lang, file } = result.payload;
    const guide = await findLegalUpdatePDF(lang, file);
    if (!guide) {
        // The guide was removed or renamed after the link was sent.
        return backToGuides(request, lang, "invalid");
    }

    const body = await fs.readFile(path.join(LEGAL_UPDATES_DIR, guide.lang, guide.file));
    const asciiName = guide.file.replace(/[^\x20-\x7E]/g, "_").replace(/"/g, "");

    return new NextResponse(new Uint8Array(body), {
        headers: {
            "Content-Type": "application/pdf",
            "Content-Length": String(body.length),
            "Content-Disposition": `inline; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(guide.file)}`,
            "Cache-Control": "private, no-store",
            "X-Robots-Tag": "noindex",
        },
    });
}
