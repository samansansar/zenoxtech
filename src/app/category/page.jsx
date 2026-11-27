import { CategoryView } from "@/sections/category/view";
import { SwrFallback } from "@/components/seo/swr-fallback";

import { getCategoriesServer, getSwrFallback, getVendorServer } from "@/api/catalog.server";
import { endpoints } from "@/api/endpoints";

import { SITE_NAME_FALLBACK } from "@/lib/seo/config";
import { JsonLd } from "@/lib/seo/json-ld";
import { generateSEOMetadata } from "@/lib/seo/metadata";
import { generateBreadcrumbSchema } from "@/lib/seo/schema";

export const revalidate = 300;

// ----------------------------------------------------------------------

export async function generateMetadata() {
  const [vendor, categories] = await Promise.all([getVendorServer(), getCategoriesServer()]);
  const names = categories
    .filter((c) => c.parentId == null)
    .slice(0, 6)
    .map((c) => c.name)
    .join(", ");

  return generateSEOMetadata({
    title: "Shop by Category in Nepal",
    description: `Browse all product categories at ${vendor?.vendor_name || SITE_NAME_FALLBACK}${names ? `: ${names}` : ""}.`,
    path: "/category",
    siteName: vendor?.vendor_name || SITE_NAME_FALLBACK,
  });
}

export default async function Page() {
  const fallback = await getSwrFallback([endpoints.category]);

  return (
    <>
      <JsonLd data={generateBreadcrumbSchema([{ name: "Home", path: "/" }, { name: "Categories", path: "/category" }])} />
      <SwrFallback fallback={fallback}>
        <CategoryView />
      </SwrFallback>
    </>
  );
}
