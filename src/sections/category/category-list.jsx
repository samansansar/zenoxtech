
"use client";

import { RouterLink } from "@/routes/components";

import { categoryHref, indexCategories } from "@/lib/seo/slugs";



export function CategoryList({ categories, className = "", ...other }) {
  // Every card is a crawlable link to a server-rendered /category/[slug] page
  // (sub-categories are listed on that page). Replaces the old click-only drill-down.
  const indexed = indexCategories(categories || []).filter((c) => c.parentId == null);

  return (
    <div className={`space-y-6 ${className}`} {...other}>
      <div className="grid gap-6 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {indexed.map((category, index) => (
          <CategoryItem key={category.category_id} category={category} index={index} />
        ))}
      </div>
    </div>
  );
}

function CategoryItem({ category, index = 0 }) {
  const { name, web_image } = category;
  const ACCENT_COLORS = [
    { blob: "#d1fae5", ring: "from-green-300 to-teal-200" },
    { blob: "#ede9fe", ring: "from-purple-400 to-violet-300" },
    { blob: "#e0f2fe", ring: "from-cyan-300 to-blue-200" },
    { blob: "#fef9c3", ring: "from-yellow-300 to-amber-200" },
    { blob: "#fee2e2", ring: "from-red-300 to-pink-200" },
    { blob: "#dbeafe", ring: "from-blue-300 to-indigo-200" },
  ];
  const accent = ACCENT_COLORS[index % ACCENT_COLORS.length];
  return (
    <RouterLink
      href={categoryHref(category)}
      className="relative bg-white rounded-2xl p-3 flex flex-col items-center gap-4 shadow-sm border border-gray-100 cursor-pointer overflow-hidden hover:shadow-md hover:-translate-y-1 transition-all duration-300 min-h-[120px]"
    >
      {/* Decorative background blob — top right */}
      <div
        className="absolute top-[-28px] right-[-28px] w-24 h-24 rounded-full opacity-60 pointer-events-none"
        style={{ backgroundColor: accent.blob }}
      />
      {/* Small secondary blob — bottom left */}
      <div
        className="absolute bottom-[-16px] left-[-16px] w-12 h-12 rounded-full opacity-30 pointer-events-none"
        style={{ backgroundColor: accent.blob }}
      />

      {/* Avatar with gradient ring */}
      <div className={`p-[3px] rounded-full bg-gradient-to-br ${accent.ring} shadow-md mt-2 relative z-10`}>
        <div className="bg-white rounded-full p-2 w-20 h-20 flex items-center justify-center">
          <img
            alt={name}
            title={name}
            src={web_image || "/assets/placeholder.png"}
            width={80}
            height={80}
            loading="lazy"
            decoding="async"
            className="w-20 h-20 rounded-full object-contain"
          />
        </div>
      </div>

      {/* Label */}
      <p className="text-sm font-semibold text-gray-800 text-center leading-snug line-clamp-2 relative z-10">
        {name}
      </p>
    </RouterLink>
  );
}