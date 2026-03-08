import { useParams, Link } from "react-router-dom";
import { ArrowLeft, ShoppingBag, Loader2, Check } from "lucide-react";
import { useProductBySlug, getProductImage } from "@/hooks/useProducts";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import CartDrawer from "@/components/CartDrawer";
import SEO from "@/components/SEO";

const ProductDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const { product, isLoading } = useProductBySlug(slug || "");
  const { addItem } = useCart();

  if (isLoading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center bg-background">
          <Loader2 className="w-8 h-8 animate-spin text-gold" />
        </div>
      </>
    );
  }

  if (!product) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
          <h1 className="font-heading text-3xl font-semibold">Artwork Not Found</h1>
          <Link to="/products" className="text-sm text-gold hover:underline font-body">Back to Collection</Link>
        </div>
        <Footer />
      </>
    );
  }

  const image = getProductImage(product);

  const handleAddToCart = () => {
    addItem({ id: product.slug, name: product.name, spec: product.spec, image });
    toast.success(`${product.name} added to cart`);
  };

  return (
    <>
      <SEO
        title={`${product.name} – Noor Art Gallery`}
        description={product.description?.slice(0, 160) || product.spec}
        keywords={`${product.name}, ${product.category}, Islamic art`}
      />
      <Navbar />

      <div className="bg-background">
        <div className="container mx-auto max-w-7xl px-6 lg:px-8 py-6">
          <Link to="/products" className="inline-flex items-center gap-2 text-[11px] font-body font-medium tracking-[0.15em] uppercase text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Collection
          </Link>
        </div>

        <div className="container mx-auto max-w-7xl px-6 lg:px-8 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
            {/* Image */}
            <div className="aspect-[3/4] overflow-hidden rounded-sm bg-muted">
              <img src={image} alt={product.name} className="w-full h-full object-cover" />
            </div>

            {/* Details */}
            <div className="lg:sticky lg:top-24 lg:self-start space-y-6">
              <div>
                <p className="text-[10px] font-body font-medium tracking-[0.2em] uppercase text-gold mb-2">{product.category}</p>
                <h1 className="font-heading text-3xl md:text-4xl font-semibold text-foreground leading-tight">{product.name}</h1>
                <p className="text-sm text-muted-foreground font-body mt-2">{product.spec}</p>
              </div>

              {product.price ? (
                <p className="text-2xl font-heading font-semibold text-foreground">₹{product.price.toLocaleString("en-IN")}</p>
              ) : (
                <p className="text-lg font-heading text-gold">Enquire for Price</p>
              )}

              <p className="text-sm text-muted-foreground font-body leading-relaxed">{product.description}</p>

              {/* Add to Cart */}
              <button
                onClick={handleAddToCart}
                className="w-full flex items-center justify-center gap-3 px-8 py-4 bg-gold text-white text-[11px] font-body font-semibold tracking-[0.15em] uppercase hover:bg-gold/90 transition-colors rounded-sm"
              >
                <ShoppingBag className="w-4 h-4" /> Add to Cart
              </button>

              {/* Features */}
              {product.features && product.features.length > 0 && (
                <div className="pt-6 border-t border-border">
                  <h3 className="text-[11px] font-body font-semibold tracking-[0.2em] uppercase text-muted-foreground mb-4">Details</h3>
                  <ul className="space-y-2.5">
                    {product.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-foreground font-body">
                        <Check className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Ideal For */}
              {product.applications && product.applications.length > 0 && (
                <div className="pt-6 border-t border-border">
                  <h3 className="text-[11px] font-body font-semibold tracking-[0.2em] uppercase text-muted-foreground mb-4">Ideal For</h3>
                  <ul className="space-y-2.5">
                    {product.applications.map((a, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-foreground font-body">
                        <Check className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />
      <WhatsAppButton />
      <CartDrawer />
    </>
  );
};

export default ProductDetail;
