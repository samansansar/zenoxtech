/**
 * Price to show for a product from the product-details response.
 * A flash sale wins, then an active discount, then the regular price.
 */
export function getProductPrice(product) {
  const regular = Number(product?.selling_price?.regularPrice ?? product?.price);
  const flash = Number(product?.selling_price?.flashSalePrice);
  const original = Number(product?.original_price);
  const discounted = Number(product?.discounted_price);

  if (product?.flash_sale_products?.length > 0 && flash > 0 && flash < regular) {
    return { price: flash, regular, onFlashSale: true };
  }

  if (Number(product?.discount_amount) > 0 && discounted > 0 && discounted < original) {
    return { price: discounted, regular: original, onFlashSale: false };
  }

  return { price: regular, regular, onFlashSale: false };
}
