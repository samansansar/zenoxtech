import { SITE_URL } from "./config";

const ENTITIES = { "&nbsp;": " ", "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&rsquo;": "’", "&lsquo;": "‘" };

export function stripHtml(input) {
  if (!input || typeof input !== "string") return "";
  return input
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/(p|li|div|h[1-6]|br|tr)>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, (m) => ENTITIES[m.toLowerCase()] ?? " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Truncate on a word boundary, adding an ellipsis only when something was cut. */
export function truncate(text, max) {
  const t = (text || "").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:|\-–]+$/, "")}…`;
}

export function slugify(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Build an absolute URL on the canonical origin. Passes through already-absolute URLs. */
export function absoluteUrl(path = "/") {
  if (/^https?:\/\//i.test(path)) return path;
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${p === "/" ? "" : p}` || SITE_URL;
}

export function formatNpr(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "";
  return `Rs. ${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

export function safeDate(value) {
  if (!value) return undefined;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

/**
 * Short, readable spec/description snippet for meta descriptions. Prefers <li> items
 * (typical for specs) joined with "; ", falls back to stripped text.
 */
export function descriptionSnippet(html, max = 110) {
  if (!html || typeof html !== "string") return "";
  const items = [...html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map((m) => stripHtml(m[1])).filter(Boolean);
  const text = items.length ? items.join("; ") : stripHtml(html);
  return truncate(text.replace(/^specifications?:?\s*/i, ""), max);
}
