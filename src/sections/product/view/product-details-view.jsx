
"use client";

import { usePopover } from "minimal-shared/hooks";
import { useEffect, useRef, useState } from "react";

import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { getProductReviewsRequest, setActiveChatData } from "@/redux/actions";

import { RouterLink } from "@/routes/components";
import { paths } from "@/routes/paths";
import { useRouter } from "@/routes/hooks";

import { CustomBreadcrumbs } from "@/components/custom-breadcrumbs";
import { EmptyContent } from "@/components/empty-content";
import { Iconify } from "@/components/iconify";
import { useCarousel } from "@/components/carousel";
import { CustomPopover } from "@/components/custom-popover";
import { toast } from "@/components/snackbar";

import { ProductDetailsReview } from "../product-details-review";
import { ProductDetailsSummary } from "../product-details-summary";
import { ProductDetailsCarousel } from "../product-details-carousel";
import { ProductDetailsDescription } from "../product-details-description";
import { ProductDetailsSpecifications } from "../product-details-specifications";
import { ProductDetailsAccordion } from "../product-details-accordion";
import { ProductDetailsRelatedProducts } from "../product-details-related-products";

import { ChatView } from "@/sections/chat/view";

import { createChat } from "@/api";
import { useAvoidContent } from "@/layouts/components/use-avoid-content";

// ----------------------------------------------------------------------

