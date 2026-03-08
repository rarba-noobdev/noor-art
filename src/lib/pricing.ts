// Tiered pricing / bulk discount logic

export interface PricingTier {
  minQty: number;
  discountPercent: number;
  label: string;
}

export const PRICING_TIERS: PricingTier[] = [
  { minQty: 1, discountPercent: 0, label: "Standard" },
  { minQty: 5, discountPercent: 10, label: "10% off (5+ units)" },
  { minQty: 10, discountPercent: 15, label: "15% off (10+ units)" },
  { minQty: 25, discountPercent: 20, label: "20% off (25+ units)" },
  { minQty: 50, discountPercent: 25, label: "25% off (50+ units)" },
];

export const getActiveTier = (quantity: number): PricingTier => {
  const sorted = [...PRICING_TIERS].sort((a, b) => b.minQty - a.minQty);
  return sorted.find((t) => quantity >= t.minQty) || PRICING_TIERS[0];
};

export const getDiscountedPrice = (basePrice: number, quantity: number): number => {
  const tier = getActiveTier(quantity);
  return basePrice * (1 - tier.discountPercent / 100);
};

export const getNextTier = (quantity: number): PricingTier | null => {
  const currentIndex = PRICING_TIERS.findIndex((t) => t.minQty > quantity);
  return currentIndex >= 0 ? PRICING_TIERS[currentIndex] : null;
};

export const formatPrice = (price: number): string => {
  return `₹${price.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
};
