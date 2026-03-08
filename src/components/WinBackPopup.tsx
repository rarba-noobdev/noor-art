import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useNavigate } from "react-router-dom";
import { ShoppingBag, ArrowRight, Tag } from "lucide-react";

const WIN_BACK_KEY = "tijet-winback-shown";
const WIN_BACK_DELAY = 3000; // 3s after page load

const WinBackPopup = () => {
  const [open, setOpen] = useState(false);
  const { items, totalItems, setIsCartOpen } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    // Only show if user has items from a previous session and hasn't seen this popup recently
    const lastShown = localStorage.getItem(WIN_BACK_KEY);
    const hoursSinceShown = lastShown ? (Date.now() - parseInt(lastShown)) / (1000 * 60 * 60) : Infinity;
    
    // Show if: items in cart, more than 24h since last shown, and not currently on checkout
    if (totalItems > 0 && hoursSinceShown > 24 && window.location.pathname !== "/checkout") {
      const timer = setTimeout(() => setOpen(true), WIN_BACK_DELAY);
      return () => clearTimeout(timer);
    }
  }, []); // Only on mount

  const handleDismiss = () => {
    localStorage.setItem(WIN_BACK_KEY, Date.now().toString());
    setOpen(false);
  };

  const handleViewCart = () => {
    handleDismiss();
    setIsCartOpen(true);
  };

  const handleCheckout = () => {
    handleDismiss();
    navigate("/checkout");
  };

  if (totalItems === 0) return null;

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) handleDismiss(); }}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden gap-0">
        <div className="bg-foreground text-background px-8 pt-10 pb-8 text-center">
          <div className="w-14 h-14 bg-background/10 flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <DialogHeader>
            <DialogTitle className="font-heading text-3xl uppercase tracking-wide text-center text-background">
              You Left Items Behind!
            </DialogTitle>
          </DialogHeader>
          <p className="text-background/60 text-sm mt-3">
            You have {totalItems} item{totalItems > 1 ? "s" : ""} waiting in your cart.
          </p>
        </div>

        <div className="p-8 space-y-4">
          {/* Show first 3 items */}
          <div className="space-y-3 mb-2">
            {items.slice(0, 3).map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <img src={item.image} alt={item.name} className="w-10 h-10 object-cover bg-muted" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wide truncate">{item.name}</p>
                  <p className="text-[10px] text-muted-foreground">Qty: {item.quantity}</p>
                </div>
              </div>
            ))}
            {items.length > 3 && (
              <p className="text-xs text-muted-foreground">+{items.length - 3} more item{items.length - 3 > 1 ? "s" : ""}</p>
            )}
          </div>

          <div className="flex items-center gap-2 p-3 bg-muted text-sm">
            <Tag className="w-4 h-4 text-[hsl(var(--highlight))] shrink-0" />
            <span className="text-xs">
              <strong>Bulk discounts available!</strong> Order 5+ units for up to 25% off.
            </span>
          </div>

          <Button onClick={handleCheckout} className="w-full font-heading font-bold text-xs tracking-[0.15em] uppercase py-6 gap-2">
            <ArrowRight className="w-4 h-4" /> Complete Your Order
          </Button>
          <Button variant="outline" onClick={handleViewCart} className="w-full text-xs tracking-[0.15em] uppercase">
            View Cart
          </Button>
          <button
            onClick={handleDismiss}
            className="w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors uppercase tracking-wider"
          >
            Maybe later
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default WinBackPopup;
