import { products as staticProducts } from "@/data/products";

export interface DbProduct {
  id: string;
  slug: string;
  name: string;
  description: string;
  spec: string;
  category: string;
  price: number | null;
  stock: number | null;
  features: string[];
  applications: string[];
  created_at: string;
  updated_at: string;
  images: DbProductImage[];
}

export interface DbProductImage {
  id: string;
  product_id: string;
  image_url: string;
  is_primary: boolean;
  sort_order: number;
}

export const getProductImage = (product: DbProduct): string => {
  const primary = product.images?.find((img) => img.is_primary);
  if (primary) return primary.image_url;
  if (product.images?.length > 0) return product.images[0].image_url;
  return "/placeholder.svg";
};

// All products sourced from local static data
export const staticDbProducts: DbProduct[] = staticProducts.map((p) => ({
  id: p.id,
  slug: p.id,
  name: p.name,
  description: p.description,
  spec: p.spec,
  category: p.category,
  price: null,
  stock: null,
  features: p.features,
  applications: p.applications,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  images: [{ id: p.id, product_id: p.id, image_url: p.image, is_primary: true, sort_order: 0 }],
}));

export const useProducts = () => ({
  data: staticDbProducts,
  isLoading: false,
  error: null,
});

export const useProductBySlug = (slug: string) => {
  const product = staticDbProducts.find((p) => p.slug === slug);
  return { product, isLoading: false, error: null };
};

export const useCategories = () => {
  const cats = [...new Set(staticDbProducts.map((p) => p.category))];
  return ["All", ...cats.sort()];
};
