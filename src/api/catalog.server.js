import { cache } from "react";

import { endpoints } from "./endpoints";

import { fetcher } from "@/lib/axios-server";

import { PRODUCTS_PER_PAGE } from "@/lib/seo/config";
import { indexBrands, indexCategories } from "@/lib/seo/slugs";

// Server-only data access used by SEO surfaces (metadata, pages, sitemaps).
// Axios responses are not covered by Next's fetch cache, so a small TTL memo keeps the
// slow-changing taxonomy (categories/brands/vendor) from being re-fetched on every request.

const memo = new Map();

async function ttl(key, ms, loader) {
  const hit = memo.get(key);
  if (hit && hit.expires > Date.now()) return hit.value;
  const value = await loader();
  memo.set(key, { value, expires: Date.now() + ms });
  return value;
}

/** True when the API answered with a client error (missing resource) rather than failing. */
function isMissing(error) {
  if (!error || typeof error !== "object") return false;
  const status = Number(error.status ?? error.statusCode);
  return error.success === false && status >= 400 && status < 500;
}

// ----------------------------------------------------------------------

export const getVendorServer = cache(async () => {
  try {
    return await ttl("vendor", 5 * 60_000, async () => {
      const res = await fetcher(endpoints.vendor);
      return res?.data?.[0] ?? null;
    });
  } catch (error) {
    console.error("[seo] vendor fetch failed", error?.message || error);
    return null;
  }
});

export const getCategoriesServer = cache(async () => {
  try {
    return await ttl("categories", 5 * 60_000, async () => {
      const res = await fetcher(endpoints.category);
      return indexCategories(res?.data || []);
    });
  } catch (error) {
    console.error("[seo] categories fetch failed", error?.message || error);
    return [];
  }
});

export const getBrandsServer = cache(async () => {
  try {
    return await ttl("brands", 5 * 60_000, async () => {
      const res = await fetcher(endpoints.brand);
      return indexBrands(res?.data || []);
    });
  } catch (error) {
    console.error("[seo] brands fetch failed", error?.message || error);
    return [];
  }
});

export const getCategoryBySlug = cache(async (slug) => {
  const all = await getCategoriesServer();
  return all.find((c) => c.slug === slug) ?? null;
});

export const getBrandBySlug = cache(async (slug) => {
  const all = await getBrandsServer();
  return all.find((b) => b.slug === slug) ?? null;
});

// ----------------------------------------------------------------------

/**
 * Paged product listing. Returns { products, pagination } and never throws.
 * `filters` uses the real API params: category_id, brand_id, search, sort_by, sort_order.
 */
export const fetchProductsPage = cache(async (filtersKey, page = 1, perPage = PRODUCTS_PER_PAGE) => {
  const params = new URLSearchParams(filtersKey || "");
  params.set("page", String(page));
  params.set("per_page", String(perPage));
  try {
    const res = await fetcher(`${endpoints.product.list}?${params.toString()}`);
    return {
      products: res?.data?.data || [],
      pagination: res?.data?.pagination || null,
      filterValues: res?.data?.filter_values || null,
      ok: true,
    };
  } catch (error) {
    console.error("[seo] product list fetch failed", error?.message || error);
    return { products: [], pagination: null, filterValues: null, ok: false };
  }
});

/** Walk every page (API caps per_page at 100). Used by sitemaps + taxonomy statistics. */
export const getAllProductsServer = cache(async () => {
  try {
    return await ttl("all-products", 5 * 60_000, async () => {
      const all = [];
      let page = 1;
      let last = 1;
      do {
        const res = await fetcher(`${endpoints.product.list}?per_page=100&page=${page}`);
        all.push(...(res?.data?.data || []));
        last = res?.data?.pagination?.last_page || 1;
        page += 1;
      } while (page <= last && page <= 200);
      return all.filter((p) => p?.slug && p.is_active !== false);
    });
  } catch (error) {
    console.error("[seo] all products fetch failed", error?.message || error);
    return [];
  }
});

