import fs from "fs/promises";
import path from "path";

export interface LegalUpdatePDF {
    title: string;
    lang: string;
    file: string;
}

const SUPPORTED_LANGS = ["en", "ru", "hy"] as const;

// Kept outside public/ on purpose: guides are only handed out through
// /api/guides/download with a signed link that is emailed to the visitor.
export const LEGAL_UPDATES_DIR = path.join(process.cwd(), "content", "legal-updates");

export function resolveLang(lang: string): string {
    return (SUPPORTED_LANGS as readonly string[]).includes(lang) ? lang : "en";
}

// Explicit display titles per file, in the order they should appear on the page.
// Any PDF dropped into a language folder without an entry here falls back to a
// title derived from its filename.
const CUSTOM_TITLES: Record<string, Record<string, string>> = {
    en: {
        "Armenia_Residence_Platform_Guide.pdf": "RESIDENCE STATUS IN ARMENIA: THE NEW APPLICATION PLATFORM",
        "Banking-and-Finance-in-Armenia.pdf": "BANKING AND FINANCE IN ARMENIA: LEGAL FRAMEWORK FOR INTERNATIONAL CLIENTS",
        "IP-and-Trademarks-2.pdf": "PROTECTING YOUR INTELLECTUAL PROPERTY IN ARMENIA: WHAT YOU NEED TO KNOW",
        "Key Amendments to Armenia’s Law on Foreigners.pdf": "KEY AMENDMENTS TO ARMENIA’S LAW ON FOREIGNERS",
    },
    ru: {
        "Статус резидента в Армении.pdf": "СТАТУС РЕЗИДЕНТА В АРМЕНИИ: НОВАЯ ПЛАТФОРМА ПОДАЧИ",
        "IT-Sector-Support_Rus.pdf": "ГОСУДАРСТВЕННАЯ ПОДДЕРЖКА, ПРЕДОСТАВЛЯЕМАЯ ВЫСОКОТЕХНОЛОГИЧНОМУ СЕКТОРУ",
        "Ключевые поправки.pdf": "КЛЮЧЕВЫЕ ПОПРАВКИ К ЗАКОНУ АРМЕНИИ ОБ ИНОСТРАНЦАХ",
    },
    hy: {
        "Կացության_կարգավիճակը_Հայաստանում.pdf": "ԿԱՑՈՒԹՅԱՆ ԿԱՐԳԱՎԻՃԱԿԸ ՀԱՅԱՍՏԱՆՈՒՄ. ԴԻՄՈՒՄՆԵՐԻ ՆՈՐ ՀԱՐԹԱԿ",
        "IT-Sector-Support_Arm-3.pdf": "ԲԱՐՁՐ ՏԵԽՆՈԼՈԳԻԱՆԵՐԻ ՈԼՈՐՏԻՆ ՏՐԱՄԱԴՐՎՈՂ ՊԵՏԱԿԱՆ ԱՋԱԿՑՈՒԹՅՈՒՆ",
        "Օտարերկրացիների_մասին_ՀՀ_օրենքի_հիմնական_փոփոխությունները.pdf": "«ՕՏԱՐԵՐԿՐԱՑԻՆԵՐԻ ՄԱՍԻՆ» ՀՀ ՕՐԵՆՔԻ ՀԻՄՆԱԿԱՆ ՓՈՓՈԽՈՒԹՅՈՒՆՆԵՐԸ",
    },
};

function fileNameToTitle(fileName: string): string {
    return fileName
        .replace(/\.pdf$/i, "")
        .replace(/[_-]+/g, " ")
        .trim();
}

/**
 * Reads legal update PDFs bundled with the project from content/legal-updates/<lang>.
 */
export async function getLegalUpdatesPDFs(lang: string): Promise<LegalUpdatePDF[]> {
    const resolvedLang = resolveLang(lang);
    const dir = path.join(LEGAL_UPDATES_DIR, resolvedLang);
    const titles = CUSTOM_TITLES[resolvedLang] || {};
    const order = Object.keys(titles);

    try {
        const files = await fs.readdir(dir);
        return files
            .filter((file) => file.toLowerCase().endsWith(".pdf"))
            .map((file) => ({
                title: titles[file] || fileNameToTitle(file),
                lang: resolvedLang,
                file,
            }))
            .sort((a, b) => {
                const ai = order.indexOf(a.file);
                const bi = order.indexOf(b.file);
                if (ai === -1 && bi === -1) return a.title.localeCompare(b.title);
                if (ai === -1) return 1;
                if (bi === -1) return -1;
                return ai - bi;
            });
    } catch {
        return [];
    }
}

/**
 * Looks up a guide by language and exact file name. Only files actually present in the
 * language folder match, so a crafted file name can't escape the directory.
 */
export async function findLegalUpdatePDF(lang: string, file: string): Promise<LegalUpdatePDF | null> {
    if (!(SUPPORTED_LANGS as readonly string[]).includes(lang)) return null;
    const pdfs = await getLegalUpdatesPDFs(lang);
    return pdfs.find((pdf) => pdf.file === file) ?? null;
}
