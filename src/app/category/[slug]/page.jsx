import { notFound, permanentRedirect } from "next/navigation";

import {
  fetchProductsPage,
  getBrandsServer,
  getCatalogStats,
  getCategoriesServer,
  getCategoryBySlug,
  getProductsInCategory,
  getVendorServer,
  summariseProducts,
} from "@/api/catalog.server";
import { CatalogListing, parsePage } from "@/sections/catalog/catalog-listing";

import { SITE_NAME_FALLBACK } from "@/lib/seo/config";
import { describeCatalogue, generateCategoryMetadata } from "@/lib/seo/metadata";
import { generateBreadcrumbSchema, generateCollectionPageSchema } from "@/lib/seo/schema";
import { brandHref, categoryHref } from "@/lib/seo/slugs";

// ----------------------------------------------------------------------

async function loadCategory(slug, rawPage) {
  const category = await getCategoryBySlug(slug);
  if (!category) return null;

  const { page, valid } = parsePage(rawPage);
  const listing = await fetchProductsPage(`category_id=${category.category_id}`, valid ? page : 1);

  const total = listing.pagination?.total ?? listing.products.length;
  const facts = summariseProducts(await getProductsInCategory(category));
  const children = (await getCategoriesServer()).filter((c) => c.parentId === category.category_id);

  const description = describeCatalogue({
    label: category.name,
    total: facts.total || total,
    brands: facts.brands,
    priceRange: facts.priceRange,
    subcategories: children,
  });

  return { category, page, valid, listing, total, description, children };
}

export async function generateMetadata({ params, searchParams }) {
  const { slug } = await params;
  const { page: rawPage } = await searchParams;
  const [data, vendor] = await Promise.all([loadCategory(slug, rawPage), getVendorServer()]);
  if (!data) return { title: "Category not found", robots: { index: false, follow: false } };

  return generateCategoryMetadata(data.category, {
    page: data.page,
    total: data.listing.ok ? data.total : 0, // API failure or empty category => noindex, never an empty indexed page
    description: data.description,
    siteName: vendor?.vendor_name || SITE_NAME_FALLBACK,
  });
}

export default async function Page({ params, searchParams }) {
  const { slug } = await params;
  const { page: rawPage } = await searchParams;

  const data = await loadCategory(slug, rawPage);
  if (!data) notFound();

  const { category, page, valid, listing, description, children } = data;

  // ?page=abc, ?page=0 and ?page=1 are duplicates of the clean URL.
  if (rawPage !== undefined && (!valid || page === 1)) permanentRedirect(categoryHref(category));
  if (!listing.ok) throw new Error(`Product listing unavailable for category ${slug}`);
  if (page > 1 && !listing.products.length) notFound();

  const [allCategories, brands, { categoryCounts }] = await Promise.all([
    getCategoriesServer(),
    getBrandsServer(),
    getCatalogStats(),
  ]);

  const basePath = categoryHref(category);
  const hasModifier = /price in nepal/i.test(category.name);
  const heading = hasModifier ? category.name : `${category.name} in Nepal`;

  const trail = [...category.path, category].map((c) => ({ name: c.name, path: categoryHref(c) }));

  const brandIds = [...new Set(listing.products.map((p) => p.brand?.brand_id).filter(Boolean))];
  const brandLinks = brandIds
    .map((id) => brands.find((b) => b.brand_id === id))
    .filter(Boolean)
    .map((b) => ({ name: b.brand_name, href: brandHref(b) }));

  const hasProducts = (c) => (categoryCounts.get(c.category_id) || 0) > 0;
  const siblings = allCategories
    .filter((c) => c.parentId === category.parentId && c.category_id !== category.category_id && hasProducts(c))
    .slice(0, 12)
    .map((c) => ({ name: c.name, href: categoryHref(c) }));

  return (
    <CatalogListing
      heading={heading}
      intro={description}
      image={category.web_image}
      imageAlt={`${category.name} category`}
      breadcrumbs={[
        { name: "Home", href: "/" },
        { name: "Categories", href: "/category" },
        ...trail.slice(0, -1).map((t) => ({ name: t.name, href: t.path })),
        { name: category.name },
      ]}
      basePath={basePath}
      products={listing.products}
      pagination={listing.pagination}
      page={page}
      chipSections={[
        {
          title: `${category.name} subcategories`,
          position: "top",
          links: children.filter(hasProducts).map((c) => ({ name: c.name, href: categoryHref(c) })),
        },
        { title: `Shop ${category.name} by brand`, links: brandLinks },
        { title: "Related categories", links: siblings },
      ]}
      schema={[
        generateBreadcrumbSchema([{ name: "Home", path: "/" }, { name: "Categories", path: "/category" }, ...trail]),
        generateCollectionPageSchema({
          name: heading,
          description,
          path: page > 1 ? `${basePath}?page=${page}` : basePath,
          image: category.web_image,
          products: listing.products,
        }),
      ]}
    />
  );
}
