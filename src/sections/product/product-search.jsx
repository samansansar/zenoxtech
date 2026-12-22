"use client";

import { Iconify } from "@/components/iconify";

// ----------------------------------------------------------------------

export function ProductSearch({ productsLoading, filters, className = "" }) {
  const { state: currentFilters, setState: updateFilters } = filters;

  return (
    <div className={`relative w-full sm:w-[240px] ${className}`}>
      <Iconify icon="eva:search-fill" width={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

      <input
        type="text"
        value={currentFilters.name}
        aria-label="Search within products"
        placeholder="Search"
        onChange={(event) => updateFilters({ name: event.target.value })}
        className="h-11 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-10 text-sm outline-none focus:border-gray-900"
      />

      {productsLoading && (
        <Iconify icon="svg-spinners:8-dots-rotate" width={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" />
      )}
    </div>
  );
}