export function ProductDetailsView({ product, relatedProducts, categoryTrail = [] }) {
  const chatPopover = usePopover();

  const dispatch = useAppDispatch();

  const router = useRouter();
  const chatRef = useRef(null);
  const covering = useAvoidContent(chatRef);

  const { isLogin } = useAppSelector((state) => state.auth);

  const carousel = useCarousel({ thumbs: { slidesToShow: "auto" } });

  const {
    product_id,
    name,
    featured_image,
    description,
    descriptions,
    specifications,
    product_galleries,
    variants,
  } = product || {};

  // Filter active descriptions
  const activeDescriptions =
    descriptions?.filter((desc) => desc.is_active == 1) || [];

  // Groups without any rows are not worth a heading
  const specificationGroups =
    specifications?.filter((group) => group.items?.length > 0) || [];

  const detailItems = [
    {
      value: "description",
      title: "Description",
      content: <ProductDetailsDescription description={description} sx={{ p: 0 }} />,
    },
    ...(specificationGroups.length > 0
      ? [
        {
          value: "specifications",
          title: "Specifications",
          content: <ProductDetailsSpecifications specifications={specificationGroups} />,
        },
      ]
      : []),
    ...activeDescriptions.map((desc) => ({
      value: desc.id.toString(),
      title: desc.title,
      content: <ProductDetailsDescription description={desc.description} sx={{ p: 0 }} />,
    })),
    {
      value: "reviews",
      title: "Reviews",
      content: <ProductDetailsReview productId={product_id} compact />,
    },
  ];

  useEffect(() => {
    window.scrollTo(0, 0);
    dispatch(getProductReviewsRequest(product_id));
  }, [product_id]);

  const variantImages =
    variants
      ?.map((variant) => ({
        id: variant.variant_id,
        image: variant.image,
      }))
      .filter((v) => v.image) || [];

  const featuredImage = featured_image
    ? { id: "featured_image", image: featured_image }
    : null;

  const imageCarousel = [
    ...(featuredImage ? [featuredImage] : []),
    ...(product_galleries || []),
    ...variantImages,
  ]
    .filter((img) => img && img.image)
    // The gallery usually repeats the featured image
    .filter((img, index, all) => all.findIndex((other) => other.image === img.image) === index);

  // Use placeholder if no images available
  const displayImages =
    imageCarousel.length > 0
      ? imageCarousel
      : [{ id: "placeholder", image: "/assets/placeholder.png" }];

  const handleOpenChat = async (event) => {
    if (!isLogin) {
      toast.error("Please login to start a chat!");
      router.push(paths.auth.signIn);
      return;
    }

    chatPopover.onOpen(event);

    try {
      const response = await createChat(product_id);

      const activeChatData = {
        ...response,
        product: {
          product_id,
          name,
          featured_image,
        },
      };

      dispatch(setActiveChatData(activeChatData));
    } catch (error) {
      console.error(error);
    }
  };

  const renderError = () => (
    <EmptyContent
      title="Product Not Found"
      description="Oops! The product you're looking for isn't available. Check out our other amazing products!"
      action={
        <RouterLink href={paths.product.root}>
          <button className="mt-3 inline-flex items-center gap-1 rounded-md px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">
            <Iconify icon="eva:arrow-ios-back-fill" width={16} />
            Back to List
          </button>
        </RouterLink>
      }
      className="py-10"
    />
  );

  const renderProduct = () => (
    <div className="flex flex-col gap-6">
      {/* Breadcrumbs */}
      <CustomBreadcrumbs
        links={[
          { name: "Home", href: paths.home },
          { name: "Shop", href: paths.product.root },
          ...categoryTrail,
          { name: name },
        ]}
        className="mb-1"
      />

      {/* Product Grid — image + summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 lg:gap-16">
        {/* Carousel — lg: 7/12 columns */}
        <div className="min-w-0">
          <ProductDetailsCarousel images={displayImages} carousel={carousel} />
        </div>

        {/* Summary — lg: 5/12 columns */}
        <div className="min-w-0">
          <ProductDetailsSummary
            product={product}
            carousel={carousel}
            images={displayImages}
            onOpenChat={handleOpenChat}
            // keyed so an open section does not carry over to another product
            details={<ProductDetailsAccordion key={product_id} items={detailItems} />}
          />
        </div>
      </div>

      {/* Related Products */}
      <ProductDetailsRelatedProducts
        list={relatedProducts}
        title="Related Products"
        className="mt-5"
      />
    </div>
  );

  return (
    <>
      {/* Main container */}
      <div className="mx-auto w-full px-2 lg:px-4 pt-2 md:pt-4">        {product ? renderProduct() : renderError()}
      </div>

      {/* Floating Chat Button */}
      <div className="group relative">
        <div
          ref={chatRef}
          role="button"
          aria-label="Chat with us"
          onClick={handleOpenChat}
          className={[
            // phones: an ordinary button in the page flow, so it never covers content
            "mx-auto mb-6 flex w-fit min-h-11 cursor-pointer items-center justify-center gap-2 border border-gray-200",
            "md:fixed md:z-[999] md:m-0 md:border-0",
            covering ? "md:pointer-events-none md:opacity-0" : "",
            "md:right-6",
            "md:bottom-[calc(88px+env(safe-area-inset-bottom))]",
            "rounded-full bg-white p-2",
            "text-primary shadow-[0_12px_24px_0_rgba(0,0,0,0.12)]",
            "transition-opacity duration-200 hover:opacity-75",
          ].join(" ")}
        >
          <Iconify icon="solar:chat-line-bold-duotone" className="md:!size-10 [&>svg]:!size-full" />
          <span className="pr-2 text-sm font-semibold md:hidden">Chat about this product</span>
        </div>

        {/* Tooltip */}
        <span
          className={[
            "pointer-events-none fixed z-[1000] max-md:hidden",
            "right-[72px] sm:right-[72px] md:right-[82px]",
            "bottom-[148px] sm:bottom-[148px] md:bottom-[96px]",
            "whitespace-nowrap rounded bg-gray-800 px-2 py-1 text-xs text-white",
            "opacity-0 transition-opacity group-hover:opacity-100",
          ].join(" ")}
        >
          Chat with us
          {/* Arrow pointing right */}
          <span className="absolute left-full top-1/2 -translate-y-1/2 border-4 border-transparent border-l-gray-800" />
        </span>
      </div>

      {/* Chat Popover */}
      <CustomPopover
        open={chatPopover.open}
        anchorEl={chatPopover.anchorEl}
        onClose={chatPopover.onClose}
        slotProps={{
          arrow: { placement: "right-bottom" },
          paper: {
            sx: {
              width: 320,
              height: 1,
              maxHeight: 350,
            },
          },
        }}
      >
        <ChatView />
      </CustomPopover>
    </>
  );
}
