import { renderSitemapIndex, xmlResponse } from "@/lib/seo/sitemap";

export const dynamic = "force-dynamic";

export function GET() {
  return xmlResponse(
    renderSitemapIndex(["static.xml", "categories.xml", "brands.xml", "products.xml", "blog.xml"]),
  );
}
