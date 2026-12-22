
"use client";


import { useGetCategories } from "@/api";
import { CategoryList } from "../category-list";
import { paths } from "@/routes/paths";
import { CustomBreadcrumbs } from "@/components/custom-breadcrumbs";

export function CategoryView() {
  const { categories } = useGetCategories();

  return (
    <div className="mx-auto w-full px-2 lg:px-4 pt-2 md:pt-4">      {/* Breadcrumb */}
      <div className="mt-2 mb-3">
        <CustomBreadcrumbs
          links={[
            { name: "Home", href: paths.home },
            { name: "Categories" },
          ]}
        />
      </div>

      {/* Title */}
      <h1
        className="
          my-3
          text-base
          font-bold
          text-gray-900
          md:my-5
          md:text-[1.3rem]
        "
      >
        Shop by Category in Nepal
      </h1>

      {/* Category List */}
      <CategoryList categories={categories} />
    </div>
  );
}