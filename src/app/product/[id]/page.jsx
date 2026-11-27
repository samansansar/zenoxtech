import { notFound, permanentRedirect } from "next/navigation";

import { ProductDetailsView } from "@/sections/product/view";

import {
  getCategoriesServer,
  getProductBySlug,
  getProductReviewsServer,
  getRelatedProductsServer,
  getVendorServer,
} from "@/api/catalog.server";

import { SITE_NAME_FALLBACK } from "@/lib/seo/config";
import { JsonLd } from "@/lib/seo/json-ld";
import { generateProductMetadata, productPrimaryCategory } from "@/lib/seo/metadata";
import { generateBreadcrumbSchema, generateProductSchema } from "@/lib/seo/schema";
import { categoryHref } from "@/lib/seo/slugs";

// Product price/stock must never be stale for long: regenerate at most once a minute.
export const revalidate = 60;

// ----------------------------------------------------------------------

export async function generateMetadata({ params }) {
  const { id } = await params;
  const [product, vendor] = await Promise.all([getProductBySlug(id), getVendorServer()]);

  // Missing/inactive product: the page itself returns a real 404; keep it out of the index.
  if (!product) return { title: "Product not found", robots: { index: false, follow: false } };

  return generateProductMetadata(product, { siteName: vendor?.vendor_name || SITE_NAME_FALLBACK });
}

export default async function Page({ params }) {
  const { id } = await params;

  const product = await getProductBySlug(id);
  if (!product) notFound();

  // One URL per product: redirect case/alias variants to the canonical slug.
  if (product.slug && product.slug !== id) permanentRedirect(`/product/${product.slug}`);

  const [relatedProducts, reviews, categories] = await Promise.all([
    getRelatedProductsServer(id),
    getProductReviewsServer(product.product_id),
    getCategoriesServer(),
  ]);

  const primary = productPrimaryCategory(product);
  const category = primary ? categories.find((c) => c.category_id === primary.category_id) : null;
  const trail = category ? [...category.path, category].map((c) => ({ name: c.name, path: categoryHref(c) })) : [];

  const schema = [
    generateProductSchema(product, { reviews }),
    generateBreadcrumbSchema([
      { name: "Home", path: "/" },
      ...trail,
      { name: product.name, path: `/product/${product.slug}` },
    ]),
  ];

  return (
    <>
      <JsonLd data={schema} />
      <ProductDetailsView
        product={product}
        relatedProducts={relatedProducts}
        categoryTrail={trail.map((t) => ({ name: t.name, href: t.path }))}
      />
    </>
  );
}
