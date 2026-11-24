import { cookies } from "next/headers";
import { getYoastMetadata } from "@/lib/wordpress";
import { getLegalUpdatesPDFs } from "@/lib/legal-updates";
import { FileText } from "lucide-react";
import LegalUpdatesGrid from "@/components/website/LegalUpdatesGrid";
import enCommon from "@/locales/en/common.json";
import ruCommon from "@/locales/ru/common.json";
import hyCommon from "@/locales/hy/common.json";

const dictionaries = {
    en: enCommon,
    ru: ruCommon,
    hy: hyCommon,
} as const;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
    const { lang } = await params;
    return getYoastMetadata("/legal-updates", lang);
}

export const dynamic = "force-dynamic";

export default async function LegalUpdatesPage({
    params,
    searchParams,
}: {
    params: Promise<{ lang: string }>;
    searchParams: { link?: string };
}) {
    const { lang } = await params;
    const linkStatus =
        searchParams?.link === "expired" || searchParams?.link === "invalid" ? searchParams.link : undefined;
    const t = dictionaries[lang as keyof typeof dictionaries] || dictionaries.en;
    const pdfs = await getLegalUpdatesPDFs(lang);

    return (
        <div className="min-h-screen bg-[#F4F7FB]">

            {/* Hero Section */}
            <div className="relative bg-gradient-to-br from-[#003d7a] to-[#005CB9] overflow-hidden pt-44 pb-12">
                <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-white/5 blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-1/4 w-64 h-64 rounded-full bg-white/5 blur-2xl pointer-events-none" />
                <div className="container mx-auto px-4 md:px-8 relative z-10 text-center">
                    <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-blue-200 text-xs font-bold tracking-widest uppercase mb-6">
                        <FileText size={13} />
                        {t.legal_updates_badge}
                    </div>
                    <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-5 tracking-tight">
                        {t.legal_updates_title}
                    </h1>
                    <p className="text-blue-200 text-lg max-w-xl mx-auto">
                        {t.legal_updates_desc}
                    </p>
                </div>
            </div>

            {/* PDFs Grid */}
            <div className="container mx-auto px-4 md:px-8 py-20">
                {pdfs.length === 0 ? (
                    <div className="text-center py-24">
                        <FileText size={48} className="text-gray-300 mx-auto mb-4" />
                        <h2 className="text-xl font-bold text-gray-500">
                            {t.legal_updates_empty}
                        </h2>
                        <p className="text-gray-400 mt-2">
                            {t.legal_updates_empty_desc}
                        </p>
                    </div>
                ) : (
                    <LegalUpdatesGrid pdfs={pdfs} lang={lang} linkStatus={linkStatus} />
                )}
            </div>
        </div>
    );
}
