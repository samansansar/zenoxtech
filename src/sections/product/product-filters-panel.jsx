import { useState, useEffect } from "react";

import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setCategory, setBrand } from "@/redux/actions";

import { Iconify } from "@/components/iconify";

// ----------------------------------------------------------------------

export const NO_MIN_PRICE = 0;
export const NO_MAX_PRICE = 10000000;

const BRANDS_SHOWN = 5;

/** Filter sections shared by the desktop sidebar and the mobile drawer. */
export function ProductFiltersPanel({ filters, priceLimit, options, canReset, onReset }) {
  const dispatch = useAppDispatch();
  const { vendor } = useAppSelector((state) => state.vendor);

  const { state: currentFilters, setState: updateFilters } = filters;

  const [brandQuery, setBrandQuery] = useState("");
  const [showAllBrands, setShowAllBrands] = useState(false);

  const handleBrand = (id) => {
    const next = currentFilters.brand.includes(id)
      ? currentFilters.brand.filter((value) => value !== id)
      : [...currentFilters.brand, id];

    updateFilters({ brand: next });
    dispatch(setBrand(next));
  };

  // Clicking the selected category again clears it
  const handleCategory = (id) => {
    const next = currentFilters.category === id ? "" : id;

    updateFilters({ category: next });
    dispatch(setCategory(next));
  };

  const matchingBrands = (options.brands || []).filter((brand) =>
    brand.brand_name.toLowerCase().includes(brandQuery.trim().toLowerCase())
  );
  const visibleBrands = showAllBrands || brandQuery ? matchingBrands : matchingBrands.slice(0, BRANDS_SHOWN);

  const renderCategories = (categories) =>
    (categories || []).map((category) => (
      <div key={category.category_id}>
        <Check
          label={category.name}
          checked={currentFilters.category === category.category_id}
          onChange={() => handleCategory(category.category_id)}
        />
        {category.subCategories?.length > 0 && (
          <div className="mt-2 space-y-2 pl-6">{renderCategories(category.subCategories)}</div>
        )}
      </div>
    ));

  return (
    <div style={{ "--accent": vendor?.primary_color || "#e53935" }}>
      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
        <h2 className="text-sm font-semibold text-gray-900">Filter</h2>
        {canReset && (
          <button type="button" onClick={onReset} className="cursor-pointer text-xs font-semibold text-[var(--accent)]">
            Clear all
          </button>
        )}
      </div>

      <Section title="Price Range">
        <PriceRange
          value={currentFilters.priceRange}
          limit={priceLimit}
          onCommit={(priceRange) => updateFilters({ priceRange })}
        />
      </Section>

      <Section title="Brand">
        <div className="relative mb-3">
          <Iconify icon="eva:search-fill" width={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={brandQuery}
            onChange={(e) => setBrandQuery(e.target.value)}
            placeholder="Search"
            aria-label="Search brands"
            className="h-9 max-lg:h-11 pointer-coarse:h-11 w-full rounded-full border border-gray-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-gray-900"
          />
        </div>

        <div className="space-y-2">
          {visibleBrands.map((brand) => (
            <Check
              key={brand.brand_id}
              label={brand.brand_name}
              checked={currentFilters.brand.includes(brand.brand_id)}
              onChange={() => handleBrand(brand.brand_id)}
            />
          ))}
          {!visibleBrands.length && <p className="text-xs text-gray-400">No brands found</p>}
        </div>

        {!brandQuery && matchingBrands.length > BRANDS_SHOWN && (
          <button
            type="button"
            onClick={() => setShowAllBrands((v) => !v)}
            className="mt-3 max-lg:min-h-11 pointer-coarse:min-h-11 flex w-full cursor-pointer items-center justify-center gap-1 text-xs font-semibold text-gray-700"
          >
            {showAllBrands ? "View Less" : "View All"}
            <Iconify icon={showAllBrands ? "eva:arrow-ios-upward-fill" : "eva:arrow-ios-downward-fill"} width={14} />
          </button>
        )}
      </Section>

      <Section title="Category" defaultOpen={false}>
        <div className="max-h-72 space-y-2 overflow-y-auto">{renderCategories(options.categories)}</div>
      </Section>
    </div>
  );
}

// ----------------------------------------------------------------------

function Section({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-gray-100 last:border-b-0">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full cursor-pointer items-center justify-between py-4 text-left text-sm font-medium text-gray-900"
      >
        {title}
        <span aria-hidden className={`text-2xl font-light leading-none transition-transform ${open ? "rotate-45" : ""}`}>
          +
        </span>
      </button>
      {open && <div className="pb-4">{children}</div>}
    </div>
  );
}

function Check({ label, checked, onChange }) {
  return (
    <label className="group relative flex cursor-pointer items-center gap-2.5 py-0.5 max-lg:min-h-11 pointer-coarse:min-h-11 text-sm text-gray-700">
      {/* The real checkbox stays for keyboard and screen readers; the box beside it is what shows */}
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        aria-hidden
        className={`flex size-[18px] shrink-0 items-center justify-center rounded-md border transition-all duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--accent)] peer-focus-visible:ring-offset-2 ${checked
          ? "border-[var(--accent)] bg-[var(--accent)]"
          : "border-gray-300 bg-white group-hover:border-gray-900"
          }`}
      >
        <svg
          viewBox="0 0 12 12"
          fill="none"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`size-3 transition-transform duration-200 ${checked ? "scale-100" : "scale-0"}`}
        >
          <path d="M2 6.5 4.8 9 10 3.5" />
        </svg>
      </span>
      <span className={checked ? "font-semibold text-gray-900" : ""}>{label}</span>
    </label>
  );
}

