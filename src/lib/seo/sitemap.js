import { SITE_URL } from "./config";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

// Google limit: 50,000 URLs / 50MB per sitemap file.
export const MAX_URLS_PER_SITEMAP = 50000;

export function renderUrlset(entries) {
  const body = entries
    .slice(0, MAX_URLS_PER_SITEMAP)
    .map(({ path, lastModified, images }) => {
      const lm = lastModified && !Number.isNaN(new Date(lastModified).getTime()) ? `<lastmod>${new Date(lastModified).toISOString()}</lastmod>` : "";
      const imgs = (images || [])
        .filter(Boolean)
        .slice(0, 5)
        .map((i) => `<image:image><image:loc>${esc(i)}</image:loc></image:image>`)
        .join("");
      return `<url><loc>${esc(`${SITE_URL}${path === "/" ? "" : path}` || SITE_URL)}</loc>${lm}${imgs}</url>`;
    })
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${body}</urlset>`;
}

export function renderSitemapIndex(names) {
  const body = names.map((n) => `<sitemap><loc>${esc(`${SITE_URL}/sitemaps/${n}`)}</loc></sitemap>`).join("");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</sitemapindex>`;
}

export const xmlResponse = (xml) =>
  new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
