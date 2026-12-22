import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";

import { BlogDetailsView } from "@/sections/blog/view";
import { SwrFallback } from "@/components/seo/swr-fallback";

import {
  getBlogBySlug,
  getBlogsServer,
  getCatalogStats,
  getCategoriesServer,
  getVendorServer,
} from "@/api/catalog.server";

import { SITE_NAME_FALLBACK } from "@/lib/seo/config";
import { JsonLd } from "@/lib/seo/json-ld";
import { generateBlogMetadata } from "@/lib/seo/metadata";
import { generateArticleSchema, generateBreadcrumbSchema } from "@/lib/seo/schema";
import { categoryHref } from "@/lib/seo/slugs";

export const revalidate = 300;

// ----------------------------------------------------------------------

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const [blog, vendor] = await Promise.all([getBlogBySlug(slug), getVendorServer()]);
  if (!blog) return { title: "Article not found", robots: { index: false, follow: false } };

  return generateBlogMetadata(blog, { siteName: vendor?.vendor_name || SITE_NAME_FALLBACK });
}

export default async function Page({ params }) {
  const { slug } = await params;

  const [blog, vendor, blogs, categories, { categoryCounts }] = await Promise.all([
    getBlogBySlug(slug),
    getVendorServer(),
    getBlogsServer(),
    getCategoriesServer(),
    getCatalogStats(),
  ]);
  if (!blog) notFound();
  if (blog.slug && blog.slug !== slug) permanentRedirect(`/blog/${blog.slug}`);

  const siteName = vendor?.vendor_name || SITE_NAME_FALLBACK;

  // Commercial internal links: top-level categories that actually have products.
  const shopLinks = categories
    .filter((c) => c.parentId == null && (categoryCounts.get(c.category_id) || 0) > 0)
    .slice(0, 8);

  return (
    <>
      <JsonLd
        data={[
          generateArticleSchema(blog, { siteName, logo: vendor?.logo }),
          generateBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: blog.title, path: `/blog/${blog.slug}` },
          ]),
        ]}
      />

      <SwrFallback fallback={{ [`blog/${slug}`]: { data: [blog] }, blogs: { data: blogs } }}>
        <BlogDetailsView slug={slug} />
      </SwrFallback>

      {shopLinks.length > 0 && (
        
        <nav aria-label="Shop our categories" className="container mx-auto px-4 pb-10">
          <h2 className="mb-2 text-base font-bold md:text-lg">Shop our categories</h2>
          <ul className="flex flex-wrap gap-2">
            {shopLinks.map((c) => (
              <li key={c.category_id}>
                <Link href={categoryHref(c)} className="inline-flex min-h-11 items-center rounded-full border border-gray-300 px-4 text-sm text-gray-700 hover:bg-gray-50">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
