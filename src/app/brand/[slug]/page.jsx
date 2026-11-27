import { notFound, permanentRedirect } from "next/navigation";

import {
  fetchProductsPage,
  getBrandBySlug,
  getBrandsServer,
  getCategoriesServer,
  getProductsOfBrand,
  getVendorServer,
  summariseProducts,
} from "@/api/catalog.server";
import { CatalogListing, parsePage } from "@/sections/catalog/catalog-listing";

import { SITE_NAME_FALLBACK } from "@/lib/seo/config";
import { describeCatalogue, generateBrandMetadata } from "@/lib/seo/metadata";
import { generateBrandSchema, generateBreadcrumbSchema, generateCollectionPageSchema } from "@/lib/seo/schema";
import { brandHref, categoryHref } from "@/lib/seo/slugs";

// ----------------------------------------------------------------------

async function loadBrand(slug, rawPage) {
  const brand = await getBrandBySlug(slug);
  if (!brand) return null;

  const { page, valid } = parsePage(rawPage);
  const listing = await fetchProductsPage(`brand_id=${brand.brand_id}`, valid ? page : 1);
  const total = listing.pagination?.total ?? listing.products.length;

  const brandProducts = await getProductsOfBrand(brand);
  const facts = summariseProducts(brandProducts);
  const categoryNames = [
    ...new Set(brandProducts.flatMap((p) => (p.categories || []).map((c) => c.category_name)).filter(Boolean)),
  ];
  const base = describeCatalogue({
    label: brand.brand_name.replace(/\s+/g, " ").trim(),
    total: facts.total || total,
    priceRange: facts.priceRange,
  });
  const description = categoryNames.length
    ? `${base} Categories include ${categoryNames.slice(0, 5).join(", ")}.`
    : base;

  return { brand, page, valid, listing, total, description };
}

export async function generateMetadata({ params, searchParams }) {
  const { slug } = await params;
  const { page: rawPage } = await searchParams;
  const [data, vendor] = await Promise.all([loadBrand(slug, rawPage), getVendorServer()]);
  if (!data) return { title: "Brand not found", robots: { index: false, follow: false } };

  return generateBrandMetadata(data.brand, {
    page: data.page,
    total: data.listing.ok ? data.total : 0,
    description: data.description,
    siteName: vendor?.vendor_name || SITE_NAME_FALLBACK,
  });
}

export default async function Page({ params, searchParams }) {
  const { slug } = await params;
  const { page: rawPage } = await searchParams;

  const data = await loadBrand(slug, rawPage);
  if (!data) notFound();

  const { brand, page, valid, listing, description } = data;

  if (rawPage !== undefined && (!valid || page === 1)) permanentRedirect(brandHref(brand));
  if (!listing.ok) throw new Error(`Product listing unavailable for brand ${slug}`);
  if (page > 1 && !listing.products.length) notFound();

  const [categories, brands] = await Promise.all([getCategoriesServer(), getBrandsServer()]);
  const basePath = brandHref(brand);
  const brandName = brand.brand_name.replace(/\s+/g, " ").trim();
  const heading = `${brandName} Products in Nepal`;

  const categoryLinks = [
    ...new Map(listing.products.flatMap((p) => p.categories || []).map((c) => [c.category_id, c])).values(),
  ]
    .map((c) => categories.find((x) => x.category_id === c.category_id))
    .filter(Boolean)
    .map((c) => ({ name: c.name, href: categoryHref(c) }));

  const otherBrands = brands
    .filter((b) => b.brand_id !== brand.brand_id)
    .slice(0, 12)
    .map((b) => ({ name: b.brand_name, href: brandHref(b) }));

  return (
    <CatalogListing
      heading={heading}
      intro={description}
      image={brand.brand_image}
      imageAlt={`${brandName} logo`}
      breadcrumbs={[{ name: "Home", href: "/" }, { name: "Brands", href: "/brand" }, { name: brandName }]}
      basePath={basePath}
      products={listing.products}
      pagination={listing.pagination}
      page={page}
      chipSections={[
        { title: `${brandName} categories`, position: "top", links: categoryLinks },
        { title: "Other brands", links: otherBrands },
      ]}
      schema={[
        generateBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Brands", path: "/brand" },
          { name: brandName, path: basePath },
        ]),
        generateBrandSchema(brand),
        generateCollectionPageSchema({
          name: heading,
          description,
          path: page > 1 ? `${basePath}?page=${page}` : basePath,
          image: brand.brand_image,
          products: listing.products,
        }),
      ]}
    />
  );
}
