import { HomeView } from "@/sections/home/view";
import { SwrFallback } from "@/components/seo/swr-fallback";

import { getCategoriesServer, getSwrFallback, getVendorServer } from "@/api/catalog.server";
import { endpoints } from "@/api/endpoints";

import { SITE_NAME_FALLBACK } from "@/lib/seo/config";
import { JsonLd } from "@/lib/seo/json-ld";
import { generateSEOMetadata } from "@/lib/seo/metadata";
import { generateOrganizationSchema, generateWebSiteSchema } from "@/lib/seo/schema";

export const revalidate = 300;

// ----------------------------------------------------------------------

export async function generateMetadata() {
  const [vendor, categories] = await Promise.all([getVendorServer(), getCategoriesServer()]);
  const name = vendor?.vendor_name || SITE_NAME_FALLBACK;

  // Built from the live catalogue so the description tracks what the store really sells.
  const topCategories = categories
    .filter((c) => c.parentId == null && c.show_in_navbar !== false)
    .slice(0, 5)
    .map((c) => c.name.replace(/\s*price in nepal\s*/i, "").trim());

  const description = topCategories.length
    ? `Shop ${topCategories.join(", ")} and more online in Nepal at ${name}${vendor?.address ? `, ${vendor.address}` : ""}.`
    : `Shop electronics, gadgets and computer accessories online in Nepal at ${name}.`;

  return generateSEOMetadata({
    title: `${name} - Electronics, Gadgets & Computer Accessories in Nepal`,
    absoluteTitle: true,
    description,
    path: "/",
    siteName: name,
  });
}

export default async function Page() {
  const [vendor, fallback] = await Promise.all([
    getVendorServer(),
    getSwrFallback([
      endpoints.home.slider,
      endpoints.home.recentProducts,
      endpoints.home.categoryProducts,
      endpoints.home.flashSale,
      endpoints.category,
      endpoints.brand,
      endpoints.blog.list,
      endpoints.about,
    ]),
  ]);

  return (
    <>
      <JsonLd data={[generateOrganizationSchema(vendor), generateWebSiteSchema(vendor)]} />
      <SwrFallback fallback={fallback}>
        <HomeView />
      </SwrFallback>
    </>
  );
}
