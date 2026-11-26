/** @type {import('next').NextConfig} */
const nextConfig = {
    // Legal update PDFs live in content/legal-updates/<lang> (not public/, so they can't be
    // downloaded without the email gate) and are read at request time via fs.
    // Without this, Vercel's function bundler can exclude that dir since it's only referenced dynamically.
    experimental: {
        outputFileTracingIncludes: {
            "/[lang]/legal-updates": ["./content/legal-updates/**/*"],
            "/[lang]/legal-updates/page": ["./content/legal-updates/**/*"],
            "/api/guides/download": ["./content/legal-updates/**/*"],
            "/api/guides/download/route": ["./content/legal-updates/**/*"],
        },
    },
    images: {
        // wp.retrieve.am's anti-bot captcha blocks local image fetches, so in dev images go through production's optimizer.
        ...(process.env.NODE_ENV === "development" && { loader: "custom", loaderFile: "./src/lib/dev-image-loader.ts" }),
        remotePatterns: [
            {
                protocol: "https",
                hostname: "wp.retrieve.am",
            },
            {
                protocol: "https",
                hostname: "www.retrieve.am",
            },
            {
                protocol: "https",
                hostname: "retrieve.am",
            },
        ],
    },
    // Armenian moved from /am/ to /hy/ (ISO 639-1 code; "am" is Amharic). Old URLs 308 to their /hy/ equivalent.
    async redirects() {
        return [
            { source: "/am", destination: "/hy", permanent: true },
            { source: "/am/:path*", destination: "/hy/:path*", permanent: true },
            // PDFs used to be public at /legal-updates/<lang>/<file>.pdf. They're now behind the
            // email form, so old links land on the guides page instead. Temporary, not permanent,
            // so browsers don't cache it forever.
            { source: "/legal-updates/am/:file*", destination: "/hy/legal-updates", permanent: false },
            { source: "/legal-updates/:lang(en|ru|hy)/:file*", destination: "/:lang/legal-updates", permanent: false },
            { source: "/sitemap/am.xml", destination: "/sitemap/hy.xml", permanent: true },
            // Old crypto article replaced by a new, fuller guide.
            {
                source: "/en/blog/cryptocurrency-regulation-in-armenia-current-legal-landscape-and-future-prospects",
                destination: "/en/blog/crypto-regulations-in-armenia-a-complete-legal-guide",
                permanent: true,
            },
        ];
    },
    async headers() {
        return [
            {
                // Apply to all routes
                source: "/(.*)",
                headers: [
                    {
                        key: "Cache-Control",
                        value: "no-store, no-cache, must-revalidate, proxy-revalidate",
                    },
                    {
                        key: "Pragma",
                        value: "no-cache",
                    },
                    {
                        key: "Expires",
                        value: "0",
                    },
                ],
            },
        ];
    },
};

module.exports = nextConfig;
