import { useEffect, useState } from "react";
import { useDebounce } from "minimal-shared/hooks";
import parse from "autosuggest-highlight/parse";
import match from "autosuggest-highlight/match";

import { paths } from "@/routes/paths";
import { RouterLink } from "@/routes/components";
import { useRouter, usePathname } from "@/routes/hooks";

import { useGetProducts } from "@/api";
import { fCurrency } from "@/utils/format-number";
import { getProductPrice } from "@/utils/product-price";

import { Iconify } from "@/components/iconify";

// Shared by the desktop search bar and the mobile search panel

const RESULT_LIMIT = 6;

export const allResultsHref = (query) => `${paths.product.root}?name=${encodeURIComponent(query)}`;

// ----------------------------------------------------------------------

export function useProductSearch() {
  const router = useRouter();
  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);

  const term = query.trim();
  const debounced = useDebounce(term);
  const { products, isLoading } = useGetProducts(
    debounced ? `name=${encodeURIComponent(debounced)}&per_page=${RESULT_LIMIT}` : ""
  );

  const results = term ? products.slice(0, RESULT_LIMIT) : [];
  // Still waiting while the debounce has not caught up with the typed text
  const isSearching = !!term && (term !== debounced || isLoading);

  // Never leave the panel open after moving to another page
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const onType = (value) => {
    setQuery(value);
    setActiveIndex(-1);
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setActiveIndex(-1);
  };

  const onKeyDown = (event) => {
    if (event.key === "Escape") {
      close();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, -1));
    } else if (event.key === "Enter" && term) {
      const product = results[activeIndex];
      close();
      event.currentTarget.blur();
      router.push(product ? paths.product.details(product.slug) : allResultsHref(term));
    }
  };

  return { open, setOpen, close, query, term, onType, onKeyDown, results, isSearching, activeIndex, setActiveIndex };
}

// ----------------------------------------------------------------------

export function ProductSearchResults({ search }) {
  const { term, results, isSearching, activeIndex, setActiveIndex, close } = search;

  if (!results.length) {
    return (
      <div className="flex flex-col items-center px-6 py-10 text-center">
        <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-gray-100 text-gray-500">
          <Iconify
            icon={isSearching ? "svg-spinners:8-dots-rotate" : "eva:search-fill"}
            width={22}
          />
        </span>
        <p className="text-sm font-semibold text-gray-900">
          {isSearching ? "Searching..." : term ? "No products found" : "Find your product"}
        </p>
        {!isSearching && (
          <p className="mt-1 text-xs text-gray-500">
            {term ? "Check the spelling or try a shorter name." : "Start typing a product name."}
          </p>
        )}
      </div>
    );
  }

  return (
    <>
      <p className="px-4 pt-3 pb-1 text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
        Products
      </p>

      <ul className="max-h-[min(60vh,420px)] overflow-y-auto px-2 pb-2">
        {results.map((product, index) => {
          const { price, regular } = getProductPrice(product);

          return (
            <li
              key={product.product_id}
              ref={index === activeIndex ? (node) => node?.scrollIntoView({ block: "nearest" }) : undefined}
              onMouseEnter={() => setActiveIndex(index)}
            >
              <RouterLink
                href={paths.product.details(product.slug)}
                onClick={close}
                className={`flex items-center gap-3 rounded-xl p-2 transition-colors ${index === activeIndex ? "bg-gray-100" : ""}`}
              >
                <img
                  alt=""
                  src={product.featured_image || "/assets/placeholder.png"}
                  className="size-14 shrink-0 rounded-lg border border-gray-100 bg-white object-contain p-1"
                />

                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-sm leading-snug text-gray-900">
                    {parse(product.name, match(product.name, term, { insideWords: true })).map((part, i) => (
                      <span key={i} className={part.highlight ? "font-bold" : ""}>
                        {part.text}
                      </span>
                    ))}
                  </span>

                  {price > 0 && (
                    <span className="mt-1 flex items-center gap-2">
                      <span className="text-sm font-bold text-primary">{fCurrency(price)}</span>
                      {price < regular && (
                        <span className="text-xs text-gray-400 line-through">{fCurrency(regular)}</span>
                      )}
                    </span>
                  )}
                </span>

                <Iconify icon="solar:arrow-right-bold" width={16} className="shrink-0 text-gray-300" />
              </RouterLink>
            </li>
          );
        })}
      </ul>

      <RouterLink
        href={allResultsHref(term)}
        onClick={close}
        className="flex items-center justify-center gap-2 border-t border-gray-100 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-50"
      >
        View all results
        <Iconify icon="solar:arrow-right-bold" width={16} />
      </RouterLink>
    </>
  );
}
