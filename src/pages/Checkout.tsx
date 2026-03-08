import { useState, useEffect, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, ShoppingBag, CheckCircle2, Loader2, Tag, X, ChevronDown, ChevronUp, Check } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { z } from "zod";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import SEO from "@/components/SEO";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useProducts, getProductImage } from "@/hooks/useProducts";
import { getActiveTier, getDiscountedPrice, formatPrice } from "@/lib/pricing";

const checkoutSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required").max(100),
  email: z.string().trim().email("Invalid email address").max(255),
  phone: z.string().trim().min(7, "Phone number is required").max(20),
  company: z.string().trim().max(200).optional().or(z.literal("")),
  addressLine1: z.string().trim().min(1, "Address is required").max(300),
  addressLine2: z.string().trim().max(300).optional().or(z.literal("")),
  city: z.string().trim().min(1, "City is required").max(100),
  state: z.string().trim().min(1, "State is required").max(100),
  pincode: z.string().trim().min(4, "Pincode is required").max(10),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

const formatINR = (n: number) =>
  `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const Checkout = () => {
  const { items, totalItems, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: products } = useProducts();

  const [form, setForm] = useState<CheckoutForm>({
    fullName: "", email: "", phone: "", company: "", addressLine1: "", addressLine2: "", city: "", state: "", pincode: "", notes: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState<string | null>(null);

  // Coupon state
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; type: string; value: number; discount: number } | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState("");

  // Mobile toggle
  const [showMobileItems, setShowMobileItems] = useState(false);

  // Pre-fill for logged-in users
  useEffect(() => {
    if (!user) return;
    const fetchProfile = async () => {
      const { data } = await supabase.from("profiles").select("full_name, phone").eq("user_id", user.id).maybeSingle();
      if (data) {
        setForm(prev => ({ ...prev, fullName: data.full_name || prev.fullName, phone: data.phone || prev.phone, email: user.email || prev.email }));
      } else {
        setForm(prev => ({ ...prev, email: user.email || prev.email }));
      }

      // Try to load default address
      const { data: addr } = await supabase.from("addresses").select("*").eq("user_id", user.id).eq("is_default", true).maybeSingle();
      if (addr) {
        setForm(prev => ({
          ...prev,
          fullName: addr.full_name || prev.fullName,
          phone: addr.phone || prev.phone,
          addressLine1: addr.address_line1,
          addressLine2: addr.address_line2 || "",
          city: addr.city,
          state: addr.state,
          pincode: addr.pincode,
        }));
      }
    };
    fetchProfile();
  }, [user]);

  const updateField = (field: keyof CheckoutForm, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: "" }));
  };

  // Build enriched items with prices
  const enrichedItems = useMemo(() => {
    return items.map(item => {
      const product = products?.find(p => p.slug === item.id || p.id === item.id);
      const unitPrice = product?.price || 0;
      const tier = getActiveTier(item.quantity);
      const discPct = tier.discountPercent;
      const lineTotal = unitPrice * item.quantity * (1 - discPct / 100);
      const image = product ? getProductImage(product) : item.image;
      const category = product?.category || "";
      return { ...item, unitPrice, discPct, lineTotal, image, category };
    });
  }, [items, products]);

  const hasPrice = enrichedItems.some(i => i.unitPrice > 0);

  const subtotal = enrichedItems.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const totalBulkDiscount = enrichedItems.reduce((s, i) => {
    const full = i.unitPrice * i.quantity;
    return s + (full - i.lineTotal);
  }, 0);
  const netBeforeCoupon = subtotal - totalBulkDiscount;

  // Compute coupon discount amount
  const couponDiscountAmount = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.type === "percentage") {
      return netBeforeCoupon * (appliedCoupon.value / 100);
    }
    return appliedCoupon.value;
  }, [appliedCoupon, netBeforeCoupon]);

  const netAfterCoupon = netBeforeCoupon - couponDiscountAmount;
  const gst = netAfterCoupon * 0.18;
  const grandTotal = netAfterCoupon + gst;

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponError("");

    const { data: coupon } = await supabase.from("coupons").select("*").eq("code", couponCode.trim().toUpperCase()).eq("enabled", true).maybeSingle();

    if (!coupon) { setCouponError("Invalid or expired coupon"); setCouponLoading(false); return; }
    if ((coupon as any).expiry_date && new Date((coupon as any).expiry_date) < new Date()) { setCouponError("Invalid or expired coupon"); setCouponLoading(false); return; }
    if ((coupon as any).max_uses && (coupon as any).usage_count >= (coupon as any).max_uses) { setCouponError("Invalid or expired coupon"); setCouponLoading(false); return; }

    // Check per-user limit
    if (user) {
      const { count } = await supabase.from("coupon_usage").select("id", { count: "exact", head: true }).eq("coupon_id", (coupon as any).id).eq("user_id", user.id);
      if ((count || 0) >= (coupon as any).per_user_limit) { setCouponError("You've already used this coupon"); setCouponLoading(false); return; }
    }

    const discount = (coupon as any).type === "percentage" ? (coupon as any).value : (coupon as any).value;
    setAppliedCoupon({ code: (coupon as any).code, type: (coupon as any).type, value: (coupon as any).value, discount });
    toast.success(`Coupon ${(coupon as any).code} applied!`);
    setCouponLoading(false);
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = checkoutSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach(err => { if (err.path[0]) fieldErrors[err.path[0] as string] = err.message; });
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    setErrors({});

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: user?.id || null,
        order_number: "TEMP",
        full_name: form.fullName,
        email: form.email,
        phone: form.phone,
        company: form.company || null,
        address_line1: form.addressLine1,
        address_line2: form.addressLine2 || null,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        notes: form.notes || null,
        coupon_code: appliedCoupon?.code || null,
        coupon_discount: couponDiscountAmount || 0,
      } as any)
      .select("id, order_number")
      .single();

    if (orderError || !order) {
      toast.error("Failed to place order. Please try again.");
      setLoading(false);
      return;
    }

    const orderItems = items.map(item => ({
      order_id: order.id,
      product_id: item.id,
      product_name: item.name,
      product_spec: item.spec,
      quantity: item.quantity,
    }));

    const { error: itemsError } = await supabase.from("order_items").insert(orderItems);

    if (itemsError) {
      toast.error("Order created but items failed to save. Contact support.");
      setLoading(false);
      return;
    }

    // Record coupon usage
    if (appliedCoupon) {
      const { data: couponData } = await supabase.from("coupons").select("id").eq("code", appliedCoupon.code).maybeSingle();
      if (couponData) {
        await supabase.from("coupon_usage").insert({ coupon_id: (couponData as any).id, user_id: user?.id || null, order_id: order.id });
        await supabase.from("coupons").update({ usage_count: (await supabase.from("coupons").select("usage_count").eq("id", (couponData as any).id).single()).data?.usage_count as number + 1 } as any).eq("id", (couponData as any).id);
      }
    }

    clearCart();
    setOrderPlaced(order.order_number);
    setLoading(false);
  };

  // Order success view
  if (orderPlaced) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-background flex items-center justify-center px-4">
          <div className="max-w-md w-full text-center py-20">
            <div className="w-16 h-16 bg-[hsl(142,70%,40%)] text-white flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h1 className="font-heading text-4xl font-bold uppercase mb-3">Order Placed!</h1>
            <p className="text-muted-foreground text-sm mb-2">
              Your order <strong className="text-foreground">{orderPlaced}</strong> has been received.
            </p>
            <p className="text-muted-foreground text-sm mb-8">
              Our team will review your enquiry and get back to you shortly.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/products" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-foreground text-background text-[11px] font-bold tracking-[0.15em] uppercase hover:bg-foreground/90 transition-colors">Continue Shopping</Link>
              {user && <Link to="/account" className="inline-flex items-center justify-center gap-2 px-8 py-4 border border-border text-[11px] font-bold tracking-[0.15em] uppercase hover:bg-muted transition-colors">View Orders</Link>}
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // Empty cart
  if (totalItems === 0 && !orderPlaced) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-background flex items-center justify-center px-4">
          <div className="max-w-md w-full text-center py-20">
            <div className="w-20 h-20 bg-muted flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="w-10 h-10 text-muted-foreground/40" />
            </div>
            <h1 className="font-heading text-3xl font-bold uppercase mb-3">Your Cart is Empty</h1>
            <p className="text-muted-foreground text-sm mb-8">Add products before checking out.</p>
            <Link to="/products" className="inline-flex items-center gap-2 px-8 py-4 bg-foreground text-background text-[11px] font-bold tracking-[0.15em] uppercase hover:bg-foreground/90 transition-colors">Browse Products</Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // Item list content (shared between desktop and mobile)
  const itemsList = (
    <div className="space-y-0">
      {enrichedItems.map(item => (
        <div key={item.id} className="flex items-center gap-3 py-3 px-3 hover:bg-gray-50 transition-colors border-b border-border last:border-b-0">
          {/* Thumbnail */}
          {item.image && item.image !== "/placeholder.svg" ? (
            <img src={item.image} alt={item.name} className="w-10 h-10 object-cover flex-shrink-0" />
          ) : (
            <div className="w-10 h-10 bg-foreground text-background flex items-center justify-center flex-shrink-0 text-sm font-bold uppercase">
              {item.name.charAt(0)}
            </div>
          )}
          {/* Name & Category */}
          <div className="flex-1 min-w-0">
            <p className="font-heading text-xs font-bold uppercase tracking-wide truncate">{item.name}</p>
            <p className="text-[10px] text-muted-foreground truncate">{item.category || item.spec}</p>
          </div>
          {/* Qty badge */}
          <span className="text-xs text-muted-foreground flex-shrink-0">×{item.quantity}</span>
          {/* Line total */}
          {item.unitPrice > 0 && (
            <span className="text-xs font-bold flex-shrink-0 text-right min-w-[60px]">{formatINR(item.lineTotal)}</span>
          )}
        </div>
      ))}
    </div>
  );

  return (
    <>
      <SEO
        title="Checkout"
        description="Complete your art order. Secure checkout for Islamic art paintings and calligraphy from Noor Art Gallery."
        noindex={true}
      />
      <Navbar />
      <main className="min-h-screen bg-background">
        <div className="border-b border-border">
          <div className="container mx-auto max-w-7xl px-4 lg:px-8 py-4">
            <nav className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.15em] uppercase text-muted-foreground">
              <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
              <span>/</span>
              <span className="text-foreground">Checkout</span>
            </nav>
          </div>
        </div>

        <div className="container mx-auto max-w-7xl px-4 lg:px-8 py-12">
          <h1 className="font-heading text-4xl md:text-5xl font-bold uppercase mb-10">Checkout</h1>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">

              {/* ───── Order Summary Sidebar ───── */}
              <div className="lg:col-span-1 order-first lg:order-last">
                <div className="sticky top-24 bg-white border border-border">
                  {/* Header */}
                  <div className="px-5 py-4 border-b border-border">
                    <h2 className="font-heading text-base font-bold uppercase tracking-[0.12em]">Order Summary</h2>
                  </div>

                  {/* Mobile items toggle */}
                  <div className="lg:hidden border-b border-border">
                    <button
                      type="button"
                      onClick={() => setShowMobileItems(!showMobileItems)}
                      className="w-full flex items-center justify-between px-5 py-3 text-xs font-semibold tracking-wider uppercase text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <span>Show Items ({totalItems})</span>
                      {showMobileItems ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    {showMobileItems && itemsList}
                  </div>

                  {/* Desktop items list */}
                  <div className="hidden lg:block">
                    <div className={`${items.length > 4 ? "max-h-[240px] overflow-y-auto" : ""}`}>
                      {itemsList}
                    </div>
                  </div>

                  {/* Coupon Section */}
                  <div className="px-5 py-4 border-t border-border">
                    <h3 className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground mb-3">Coupon Code</h3>
                    {appliedCoupon ? (
                      <div className="flex items-center justify-between bg-green-50 border border-green-200 p-3">
                        <div className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-green-600" />
                          <span className="font-mono font-bold text-sm">{appliedCoupon.code}</span>
                          <span className="text-xs text-green-700">
                            {appliedCoupon.type === "percentage" ? `${appliedCoupon.value}% off` : `-${formatINR(appliedCoupon.value)}`}
                          </span>
                        </div>
                        <button type="button" onClick={removeCoupon} className="text-muted-foreground hover:text-destructive transition-colors"><X className="w-4 h-4" /></button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <Input value={couponCode} onChange={e => { setCouponCode(e.target.value); setCouponError(""); }} placeholder="Enter code" className="uppercase text-sm" />
                        <Button type="button" variant="outline" onClick={applyCoupon} disabled={couponLoading} className="text-xs shrink-0">
                          {couponLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Apply"}
                        </Button>
                      </div>
                    )}
                    {couponError && <p className="text-destructive text-xs mt-2">{couponError}</p>}
                  </div>

                  {/* Totals Block */}
                  <div className="px-5 py-4 border-t border-border space-y-2.5">
                    {hasPrice ? (
                      <>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Subtotal</span>
                          <span>{formatINR(subtotal)}</span>
                        </div>
                        {totalBulkDiscount > 0 && (
                          <div className="flex justify-between text-sm">
                            <span className="text-green-700">Bulk Discount</span>
                            <span className="text-green-700 font-semibold">−{formatINR(totalBulkDiscount)}</span>
                          </div>
                        )}
                        {appliedCoupon && couponDiscountAmount > 0 && (
                          <div className="flex justify-between text-sm">
                            <span className="text-green-700">Coupon "{appliedCoupon.code}"</span>
                            <span className="text-green-700 font-semibold">−{formatINR(couponDiscountAmount)}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">GST (18%)</span>
                          <span>{formatINR(gst)}</span>
                        </div>
                      </>
                    ) : (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Total Items</span>
                        <span className="font-bold">{totalItems}</span>
                      </div>
                    )}
                  </div>

                  {/* Grand Total */}
                  {hasPrice ? (
                    <div className="bg-foreground text-background px-5 py-4 flex justify-between items-center">
                      <span className="font-heading font-bold text-sm uppercase tracking-wider">Grand Total</span>
                      <span className="font-heading font-bold text-xl">{formatINR(grandTotal)}</span>
                    </div>
                  ) : (
                    <div className="bg-foreground text-background px-5 py-4 flex justify-between items-center">
                      <span className="font-heading font-bold text-sm uppercase tracking-wider">Pricing</span>
                      <span className="font-heading font-bold text-sm">On Enquiry</span>
                    </div>
                  )}

                  {/* Enquiry note */}
                  <div className="px-5 py-3">
                    <p className="text-[10px] text-muted-foreground leading-relaxed">
                      This is an enquiry order. Our team will contact you with pricing and availability.
                    </p>
                  </div>

                  {/* Submit */}
                  <div className="px-5 pb-5">
                    <button type="submit" disabled={loading} className="w-full inline-flex items-center justify-center gap-2 px-8 py-4 bg-foreground text-background text-[11px] font-bold tracking-[0.15em] uppercase hover:bg-foreground/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                      {loading ? (<><Loader2 className="w-4 h-4 animate-spin" /> Processing...</>) : "Place Order"}
                    </button>

                    <Link to="/products" className="mt-3 w-full inline-flex items-center justify-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors uppercase tracking-wider py-2">
                      <ArrowLeft className="w-3.5 h-3.5" /> Continue Shopping
                    </Link>
                  </div>
                </div>
              </div>

              {/* ───── Left: Form ───── */}
              <div className="lg:col-span-2 space-y-8">
                <div>
                  <h2 className="text-[11px] font-bold tracking-[0.2em] uppercase mb-6 pb-3 border-b border-border">Contact Information</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <InputField label="Full Name *" value={form.fullName} onChange={v => updateField("fullName", v)} error={errors.fullName} placeholder="John Doe" />
                    <InputField label="Email *" type="email" value={form.email} onChange={v => updateField("email", v)} error={errors.email} placeholder="you@example.com" />
                    <InputField label="Phone *" type="tel" value={form.phone} onChange={v => updateField("phone", v)} error={errors.phone} placeholder="+91 98765 43210" />
                    <InputField label="Company" value={form.company || ""} onChange={v => updateField("company", v)} error={errors.company} placeholder="Company name (optional)" />
                  </div>
                </div>

                <div>
                  <h2 className="text-[11px] font-bold tracking-[0.2em] uppercase mb-6 pb-3 border-b border-border">Shipping Address</h2>
                  <div className="grid grid-cols-1 gap-5">
                    <InputField label="Address Line 1 *" value={form.addressLine1} onChange={v => updateField("addressLine1", v)} error={errors.addressLine1} placeholder="Street address" />
                    <InputField label="Address Line 2" value={form.addressLine2 || ""} onChange={v => updateField("addressLine2", v)} error={errors.addressLine2} placeholder="Apartment (optional)" />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                      <InputField label="City *" value={form.city} onChange={v => updateField("city", v)} error={errors.city} placeholder="Chennai" />
                      <InputField label="State *" value={form.state} onChange={v => updateField("state", v)} error={errors.state} placeholder="Tamil Nadu" />
                      <InputField label="Pincode *" value={form.pincode} onChange={v => updateField("pincode", v)} error={errors.pincode} placeholder="600077" />
                    </div>
                  </div>
                </div>

                <div>
                  <h2 className="text-[11px] font-bold tracking-[0.2em] uppercase mb-6 pb-3 border-b border-border">Order Notes</h2>
                  <textarea value={form.notes || ""} onChange={e => updateField("notes", e.target.value)} placeholder="Any special requirements..." rows={4} className="w-full px-0 py-3 border-0 border-b border-border bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground text-sm resize-none transition-colors" />
                </div>
              </div>
            </div>
          </form>
        </div>
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
};

const InputField = ({ label, value, onChange, error, placeholder, type = "text" }: { label: string; value: string; onChange: (v: string) => void; error?: string; placeholder?: string; type?: string; }) => (
  <div>
    <label className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground mb-2 block">{label}</label>
    <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="w-full px-0 py-2.5 border-0 border-b border-border bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground text-sm transition-colors" />
    {error && <p className="text-destructive text-xs mt-1">{error}</p>}
  </div>
);

export default Checkout;
