import { useRef, useEffect } from "react";

import { Iconify } from "@/components/iconify";

import { useProductSearch, ProductSearchResults } from "./product-search-results";

// ----------------------------------------------------------------------

export function ProductSearchButton({ className = "", sx, ...other }) {
  const containerRef = useRef(null);

  const search = useProductSearch();
  const { open, setOpen, query, onType, onKeyDown } = search;

  // Close popover on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open, setOpen]);

  return (
    <div ref={containerRef} className="relative flex items-center md:hidden" {...other}>
      {/* Trigger button — same 40×40 box as the cart / order buttons */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Search products"
        aria-expanded={open}
        className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl border-none bg-transparent
          cursor-pointer text-black outline-none transition-all duration-300
          hover:bg-primary/[0.08] active:scale-95
          focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${className}`}
      >
        <Iconify icon="mingcute:search-line" width={24} />
      </button>

      {open && (
        <div className="fixed left-3 right-3 top-[72px] z-[1300] overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_24px_60px_-12px_rgba(0,0,0,0.3)]">
          <div className="flex items-center gap-2 border-b border-gray-100 px-4">
            <Iconify icon="eva:search-fill" width={20} className="shrink-0 text-gray-500" />
            <input
              autoFocus
              type="text"
              value={query}
              aria-label="Search for products"
              placeholder="Search for products..."
              onChange={(e) => onType(e.target.value)}
              onKeyDown={onKeyDown}
              className="h-14 min-w-0 flex-1 border-none bg-transparent text-base text-gray-900 outline-none placeholder:text-gray-400"
            />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="shrink-0 cursor-pointer text-sm font-semibold text-gray-500"
            >
              Cancel
            </button>
          </div>

          <ProductSearchResults search={search} />
        </div>
      )}
    </div>
  );
}
