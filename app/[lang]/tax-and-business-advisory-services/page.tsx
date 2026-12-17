import Image from "next/image";
import { getYoastMetadata } from "@/lib/wordpress";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Link from "@/components/ui/LocalizedLink";
import {
    ArrowRight,
    Check,
    CheckCircle2,
    ChevronDown,
    Rocket,
    Cpu,
    Store,
    Globe2,
    TrendingUp,
    UserRound,
} from "lucide-react";
import enCommon from "@/locales/en/common.json";
import ruCommon from "@/locales/ru/common.json";
import hyCommon from "@/locales/hy/common.json";

const dictionaries = {
    en: enCommon,
    ru: ruCommon,
    hy: hyCommon,
} as const;

const HERO_IMAGE = "https://wp.retrieve.am/wp-content/uploads/2026/06/IMG_2349-scaled.jpg";
const ROOF_IMAGE = "https://wp.retrieve.am/wp-content/uploads/2026/04/Law-Firm-in-Yerevan.jpg";

// Card photos, in the same order as services_cards in the locale files.
const SERVICE_IMAGES = [
    "/images/tax-advisory/accounting-bookkeeping.jpg",
    "/images/tax-advisory/tax-advisory.jpg",
    "/images/tax-advisory/corporate-finance-advisory.jpg",
    "/images/tax-advisory/ma-advising.jpg",
];

// Icons for the "Who We Work With" cards, in locale order.
const CLIENT_ICONS = [Rocket, Cpu, Store, Globe2, TrendingUp, UserRound];

interface ServiceCard {
    title: string;
    desc: string;
    items: string[];
    best_for: string;
    link_text: string;
    href: string;
}

interface TextCard {
    title: string;
    desc: string;
}

interface Faq {
    question: string;
    answer: string;
    link_text?: string;
    link_href?: string;
}

interface TaxAdvisoryContent {
    hero_title: string;
    hero_desc: string;
    hero_btn: string;
    hero_points: string[];
    services_title: string;
    services_intro: string;
    best_for_label: string;
    services_cards: ServiceCard[];
    clients_title: string;
    clients_intro: string;
    clients_cards: TextCard[];
    roof_title: string;
    roof_desc: string;
    process_title: string;
    process_steps: TextCard[];
    faqs_title: string;
    faqs: Faq[];
    cta_title: string;
    cta_desc: string;
    cta_btn: string;
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
    const lang = (await params).lang as keyof typeof dictionaries;
    return getYoastMetadata("/tax-and-business-advisory-services", lang);
}

export const dynamic = "force-dynamic";

function FaqAnswer({ faq }: { faq: Faq }) {
    if (!faq.link_text || !faq.link_href) return <>{faq.answer}</>;
    const idx = faq.answer.indexOf(faq.link_text);
    if (idx === -1) return <>{faq.answer}</>;
    return (
        <>
            {faq.answer.slice(0, idx)}
            <Link
                href={faq.link_href}
                className="text-[#005CB9] font-bold underline underline-offset-2 hover:text-[#004791] transition-colors"
            >
                {faq.link_text}
            </Link>
            {faq.answer.slice(idx + faq.link_text.length)}
        </>
    );
}

