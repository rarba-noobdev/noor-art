import { PRICING_TIERS, getActiveTier } from "@/lib/pricing";
import { Tag } from "lucide-react";

interface PricingTiersProps {
  currentQuantity?: number;
  basePrice?: number | null;
  compact?: boolean;
}

const PricingTiers = ({ currentQuantity = 1, basePrice, compact = false }: PricingTiersProps) => {
  const activeTier = getActiveTier(currentQuantity);

  if (compact) {
    return (
      <div className="flex flex-wrap gap-1.5">
        {PRICING_TIERS.filter((t) => t.discountPercent > 0).map((tier) => (
          <span
            key={tier.minQty}
            className={`inline-flex items-center gap-1 px-2 py-1 text-[9px] font-bold tracking-wider uppercase ${
              activeTier.minQty === tier.minQty
                ? "bg-foreground text-background"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {tier.minQty}+: {tier.discountPercent}% off
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 mb-3">
        <Tag className="w-4 h-4 text-[hsl(var(--highlight))]" />
        <span className="text-[11px] font-bold tracking-[0.15em] uppercase">Bulk Discounts</span>
      </div>
      <div className="space-y-1.5">
        {PRICING_TIERS.map((tier) => {
          const isActive = activeTier.minQty === tier.minQty;
          const discountedPrice = basePrice ? basePrice * (1 - tier.discountPercent / 100) : null;
          return (
            <div
              key={tier.minQty}
              className={`flex items-center justify-between px-3 py-2 text-xs transition-colors ${
                isActive
                  ? "bg-foreground text-background font-bold"
                  : "bg-muted/50 text-muted-foreground"
              }`}
            >
              <span className="tracking-wider uppercase">
                {tier.minQty === 1 ? "1-4 units" : `${tier.minQty}+ units`}
              </span>
              <span>
                {tier.discountPercent === 0
                  ? "Standard price"
                  : `${tier.discountPercent}% off${discountedPrice ? ` — ₹${discountedPrice.toFixed(0)}/unit` : ""}`}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PricingTiers;
