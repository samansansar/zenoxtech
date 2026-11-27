import { DEFAULT_OG_IMAGE, SEO_CURRENCY, SITE_NAME_FALLBACK, SITE_URL } from "./config";
import { productPrice, productPrimaryCategory } from "./metadata";
import { absoluteUrl, descriptionSnippet, safeDate, stripHtml, truncate } from "./text";

// Every builder returns plain objects or `undefined`; nothing here invents data.

const prune = (obj) => JSON.parse(JSON.stringify(obj)); // drops undefined

export function generateBreadcrumbSchema(items = []) {
  const crumbs = items.filter((i) => i?.name && i?.path);
  if (crumbs.length < 2) return undefined;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  };
}

/** Organization + local store details taken from vendor-details. Hours/ratings are NOT fabricated. */
export function generateOrganizationSchema(vendor, { sameAs = [] } = {}) {
  const name = vendor?.vendor_name || SITE_NAME_FALLBACK;
  const [street, locality, country] = String(vendor?.address || "").split(",").map((s) => s.trim());
  return prune({
    "@context": "https://schema.org",
    "@type": vendor?.address ? ["Organization", "ElectronicsStore"] : "Organization",
    "@id": `${SITE_URL}/#organization`,
    name,
    url: SITE_URL,
    logo: vendor?.logo || absoluteUrl(DEFAULT_OG_IMAGE),
    image: vendor?.logo || undefined,
    telephone: vendor?.contact_info || undefined,
    address: vendor?.address
      ? {
          "@type": "PostalAddress",
          streetAddress: street || undefined,
          addressLocality: locality || undefined,
          addressCountry: "NP",
        }
      : undefined,
    sameAs: sameAs.length ? sameAs : undefined,
  });
}

export function generateWebSiteSchema(vendor) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: vendor?.vendor_name || SITE_NAME_FALLBACK,
    inLanguage: "en",
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/product?name={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

/**
 * @param {object} product  API product
 * @param {object} [reviews] { items } real review rows; AggregateRating only when they exist.
 */
export function generateProductSchema(product, { reviews = [] } = {}) {
  const url = absoluteUrl(`/product/${product.slug}`);
  const price = productPrice(product);
  const images = [product.featured_image, ...(product.product_galleries || []).map((g) => g.image)]
    .filter(Boolean)
    .filter((v, i, a) => a.indexOf(v) === i)
    .slice(0, 6);

  const rated = reviews.filter((r) => Number(r?.rating) > 0);
  const aggregate = rated.length
    ? {
        "@type": "AggregateRating",
        ratingValue: Number((rated.reduce((s, r) => s + Number(r.rating), 0) / rated.length).toFixed(2)),
        reviewCount: rated.length,
      }
    : undefined;

  return prune({
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: product.name,
    url,
    description: descriptionSnippet(product.description, 500) || undefined,
    image: images.length ? images : undefined,
    sku: product.sku ? String(product.sku) : String(product.product_id),
    brand: product.brand?.brand_name ? { "@type": "Brand", name: product.brand.brand_name } : undefined,
    category: productPrimaryCategory(product)?.category_name,
    offers: price
      ? {
          "@type": "Offer",
          url,
          priceCurrency: SEO_CURRENCY,
          price: price.price.toFixed(2),
          itemCondition: "https://schema.org/NewCondition",
          availability: product.is_out_of_stock ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
          seller: { "@id": `${SITE_URL}/#organization` },
        }
      : undefined,
    aggregateRating: aggregate,
  });
}

export function generateCollectionPageSchema({ name, description, path, image, products = [] }) {
  const url = absoluteUrl(path);
  return prune({
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    name,
    description: description || undefined,
    url,
    image: image || undefined,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    mainEntity: products.length
      ? {
          "@type": "ItemList",
          numberOfItems: products.length,
          itemListElement: products.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: absoluteUrl(`/product/${p.slug}`),
            name: p.name,
          })),
        }
      : undefined,
  });
}

export function generateBrandSchema(brand) {
  return prune({
    "@context": "https://schema.org",
    "@type": "Brand",
    name: brand.brand_name,
    url: absoluteUrl(`/brand/${brand.slug}`),
    logo: brand.brand_image || undefined,
  });
}

export function generateArticleSchema(blog, { siteName = SITE_NAME_FALLBACK, logo } = {}) {
  const url = absoluteUrl(`/blog/${blog.slug}`);
  return prune({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: truncate(blog.title, 110),
    description: truncate(stripHtml(blog.description), 300) || undefined,
    image: blog.featured_image ? [blog.featured_image] : undefined,
    datePublished: safeDate(blog.created_at)?.toISOString(),
    dateModified: (safeDate(blog.updated_at) || safeDate(blog.created_at))?.toISOString(),
    author: blog.created_by
      ? { "@type": blog.created_by === siteName ? "Organization" : "Person", name: blog.created_by }
      : { "@type": "Organization", name: siteName },
    publisher: { "@type": "Organization", name: siteName, logo: logo ? { "@type": "ImageObject", url: logo } : undefined },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
  });
}
