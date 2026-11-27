import { notFound } from "next/navigation";

import {
  getBlogsServer,
  getBrandsServer,
  getCategoriesServer,
  getCatalogStats,
  getPagesServer,
  getServicesServer,
} from "@/api/catalog.server";
import { MIN_PRODUCTS_TO_INDEX } from "@/lib/seo/config";
import { renderUrlset, xmlResponse } from "@/lib/seo/sitemap";

export const dynamic = "force-dynamic";

// Lists ONLY canonical, indexable, public URLs. lastmod is emitted only where the API gives a
// trustworthy timestamp (products have none today - see backend notes), never faked.
const builders = {
  async "static.xml"() {
    const [services, pages] = await Promise.all([getServicesServer(), getPagesServer()]);
    return [
      { path: "/" },
      { path: "/product" },
      { path: "/category" },
      { path: "/blog" },
      { path: "/service" },
      { path: "/about-us" },
      { path: "/contact-us" },
      ...services.map((s) => ({ path: `/service/${s.slug}`, lastModified: s.updated_at })),
      ...pages.map((p) => ({ path: `/${p.slug}`, lastModified: p.updated_at })),
    ];
  },

  async "categories.xml"() {
    const [categories, { categoryCounts }] = await Promise.all([getCategoriesServer(), getCatalogStats()]);
    return categories
      .filter((c) => (categoryCounts.get(c.category_id) || 0) >= MIN_PRODUCTS_TO_INDEX)
      .map((c) => ({ path: `/category/${c.slug}`, images: [c.web_image] }));
  },

  async "brands.xml"() {
    const [brands, { brandCounts }] = await Promise.all([getBrandsServer(), getCatalogStats()]);
    return brands
      .filter((b) => (brandCounts.get(b.brand_id) || 0) >= MIN_PRODUCTS_TO_INDEX)
      .map((b) => ({ path: `/brand/${b.slug}`, lastModified: b.updated_at, images: [b.brand_image] }));
  },

  async "products.xml"() {
    const { products } = await getCatalogStats();
    return products.map((p) => ({ path: `/product/${p.slug}`, images: [p.featured_image] }));
  },

  async "blog.xml"() {
    const blogs = await getBlogsServer();
    return blogs.map((b) => ({
      path: `/blog/${b.slug}`,
      lastModified: b.updated_at || b.created_at,
      images: [b.featured_image],
    }));
  },
};

export async function GET(_request, { params }) {
  const { name } = await params;
  const build = builders[name];
  if (!build) notFound();
  return xmlResponse(renderUrlset(await build()));
}
