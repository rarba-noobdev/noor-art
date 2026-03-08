import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, Search, X, ArrowLeft, Loader2 } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { useProducts, getProductImage, DbProduct, useCategories } from "@/hooks/useProducts";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import CartDrawer from "@/components/CartDrawer";
import SEO from "@/components/SEO";

const Products = () => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const { addItem } = useCart();
  const { data: products, isLoading } = useProducts();
  const categories = useCategories();

  const handleAddToCart = (product: DbProduct) => {
    addItem({ id: product.slug, name: product.name, spec: product.spec, image: getProductImage(product) });
    toast.success(`${product.name} added to cart`);
  };

  const filtered = useMemo(() => {
    if (!products) return [];
    return products.filter((p) => {
      const matchCat = selectedCategory === "All" || p.category === selectedCategory;
      const matchSearch = !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.description?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  return (
    <>
      <SEO
        title="Collection – Islamic Art Paintings | Noor Art Gallery"
        description="Browse our curated collection of Islamic art paintings, Arabic calligraphy, geometric patterns, and more."
        keywords="Islamic art collection, Arabic calligraphy for sale, Islamic paintings, geometric Islamic art"
      />
      <Navbar />

      {/* Hero Banner */}
      <div className="bg-foreground text-background py-20 px-6">
        <div className="container mx-auto max-w-7xl">
          <Link to="/" className="inline-flex items-center gap-2 text-[11px] font-body font-medium tracking-[0.15em] uppercase text-background/50 hover:text-background transition-colors mb-6">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </Link>
          <h1 className="font-heading text-5xl md:text-7xl font-semibold leading-[0.95]">Our Collection</h1>
          <p className="text-background/50 text-base font-body mt-4 max-w-lg">
            Explore our curated selection of Islamic art — from intricate calligraphy to bold contemporary pieces.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="sticky top-16 z-40 bg-background border-b border-border py-4 px-6">
        <div className="container mx-auto max-w-7xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search artworks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 text-sm font-body bg-transparent border border-border rounded-sm focus:outline-none focus:ring-1 focus:ring-gold focus:border-gold transition-colors"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 text-[11px] font-body font-medium tracking-[0.1em] uppercase rounded-sm transition-all duration-200 ${
                  selectedCategory === cat
                    ? "bg-gold text-white"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <div className="section-padding bg-background">
        <div className="container mx-auto max-w-7xl">
          <p className="text-[11px] font-body font-medium tracking-[0.15em] uppercase text-muted-foreground mb-8">
            {filtered.length} {filtered.length === 1 ? "Artwork" : "Artworks"}
          </p>

          {isLoading ? (
            <div className="py-20 flex justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-gold" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-heading text-xl text-muted-foreground">No artworks found</p>
              <p className="text-sm text-muted-foreground font-body mt-2">Try a different search or category</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((product, i) => {
                const image = getProductImage(product);
                return (
                  <div key={product.id} className="group animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
                    <Link to={`/products/${product.slug}`} className="block relative overflow-hidden aspect-[3/4] bg-muted rounded-sm">
                      <img src={image} alt={product.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                      <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/5 transition-colors duration-300" />
                      <button
                        onClick={(e) => { e.preventDefault(); handleAddToCart(product); }}
                        className="absolute bottom-4 right-4 w-10 h-10 bg-background/90 text-foreground flex items-center justify-center translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 hover:bg-gold hover:text-white rounded-full"
                        aria-label={`Add ${product.name} to cart`}
                      >
                        <ShoppingBag className="w-4 h-4" />
                      </button>
                    </Link>
                    <div className="pt-4">
                      <p className="text-[10px] font-body text-muted-foreground tracking-[0.2em] uppercase mb-1">{product.category}</p>
                      <Link to={`/products/${product.slug}`}>
                        <h3 className="font-heading text-lg font-semibold text-foreground mb-1 hover:text-gold transition-colors">{product.name}</h3>
                      </Link>
                      <p className="text-xs text-muted-foreground font-body mb-2">{product.spec}</p>
                      {product.price ? (
                        <p className="text-sm text-foreground font-body font-medium">₹{product.price.toLocaleString("en-IN")}</p>
                      ) : (
                        <p className="text-sm text-gold font-body">Enquire for Price</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Footer />
      <WhatsAppButton />
      <CartDrawer />
    </>
  );
};

export default Products;
