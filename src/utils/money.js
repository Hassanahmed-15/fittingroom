export const freeShippingThreshold = 50;
export const deliveryCharge = 5;

export function formatPrice(value) {
  return `$${Number(value).toFixed(2)}`;
}
