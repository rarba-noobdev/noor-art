import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Pencil, Trash2, Loader2, Tag } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

interface Coupon {
  id: string;
  code: string;
  type: string;
  value: number;
  min_order_value: number;
  max_uses: number | null;
  per_user_limit: number;
  expiry_date: string | null;
  applicable_categories: string[];
  enabled: boolean;
  usage_count: number;
  created_at: string;
}

interface CouponForm {
  code: string;
  type: string;
  value: string;
  min_order_value: string;
  max_uses: string;
  per_user_limit: string;
  expiry_date: string;
  applicable_categories: string;
}

const emptyForm: CouponForm = {
  code: "",
  type: "percentage",
  value: "",
  min_order_value: "0",
  max_uses: "",
  per_user_limit: "1",
  expiry_date: "",
  applicable_categories: "",
};

const Coupons = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [form, setForm] = useState<CouponForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchCoupons = async () => {
    const { data } = await supabase.from("coupons").select("*").order("created_at", { ascending: false });
    if (data) setCoupons(data as any);
    setLoading(false);
  };

  useEffect(() => { fetchCoupons(); }, []);

  const openCreate = () => {
    setEditingCoupon(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setForm({
      code: coupon.code,
      type: coupon.type,
      value: coupon.value.toString(),
      min_order_value: coupon.min_order_value.toString(),
      max_uses: coupon.max_uses?.toString() || "",
      per_user_limit: coupon.per_user_limit.toString(),
      expiry_date: coupon.expiry_date ? format(new Date(coupon.expiry_date), "yyyy-MM-dd") : "",
      applicable_categories: coupon.applicable_categories?.join(", ") || "",
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.code.trim() || !form.value) {
      toast.error("Code and value are required");
      return;
    }
    setSaving(true);

    const payload = {
      code: form.code.trim().toUpperCase(),
      type: form.type,
      value: parseFloat(form.value),
      min_order_value: parseFloat(form.min_order_value) || 0,
      max_uses: form.max_uses ? parseInt(form.max_uses) : null,
      per_user_limit: parseInt(form.per_user_limit) || 1,
      expiry_date: form.expiry_date ? new Date(form.expiry_date).toISOString() : null,
      applicable_categories: form.applicable_categories ? form.applicable_categories.split(",").map(s => s.trim()).filter(Boolean) : [],
    };

    if (editingCoupon) {
      const { error } = await supabase.from("coupons").update(payload).eq("id", editingCoupon.id);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success("Coupon updated");
    } else {
      const { error } = await supabase.from("coupons").insert(payload);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success("Coupon created");
    }

    setDialogOpen(false);
    setSaving(false);
    fetchCoupons();
  };

  const toggleEnabled = async (id: string, enabled: boolean) => {
    await supabase.from("coupons").update({ enabled }).eq("id", id);
    fetchCoupons();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await supabase.from("coupons").delete().eq("id", deleteId);
    toast.success("Coupon deleted");
    setDeleteId(null);
    fetchCoupons();
  };

  const getStatus = (coupon: Coupon) => {
    if (!coupon.enabled) return { label: "Disabled", className: "bg-muted text-muted-foreground" };
    if (coupon.expiry_date && new Date(coupon.expiry_date) < new Date()) return { label: "Expired", className: "bg-red-100 text-red-800 border-red-200" };
    if (coupon.max_uses && coupon.usage_count >= coupon.max_uses) return { label: "Maxed Out", className: "bg-yellow-100 text-yellow-800 border-yellow-200" };
    return { label: "Active", className: "bg-green-100 text-green-800 border-green-200" };
  };

  if (loading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h2 className="text-2xl font-heading font-bold flex items-center gap-2">
          <Tag className="w-6 h-6" /> Coupons ({coupons.length})
        </h2>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" /> Create Coupon
        </Button>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Value</TableHead>
              <TableHead>Min Order</TableHead>
              <TableHead>Usage</TableHead>
              <TableHead>Expiry</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Enabled</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {coupons.map(c => {
              const status = getStatus(c);
              return (
                <TableRow key={c.id}>
                  <TableCell className="font-mono font-bold text-sm">{c.code}</TableCell>
                  <TableCell className="text-sm capitalize">{c.type}</TableCell>
                  <TableCell className="text-sm">{c.type === "percentage" ? `${c.value}%` : `₹${c.value}`}</TableCell>
                  <TableCell className="text-sm">₹{c.min_order_value}</TableCell>
                  <TableCell className="text-sm">{c.usage_count}{c.max_uses ? ` / ${c.max_uses}` : ""}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {c.expiry_date ? format(new Date(c.expiry_date), "dd MMM yyyy") : "—"}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-[10px] ${status.className}`}>{status.label}</Badge>
                  </TableCell>
                  <TableCell>
                    <Switch checked={c.enabled} onCheckedChange={v => toggleEnabled(c.id, v)} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(c)}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" className="text-destructive" onClick={() => setDeleteId(c.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
            {coupons.length === 0 && (
              <TableRow><TableCell colSpan={9} className="text-center py-8 text-muted-foreground">No coupons yet</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingCoupon ? "Edit Coupon" : "Create Coupon"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Code *</label>
              <Input value={form.code} onChange={e => setForm(p => ({ ...p, code: e.target.value }))} placeholder="SAVE20" className="uppercase" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Type</label>
                <Select value={form.type} onValueChange={v => setForm(p => ({ ...p, type: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Percentage (%)</SelectItem>
                    <SelectItem value="flat">Flat (₹)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Value *</label>
                <Input type="number" value={form.value} onChange={e => setForm(p => ({ ...p, value: e.target.value }))} placeholder={form.type === "percentage" ? "20" : "500"} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Min Order Value (₹)</label>
                <Input type="number" value={form.min_order_value} onChange={e => setForm(p => ({ ...p, min_order_value: e.target.value }))} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Max Uses</label>
                <Input type="number" value={form.max_uses} onChange={e => setForm(p => ({ ...p, max_uses: e.target.value }))} placeholder="Unlimited" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Per User Limit</label>
                <Input type="number" value={form.per_user_limit} onChange={e => setForm(p => ({ ...p, per_user_limit: e.target.value }))} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Expiry Date</label>
                <Input type="date" value={form.expiry_date} onChange={e => setForm(p => ({ ...p, expiry_date: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Categories (comma separated)</label>
              <Input value={form.applicable_categories} onChange={e => setForm(p => ({ ...p, applicable_categories: e.target.value }))} placeholder="Drilling, Milling" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving} className="gap-2">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingCoupon ? "Save" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={open => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Coupon?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently delete this coupon.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Coupons;
