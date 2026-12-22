import Link from "next/link";

import { CustomBreadcrumbs } from "@/components/custom-breadcrumbs";
import { ProductItem } from "@/sections/product/product-item";

import { JsonLd } from "@/lib/seo/json-ld";

// Server-rendered listing shell shared by /category/[slug] and /brand/[slug].
// Everything here is plain HTML in the first response: H1, intro, product links, pagination links.

export function parsePage(raw) {
  if (raw === undefined) return { page: 1, valid: true };
  const n = Number(Array.isArray(raw) ? raw[0] : raw);
  return Number.isInteger(n) && n >= 1 ? { page: n, valid: true } : { page: 1, valid: false };
}

function pageHref(basePath, n) {
  return n <= 1 ? basePath : `${basePath}?page=${n}`;
}

function Pagination({ basePath, page, lastPage }) {
  if (!lastPage || lastPage <= 1) return null;
  const wanted = new Set([1, lastPage, page - 1, page, page + 1].filter((n) => n >= 1 && n <= lastPage));
  const sorted = [...wanted].sort((a, b) => a - b);

  return (
    <nav aria-label="Pagination" className="mt-6 flex flex-wrap items-center justify-center gap-1.5">
      {page > 1 && (
        <Link href={pageHref(basePath, page - 1)} rel="prev" className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border px-3 text-sm hover:bg-gray-50">
          Previous
        </Link>
      )}
      {sorted.map((n, i) => (
        <span key={n} className="flex items-center gap-1.5">
          {i > 0 && n - sorted[i - 1] > 1 && <span aria-hidden="true">...</span>}
          {n === page ? (
            <span aria-current="page" className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-gray-900 px-3 text-sm font-semibold text-white">
              {n}
            </span>
          ) : (
            <Link href={pageHref(basePath, n)} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border px-3 text-sm hover:bg-gray-50">
              {n}
            </Link>
          )}
        </span>
      ))}
      {page < lastPage && (
        <Link href={pageHref(basePath, page + 1)} rel="next" className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border px-3 text-sm hover:bg-gray-50">
          Next
        </Link>
      )}
    </nav>
  );
}

function LinkChips({ title, links }) {
  if (!links?.length) return null;
  return (
    <section aria-label={title} className="mt-8">
      <h2 className="mb-2 text-base font-bold md:text-lg">{title}</h2>
      <ul className="flex flex-wrap gap-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="inline-flex min-h-11 items-center rounded-full border border-gray-300 px-4 text-sm text-gray-700 hover:bg-gray-50">
              {l.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CatalogListing({
  heading,
  intro,
  image,
  imageAlt,
  breadcrumbs,
  basePath,
  products,
  pagination,
  page,
  chipSections = [],
  schema,
}) {
  return (
    <div className="container mx-auto mb-10 px-4 py-2 lg:py-6">
      <JsonLd data={schema} />

      <CustomBreadcrumbs links={breadcrumbs} className="mb-0" />

      <div className="my-3 flex items-center gap-3 md:my-4">
        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={imageAlt} width={56} height={56} className="h-12 w-12 rounded-lg object-contain md:h-14 md:w-14" />
        )}
        <h1 className="text-lg font-extrabold md:text-2xl">{heading}</h1>
      </div>

      {intro && <p className="mb-4 max-w-3xl text-sm text-gray-600 md:text-base">{intro}</p>}

      {chipSections
        .filter((s) => s.position === "top")
        .map((s) => (
          <LinkChips key={s.title} title={s.title} links={s.links} />
        ))}

      {products.length ? (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {products.map((product) => (
            <ProductItem key={product.product_id} product={product} detailsHref={`/product/${product.slug}`} />
          ))}
        </div>
      ) : (
        <p className="mt-6 text-gray-600">No products are available here right now. Browse our other categories below.</p>
      )}

      <Pagination basePath={basePath} page={page} lastPage={pagination?.last_page} />

      {chipSections
        .filter((s) => s.position !== "top")
        .map((s) => (
          <LinkChips key={s.title} title={s.title} links={s.links} />
        ))}
    </div>
  );
}
