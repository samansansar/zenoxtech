// Pure helpers (usable in server AND client components) that derive stable URL slugs for
// categories and brands. The Laravel API currently returns NO slug for either, so slugs are
// derived from the name. Collisions get the numeric id appended, with the lowest id keeping the
// clean slug, so URLs stay deterministic. TODO(backend): expose real `slug` columns.

import { slugify } from "./text";

function assign(items, getId, getName) {
  const sorted = [...items].sort((a, b) => getId(a) - getId(b));
  const used = new Set();
  const byId = new Map();
  for (const item of sorted) {
    const base = slugify(getName(item)) || `item-${getId(item)}`;
    const slug = used.has(base) ? `${base}-${getId(item)}` : base;
    used.add(slug);
    byId.set(getId(item), slug);
  }
  return byId;
}

export function flattenCategories(tree = [], parent = null, out = []) {
  for (const c of tree || []) {
    out.push({ ...c, parent });
    if (c.subCategories?.length) flattenCategories(c.subCategories, c, out);
  }
  return out;
}

/** Returns flat list of categories each with `slug`, `parentId` and `path` (ancestors). */
export function indexCategories(tree = []) {
  const flat = flattenCategories(tree).filter((c) => c.status !== false);
  const slugs = assign(flat, (c) => c.category_id, (c) => c.name);
  const byId = new Map(flat.map((c) => [c.category_id, c]));
  return flat.map((c) => {
    const path = [];
    let p = c.parent;
    while (p) {
      path.unshift({ category_id: p.category_id, name: p.name, slug: slugs.get(p.category_id) });
      p = byId.get(p.category_id)?.parent ?? null;
    }
    const { parent, ...rest } = c;
    return { ...rest, slug: slugs.get(c.category_id), parentId: parent?.category_id ?? null, path };
  });
}

export function indexBrands(brands = []) {
  const active = (brands || []).filter((b) => b.status === undefined || Number(b.status) === 1 || b.status === true);
  const slugs = assign(active, (b) => b.brand_id, (b) => b.brand_name);
  return active.map((b) => ({ ...b, slug: slugs.get(b.brand_id) }));
}

export const categoryHref = (c) => (c?.slug ? `/category/${c.slug}` : "/category");
export const brandHref = (b) => (b?.slug ? `/brand/${b.slug}` : "/product");

export function findCategoryHrefById(tree, id) {
  const hit = indexCategories(tree).find((c) => String(c.category_id) === String(id));
  return hit ? categoryHref(hit) : null;
}
