import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { format } from "date-fns";
import { User, Package, Heart, MapPin, Bell, Loader2, Trash2, Plus, ShoppingBag, CheckCircle2, Clock, Truck, PackageCheck, X, Download, RefreshCw, Edit2, Star, Ban } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import { generateInvoice } from "@/lib/generateInvoice";
import { getProductImage, useProducts } from "@/hooks/useProducts";
import SEO from "@/components/SEO";

// ========== PROFILE TAB ==========
const ProfileTab = () => {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState({ full_name: "", phone: "", company: "", gst_number: "", avatar_url: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [orderCount, setOrderCount] = useState(0);
  const [totalSpend, setTotalSpend] = useState(0);
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwords, setPasswords] = useState({ newPassword: "", confirmPassword: "" });
  const [gstError, setGstError] = useState("");

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const [profileRes, ordersRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle(),
        supabase.from("orders").select("id, coupon_discount", { count: "exact" }).eq("user_id", user.id),
      ]);
      if (profileRes.data) {
        const d = profileRes.data;
        setProfile({ full_name: d.full_name || "", phone: d.phone || "", company: (d as any).company || "", gst_number: (d as any).gst_number || "", avatar_url: (d as any).avatar_url || "" });
      }
      setOrderCount(ordersRes.count || 0);
      setTotalSpend((ordersRes.data || []).reduce((sum, o) => sum + (o.coupon_discount || 0), 0));
      setLoading(false);
    };
    fetch();
  }, [user]);

  const validateGST = (gst: string) => {
    if (!gst) return true;
    return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gst);
  };

  const handleSave = async () => {
    if (!user) return;
    if (profile.gst_number && !validateGST(profile.gst_number)) {
      setGstError("Invalid GST format (e.g., 33AABCT1332L1ZM)");
      return;
    }
    setGstError("");
    setSaving(true);
    await supabase.from("profiles").update({ full_name: profile.full_name, phone: profile.phone, company: profile.company, gst_number: profile.gst_number } as any).eq("user_id", user.id);
    toast.success("Profile updated");
    setSaving(false);
  };

  const handleAvatarUpload = async (file: File) => {
    if (!user) return;
    const path = `${user.id}/avatar.${file.name.split(".").pop()}`;
    await supabase.storage.from("product-images").upload(path, file, { upsert: true, contentType: file.type });
    const { data } = supabase.storage.from("product-images").getPublicUrl(path);
    await supabase.from("profiles").update({ avatar_url: data.publicUrl } as any).eq("user_id", user.id);
    setProfile(p => ({ ...p, avatar_url: data.publicUrl }));
    toast.success("Avatar updated");
  };

  const handleChangePassword = async () => {
    if (passwords.newPassword !== passwords.confirmPassword) { toast.error("Passwords don't match"); return; }
    if (passwords.newPassword.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    const { error } = await supabase.auth.updateUser({ password: passwords.newPassword });
    if (error) { toast.error(error.message); return; }
    toast.success("Password updated");
    setChangingPassword(false);
    setPasswords({ newPassword: "", confirmPassword: "" });
  };

  const handleDeleteAccount = async () => {
    if (!user) return;
    await Promise.all([
      supabase.from("wishlists").delete().eq("user_id", user.id),
      supabase.from("addresses").delete().eq("user_id", user.id),
      supabase.from("notification_preferences").delete().eq("user_id", user.id),
      supabase.from("profiles").delete().eq("user_id", user.id),
    ]);
    await signOut();
    toast.success("Account deleted");
  };

  const getBadge = () => {
    if (orderCount >= 5 || totalSpend >= 50000) return { label: "VIP", className: "bg-[hsl(var(--highlight))] text-white border-transparent" };
    if (orderCount >= 1) return { label: "Active", className: "bg-green-600/20 text-green-700 border-green-300" };
    return { label: "New", className: "bg-muted text-muted-foreground border-border" };
  };
  const badge = getBadge();

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-6">
        <div className="relative group">
          {profile.avatar_url ? <img src={profile.avatar_url} alt="" className="w-20 h-20 rounded-full object-cover" /> :
          <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center"><User className="w-8 h-8 text-muted-foreground" /></div>}
          <label className="absolute inset-0 rounded-full bg-foreground/50 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity">
            <Edit2 className="w-5 h-5 text-background" />
            <input type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && handleAvatarUpload(e.target.files[0])} />
          </label>
        </div>
        <div>
          <h2 className="font-heading text-2xl font-bold">{profile.full_name || "User"}</h2>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="outline" className={`text-[10px] ${badge.className}`}>{badge.label}</Badge>
            <span className="text-xs text-muted-foreground">Member since {user?.created_at ? format(new Date(user.created_at), "MMM yyyy") : ""}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div><label className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground mb-2 block">Full Name</label><Input value={profile.full_name} onChange={e => setProfile(p => ({ ...p, full_name: e.target.value }))} /></div>
        <div><label className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground mb-2 block">Phone</label><Input value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} /></div>
        <div><label className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground mb-2 block">Company</label><Input value={profile.company} onChange={e => setProfile(p => ({ ...p, company: e.target.value }))} /></div>
        <div>
          <label className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground mb-2 block">GST Number</label>
          <Input value={profile.gst_number} onChange={e => { setProfile(p => ({ ...p, gst_number: e.target.value.toUpperCase() })); setGstError(""); }} placeholder="33AABCT1332L1ZM" />
          {gstError && <p className="text-destructive text-xs mt-1">{gstError}</p>}
        </div>
      </div>

      <div className="flex gap-3">
        <Button onClick={handleSave} disabled={saving} className="gap-2">{saving && <Loader2 className="h-4 w-4 animate-spin" />} Save Profile</Button>
        <Button variant="outline" onClick={() => setChangingPassword(true)}>Change Password</Button>
      </div>

      <div className="border-t border-border pt-6"><Button variant="destructive" size="sm" onClick={() => setDeleteOpen(true)} className="gap-2"><Trash2 className="h-4 w-4" /> Delete Account</Button></div>

      <Dialog open={changingPassword} onOpenChange={setChangingPassword}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Change Password</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div><label className="text-xs font-medium text-muted-foreground mb-1 block">New Password</label><Input type="password" value={passwords.newPassword} onChange={e => setPasswords(p => ({ ...p, newPassword: e.target.value }))} /></div>
            <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Confirm Password</label><Input type="password" value={passwords.confirmPassword} onChange={e => setPasswords(p => ({ ...p, confirmPassword: e.target.value }))} /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setChangingPassword(false)}>Cancel</Button><Button onClick={handleChangePassword}>Update Password</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete Account?</AlertDialogTitle><AlertDialogDescription>This will permanently delete your account and all associated data.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={handleDeleteAccount} className="bg-destructive text-destructive-foreground">Delete Forever</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

