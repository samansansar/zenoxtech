"use client";

import Image from "next/image";

import { useGetProducts } from "@/api/product";
import { paths } from "@/routes/paths";
import { RouterLink } from "@/routes/components";
import { useAppSelector } from "@/redux/hooks";
import { categoryHref, indexCategories } from "@/lib/seo/slugs";
import { Iconify } from "@/components/iconify";

import { ProductItem } from "../product/product-item";

// ----------------------------------------------------------------------

const PRODUCTS_PER_CATEGORY = 12;

const GRID_CLASSES = "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-5 md:gap-3";

/** One product row per top-level category that has `show_in_home` enabled. */
export function HomeParentCategoryProducts({ categories }) {
  const parentCategories = indexCategories(categories || []).filter(
    (c) => c.parentId === null && c.show_in_navbar === true
  );

  return parentCategories.map((category) => (
    <CategoryProductsSection key={category.category_id} category={category} />
  ));
}

// ----------------------------------------------------------------------

function CategoryProductsSection({ category }) {
  const { vendor } = useAppSelector((state) => state.vendor);
  const primaryColor = vendor?.primary_color || "#FF5630";
  const secondaryColor = vendor?.secondary_color || "#FFAB00";

  // The API includes subcategory products when filtering by a parent category
  const { products, isLoading } = useGetProducts(
    `category_id=${category.category_id}&per_page=${PRODUCTS_PER_CATEGORY}`
  );

  // Categories without products are not shown
  if (!isLoading && !products.length) return null;

  return (
    <section className="container-fluid lg:my-8 my-4 lg:px-0">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 mb-5">
        <div className="flex items-center gap-3">
          <div
            className="size-12 rounded-xl flex items-center justify-center overflow-hidden"
            style={{
              background: `linear-gradient(135deg, ${secondaryColor} 0%, ${primaryColor} 100%)`,
            }}
          >
            {category.web_image ? (
              <Image
                alt=""
                src={category.web_image}
                width={48}
                height={48}
                className="size-full object-cover p-0.5 rounded-xl"
              />
            ) : (
              <Iconify icon="solar:fire-bold-duotone" width={24} className="text-white" />
            )}
          </div>
          <div>
            <h4 className="font-bold text-xl md:text-2xl">{category.name}</h4>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Explore our latest {category.name} collection
            </p>
          </div>
        </div>

        <RouterLink
          href={categoryHref(category)}
          className="inline-flex min-h-11 items-center gap-1 font-semibold text-sm transition-transform duration-300 hover:translate-x-1"
        >
          View All Products
          <Iconify icon="solar:arrow-right-bold" width={18} />
        </RouterLink>
      </div>

      {/* Grid */}
      <div className={GRID_CLASSES}>
        {isLoading
          ? Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="aspect-[3/4] rounded-2xl bg-gray-100 animate-pulse" />
          ))
          : products.map((product, index) => (
            <div
              key={product.product_id}
              className="animate-fade-in-up"
              style={{ animationDelay: `${index * 0.1}s`, animationFillMode: "both" }}
            >
              <ProductItem
                product={product}
                detailsHref={paths.product.details(product.slug)}
              />
            </div>
          ))}
      </div>
    </section>
  );
}
