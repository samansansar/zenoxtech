import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import { fCurrency } from "@/utils/format-number";
import { getProductPrice } from "@/utils/product-price";

import { CONFIG } from "@/global-config";

import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  addToCart,
  addToWishlist,
  removeWishlistItem,
  getCartDataRequest,
} from "@/redux/actions";

import { Iconify } from "@/components/iconify";
import { NumberInput } from "@/components/number-input";
import { toast } from "@/components/snackbar";

import {
  addProductToCart,
  addProductToWishlist,
  removeProductFromWishlist,
} from "@/api";
import { RouterLink } from "@/routes/components";
import { paths } from "@/routes/paths";

// ----------------------------------------------------------------------

export function ProductDetailsSummary({
  details,
  product,
  carousel,
  images = [],
  onOpenChat = () => { },
  isQuickOrder = false,
  ...other
}) {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const { isLogin } = useAppSelector((state) => state.auth);
  const { items } = useAppSelector((state) => state.cart);
  const { items: wishlistItems } = useAppSelector((state) => state.wishlist);
  const { vendor } = useAppSelector((state) => state.vendor);

  // Vendor primary color used inline where Tailwind can't handle dynamic values
  const primaryColor = vendor?.primary_color || null;

  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState();

  const {
    product_id,
    name,
    slug,
    brand,
    categories,
    sku,
    unit,
    vat,
    variants,
    featured_image,
    is_out_of_stock,
  } = product || {};

  const { price: currentPrice, regular: regularPrice, onFlashSale } = getProductPrice(product);

  const hasVariant = variants?.length > 0;

  const shouldUseVariantFlashSalePrice =
    selectedVariant?.price && onFlashSale && currentPrice < parseFloat(selectedVariant.price);

  const productInWishlist = wishlistItems?.find(
    (wishlistItem) => wishlistItem.product_id == product_id
  );

  useEffect(() => {
    if (hasVariant) {
      setSelectedVariant(variants[0]);
    }
  }, [hasVariant]);

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleRemoveFromWishlist = async () => {
    try {
      await removeProductFromWishlist(productInWishlist.wishlist_id);
      dispatch(removeWishlistItem(productInWishlist.wishlist_id));
      toast.success("Product removed from wishlist!");
    } catch {
      toast.error("Couldn't remove product! Try again.");
    }
  };

  const handleAddToWishlist = async () => {
    const newProduct = { product_id };
    if (hasVariant) {
      newProduct.variant_id = selectedVariant?.variant_id ?? variants[0].variant_id;
    }
    try {
      const response = await addProductToWishlist(newProduct);
      dispatch(addToWishlist(response[0]));
      toast.success("Product added to wishlist!");
    } catch {
      toast.error("Couldn't add to wishlist! Try again.");
    }
  };

  const handleAddToCart = async () => {
    let newProduct = { product_id, quantity };
    if (hasVariant) {
      newProduct.variant_id = selectedVariant?.variant_id ?? variants[0].variant_id;
    }
    try {
      if (isLogin) {
        await addProductToCart([newProduct]);
        dispatch(getCartDataRequest());
      } else {
        newProduct = {
          ...newProduct,
          cart_id: items.length + 1,
          product_name: name,
          featured_image,
          slug,
          price: currentPrice,
        };
        dispatch(addToCart(newProduct));
      }
      toast.success("Product added to cart!");
    } catch (error) {
      console.error("[ADD TO CART] Error:", error);
      toast.error("Couldn't add product to cart! Try again");
    }
  };

  const handleBuyNow = async () => {
    if (!isLogin) {
      router.push(`${paths.checkout}?buyNow=true&productSlug=${slug}&quantity=1`);
      return;
    }
    let newProduct = { product_id, quantity: 1 };
    if (!!variants?.length) {
      newProduct.variant_id = variants[0].variant_id;
    }
    try {
      await addProductToCart([newProduct]);
      dispatch(getCartDataRequest());
      toast.success("Product added to cart!");
      router.push(paths.cart);
    } catch {
      toast.error("Couldn't add product to cart! Try again");
    }
  };

  // ── Render helpers ───────────────────────────────────────────────────────────

  const renderRating = () => (
    <div className="flex items-center gap-1 text-sm text-gray-400">
      {/* Star rating — 5 filled stars */}
      <div className="flex items-center mr-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg
            key={star}
            className="w-4 h-4 text-yellow-400 fill-yellow-400"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
      (5 reviews)
    </div>
  );

  const renderRegularPrice = (p) => (
    <span className="text-gray-400 line-through">{fCurrency(p)}</span>
  );

  const renderSalePrice = (p) => <span>{fCurrency(p)}</span>;

  const renderPrice = () => (
    <div className="flex items-center gap-1 text-2xl font-bold text-gray-900">
      {hasVariant ? (
        shouldUseVariantFlashSalePrice ? (
          <>
            {renderRegularPrice(selectedVariant?.price)}
            {renderSalePrice(currentPrice)}
          </>
        ) : (
          renderSalePrice(selectedVariant?.price || currentPrice)
        )
      ) : currentPrice < regularPrice ? (
        <>
          {renderRegularPrice(regularPrice)}
          {renderSalePrice(currentPrice)}
        </>
      ) : (
        renderSalePrice(currentPrice)
      )}
    </div>
  );

  const renderMeta = () => (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
      {/* VAT in the response belongs to the base price, not to a variant or sale price */}
      {!hasVariant && !onFlashSale && Number(vat) > 0 && (
        <span>Inclusive of VAT ({fCurrency(vat)})</span>
      )}
      {sku && <span>SKU: {sku}</span>}
      {unit?.name && <span>Unit: {unit.name}</span>}
      <span className={is_out_of_stock ? "font-semibold text-red-600" : "font-semibold text-green-600"}>
        {is_out_of_stock ? "Out of stock" : "In stock"}
      </span>
    </div>
  );

  const renderQuantity = () => {
    if (isQuickOrder) return null;
    return (
      <div className="flex items-center">
        <span className="flex-1 text-[0.875rem] font-bold text-gray-800">
          Quantity
        </span>
        <div className="max-lg:w-40">
          <NumberInput
            hideDivider
            value={quantity}
            onChange={(event, qty) => setQuantity(qty)}
            min={1}
            max={100}
            sx={{ maxWidth: 112 }}
          />
        </div>
      </div>
    );
  };

  const renderBrand = () => (
    <div className="flex items-center">
      <span className="flex-1 text-[0.875rem] text-gray-700">Brand</span>
      <div className="flex items-center gap-2">
        <span className="text-[0.875rem] font-semibold text-gray-900">
          {brand?.brand_name}
        </span>
        <img
          alt={brand?.brand_name}
          title={brand?.brand_name}
          src={brand?.brand_image}
          className="w-10 h-10 shadow-lg border-gray-300 border-[2px] rounded-full object-cover"
        />
      </div>
    </div>
  );

  const renderCategory = () => {
    if (!categories || categories.length === 0) return null;
    return (
      <div className="flex items-center justify-between gap-4">
        <span className="flex-shrink-0 text-[0.875rem] text-gray-700">
          Categories
        </span>
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {categories.map((cat) => (
            <div
              key={cat.category_id}
              className="flex flex-col items-center justify-center gap-0"
            >
              {/* Tooltip via title attribute — lightweight replacement */}
              <img
                alt={cat?.category_name}
                title={cat?.category_name}
                src={cat?.web_image || '/assets/placeholder.png'}
                className="w-10 h-10 shadow-lg border-gray-300 border-[2px] rounded-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderVariants = () => {
    if (!hasVariant) return null;
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm font-semibold text-gray-800">
          Variant: {selectedVariant?.variant_name}
        </p>
        <div className="flex items-center gap-4 flex-wrap">
          {variants.map((variant, index) => (
            <img
              key={variant.variant_id}
              alt={variant.variant_name}
              src={variant.image}
              title={variant.variant_name}
              onClick={() => {
                const imageIndex = images.findIndex((img) => img.image === variant.image);
                if (imageIndex >= 0) carousel.thumbs.onClickThumb(imageIndex);
                setSelectedVariant(variant);
              }}
              className="w-10 h-10 rounded-full object-cover cursor-pointer shadow-lg hover:ring-2 hover:ring-primary transition-all"
            />
          ))}
        </div>
      </div>
    );
  };

  const renderChatAction = () => {
    if (isQuickOrder) return null;
    return (
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-gray-900 whitespace-nowrap">
            Need more info?
          </span>
          <span className="text-xs text-gray-500">
            Chat with the product supplier
          </span>
        </div>
        <button
          onClick={(event) => onOpenChat(event)}
          className="ml-4 rounded-md border border-gray-300 px-4 py-1 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors whitespace-nowrap"
        >
          Chat now
        </button>
      </div>
    );
  };

  const renderActions = () => {
    if (isQuickOrder) return null;
    return (
      <div className="flex flex-wrap gap-3">
        {/* Wishlist button — only when logged in */}
        {isLogin && (
          <button
            onClick={productInWishlist ? handleRemoveFromWishlist : handleAddToWishlist}
            className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border bg-white px-4 py-2 text-sm font-semibold text-gray-900 whitespace-nowrap hover:opacity-90 transition-opacity max-xl:order-1 max-xl:basis-full"
            style={primaryColor ? { borderColor: primaryColor, color: primaryColor } : undefined}
          >
            <Iconify icon="solar:heart-bold" width={24} />
            {productInWishlist ? "Remove" : "Add to Wishlist"}
          </button>
        )}

        {/* Add to Cart */}
        <button
          onClick={handleAddToCart}
          disabled={is_out_of_stock}
          className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white whitespace-nowrap hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          style={primaryColor ? { backgroundColor: primaryColor } : undefined}
        >
          <Iconify icon="solar:cart-plus-bold" width={24} />
          Add to Cart
        </button>

        {/* Buy Now */}
        <button
          onClick={handleBuyNow}
          disabled={is_out_of_stock}
          className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#000000]  px-4 py-2 text-sm font-semibold text-white whitespace-nowrap hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Iconify icon="solar:bolt-bold" width={16} />
          Buy Now
        </button>
      </div>
    );
  };

  // ── Root ────────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col gap-2 pt-2" {...other}>
      {/* Name + rating + price */}
      <div className="flex flex-col gap-2 items-start">
        <h1 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 m-0">
          {name}
        </h1>
        {renderRating()}
        {renderPrice()}
        {renderMeta()}
      </div>

      <Divider />

      {renderBrand()}

      <Divider />

      {renderCategory()}

      <Divider />

      {renderVariants()}

      {hasVariant && <Divider />}

      {renderQuantity()}

      {/* below desktop the buy buttons come first, the long details after them */}
      <div className="min-w-0 max-lg:order-1 pointer-coarse:order-1">{details}</div>

      {/* {!isQuickOrder && <Divider />} */}

      {/* {renderChatAction()} */}


      {renderActions()}
    </div>
  );
}

// ── Dashed divider ────────────────────────────────────────────────────────────
function Divider() {
  return <hr className="border-t border-dashed border-gray-200 my-0 py-0" />;
}