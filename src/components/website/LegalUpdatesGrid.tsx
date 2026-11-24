"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { AlertCircle, CheckCircle2, Download, FileText, Loader2, Mail, X } from "lucide-react";
import { requestGuide, GuideRequestState } from "../../../app/actions/guideActions";
import type { LegalUpdatePDF } from "@/lib/legal-updates";

interface Props {
    pdfs: LegalUpdatePDF[];
    lang: string;
    /** Set when the visitor arrives from an expired or broken download link. */
    linkStatus?: "expired" | "invalid";
}

export default function LegalUpdatesGrid({ pdfs, lang, linkStatus }: Props) {
    const { t } = useTranslation();
    const [selected, setSelected] = useState<LegalUpdatePDF | null>(null);

    return (
        <>
            {linkStatus && (
                <div className="mb-8 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                    <AlertCircle size={18} className="mt-0.5 shrink-0 text-amber-600" />
                    <p>{t(linkStatus === "expired" ? "guide_link_expired" : "guide_link_invalid")}</p>
                </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-5">
                {pdfs.map((pdf) => (
                    <button
                        key={pdf.file}
                        type="button"
                        onClick={() => setSelected(pdf)}
                        className="group relative text-left bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:border-[#005CB9]/20 transition-all duration-300 flex flex-col overflow-hidden h-full transform hover:-translate-y-0.5"
                    >
                        {/* Icon Header */}
                        <div className="relative h-20 sm:h-24 bg-gradient-to-br from-[#003d7a] to-[#005CB9] overflow-hidden shrink-0 border-b border-gray-50">
                            <div className="w-full h-full flex items-center justify-center">
                                <FileText size={26} className="text-white/20" />
                            </div>
                            {/* Hover Overlay Glassmorphism */}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
                                <div className="bg-[#005CB9] text-white p-2.5 rounded-full shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                                    <Download size={16} />
                                </div>
                            </div>

                            {/* PDF Badge */}
                            <div className="absolute top-2 right-2 bg-white/95 backdrop-blur-sm text-[#005CB9] text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1">
                                <FileText size={9} />
                                PDF
                            </div>
                        </div>

                        {/* Content */}
                        <div className="p-3.5 flex flex-col flex-1 relative bg-white z-10">
                            <h2
                                className="text-xs font-bold text-gray-900 group-hover:text-[#005CB9] transition-colors leading-snug line-clamp-3"
                                title={pdf.title}
                            >
                                {pdf.title}
                            </h2>

                            {/* Download Footer */}
                            <div className="mt-auto pt-3 flex flex-col">
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#005CB9]">
                                    {t("btn_download_article")}
                                    <span className="w-4 h-4 rounded-full bg-[#005CB9]/5 flex items-center justify-center group-hover:bg-[#005CB9]/10 group-hover:translate-x-1 transition-all">
                                        <Download size={9} />
                                    </span>
                                </span>
                            </div>
                        </div>
                        {/* Bottom Accent Line */}
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#003d7a] to-[#005CB9] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left z-20" />
                    </button>
                ))}
            </div>

            {selected && (
                <GuideRequestModal
                    key={selected.file}
                    guide={selected}
                    lang={lang}
                    onClose={() => setSelected(null)}
                />
            )}
        </>
    );
}

function GuideRequestModal({
    guide,
    lang,
    onClose,
}: {
    guide: LegalUpdatePDF;
    lang: string;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const [state, setState] = useState<GuideRequestState>(null);
    const [isPending, startTransition] = useTransition();
    const emailRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        emailRef.current?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", onKey);
        return () => {
            window.removeEventListener("keydown", onKey);
            document.body.style.overflow = prevOverflow;
        };
    }, [onClose]);

    const handleSubmit = (formData: FormData) => {
        startTransition(async () => {
            try {
                setState(await requestGuide(null, formData));
            } catch (error) {
                console.error("Guide request error:", error);
                setState({ success: false, message: "guide_form_error" });
            }
        });
    };

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="guide-modal-title"
                className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="bg-gradient-to-br from-[#003d7a] to-[#005CB9] px-6 pt-6 pb-5">
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label={t("guide_form_close")}
                        className="absolute top-3 right-3 p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                    >
                        <X size={18} />
                    </button>
                    <div className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 rounded-full px-3 py-1 text-blue-100 text-[10px] font-bold tracking-widest uppercase mb-3">
                        <FileText size={11} />
                        PDF
                    </div>
                    <h2 id="guide-modal-title" className="text-white font-bold text-sm leading-snug pr-6">
                        {guide.title}
                    </h2>
                </div>

                <div className="p-6">
                    {state?.success ? (
                        <div className="text-center py-4">
                            <div className="mx-auto mb-4 w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center">
                                <CheckCircle2 size={26} className="text-emerald-500" />
                            </div>
                            <h3 className="text-gray-900 font-extrabold text-lg mb-1">{t("guide_form_success_title")}</h3>
                            <p className="text-gray-500 text-sm">{t(state.message)}</p>
                            <button
                                type="button"
                                onClick={onClose}
                                className="mt-6 h-11 px-6 rounded-xl bg-[#005CB9] text-white font-bold text-sm hover:bg-[#004791] transition-colors"
                            >
                                {t("guide_form_close")}
                            </button>
                        </div>
                    ) : (
                        <form action={handleSubmit} className="space-y-4">
                            <p className="text-gray-600 text-sm">{t("guide_form_desc")}</p>

                            <input type="hidden" name="lang" value={guide.lang} />
                            <input type="hidden" name="file" value={guide.file} />
                            {/* Honeypot: hidden from people, filled by bots */}
                            <input
                                type="text"
                                name="company"
                                tabIndex={-1}
                                autoComplete="off"
                                aria-hidden="true"
                                className="absolute -left-[9999px] w-px h-px opacity-0"
                            />

                            <div className="relative">
                                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                <input
                                    ref={emailRef}
                                    type="email"
                                    name="email"
                                    required
                                    autoComplete="email"
                                    placeholder={t("placeholder_email")}
                                    disabled={isPending}
                                    className="w-full h-12 pl-11 pr-4 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#005CB9]/30 focus:border-[#005CB9] transition-all"
                                />
                            </div>

                            <label className="flex items-start gap-2.5 text-xs text-gray-600 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="consent"
                                    disabled={isPending}
                                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 accent-[#005CB9]"
                                />
                                <span>{t("guide_form_consent")}</span>
                            </label>

                            {state && !state.success && (
                                <p className="flex items-center gap-2 text-sm text-red-600">
                                    <AlertCircle size={15} className="shrink-0" />
                                    {t(state.message)}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={isPending}
                                className="w-full h-12 rounded-xl bg-[#005CB9] text-white font-extrabold text-sm hover:bg-[#004791] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                            >
                                {isPending ? <Loader2 size={17} className="animate-spin" /> : t("guide_form_submit")}
                            </button>

                            <p className="text-[11px] text-gray-400 leading-relaxed">
                                {t("guide_form_privacy")}{" "}
                                <Link href={`/${lang}/privacy-policy`} className="underline hover:text-[#005CB9]">
                                    {t("footer_privacy_policy")}
                                </Link>
                            </p>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
