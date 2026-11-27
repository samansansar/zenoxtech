import { DEFAULT_OG_IMAGE, SEO_LOCALE, SITE_NAME_FALLBACK } from "./config";
import { absoluteUrl, descriptionSnippet, formatNpr, stripHtml, truncate } from "./text";

// ----------------------------------------------------------------------
// Core builder. Every page-type builder composes this so metadata stays consistent.
// ----------------------------------------------------------------------

export function generateCanonicalURL(path = "/") {
  return absoluteUrl(path);
}

/**
 * @param {object} o
 * @param {string} o.title            Title WITHOUT the site suffix (root layout template appends it).
 * @param {boolean} [o.absoluteTitle] Use the title verbatim (skips the template).
 * @param {string} o.description
 * @param {string} o.path             Canonical path, e.g. "/product/foo".
 * @param {string} [o.image]          Absolute or root-relative image URL.
 * @param {string} [o.imageAlt]
 * @param {"website"|"article"} [o.type]
 * @param {boolean} [o.noindex]       noindex,follow (links still pass equity).
 * @param {object} [o.article]        { publishedTime, modifiedTime, authors }
 */
export function generateSEOMetadata({
  title,
  absoluteTitle = false,
  description,
  path = "/",
  image,
  imageAlt,
  type = "website",
  noindex = false,
  siteName = SITE_NAME_FALLBACK,
  article,
  keywords,
} = {}) {
  const canonical = generateCanonicalURL(path);
  const cleanDescription = truncate(stripHtml(description || ""), 160) || undefined;
  const ogImage = absoluteUrl(image || DEFAULT_OG_IMAGE);
  const fullTitle = absoluteTitle ? title : `${title} | ${siteName}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description: cleanDescription,
    ...(keywords?.length ? { keywords } : {}),
    alternates: { canonical },
    robots: noindex
      ? { index: false, follow: true }
      : {
          index: true,
          follow: true,
          googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
        },
    openGraph: {
      type,
      url: canonical,
      siteName,
      locale: SEO_LOCALE,
      title: fullTitle,
      description: cleanDescription,
      images: [{ url: ogImage, alt: imageAlt || title }],
      ...(type === "article" && article
        ? {
            publishedTime: article.publishedTime,
            modifiedTime: article.modifiedTime,
            authors: article.authors,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: cleanDescription,
      images: [ogImage],
    },
  };
}

/** Utility/private pages: never indexed, links not followed. */
export function generateNoIndexMetadata(title) {
  return { title, robots: { index: false, follow: false, nocache: true } };
}

// ----------------------------------------------------------------------
// Products
// ----------------------------------------------------------------------

/** Readable short name: drops "| keyword | ..." tails and trailing parentheticals when long. */
export function shortProductName(name = "", max = 60) {
  let n = String(name).split(/\s[|–—]\s/)[0].replace(/\s+/g, " ").trim();
  if (n.length > max) n = n.replace(/\s*\([^)]*\)\s*$/, "").trim();
  if (n.length > max) {
    const cut = n.slice(0, max);
    n = cut.slice(0, Math.max(cut.lastIndexOf(" "), Math.floor(max * 0.6))).trim();
  }
  return n;
}

/** Mirrors the price the UI shows: flash price only when a flash sale is attached and actually lower. */
export function productPrice(product) {
  const regular = Number(product?.selling_price?.regularPrice ?? product?.price);
  const flash = Number(product?.selling_price?.flashSalePrice);
  const onFlashSale = product?.flash_sale_products?.length > 0 && Number.isFinite(flash) && flash < regular;
  const price = onFlashSale ? flash : regular;
  return Number.isFinite(price) && price > 0 ? { price, regular, onFlashSale } : null;
}

export function productPrimaryCategory(product) {
  const cats = product?.categories || [];
  return cats.find((c) => c.is_primary) || cats[0] || null;
}

/**
 * Backend SEO fields win if they ever exist (meta_title / meta_description - not in the API today);
 * otherwise everything is derived from real product data. No claims are invented.
 */
export function generateProductMetadata(product, { siteName = SITE_NAME_FALLBACK } = {}) {
  const name = shortProductName(product.name);
  const brand = product.brand?.brand_name;
  const price = productPrice(product);
  const specs = descriptionSnippet(product.description, 110);

  const title = product.meta_title || `${name} Price in Nepal`;

  const byBrand = brand && !name.toLowerCase().includes(brand.toLowerCase()) ? ` from ${brand}` : "";
  const lead = `Buy ${name}${byBrand} in Nepal${price ? ` for ${formatNpr(price.price)}` : ""}.`;
  const tail = product.is_out_of_stock ? "Currently out of stock." : `Order online at ${siteName}.`;
  const specSentence = specs ? (/[.!?…]$/.test(specs) ? specs : `${specs}.`) : "";

  return generateSEOMetadata({
    title,
    description: product.meta_description || [lead, specSentence, tail].filter(Boolean).join(" "),
    path: `/product/${product.slug}`,
    image: product.featured_image,
    imageAlt: product.name,
    siteName,
  });
}

// ----------------------------------------------------------------------
// Categories / Brands
// ----------------------------------------------------------------------

const pageSuffix = (page) => (page > 1 ? ` - Page ${page}` : "");

/** Facts-only copy derived from the live catalogue, so it is unique per category/brand. */
export function describeCatalogue({ label, total, brands = [], priceRange, subcategories = [] }) {
  const parts = [];
  if (total > 0) parts.push(`Shop ${total} ${label} product${total === 1 ? "" : "s"} online in Nepal at Zenox IT.`);
  if (brands.length) parts.push(`Brands available include ${brands.slice(0, 5).join(", ")}.`);
  if (priceRange && Number(priceRange.max) > 0) {
    parts.push(
      Number(priceRange.min) === Number(priceRange.max)
        ? `Priced at ${formatNpr(priceRange.min)}.`
        : `Prices range from ${formatNpr(priceRange.min)} to ${formatNpr(priceRange.max)}.`,
    );
  }
  if (subcategories.length) parts.push(`Browse by type: ${subcategories.slice(0, 5).map((s) => s.name).join(", ")}.`);
  return parts.join(" ");
}

export function generateCategoryMetadata(category, { page = 1, total = 0, description, siteName } = {}) {
  const name = category.name.replace(/\s+/g, " ").trim();
  const hasModifier = /price in nepal/i.test(name); // e.g. "CCTV price in Nepal" - don't repeat it
  return generateSEOMetadata({
    title: category.meta_title || `${name}${hasModifier ? "" : " Price in Nepal"} - Buy Online${pageSuffix(page)}`,
    description: category.meta_description || description || `Buy ${name} online in Nepal at Zenox IT.`,
    path: page > 1 ? `/category/${category.slug}?page=${page}` : `/category/${category.slug}`,
    image: category.web_image,
    imageAlt: `${name} category`,
    noindex: total < 1,
    siteName,
  });
}

export function generateBrandMetadata(brand, { page = 1, total = 0, description, siteName } = {}) {
  const name = brand.brand_name.replace(/\s+/g, " ").trim();
  return generateSEOMetadata({
    title: `${name} Products Price in Nepal - Buy Online${pageSuffix(page)}`,
    description: description || `Buy ${name} products online in Nepal at Zenox IT.`,
    path: page > 1 ? `/brand/${brand.slug}?page=${page}` : `/brand/${brand.slug}`,
    image: brand.brand_image,
    imageAlt: `${name} logo`,
    noindex: total < 1,
    siteName,
  });
}

// ----------------------------------------------------------------------
// Blog
// ----------------------------------------------------------------------

export function generateBlogMetadata(blog, { siteName } = {}) {
  return generateSEOMetadata({
    title: truncate(blog.meta_title || blog.title, 60),
    description: truncate(stripHtml(blog.meta_description || blog.description), 160),
    path: `/blog/${blog.slug}`,
    image: blog.featured_image,
    imageAlt: blog.title,
    type: "article",
    siteName,
    article: {
      publishedTime: blog.created_at,
      modifiedTime: blog.updated_at || blog.created_at,
      authors: blog.created_by ? [blog.created_by] : undefined,
    },
  });
}
