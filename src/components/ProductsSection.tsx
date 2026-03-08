import { Link } from "react-router-dom";
import { useInView } from "@/hooks/useInView";
import { ShoppingBag, ArrowRight, Loader2 } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { useProducts, getProductImage, DbProduct } from "@/hooks/useProducts";

const ProductsSection = () => {
  const { ref, isVisible } = useInView();
  const { addItem } = useCart();
  const { data: products, isLoading } = useProducts();

  const handleAddToCart = (product: DbProduct) => {
    addItem({ id: product.slug, name: product.name, spec: product.spec, image: getProductImage(product) });
    toast.success(`${product.name} added to cart`);
  };

  const displayProducts = (products || []).slice(0, 6);

  return (
    <section className="section-padding bg-background">
      <div ref={ref} className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className={`text-center mb-14 transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <p className="text-[11px] font-body font-medium tracking-[0.3em] uppercase text-gold mb-3">Curated for You</p>
          <h2 className="font-heading text-4xl md:text-5xl font-semibold text-foreground leading-tight">Featured Collection</h2>
        </div>

        {isLoading ? (
          <div className="py-20 flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-gold" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayProducts.map((product, i) => {
              const image = getProductImage(product);
              return (
                <div
                  key={product.id}
                  className={`group transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
                  style={{ transitionDelay: `${i * 100}ms` }}
                >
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
                    {product.price ? (
                      <p className="text-sm text-muted-foreground font-body">₹{product.price.toLocaleString("en-IN")}</p>
                    ) : (
                      <p className="text-sm text-gold font-body">Enquire for Price</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-14 text-center">
          <Link to="/products" className="inline-flex items-center gap-3 px-10 py-4 bg-foreground text-background text-[11px] font-body font-semibold tracking-[0.15em] uppercase hover:bg-foreground/90 transition-colors rounded-sm">
            View All Artworks <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ProductsSection;
