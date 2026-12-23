/**
 * Manually curated Contact page JSON-LD, keyed by language.
 * Languages missing here fall back to English.
 */

const openingHours = {
    "@type": "OpeningHoursSpecification",
    "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    "opens": "09:00",
    "closes": "18:00"
};

const organization = (description: string, streetAddress: string, addressLocality: string) => ({
    "@type": "LegalService",
    "@id": "https://www.retrieve.am/en/#organization",
    "name": "Retrieve Legal & Tax",
    "url": "https://www.retrieve.am/en",
    "description": description,
    "logo": {
        "@type": "ImageObject",
        "url": "https://www.retrieve.am/logo.jpg",
        "width": 602,
        "height": 205
    },
    "image": "https://www.retrieve.am/logo.jpg",
    "telephone": "+37441777332",
    "email": "info@retrieve.am",
    "address": {
        "@type": "PostalAddress",
        "streetAddress": streetAddress,
        "addressLocality": addressLocality,
        "postalCode": "0019",
        "addressCountry": "AM"
    },
    "geo": {
        "@type": "GeoCoordinates",
        "latitude": 40.192088,
        "longitude": 44.501233
    },
    "hasMap": "https://www.google.com/maps/place/41+Marshal+Baghramyan+Ave,+Yerevan+0019,+Armenia",
    "openingHoursSpecification": openingHours,
    "contactPoint": {
        "@type": "ContactPoint",
        "contactType": "customer service",
        "telephone": "+37441777332",
        "email": "info@retrieve.am",
        "availableLanguage": ["English", "Russian", "Armenian"],
        "hoursAvailable": openingHours
    },
    "areaServed": {
        "@type": "Country",
        "name": "Armenia"
    },
    "knowsLanguage": ["en", "ru", "hy"],
    "sameAs": [
        "https://www.linkedin.com/company/retrievelegal/",
        "https://www.facebook.com/retrievelegalandtax/",
        "https://www.instagram.com/retrieve.legal/"
    ]
});

export const contactSchema: Record<string, object> = {
    en: {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "ContactPage",
                "@id": "https://www.retrieve.am/en/contact#webpage",
                "url": "https://www.retrieve.am/en/contact",
                "name": "Contact Retrieve Legal & Tax",
                "description": "Contact Retrieve Legal & Tax, a law firm in Yerevan, Armenia, for legal and tax advice. Phone +374 41 777 332, email info@retrieve.am. Open Monday to Friday, 09:00-18:00.",
                "inLanguage": "en",
                "isPartOf": { "@id": "https://www.retrieve.am/en/#website" },
                "about": { "@id": "https://www.retrieve.am/en/#organization" },
                "mainEntity": { "@id": "https://www.retrieve.am/en/#organization" },
                "breadcrumb": { "@id": "https://www.retrieve.am/en/contact#breadcrumb" }
            },
            {
                "@type": "BreadcrumbList",
                "@id": "https://www.retrieve.am/en/contact#breadcrumb",
                "itemListElement": [
                    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.retrieve.am/en" },
                    { "@type": "ListItem", "position": 2, "name": "Contact", "item": "https://www.retrieve.am/en/contact" }
                ]
            },
            {
                "@type": "WebSite",
                "@id": "https://www.retrieve.am/en/#website",
                "url": "https://www.retrieve.am/en",
                "name": "Retrieve Legal & Tax",
                "inLanguage": "en",
                "publisher": { "@id": "https://www.retrieve.am/en/#organization" }
            },
            organization(
                "Retrieve Legal & Tax is a trusted law firm in Armenia, providing legal and tax advisory services to businesses and individuals.",
                "Baghramyan 41",
                "Yerevan"
            )
        ]
    },
    ru: {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "ContactPage",
                "@id": "https://www.retrieve.am/ru/contact#webpage",
                "url": "https://www.retrieve.am/ru/contact",
                "name": "Контакты -- Retrieve Legal & Tax",
                "description": "Свяжитесь с Retrieve Legal & Tax - юридической фирмой в Ереване (Армения): юридические и налоговые консультации. Тел. +374 41 777 332, эл. почта info@retrieve.am. Пн-Пт, 09:00-18:00.",
                "inLanguage": "ru",
                "isPartOf": { "@id": "https://www.retrieve.am/ru/#website" },
                "about": { "@id": "https://www.retrieve.am/en/#organization" },
                "mainEntity": { "@id": "https://www.retrieve.am/en/#organization" },
                "breadcrumb": { "@id": "https://www.retrieve.am/ru/contact#breadcrumb" }
            },
            {
                "@type": "BreadcrumbList",
                "@id": "https://www.retrieve.am/ru/contact#breadcrumb",
                "itemListElement": [
                    { "@type": "ListItem", "position": 1, "name": "Главная", "item": "https://www.retrieve.am/ru" },
                    { "@type": "ListItem", "position": 2, "name": "Контакты", "item": "https://www.retrieve.am/ru/contact" }
                ]
            },
            {
                "@type": "WebSite",
                "@id": "https://www.retrieve.am/ru/#website",
                "url": "https://www.retrieve.am/ru",
                "name": "Retrieve Legal & Tax",
                "inLanguage": "ru",
                "publisher": { "@id": "https://www.retrieve.am/en/#organization" }
            },
            organization(
                "Retrieve Legal & Tax - юридическая фирма в Армении, оказывающая юридические и налоговые консультационные услуги бизнесу и частным лицам.",
                "Баграмян 41",
                "Ереван"
            )
        ]
    },
    hy: {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "ContactPage",
                "@id": "https://www.retrieve.am/hy/contact#webpage",
                "url": "https://www.retrieve.am/hy/contact",
                "name": "Կապ -- Retrieve Legal & Tax",
                "description": "Կապ հաստատեք Retrieve Legal & Tax-ի հետ՝ իրավաբանական և հարկային խորհրդատվություն Երևանում, Հայաստան։ Հեռ.՝ +374 41 777 332, էլ. հասցե՝ info@retrieve.am։ Երկ-Ուրբ՝ 09:00-18:00։",
                "inLanguage": "hy",
                "isPartOf": { "@id": "https://www.retrieve.am/hy/#website" },
                "about": { "@id": "https://www.retrieve.am/en/#organization" },
                "mainEntity": { "@id": "https://www.retrieve.am/en/#organization" },
                "breadcrumb": { "@id": "https://www.retrieve.am/hy/contact#breadcrumb" }
            },
            {
                "@type": "BreadcrumbList",
                "@id": "https://www.retrieve.am/hy/contact#breadcrumb",
                "itemListElement": [
                    { "@type": "ListItem", "position": 1, "name": "Գլխավոր", "item": "https://www.retrieve.am/hy" },
                    { "@type": "ListItem", "position": 2, "name": "Կապ", "item": "https://www.retrieve.am/hy/contact" }
                ]
            },
            {
                "@type": "WebSite",
                "@id": "https://www.retrieve.am/hy/#website",
                "url": "https://www.retrieve.am/hy",
                "name": "Retrieve Legal & Tax",
                "inLanguage": "hy",
                "publisher": { "@id": "https://www.retrieve.am/en/#organization" }
            },
            organization(
                "Retrieve Legal & Tax-ը իրավաբանական ընկերություն է Հայաստանում, որը բիզնեսին և անհատներին տրամադրում է իրավական և հարկային խորհրդատվություն։",
                "Բաղրամյան 41",
                "Երևան"
            )
        ]
    }
};
