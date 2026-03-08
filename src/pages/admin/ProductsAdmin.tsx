import { useState } from "react";
import { useProducts, DbProduct, getProductImage } from "@/hooks/useProducts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Pencil, Trash2, Search } from "lucide-react";
import { toast } from "sonner";

interface ProductForm {
  name: string; slug: string; description: string; spec: string;
  category: string; price: string; stock: string; features: string; applications: string;
}

const emptyForm: ProductForm = { name: "", slug: "", description: "", spec: "", category: "", price: "", stock: "", features: "", applications: "" };

const ProductsAdmin = () => {
  const { data: products } = useProducts();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editingProduct, setEditingProduct] = useState<DbProduct | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);

  const filtered = (products || []).filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase()) ||
    p.spec.toLowerCase().includes(search.toLowerCase())
  );

  const openEdit = (product: DbProduct) => {
    setEditingProduct(product);
    setForm({ name: product.name, slug: product.slug, description: product.description, spec: product.spec, category: product.category, price: product.price?.toString() || "", stock: product.stock?.toString() || "", features: product.features.join("\n"), applications: product.applications.join("\n") });
    setDialogOpen(true);
  };

  const updateField = (field: keyof ProductForm, value: string) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSave = () => {
    // In local mode, changes are not persisted — show informational toast
    toast.info("Product editing is view-only in local mode. Changes are not saved.");
    setDialogOpen(false);
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h2 className="text-2xl font-heading font-bold">Products ({products?.length || 0})</h2>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 w-60" />
        </div>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">Image</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Spec</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(product => (
              <TableRow key={product.id}>
                <TableCell>
                  <img src={getProductImage(product)} alt={product.name} className="h-12 w-12 object-cover rounded" />
                </TableCell>
                <TableCell className="font-medium">{product.name}</TableCell>
                <TableCell><Badge variant="secondary">{product.category}</Badge></TableCell>
                <TableCell className="text-sm text-muted-foreground">{product.spec}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(product)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive" onClick={() => setDeleteId(product.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-8">No products found</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Edit Dialog (view mode only in local) */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Product <span className="text-xs font-normal text-muted-foreground">(view-only in local mode)</span></DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Name</label><Input value={form.name} onChange={e => updateField("name", e.target.value)} /></div>
              <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Category</label><Input value={form.category} onChange={e => updateField("category", e.target.value)} /></div>
            </div>
            <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Spec</label><Input value={form.spec} onChange={e => updateField("spec", e.target.value)} /></div>
            <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Description</label><Textarea value={form.description} onChange={e => updateField("description", e.target.value)} rows={3} /></div>
            <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Features (one per line)</label><Textarea value={form.features} onChange={e => updateField("features", e.target.value)} rows={3} /></div>
            <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Applications (one per line)</label><Textarea value={form.applications} onChange={e => updateField("applications", e.target.value)} rows={3} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation (no-op in local mode) */}
      <AlertDialog open={!!deleteId} onOpenChange={open => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product?</AlertDialogTitle>
            <AlertDialogDescription>
              Products are sourced from local static data in local mode. Deletion is not persisted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { toast.info("Deletion not persisted in local mode."); setDeleteId(null); }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              OK
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ProductsAdmin;
