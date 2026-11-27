import { ProductView } from "@/sections/product/view";
import { SwrFallback } from "@/components/seo/swr-fallback";

import { getSwrFallback, getVendorServer } from "@/api/catalog.server";
import { endpoints } from "@/api/endpoints";

import { SITE_NAME_FALLBACK } from "@/lib/seo/config";
import { JsonLd } from "@/lib/seo/json-ld";
import { generateSEOMetadata } from "@/lib/seo/metadata";
import { generateBreadcrumbSchema } from "@/lib/seo/schema";

// ----------------------------------------------------------------------

export async function generateMetadata({ searchParams }) {
  const [vendor, query] = await Promise.all([getVendorServer(), searchParams]);
  const name = vendor?.vendor_name || SITE_NAME_FALLBACK;

  // /product?name=... (internal search) and any other parameterised variant are thin/duplicate
  // views of the same listing: keep them out of the index but let links through. Canonical stays /product.
  const hasParams = Object.keys(query || {}).length > 0;

  return generateSEOMetadata({
    title: "Shop Electronics, Gadgets & Accessories Online in Nepal",
    description: `Browse the full ${name} catalogue of electronics, gadgets and computer accessories with prices in NPR. Order online in Nepal.`,
    path: "/product",
    siteName: name,
    noindex: hasParams,
  });
}

export default async function Page({ searchParams }) {
  // Reading searchParams makes this route dynamic, so the client view (which calls useSearchParams)
  // is fully server-rendered instead of bailing out to client-side rendering.
  await searchParams;

  const fallback = await getSwrFallback([endpoints.product.list, endpoints.category, endpoints.brand]);

  return (
    <>
      <JsonLd data={generateBreadcrumbSchema([{ name: "Home", path: "/" }, { name: "Shop", path: "/product" }])} />
      <SwrFallback fallback={fallback}>
        <ProductView />
      </SwrFallback>
    </>
  );
}