// ----------------------------------------------------------------------

const THUMB =
  "pointer-events-none absolute inset-x-0 top-0 h-5 w-full appearance-none bg-transparent " +
  "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-5 pointer-coarse:[&::-webkit-slider-thumb]:size-7 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[var(--accent)] [&::-webkit-slider-thumb]:bg-white " +
  "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-[var(--accent)] [&::-moz-range-thumb]:bg-white";

/** Two-handle slider with min / max boxes. The filter is applied on release, not on every move. */
function PriceRange({ value, limit, onCommit }) {
  const floor = limit.min;
  const ceil = Math.max(limit.max, floor + 1);
  const clamp = (n) => Math.min(Math.max(n, floor), ceil);

  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value[0], value[1]]);

  const low = clamp(draft[0]);
  const high = clamp(draft[1]);
  const percent = (n) => ((n - floor) / (ceil - floor)) * 100;

  const commit = () => {
    const [min, max] = [clamp(Math.min(...draft)), clamp(Math.max(...draft))];
    // A handle left at the end of the track means "no limit" on that side
    const next = [min <= floor ? NO_MIN_PRICE : min, max >= ceil ? NO_MAX_PRICE : max];

    if (next[0] !== value[0] || next[1] !== value[1]) onCommit(next);
  };

  const renderBox = (index, shown, label) => (
    <label className="flex h-9 max-lg:h-11 pointer-coarse:h-11 min-w-0 flex-1 items-center gap-1 rounded-lg border border-gray-200 px-2 text-sm text-gray-400 focus-within:border-gray-900">
      Rs
      <input
        type="number"
        aria-label={label}
        value={draft[index] === NO_MIN_PRICE || draft[index] === NO_MAX_PRICE ? shown : draft[index]}
        onChange={(e) => setDraft(index ? [draft[0], Number(e.target.value)] : [Number(e.target.value), draft[1]])}
        onBlur={commit}
        onKeyDown={(e) => e.key === "Enter" && commit()}
        className="w-full min-w-0 bg-transparent text-right text-gray-900 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
      />
    </label>
  );

  return (
    <div>
      <div className="flex items-center gap-2">
        {renderBox(0, floor, "Minimum price")}
        <span className="text-xs text-gray-500">to</span>
        {renderBox(1, ceil, "Maximum price")}
      </div>

      <div className="relative mt-4 h-5">
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-gray-200" />
        <div
          className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-[var(--accent)]"
          style={{ left: `${percent(low)}%`, right: `${100 - percent(high)}%` }}
        />
        <input
          type="range"
          aria-label="Minimum price slider"
          min={floor}
          max={ceil}
          value={low}
          onChange={(e) => setDraft([Math.min(Number(e.target.value), high), draft[1]])}
          onPointerUp={commit}
          onKeyUp={commit}
          // on top once it reaches the far end, so it can be dragged back
          className={`${THUMB} ${percent(low) > 50 ? "z-20" : "z-10"}`}
        />
        <input
          type="range"
          aria-label="Maximum price slider"
          min={floor}
          max={ceil}
          value={high}
          onChange={(e) => setDraft([draft[0], Math.max(Number(e.target.value), low)])}
          onPointerUp={commit}
          onKeyUp={commit}
          className={`${THUMB} z-10`}
        />
      </div>

      {limit.max < NO_MAX_PRICE && (
        <p className="mt-2 text-xs text-gray-500">The highest price is Rs {limit.max.toLocaleString("en-IN")}</p>
      )}
    </div>
  );
}
