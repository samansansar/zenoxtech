"use client";

import { useAppSelector } from "@/redux/hooks";

import {
  ScrollProgress,
  useScrollProgress,
} from "@/components/animate/scroll-progress";

import { HomeHeroBanner } from "../home-hero-banner";
import { HomeAbout } from "../home-about";
import { HomeTechFeatures } from "../home-tech-features";
import { HomeHighlightFeatures } from "../home-highlight-features";
import { HomeFeaturedCategories } from "../home-featured-categories";
import { HomeFeaturedBrands } from "../home-featured-brands";
import { HomeTrendingProducts } from "../home-trending-products";
import { HomeBestSellers } from "../home-best-sellers";
import { HomeFlashSale } from "../home-flash-sale";
import { HomeBlog } from "../home-blog";
import { HomeNewsletter } from "../home-newsletter";
import { HomeCustomerLogos } from "../home-customer-logos";
import { HomeVideoTestimonials } from "../home-video-testimonials";
import { HomeSkinConcerns } from "../home-skin-concerns";
import { HomeFaq } from "../home-faq";
import { HomeTestimonials } from "../home-testimonials";
import { HomeViewSkeleton } from "../home-skeleton";
import { HomeParentCategoryProducts } from "../home-parent-category-products";

import {
  useGetBrands,
  useGetCategories,
  useGetHomeSliders,
  useGetHomeRecentProducts,
  useGetHomeCategoryProducts,
  useGetHomeFlashSale,
  useGetBlogs,
} from "@/api";

import { useGetAboutData } from "@/api/about";

// ----------------------------------------------------------------------

export function HomeView() {
  const vendor = useAppSelector((state) => state.vendor.vendor);

  const pageProgress = useScrollProgress();

  const { sliders, isLoading: slidersLoading } = useGetHomeSliders();

  const { aboutData } = useGetAboutData();

  const { categories, isLoading: categoriesLoading } =
    useGetCategories();

  const { brands, isLoading: brandsLoading } = useGetBrands();

  const { categoryProducts, isLoading: categoryProductsLoading } =
    useGetHomeCategoryProducts();

  const { recentProducts, isLoading: recentProductsLoading } =
    useGetHomeRecentProducts();

  const { flashSale, isLoading: flashSaleLoading } =
    useGetHomeFlashSale();

  const { blogs, isLoading: blogsLoading } = useGetBlogs();

  // Loading state
  const isLoading =
    slidersLoading ||
    categoriesLoading ||
    brandsLoading ||
    recentProductsLoading ||
    flashSaleLoading;

  const flashSaleLength = flashSale?.length || 0;

  // Skeleton
  if (isLoading) {
    return (
      <>
        <ScrollProgress
          variant="linear"
          progress={pageProgress.scrollYProgress}
          sx={[
            (theme) => ({
              position: "fixed",
              zIndex: theme.zIndex.appBar + 1,
            }),
          ]}
        />

        <HomeViewSkeleton />
      </>
    );
  }

  return (
    <>
      {/* Scroll Progress */}
      <ScrollProgress
        variant="linear"
        progress={pageProgress.scrollYProgress}
        sx={[
          (theme) => ({
            position: "fixed",
            zIndex: theme.zIndex.appBar + 1,
          }),
        ]}
      />

      {/* Main Container */}
      <main className="w-full min-w-0 lg:container mx-auto px-2 lg:px-4">
        {/* The gap here is the only spacing between sections: their own vertical margins are reset */}
        <section className="flex flex-col gap-8 lg:gap-12 [&>*]:!my-0">
          {/* SEO */}
          <h1 className="sr-only">
            {vendor?.vendor_name || "Zenox IT"} - Electronics, Gadgets &amp; Computer Accessories in Nepal
          </h1>

          {/* Hero Banner */}
          <HomeHeroBanner sliders={sliders} />

          <HomeFeaturedBrands brands={brands} />

          {/* Flash Sale + Best Sellers (no wrapper when empty, so it leaves no extra gap) */}
          {flashSaleLength > 0 && (
            <div className="grid grid-cols-1 gap-8 lg:gap-12 [&_section]:!my-0">
              <HomeFlashSale flashSale={flashSale} />
              <HomeBestSellers products={recentProducts} />
            </div>
          )}

          {/* Trending Products */}
          <HomeTrendingProducts
            products={recentProducts}
          />
          {/* Featured Categories */}
          <HomeFeaturedCategories
            categories={categories}
          />

          {/* Products by parent category (show_in_home only) */}
          <HomeParentCategoryProducts
            categories={categories}
          />



          {/* Testimonials */}

          {/*
          <HomeTestimonials />
           */

          }

          {/* Video Testimonials */}
          {/*<HomeVideoTestimonials />
           */
          }

          {/* Featured Brands */}



          {/* Highlight Features */}
          {/* <HomeHighlightFeatures sliders={sliders} /> */}

          {/* Category Products */}
          {/* <HomeCategoryProduct categoryProducts={categoryProducts} /> */}

          {/* Recently Added */}
          {/* <HomeRecentlyAddedProducts products={recentProducts} /> */}


          {/* Skin Concerns */}
          <HomeSkinConcerns />
          {/* Customer Logos */}
          <HomeCustomerLogos logos={brands} />

          {/* Newsletter */}
          <HomeNewsletter />

          {/* FAQ */}
          <HomeFaq />

          {/* Blogs */}
          <HomeBlog
            blogs={blogs?.slice(0, 3)}
            isLoading={blogsLoading}
          />
          {/* Tech Features */}
        </section>
      </main>
    </>
  );
}