/** Product by slug. Returns null ONLY for a genuine "not found"; rethrows transient failures. */
export const getProductBySlug = cache(async (slug) => {
  try {
    const res = await fetcher(endpoints.product.details(slug));
    const product = res?.data;
    if (!product || Array.isArray(product) || !product.product_id || product.is_active === false) return null;
    return product;
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
});

export const getRelatedProductsServer = cache(async (slug) => {
  try {
    const res = await fetcher(endpoints.product.relatedProducts(slug));
    return res?.data || [];
  } catch (error) {
    return [];
  }
});

export const getProductReviewsServer = cache(async (productId) => {
  try {
    const res = await fetcher(endpoints.product.getReviews(productId));
    return Array.isArray(res?.data) ? res.data : [];
  } catch (error) {
    return [];
  }
});

// ----------------------------------------------------------------------

export const getBlogsServer = cache(async () => {
  try {
    return await ttl("blogs", 5 * 60_000, async () => {
      const res = await fetcher(endpoints.blog.list);
      return (res?.data || []).filter((b) => b?.slug && b.is_active !== 0 && b.is_active !== false);
    });
  } catch (error) {
    console.error("[seo] blogs fetch failed", error?.message || error);
    return [];
  }
});

export const getBlogBySlug = cache(async (slug) => {
  try {
    const res = await fetcher(endpoints.blog.details(slug));
    const blog = res?.data?.[0] || null;
    return blog && blog.is_active !== 0 && blog.is_active !== false ? blog : null;
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
});

export const getPageBySlug = cache(async (slug) => {
  try {
    const res = await fetcher(endpoints.app.getPageDetails(slug));
    return res?.data?.[0] || null;
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
});

// ----------------------------------------------------------------------

/**
 * Product counts per category (including ancestors) and per brand, derived from the live catalogue.
 * Drives "is this listing page thin?" decisions for indexing and sitemap inclusion.
 */
export const getCatalogStats = cache(async () => {
  const [products, categories] = await Promise.all([getAllProductsServer(), getCategoriesServer()]);
  const byId = new Map(categories.map((c) => [c.category_id, c]));
  const categoryCounts = new Map();
  const brandCounts = new Map();

  for (const product of products) {
    const seen = new Set();
    for (const cat of product.categories || []) {
      let node = byId.get(cat.category_id);
      if (!node && cat.category_id != null) seen.add(cat.category_id);
      while (node) {
        seen.add(node.category_id);
        node = node.parentId != null ? byId.get(node.parentId) : null;
      }
    }
    seen.forEach((id) => categoryCounts.set(id, (categoryCounts.get(id) || 0) + 1));
    const brandId = product.brand?.brand_id;
    if (brandId != null) brandCounts.set(brandId, (brandCounts.get(brandId) || 0) + 1);
  }

  return { products, categoryCounts, brandCounts };
});

export const getServicesServer = cache(async () => {
  try {
    return await ttl("services", 5 * 60_000, async () => {
      const res = await fetcher(endpoints.service.list);
      return (res?.data || []).filter((s) => s?.slug && s.is_active !== false);
    });
  } catch (error) {
    return [];
  }
});

export const getPagesServer = cache(async () => {
  try {
    const res = await fetcher(endpoints.app.getPages);
    return (res?.data || []).filter((p) => p?.slug);
  } catch (error) {
    return [];
  }
});

/** Fetches raw endpoint bodies keyed by endpoint, skipping failures. Used to seed SWR on the client. */
export async function getSwrFallback(keys = []) {
  const entries = await Promise.all(
    keys.map(async (key) => {
      try {
        return [key, await fetcher(key)];
      } catch (error) {
        return null;
      }
    }),
  );
  return Object.fromEntries(entries.filter(Boolean));
}

// ----------------------------------------------------------------------

/** min/max selling price + distinct brand names over a product set (real data, not the API's global filter range). */
export function summariseProducts(products = []) {
  const prices = products
    .map((p) => Number(p?.selling_price?.flashSalePrice ?? p?.selling_price?.regularPrice ?? p?.price))
    .filter((n) => Number.isFinite(n) && n > 0);
  const brands = [...new Set(products.map((p) => p.brand?.brand_name?.replace(/\s+/g, " ").trim()).filter(Boolean))];
  return {
    total: products.length,
    brands,
    priceRange: prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : null,
  };
}

export async function getProductsInCategory(category) {
  const [{ products }, categories] = await Promise.all([getCatalogStats(), getCategoriesServer()]);
  const ids = new Set([category.category_id]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const c of categories) {
      if (c.parentId != null && ids.has(c.parentId) && !ids.has(c.category_id)) {
        ids.add(c.category_id);
        grew = true;
      }
    }
  }
  return products.filter((p) => (p.categories || []).some((c) => ids.has(c.category_id)));
}

export async function getProductsOfBrand(brand) {
  const { products } = await getCatalogStats();
  return products.filter((p) => p.brand?.brand_id === brand.brand_id);
}
