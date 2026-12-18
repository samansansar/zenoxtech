import { paths } from "@/routes/paths";

import {
  Carousel,
  useCarousel,
  CarouselArrowBasicButtons,
} from "@/components/carousel";

import { ProductItem } from "./product-item";

// ----------------------------------------------------------------------

export function ProductDetailsRelatedProducts({
  title,
  list,
  isQuickOrder = false,
  sx,
  ...other
}) {
  const carousel = useCarousel({
    align: "start",
    slideSpacing: "24px",
    slidesToShow: {
      xs: 1,
      sm: 3,
      md: 5,
      lg: 6,
      xl: 6,
    },
  });

  return (
    <div className={`w-full overflow-hidden ${sx ?? ""}`} {...other}>
      {/* HEADER */}
      <div className="mb-4 flex items-center">
        <h2
          className="
            m-0 flex-grow
            text-xs sm:text-sm md:text-base
            font-semibold
          "
        >
          {title}
        </h2>

        <CarouselArrowBasicButtons {...carousel.arrows} />
      </div>

      {/* CAROUSEL */}
      <div className="px-1">
        <Carousel carousel={carousel} className="w-full overflow-hidden">
          {list?.map((item) => (
            <div
              key={item.product_id}
              className="
                shrink-0
                basis-full
                sm:basis-1/3
                md:basis-1/5
                lg:basis-1/6
                xl:basis-1/6
                py-3
              "
            >
              <ProductItem
                product={item}
                detailsHref={
                  isQuickOrder
                    ? paths.product.quickOrder(item.slug)
                    : paths.product.details(item.slug)
                }
              />
            </div>
          ))}
        </Carousel>
      </div>
    </div>
  );
}