// Central SEO constants. Single source of truth for the canonical origin.

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || "https://zenoxtech.com").replace(/\/+$/, "");

export const SITE_NAME_FALLBACK = "Zenox IT";

export const SEO_LOCALE = "en_US";

export const SEO_COUNTRY_LABEL = "Nepal";

export const SEO_CURRENCY = "NPR";

// Existing logo asset shipped in /public (the old "/og-image.png" did not exist).
export const DEFAULT_OG_IMAGE = "/logo/logo-full.png";

export const PRODUCTS_PER_PAGE = 20;

// A category/brand needs at least this many products to be indexable (thin-page guard).
export const MIN_PRODUCTS_TO_INDEX = 1;
