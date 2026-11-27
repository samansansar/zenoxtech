import { notFound } from "next/navigation";

import { DynamicView } from "@/sections/dynamic/view";

import { getPageBySlug, getVendorServer } from "@/api/catalog.server";

import { SITE_NAME_FALLBACK } from "@/lib/seo/config";
import { JsonLd } from "@/lib/seo/json-ld";
import { generateSEOMetadata } from "@/lib/seo/metadata";
import { generateBreadcrumbSchema } from "@/lib/seo/schema";

export const revalidate = 300;

// ----------------------------------------------------------------------

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const [page, vendor] = await Promise.all([getPageBySlug(slug), getVendorServer()]);

  if (!page) return { title: "Page not found", robots: { index: false, follow: false } };

  return generateSEOMetadata({
    title: page.title || page.name || slug,
    description: page.meta_description || page.description || page.content,
    path: `/${slug}`,
    image: page.image || page.featured_image,
    siteName: vendor?.vendor_name || SITE_NAME_FALLBACK,
  });
}

export default async function Page({ params }) {
  const { slug } = await params;

  // The API answers 200 with an empty list for unknown slugs; treat that as a real 404
  // (previously this rendered an empty shell with HTTP 200 - a soft 404).
  const page = await getPageBySlug(slug);
  if (!page) notFound();

  return (
    <>
      <JsonLd
        data={generateBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: page.title || page.name || slug, path: `/${slug}` },
        ])}
      />
      <DynamicView content={page} />
    </>
  );
}
