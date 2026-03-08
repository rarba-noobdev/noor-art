import { useNavigate } from "react-router-dom";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { Minus, Plus, Trash2, ShoppingBag, MessageCircle, ArrowRight } from "lucide-react";

const CartDrawer = () => {
  const navigate = useNavigate();
  const { items, isCartOpen, setIsCartOpen, removeItem, updateQuantity, clearCart, totalItems } = useCart();

  const handleWhatsAppCheckout = () => {
    const itemsList = items
      .map((item) => `• ${item.name} (Qty: ${item.quantity})`)
      .join("\n");
    const message = encodeURIComponent(
      `Hi Noor Art Gallery,\n\nI'd like to enquire about the following artworks:\n\n${itemsList}\n\nPlease share pricing and availability. Thank you!`
    );
    window.open(`https://wa.me/919876543210?text=${message}`, "_blank");
  };

  return (
    <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
      <SheetContent className="flex flex-col w-full sm:max-w-md border-l border-border p-0 bg-background">
        {/* Header */}
        <SheetHeader className="px-6 py-5 border-b border-border">
          <SheetTitle className="font-heading text-lg font-semibold flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-gold" />
            Your Cart ({totalItems})
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground gap-3 px-6">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
              <ShoppingBag className="w-8 h-8 opacity-30" />
            </div>
            <p className="font-heading text-base">Your cart is empty</p>
            <p className="text-xs text-muted-foreground font-body">Discover our collection of Islamic art</p>
          </div>
        ) : (
          <>
            {/* Item List */}
            <div className="flex-1 overflow-y-auto">
              {items.map((item) => (
                <div key={item.id} className="flex items-start gap-4 px-6 py-5 border-b border-border hover:bg-muted/30 transition-colors">
                  {item.image && item.image !== "/placeholder.svg" ? (
                    <img src={item.image} alt={item.name} className="w-16 h-20 object-cover rounded-sm flex-shrink-0" />
                  ) : (
                    <div className="w-16 h-20 bg-gold/10 rounded-sm flex items-center justify-center flex-shrink-0">
                      <span className="font-heading text-lg text-gold">{item.name.charAt(0)}</span>
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <h4 className="font-heading text-sm font-semibold text-foreground truncate">{item.name}</h4>
                    <p className="text-[10px] text-muted-foreground font-body mt-0.5 truncate">{item.spec}</p>

                    <div className="flex items-center gap-2 mt-3">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-7 h-7 border border-border rounded-sm flex items-center justify-center hover:bg-muted transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-semibold w-5 text-center font-body">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-7 h-7 border border-border rounded-sm flex items-center justify-center hover:bg-muted transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-muted-foreground hover:text-destructive transition-colors flex-shrink-0 mt-0.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="border-t border-border px-6 py-5 space-y-3">
              <Button
                onClick={() => { setIsCartOpen(false); navigate("/checkout"); }}
                className="w-full font-body font-semibold text-[11px] tracking-[0.12em] uppercase py-5 gap-2 bg-gold hover:bg-gold/90 text-white rounded-sm"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                Proceed to Checkout
              </Button>
              <Button
                onClick={handleWhatsAppCheckout}
                className="w-full bg-[hsl(142,70%,40%)] hover:bg-[hsl(142,70%,35%)] text-white font-body font-semibold text-[11px] tracking-[0.12em] uppercase py-5 gap-2 rounded-sm"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Enquire via WhatsApp
              </Button>
              <button
                onClick={clearCart}
                className="w-full text-[10px] tracking-[0.12em] uppercase font-body font-semibold text-muted-foreground hover:text-foreground transition-colors py-1.5"
              >
                Clear Cart
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default CartDrawer;
