"use client";

import { useEffect, useState } from "react";
import { useBoolean, useDebounce, useSetState } from "minimal-shared/hooks";
import { useSearchParams } from "next/navigation";

import { EmptyContent } from "@/components/empty-content";

import { ProductList } from "../product-list";
import { ProductSort } from "../product-sort";
import { ProductSearch } from "../product-search";
import { ProductFiltersDrawer } from "../product-filters-drawer";
import { ProductFiltersPanel, NO_MIN_PRICE, NO_MAX_PRICE } from "../product-filters-panel";
import { ProductFiltersResult } from "../product-filters-result";
import { ProductBrandList } from "../product-brand-list";

import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setBrand, setCategory, setName } from "@/redux/actions";

import { useGetCategories, useGetProducts, useGetBrands, buildProductFilterQuery } from "@/api";
import { CustomBreadcrumbs } from "@/components/custom-breadcrumbs";
import { paths } from "@/routes/paths";

// ----------------------------------------------------------------------

export const PRODUCT_SORT_OPTIONS = [
  { value: "created_at", label: "Newest", sortBy: "created_at", sortOrder: "desc" },
  { value: "name-asc", label: "Name: A - Z", sortBy: "name", sortOrder: "asc" },
  { value: "name-desc", label: "Name: Z - A", sortBy: "name", sortOrder: "desc" },
  { value: "price-desc", label: "Price: High - Low", sortBy: "price", sortOrder: "desc" },
  { value: "price-asc", label: "Price: Low - High", sortBy: "price", sortOrder: "asc" },
];

// ----------------------------------------------------------------------

export function ProductView() {
  const openFilters = useBoolean();

  const searchParams = useSearchParams();

  const { categories } = useGetCategories();
  const { brands } = useGetBrands();
  // unfiltered request: gives the price limits of the whole catalogue
  const { filterValues: catalogueValues } = useGetProducts("");
  const dispatch = useAppDispatch();

  const [sortBy, setSortBy] = useState("created_at");
  const [currentPage, setCurrentPage] = useState(1);

  const filters = useSetState({
    name: "",
    brand: [],
    category: "",
    priceRange: [NO_MIN_PRICE, NO_MAX_PRICE],
  });

  const { category, brand, name } = useAppSelector((state) => state.productFilter);

  const urlName = searchParams.get("name");

  const { state: currentFilters, setState: updateFilters } = filters;

  const currentSortOption = PRODUCT_SORT_OPTIONS.find(opt => opt.value === sortBy) || PRODUCT_SORT_OPTIONS[0];

  const findCategoryPath = (categoryId, categoriesList) => {
    if (!categoryId || !categoriesList) return [];

    const findPath = (cats, targetId, path = []) => {
      for (const cat of cats) {
        const currentPath = [...path, { name: cat.name, href: paths.product.root }];
        if (cat.category_id === targetId) return currentPath;
        if (cat.subCategories?.length > 0) {
          const found = findPath(cat.subCategories, targetId, currentPath);
          if (found.length > 0) return found;
        }
      }
      return [];
    };

    return findPath(categoriesList, categoryId);
  };

  const breadcrumbLinks = [
    { name: "Home", href: paths.home },
    ...findCategoryPath(currentFilters.category, categories),
    { name: "Products" },
  ];

  const searchName = useDebounce(currentFilters.name);

  const productFilterQuery = buildProductFilterQuery({
    name: searchName,
    brand_id: currentFilters.brand?.length > 0 ? currentFilters.brand : undefined,
    category_id: currentFilters.category || undefined,
    price_min: currentFilters.priceRange[0] !== NO_MIN_PRICE ? currentFilters.priceRange[0] : undefined,
    price_max: currentFilters.priceRange[1] !== NO_MAX_PRICE ? currentFilters.priceRange[1] : undefined,
    sort_by: currentSortOption.sortBy,
    sort_order: currentSortOption.sortOrder,
    page: currentPage,
    per_page: 20,
  });

  const { products, isLoading, pagination } = useGetProducts(productFilterQuery);

  const minPrice = parseFloat(catalogueValues?.price_range?.min) || NO_MIN_PRICE;
  const maxPrice = parseFloat(catalogueValues?.price_range?.max) || NO_MAX_PRICE;

  useEffect(() => {
    updateFilters({ brand });
    updateFilters({ category });
    updateFilters({ name: urlName || name });
    setCurrentPage(1);
  }, [brand, category, name, urlName]);

  // A changed filter starts again from the first page
  useEffect(() => {
    setCurrentPage(1);
  }, [searchName, currentFilters.brand, currentFilters.category, currentFilters.priceRange[0], currentFilters.priceRange[1], sortBy]);

  const canReset =
    currentFilters.brand.length > 0 ||
    currentFilters.name !== "" ||
    currentFilters.category !== "" ||
    currentFilters.priceRange[0] > minPrice ||
    currentFilters.priceRange[1] < maxPrice;

  const notFound = !products?.length && canReset;
  const productsEmpty = !isLoading && !products?.length;

  const handleReset = () => {
    dispatch(setName(""));
    dispatch(setCategory(""));
    dispatch(setBrand([]));
    filters.resetState();
  };

  const filterProps = {
    filters,
    canReset,
    onReset: handleReset,
    priceLimit: { min: minPrice, max: maxPrice },
    options: { categories, brands },
  };

  const totalResults = pagination?.total ?? products?.length ?? 0;
  const categoryName = findCategoryPath(currentFilters.category, categories).at(-1)?.name;

  const renderToolbar = () => (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="w-full sm:w-auto">
        <p className="mb-2 text-sm text-gray-600">
          {categoryName || "All Products"} <span className="font-bold text-gray-900">({totalResults})</span>
        </p>
        <ProductSearch productsLoading={isLoading} filters={filters} />
      </div>

      <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
        <ProductFiltersDrawer
          {...filterProps}
          open={openFilters.value}
          onOpen={openFilters.onTrue}
          onClose={openFilters.onFalse}
        />

        <ProductSort sort={sortBy} onSort={setSortBy} sortOptions={PRODUCT_SORT_OPTIONS} />
      </div>
    </div>
  );

  const renderResults = () => (
    <ProductFiltersResult
      filters={filters}
      totalResults={totalResults}
      options={{ categories, brands }}
      priceLimit={{ min: minPrice, max: maxPrice }}
    />
  );

  const renderNotFound = () => <EmptyContent filled className="py-10" />;

  return (
    <div className="mx-auto w-full px-2 lg:px-4 pt-2 md:pt-4">
      <CustomBreadcrumbs links={breadcrumbLinks} className="mb-0" />

      <div className="mb-5">
        <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">{categoryName || "All Products"}</h1>
        <p className="mt-1 text-sm text-gray-600">{totalResults} Products Found.</p>
      </div>

      <div className="flex items-start gap-5">
        {/* Sidebar */}
        <aside className="sticky top-32 hidden max-h-[calc(100vh-9rem)] w-64 shrink-0 overflow-y-auto rounded-2xl border border-gray-200 bg-white p-4 lg:block">
          <ProductFiltersPanel {...filterProps} />
        </aside>

        <div className="min-w-0 flex-1">
          <div className="mb-4 flex flex-col gap-4">
            {renderToolbar()}
            {canReset && renderResults()}
          </div>

          {(notFound || productsEmpty) && renderNotFound()}

          <ProductList
            products={products}
            loading={isLoading}
            pagination={pagination}
            onPageChange={setCurrentPage}
            className="lg:!grid-cols-5 2xl:!grid-cols-5 md:!grid-cols-4"
          />
        </div>
      </div>
    </div>
  );
}