// ========== Profile data hook for invoice =========
const useProfileData = () => {
  const { user } = useAuth();
  const [profileData, setProfileData] = useState<any>(null);
  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle().then(({ data }) => { if (data) setProfileData(data); });
  }, [user]);
  return profileData;
};

// ========== ORDERS TAB ==========
const statusSteps = ["pending", "confirmed", "processing", "shipped", "delivered"];
const statusIcons: Record<string, any> = { pending: Clock, confirmed: CheckCircle2, processing: Package, shipped: Truck, delivered: PackageCheck };

const OrdersTab = () => {
  const profileData = useProfileData();
  const { user } = useAuth();
  const { addItem } = useCart();
  const { data: products } = useProducts();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [statusHistory, setStatusHistory] = useState<any[]>([]);
  const [orderItems, setOrderItems] = useState<any[]>([]);
  const [cancelling, setCancelling] = useState(false);

  const fetchOrders = async () => {
    if (!user) return;
    const { data } = await supabase.from("orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
    if (data) setOrders(data);
    setLoading(false);
  };

  useEffect(() => { fetchOrders(); }, [user]);

  const viewOrder = async (order: any) => {
    setSelectedOrder(order);
    const [itemsRes, historyRes] = await Promise.all([
      supabase.from("order_items").select("*").eq("order_id", order.id),
      supabase.from("order_status_history").select("*").eq("order_id", order.id).order("created_at", { ascending: true }),
    ]);
    setOrderItems(itemsRes.data || []);
    setStatusHistory(historyRes.data || []);
  };

  const reorder = async (items: any[]) => {
    let outOfStock: string[] = [];
    for (const item of items) {
      const product = products?.find(p => p.slug === item.product_id || p.id === item.product_id);
      if (product && product.stock !== null && product.stock <= 0) {
        outOfStock.push(item.product_name);
      } else {
        addItem({ id: item.product_id, name: item.product_name, spec: item.product_spec || "", image: product ? getProductImage(product) : "/placeholder.svg" });
      }
    }
    if (outOfStock.length > 0) toast.warning(`Out of stock: ${outOfStock.join(", ")}`);
    else toast.success("Items added to cart");
  };

  const cancelOrder = async () => {
    if (!selectedOrder || !user) return;
    setCancelling(true);
    await supabase.from("orders").update({ status: "cancelled", cancelled_at: new Date().toISOString() } as any).eq("id", selectedOrder.id);
    toast.success("Order cancelled");
    setSelectedOrder(null);
    fetchOrders();
    setCancelling(false);
  };

  const downloadInvoice = (order: any) => {
    generateInvoice({
      orderNumber: order.order_number,
      date: format(new Date(order.created_at), "dd MMM yyyy"),
      customerName: order.full_name,
      email: order.email,
      phone: order.phone,
      company: order.company,
      gstNumber: profileData?.gst_number || undefined,
      address: `${order.address_line1}${order.address_line2 ? ", " + order.address_line2 : ""}, ${order.city}, ${order.state} - ${order.pincode}`,
      items: orderItems.map(i => {
        const product = products?.find(p => p.slug === i.product_id || p.id === i.product_id);
        return { product_name: i.product_name, product_spec: i.product_spec, quantity: i.quantity, unit_price: (i as any).unit_price || product?.price || 0, category: product?.category };
      }),
      couponCode: order.coupon_code,
      couponDiscount: order.coupon_discount,
      notes: order.notes,
    });
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  if (selectedOrder) {
    const currentStepIdx = statusSteps.indexOf(selectedOrder.status);
    const canCancel = ["pending", "confirmed"].includes(selectedOrder.status);
    return (
      <div>
        <Button variant="ghost" onClick={() => setSelectedOrder(null)} className="gap-2 mb-6 text-xs uppercase tracking-wider">← Back to Orders</Button>
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-heading text-2xl font-bold">{selectedOrder.order_number}</h3>
              <p className="text-sm text-muted-foreground">{format(new Date(selectedOrder.created_at), "dd MMM yyyy, hh:mm a")}</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button onClick={() => downloadInvoice(selectedOrder)} className="gap-2 text-xs bg-foreground text-background hover:bg-foreground/90"><Download className="h-4 w-4" /> Download Invoice</Button>
              <Button variant="outline" size="sm" onClick={() => reorder(orderItems)} className="gap-2 text-xs"><RefreshCw className="h-4 w-4" /> Reorder</Button>
              {canCancel && (
                <Button variant="destructive" size="sm" onClick={cancelOrder} disabled={cancelling} className="gap-2 text-xs">
                  {cancelling ? <Loader2 className="h-4 w-4 animate-spin" /> : <Ban className="h-4 w-4" />} Cancel Order
                </Button>
              )}
            </div>
          </div>

          {/* Status Timeline */}
          <div className="flex items-center gap-0 overflow-x-auto pb-2">
            {statusSteps.map((step, i) => {
              const Icon = statusIcons[step] || Clock;
              const completed = i <= currentStepIdx && selectedOrder.status !== "cancelled";
              const historyEntry = statusHistory.find(h => h.status === step);
              return (
                <div key={step} className="flex items-center">
                  <div className="flex flex-col items-center min-w-[80px]">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${completed ? "bg-foreground text-background border-foreground" : "bg-muted text-muted-foreground border-border"}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <p className={`text-[10px] mt-1 capitalize font-semibold ${completed ? "text-foreground" : "text-muted-foreground"}`}>{step}</p>
                    {historyEntry && <p className="text-[9px] text-muted-foreground">{format(new Date(historyEntry.created_at), "dd MMM, HH:mm")}</p>}
                  </div>
                  {i < statusSteps.length - 1 && <div className={`h-0.5 w-8 ${i < currentStepIdx ? "bg-foreground" : "bg-border"}`} />}
                </div>
              );
            })}
          </div>

          {selectedOrder.status === "cancelled" && (
            <div className="bg-destructive/10 border border-destructive/30 p-4 text-sm text-destructive font-semibold">Order Cancelled</div>
          )}

          {selectedOrder.tracking_number && (
            <div className="bg-muted p-4">
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Tracking Number</p>
              <p className="font-mono font-bold">{selectedOrder.tracking_number}</p>
            </div>
          )}

          <div>
            <h4 className="text-xs font-bold tracking-[0.2em] uppercase mb-3">Items</h4>
            <div className="space-y-3">
              {orderItems.map(item => {
                const product = products?.find(p => p.slug === item.product_id || p.id === item.product_id);
                return (
                  <div key={item.id} className="flex items-center gap-4 border border-border p-3">
                    {product && <img src={getProductImage(product)} alt="" className="w-14 h-14 object-cover bg-muted" />}
                    <div className="flex-1">
                      <p className="font-heading text-sm font-bold uppercase">{item.product_name}</p>
                      <p className="text-xs text-muted-foreground">{item.product_spec || "—"}</p>
                    </div>
                    <span className="text-sm">× {item.quantity}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold tracking-[0.2em] uppercase mb-3">Shipping Address</h4>
            <p className="text-sm">{selectedOrder.address_line1}{selectedOrder.address_line2 && `, ${selectedOrder.address_line2}`}</p>
            <p className="text-sm">{selectedOrder.city}, {selectedOrder.state} - {selectedOrder.pincode}</p>
          </div>

          {selectedOrder.coupon_code && (
            <div><h4 className="text-xs font-bold tracking-[0.2em] uppercase mb-2">Coupon Applied</h4><Badge variant="outline">{selectedOrder.coupon_code} — ₹{selectedOrder.coupon_discount} off</Badge></div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      {orders.length === 0 ? (
        <div className="text-center py-16">
          <Package className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="font-heading text-xl font-bold mb-2">No orders yet</h3>
          <p className="text-sm text-muted-foreground mb-6">Start shopping to see your orders here</p>
          <Link to="/products" className="inline-flex items-center gap-2 px-6 py-3 bg-foreground text-background text-xs font-bold uppercase tracking-wider">Browse Products</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map(order => {
            return (
              <div key={order.id} onClick={() => viewOrder(order)} className="border border-border p-4 cursor-pointer hover:bg-muted/50 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-sm font-bold">{order.order_number}</span>
                  <Badge variant="outline" className="text-[10px]">{order.status}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">{format(new Date(order.created_at), "dd MMM yyyy")} · {order.city}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ========== WISHLIST TAB ==========
const WishlistTab = () => {
  const { user } = useAuth();
  const { addItem } = useCart();
  const { data: products } = useProducts();
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const { data } = await supabase.from("wishlists").select("product_id").eq("user_id", user.id);
      setWishlistIds((data || []).map(w => w.product_id));
      setLoading(false);
    };
    fetch();

    const channel = supabase.channel("wishlist-products").on("postgres_changes", { event: "UPDATE", schema: "public", table: "products" }, (payload) => {
      if (payload.old && (payload.old as any).stock === 0 && (payload.new as any).stock > 0) {
        toast.info(`${(payload.new as any).name} is back in stock!`);
      }
    }).subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const moveToCart = async (p: any) => {
    if (!user) return;
    addItem({ id: p.slug, name: p.name, spec: p.spec, image: getProductImage(p) });
    await supabase.from("wishlists").delete().eq("user_id", user.id).eq("product_id", p.id);
    setWishlistIds(prev => prev.filter(id => id !== p.id));
    toast.success("Moved to cart");
  };

  const removeFromWishlist = async (productId: string) => {
    if (!user) return;
    await supabase.from("wishlists").delete().eq("user_id", user.id).eq("product_id", productId);
    setWishlistIds(prev => prev.filter(id => id !== productId));
    toast.success("Removed from wishlist");
  };

  const wishlistProducts = (products || []).filter(p => wishlistIds.includes(p.id));

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  return (
    <div>
      {wishlistProducts.length === 0 ? (
        <div className="text-center py-16">
          <Heart className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="font-heading text-xl font-bold mb-2">Wishlist is empty</h3>
          <p className="text-sm text-muted-foreground mb-6">Save products you love for later</p>
          <Link to="/products" className="inline-flex items-center gap-2 px-6 py-3 bg-foreground text-background text-xs font-bold uppercase tracking-wider">Browse Products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {wishlistProducts.map(p => (
            <div key={p.id} className="border border-border overflow-hidden group">
              <Link to={`/products/${p.slug}`}>
                <div className="relative aspect-square bg-muted overflow-hidden">
                  <img src={getProductImage(p)} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  {p.stock !== null && p.stock > 0 && <Badge className="absolute top-2 right-2 bg-green-500 text-white text-[10px]">Back in Stock</Badge>}
                </div>
              </Link>
              <div className="p-4">
                <p className="text-[10px] text-muted-foreground tracking-[0.2em] uppercase">{p.category}</p>
                <h3 className="font-heading text-sm font-bold uppercase">{p.name}</h3>
                {p.price && <p className="text-sm font-bold mt-1">₹{p.price}</p>}
                <div className="flex gap-2 mt-3">
                  <Button size="sm" className="flex-1 text-xs gap-1" onClick={() => moveToCart(p)}>
                    <ShoppingBag className="w-3 h-3" /> Move to Cart
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => removeFromWishlist(p.id)}><X className="w-4 h-4" /></Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ========== ADDRESSES TAB ==========
const AddressesTab = () => {
  const { user } = useAuth();
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ label: "Home", full_name: "", phone: "", address_line1: "", address_line2: "", city: "", state: "", pincode: "", country: "India", is_default: false });

  const fetchAddresses = async () => { if (!user) return; const { data } = await supabase.from("addresses").select("*").eq("user_id", user.id).order("is_default", { ascending: false }); setAddresses(data || []); setLoading(false); };
  useEffect(() => { fetchAddresses(); }, [user]);

  const openAdd = () => { setEditing(null); setForm({ label: "Home", full_name: "", phone: "", address_line1: "", address_line2: "", city: "", state: "", pincode: "", country: "India", is_default: false }); setDialogOpen(true); };
  const openEdit = (addr: any) => { setEditing(addr); setForm(addr); setDialogOpen(true); };

  const handleSave = async () => {
    if (!user) return;
    if (!form.full_name || !form.address_line1 || !form.city || !form.state || !form.pincode) { toast.error("Please fill required fields"); return; }
    if (form.is_default) await supabase.from("addresses").update({ is_default: false }).eq("user_id", user.id);
    if (editing) { await supabase.from("addresses").update({ ...form }).eq("id", editing.id); toast.success("Address updated"); }
    else { await supabase.from("addresses").insert({ ...form, user_id: user.id }); toast.success("Address added"); }
    setDialogOpen(false); fetchAddresses();
  };

  const handleDelete = async (id: string) => { await supabase.from("addresses").delete().eq("id", id); toast.success("Address deleted"); fetchAddresses(); };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-heading text-lg font-bold">Saved Addresses</h3>
        <Button onClick={openAdd} size="sm" className="gap-2 text-xs"><Plus className="h-4 w-4" /> Add Address</Button>
      </div>
      {addresses.length === 0 ? (
        <div className="text-center py-16"><MapPin className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" /><p className="text-muted-foreground text-sm">No saved addresses</p></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {addresses.map(addr => (
            <div key={addr.id} className={`border p-4 relative ${addr.is_default ? "border-foreground" : "border-border"}`}>
              {addr.is_default && <Badge className="absolute top-2 right-2 text-[10px]">Default</Badge>}
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">{addr.label}</p>
              <p className="text-sm font-semibold">{addr.full_name}</p>
              <p className="text-sm">{addr.address_line1}{addr.address_line2 && `, ${addr.address_line2}`}</p>
              <p className="text-sm">{addr.city}, {addr.state} - {addr.pincode}</p>
              <p className="text-xs text-muted-foreground mt-1">{addr.phone}</p>
              <div className="flex gap-2 mt-3">
                <Button variant="ghost" size="sm" onClick={() => openEdit(addr)}><Edit2 className="h-4 w-4" /></Button>
                <Button variant="ghost" size="sm" className="text-destructive" onClick={() => handleDelete(addr.id)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </div>
          ))}
        </div>
      )}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? "Edit Address" : "Add Address"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Label</label><Input value={form.label} onChange={e => setForm(p => ({ ...p, label: e.target.value }))} placeholder="Home" /></div>
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Full Name *</label><Input value={form.full_name} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))} /></div>
            </div>
            <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Phone *</label><Input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} /></div>
            <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Address Line 1 *</label><Input value={form.address_line1} onChange={e => setForm(p => ({ ...p, address_line1: e.target.value }))} /></div>
            <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Address Line 2</label><Input value={form.address_line2} onChange={e => setForm(p => ({ ...p, address_line2: e.target.value }))} /></div>
            <div className="grid grid-cols-3 gap-4">
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">City *</label><Input value={form.city} onChange={e => setForm(p => ({ ...p, city: e.target.value }))} /></div>
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">State *</label><Input value={form.state} onChange={e => setForm(p => ({ ...p, state: e.target.value }))} /></div>
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Pincode *</label><Input value={form.pincode} onChange={e => setForm(p => ({ ...p, pincode: e.target.value }))} /></div>
            </div>
            <div className="flex items-center gap-2"><Switch checked={form.is_default} onCheckedChange={v => setForm(p => ({ ...p, is_default: v }))} /><label className="text-sm">Set as default address</label></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button onClick={handleSave}>{editing ? "Save" : "Add Address"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// ========== NOTIFICATION PREFERENCES TAB ==========
const NotificationPrefsTab = () => {
  const { user } = useAuth();
  const [prefs, setPrefs] = useState({ order_updates: true, promotional_offers: false, back_in_stock_alerts: true, new_product_launches: false, whatsapp_notifications: false, whatsapp_phone: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const { data } = await supabase.from("notification_preferences").select("*").eq("user_id", user.id).maybeSingle();
      if (data) setPrefs(data as any);
      setLoading(false);
    };
    fetch();
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    if (prefs.whatsapp_notifications && !prefs.whatsapp_phone) { toast.error("WhatsApp phone number is required"); return; }
    setSaving(true);
    const { data: existing } = await supabase.from("notification_preferences").select("id").eq("user_id", user.id).maybeSingle();
    if (existing) await supabase.from("notification_preferences").update(prefs).eq("user_id", user.id);
    else await supabase.from("notification_preferences").insert({ ...prefs, user_id: user.id });
    toast.success("Preferences saved");
    setSaving(false);
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  const toggles = [
    { key: "order_updates", label: "Order Status Updates", desc: "Get notified when your order status changes" },
    { key: "promotional_offers", label: "Promotional Offers", desc: "Receive special deals and discount offers" },
    { key: "back_in_stock_alerts", label: "Back-in-Stock Alerts", desc: "Get notified when wishlisted products are back" },
    { key: "new_product_launches", label: "New Product Launches", desc: "Be the first to know about new products" },
  ];

  return (
    <div className="space-y-6">
      <h3 className="font-heading text-lg font-bold">Email Notifications</h3>
      <div className="space-y-4">
        {toggles.map(t => (
          <div key={t.key} className="flex items-center justify-between py-3 border-b border-border">
            <div><p className="text-sm font-semibold">{t.label}</p><p className="text-xs text-muted-foreground">{t.desc}</p></div>
            <Switch checked={(prefs as any)[t.key]} onCheckedChange={v => setPrefs(p => ({ ...p, [t.key]: v }))} />
          </div>
        ))}
      </div>
      <div className="pt-4">
        <h3 className="font-heading text-lg font-bold mb-4">WhatsApp Notifications</h3>
        <div className="flex items-center justify-between py-3 border-b border-border">
          <div><p className="text-sm font-semibold">WhatsApp Updates</p><p className="text-xs text-muted-foreground">Receive order updates via WhatsApp</p></div>
          <Switch checked={prefs.whatsapp_notifications} onCheckedChange={v => setPrefs(p => ({ ...p, whatsapp_notifications: v }))} />
        </div>
        {prefs.whatsapp_notifications && (
          <div className="mt-3">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">WhatsApp Phone Number *</label>
            <Input value={prefs.whatsapp_phone || ""} onChange={e => setPrefs(p => ({ ...p, whatsapp_phone: e.target.value }))} placeholder="+91 98765 43210" />
          </div>
        )}
      </div>
      <Button onClick={handleSave} disabled={saving} className="gap-2">{saving && <Loader2 className="h-4 w-4 animate-spin" />} Save Preferences</Button>
    </div>
  );
};

// ========== MAIN ACCOUNT PAGE ==========
const Account = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { if (!loading && !user) navigate("/", { replace: true }); }, [user, loading, navigate]);

  if (loading) return (<><Navbar /><main className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></main><Footer /></>);
  if (!user) return null;

  return (
    <><SEO title="My Account" description="Manage your Noor Art Gallery account – view orders, track shipments, and update preferences." noindex={true} /><Navbar />
      <main className="min-h-screen bg-background">
        <div className="border-b border-border"><div className="container mx-auto max-w-5xl px-4 lg:px-8 py-4"><nav className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.15em] uppercase text-muted-foreground"><Link to="/" className="hover:text-foreground transition-colors">Home</Link><span>/</span><span className="text-foreground">My Account</span></nav></div></div>
        <div className="container mx-auto max-w-5xl px-4 lg:px-8 py-12">
          <h1 className="font-heading text-4xl font-bold uppercase mb-8">My Account</h1>
          <Tabs defaultValue="profile" className="space-y-8">
            <TabsList className="grid w-full grid-cols-5 h-auto">
              <TabsTrigger value="profile" className="gap-2 text-xs py-3"><User className="w-4 h-4" /> Profile</TabsTrigger>
              <TabsTrigger value="orders" className="gap-2 text-xs py-3"><Package className="w-4 h-4" /> Orders</TabsTrigger>
              <TabsTrigger value="wishlist" className="gap-2 text-xs py-3"><Heart className="w-4 h-4" /> Wishlist</TabsTrigger>
              <TabsTrigger value="addresses" className="gap-2 text-xs py-3"><MapPin className="w-4 h-4" /> Addresses</TabsTrigger>
              <TabsTrigger value="notifications" className="gap-2 text-xs py-3"><Bell className="w-4 h-4" /> Notifications</TabsTrigger>
            </TabsList>
            <TabsContent value="profile"><ProfileTab /></TabsContent>
            <TabsContent value="orders"><OrdersTab /></TabsContent>
            <TabsContent value="wishlist"><WishlistTab /></TabsContent>
            <TabsContent value="addresses"><AddressesTab /></TabsContent>
            <TabsContent value="notifications"><NotificationPrefsTab /></TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer /><CartDrawer />
    </>
  );
};

export default Account;
