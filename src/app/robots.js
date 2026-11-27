import { SITE_URL } from "@/lib/seo/config";

// Only genuinely private / non-content paths are disallowed. CSS/JS (/_next/static) and images
// stay crawlable. Pages that must stay OUT of the index additionally carry a noindex robots meta
// (robots.txt alone cannot remove a URL from the index).
export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/cart", "/checkout", "/profile", "/order", "/wishlist", "/auth/", "/oauth-success", "/*/quick-order"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