export default async function TaxAdvisoryServicesPage({ params }: { params: Promise<{ lang: string }> }) {
    const lang = (await params).lang as keyof typeof dictionaries;
    const t = dictionaries[lang] || dictionaries.en;
    const c = (t as any).tax_advisory_page as TaxAdvisoryContent;

    const faqSchemaMarkup = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: c.faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
    };

    return (
        <div className="min-h-screen bg-[#F4F7FB] pb-12">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchemaMarkup) }}
            />

            {/* ── Hero ── */}
            <section className="container mx-auto px-4 md:px-8 pt-36 pb-8 md:pb-12">
                <Breadcrumbs
                    items={[{ label: (t as any).cat_tax_advisory_services || c.hero_title }]}
                    theme="light"
                    className="mb-8"
                />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
                    <div className="space-y-6">
                        <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight">
                            {c.hero_title}
                        </h1>
                        <p className="text-gray-600 font-medium text-base md:text-lg leading-relaxed">
                            {c.hero_desc}
                        </p>
                        <div className="pt-2">
                            <Link
                                href="/contact"
                                className="inline-block bg-[#005CB9] hover:bg-[#004791] text-white font-bold text-sm md:text-base rounded-full px-8 py-4 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 duration-200"
                            >
                                {c.hero_btn}
                            </Link>
                        </div>
                        <ul className="space-y-2.5 pt-2">
                            {c.hero_points.map((point, i) => (
                                <li key={i} className="flex items-center gap-2.5 text-gray-700 font-semibold text-sm md:text-base">
                                    <Check size={18} strokeWidth={3} className="text-[#005CB9] shrink-0" />
                                    {point}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="relative aspect-[4/3] w-full rounded-3xl overflow-hidden shadow-xl bg-gray-100">
                        <Image
                            src={HERO_IMAGE}
                            alt={c.hero_title}
                            fill
                            priority
                            quality={90}
                            className="object-cover object-center"
                            sizes="(max-width: 1024px) 100vw, 50vw"
                        />
                    </div>
                </div>
            </section>

            {/* ── Section 1: Services ── */}
            <section className="container mx-auto px-4 md:px-8 py-12 md:py-16">
                <div className="max-w-4xl mx-auto text-center mb-12 space-y-4">
                    <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">
                        {c.services_title}
                    </h2>
                    <p className="text-gray-600 font-medium text-sm md:text-base leading-relaxed">
                        {c.services_intro}
                    </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                    {c.services_cards.map((card, idx) => (
                        <div
                            key={idx}
                            className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col"
                        >
                            <div className="relative aspect-[3/2] w-full bg-gray-100">
                                <Image
                                    src={SERVICE_IMAGES[idx % SERVICE_IMAGES.length]}
                                    alt={card.title}
                                    fill
                                    className="object-cover"
                                    sizes="(max-width: 768px) 100vw, 50vw"
                                />
                            </div>
                            <div className="p-7 md:p-8 flex flex-col flex-1">
                                <h3 className="text-xl md:text-2xl font-bold text-gray-900 leading-tight mb-3">
                                    {card.title}
                                </h3>
                                <p className="text-gray-600 text-sm md:text-base font-medium leading-relaxed mb-5">
                                    {card.desc}
                                </p>
                                <ul className="space-y-2.5 mb-6">
                                    {card.items.map((item, i) => (
                                        <li key={i} className="flex items-start gap-2.5">
                                            <CheckCircle2
                                                size={18}
                                                strokeWidth={2.5}
                                                className="text-[#005CB9] shrink-0 mt-0.5"
                                            />
                                            <span className="text-gray-700 text-sm font-medium leading-relaxed">{item}</span>
                                        </li>
                                    ))}
                                </ul>
                                <div className="mt-auto border-t border-gray-100 pt-5 space-y-4">
                                    <p className="text-sm text-gray-600 leading-relaxed">
                                        <span className="font-bold text-gray-900">{c.best_for_label}</span> {card.best_for}
                                    </p>
                                    <Link
                                        href={card.href}
                                        className="inline-flex items-center gap-2 text-[#005CB9] hover:text-[#004791] font-bold text-sm md:text-base transition-colors group"
                                    >
                                        {card.link_text}
                                        <ArrowRight size={18} strokeWidth={2.5} className="transition-transform group-hover:translate-x-1" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── Section 2: Who We Work With ── */}
            <section className="container mx-auto px-4 md:px-8 py-12 md:py-16">
                <div className="max-w-3xl mx-auto text-center mb-12 space-y-4">
                    <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">
                        {c.clients_title}
                    </h2>
                    <p className="text-gray-600 font-medium text-sm md:text-base leading-relaxed">
                        {c.clients_intro}
                    </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {c.clients_cards.map((card, idx) => {
                        const Icon = CLIENT_ICONS[idx % CLIENT_ICONS.length];
                        return (
                            <div
                                key={idx}
                                className="bg-white rounded-3xl border border-gray-100 shadow-sm p-7 hover:shadow-md transition-all"
                            >
                                <div className="bg-blue-50 p-2.5 rounded-2xl text-[#005CB9] w-fit mb-4">
                                    <Icon size={22} strokeWidth={2.25} />
                                </div>
                                <h3 className="text-base md:text-lg font-bold text-gray-900 leading-tight mb-2">
                                    {card.title}
                                </h3>
                                <p className="text-gray-600 text-sm font-medium leading-relaxed">{card.desc}</p>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* ── Section 3: Lawyers and Accountants Under One Roof ── */}
            <section className="container mx-auto px-4 md:px-8 py-12 md:py-16">
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="grid grid-cols-1 lg:grid-cols-2">
                        <div className="p-8 md:p-12 flex flex-col justify-center space-y-5">
                            <h2 className="text-2xl md:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">
                                {c.roof_title}
                            </h2>
                            <p className="text-gray-600 font-medium text-sm md:text-base leading-relaxed">
                                {c.roof_desc}
                            </p>
                        </div>
                        <div className="relative min-h-[280px] lg:min-h-[380px] bg-gray-100">
                            <Image
                                src={ROOF_IMAGE}
                                alt={c.roof_title}
                                fill
                                className="object-cover object-center"
                                sizes="(max-width: 1024px) 100vw, 50vw"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Section 4: How We Work With You ── */}
            <section className="container mx-auto px-4 md:px-8 py-12 md:py-16">
                <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight text-center mb-12">
                    {c.process_title}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
                    {c.process_steps.map((step, idx) => (
                        <div
                            key={idx}
                            className="bg-white rounded-3xl border border-gray-100 shadow-sm p-7 md:p-8 flex gap-5 text-left"
                        >
                            <div className="flex items-center justify-center w-11 h-11 rounded-full bg-[#005CB9] text-white font-extrabold text-base shrink-0">
                                {String(idx + 1).padStart(2, "0")}
                            </div>
                            <div>
                                <h3 className="text-base md:text-lg font-bold text-gray-900 leading-tight mb-2">
                                    {step.title}
                                </h3>
                                <p className="text-gray-600 text-sm font-medium leading-relaxed">{step.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── Section 5: FAQs ── */}
            <section className="container mx-auto px-4 md:px-8 py-12 md:py-16 text-center">
                <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-12 tracking-tight">
                    {c.faqs_title}
                </h2>
                <div className="max-w-4xl mx-auto space-y-4 w-full">
                    {c.faqs.map((faq, idx) => (
                        <details
                            key={idx}
                            className="group bg-white rounded-2xl p-6 cursor-pointer open:ring-1 open:ring-gray-200 transition-all shadow-sm border border-gray-100"
                        >
                            <summary className="flex items-center justify-between font-bold text-gray-900 text-base md:text-lg outline-none select-none text-left list-none [&::-webkit-details-marker]:hidden">
                                {faq.question}
                                <span className="ml-4 flex-shrink-0 transition duration-300 group-open:-rotate-180 text-[#005CB9] bg-blue-50 p-2 rounded-full">
                                    <ChevronDown size={18} strokeWidth={3} />
                                </span>
                            </summary>
                            <div className="mt-5 text-gray-600 leading-relaxed text-sm md:text-base border-t border-gray-100 pt-5 text-left font-medium">
                                <FaqAnswer faq={faq} />
                            </div>
                        </details>
                    ))}
                </div>
            </section>

            {/* ── Final CTA ── */}
            <section className="container mx-auto px-4 md:px-8 py-12 md:py-16">
                <div className="relative bg-gradient-to-br from-[#E8F1FC] via-[#F1F6FC] to-[#E8F1FC] rounded-3xl p-8 md:p-12 border border-blue-100 flex flex-col md:flex-row items-center justify-between gap-8 overflow-hidden">
                    <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-blue-200/20 blur-2xl pointer-events-none" />
                    <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-blue-200/20 blur-2xl pointer-events-none" />
                    <div className="relative z-10 text-left max-w-3xl space-y-4">
                        <h2 className="text-xl md:text-2xl font-black text-gray-900 leading-tight">{c.cta_title}</h2>
                        <p className="text-gray-500 font-medium text-sm md:text-base leading-relaxed">{c.cta_desc}</p>
                    </div>
                    <div className="relative z-10 shrink-0">
                        <Link
                            href="/contact"
                            className="inline-flex items-center gap-2 bg-[#005CB9] hover:bg-[#004791] text-white font-bold text-sm md:text-base rounded-full px-8 py-4 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 duration-200"
                        >
                            {c.cta_btn}
                            <ArrowRight size={18} strokeWidth={2.5} />
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
