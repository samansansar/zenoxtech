import Link from "next/link";

import { CustomBreadcrumbs } from "@/components/custom-breadcrumbs";
import { getBrandsServer, getCatalogStats, getVendorServer } from "@/api/catalog.server";

import { SITE_NAME_FALLBACK } from "@/lib/seo/config";
import { JsonLd } from "@/lib/seo/json-ld";
import { generateSEOMetadata } from "@/lib/seo/metadata";
import { generateBreadcrumbSchema } from "@/lib/seo/schema";
import { brandHref } from "@/lib/seo/slugs";

export async function generateMetadata() {
  const [brands, vendor] = await Promise.all([getBrandsServer(), getVendorServer()]);
  const names = brands.slice(0, 5).map((b) => b.brand_name).join(", ");
  return generateSEOMetadata({
    title: "Shop by Brand in Nepal",
    description: `Browse electronics and computer accessories by brand in Nepal${names ? `, including ${names}` : ""}.`,
    path: "/brand",
    siteName: vendor?.vendor_name || SITE_NAME_FALLBACK,
  });
}

export default async function Page() {
  const [brands, { brandCounts }] = await Promise.all([getBrandsServer(), getCatalogStats()]);
  const listed = brands.filter((b) => (brandCounts.get(b.brand_id) || 0) > 0);

  return (
    <div className="container mx-auto mb-10 px-4 py-2 lg:py-6">
      <JsonLd data={generateBreadcrumbSchema([{ name: "Home", path: "/" }, { name: "Brands", path: "/brand" }])} />
      <CustomBreadcrumbs links={[{ name: "Home", href: "/" }, { name: "Brands" }]} className="mb-0" />
      <h1 className="my-3 text-lg font-extrabold md:text-2xl">Shop by Brand in Nepal</h1>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {listed.map((b) => (
          <li key={b.brand_id}>
            <Link href={brandHref(b)} className="flex h-28 flex-col items-center justify-center gap-2 rounded-xl border p-3 text-center hover:shadow-md">
              {b.brand_image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={b.brand_image} alt={`${b.brand_name} logo`} width={96} height={48} loading="lazy" className="max-h-12 w-auto object-contain" />
              )}
              <span className="text-sm font-semibold">{b.brand_name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
