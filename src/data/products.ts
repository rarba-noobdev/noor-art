export interface Product {
  id: string;
  name: string;
  spec: string;
  image: string;
  category: string;
  description: string;
  features: string[];
  applications: string[];
}

export const categories = [
  "All",
  "Calligraphy",
  "Geometric",
  "Abstract",
  "Floral",
  "Landscape",
];

export const products: Product[] = [
  {
    id: "bismillah-gold",
    name: "Bismillah in Gold",
    spec: "Arabic calligraphy on canvas, 24×36 inches",
    image: "/assets/products/bismillah-gold.png",
    category: "Calligraphy",
    description:
      "A stunning rendition of 'Bismillah ir-Rahman ir-Rahim' in flowing Thuluth script, hand-painted with gold leaf accents on premium cotton canvas. This piece radiates warmth and spiritual elegance, making it the perfect centerpiece for any room.",
    features: [
      "Hand-painted with gold leaf accents",
      "Premium 100% cotton canvas",
      "Gallery-wrapped, ready to hang",
      "UV-resistant archival inks",
      "Available in 3 sizes",
    ],
    applications: [
      "Living room centerpiece",
      "Prayer room decoration",
      "Home entrance display",
      "Gift for housewarming or weddings",
    ],
  },
  {
    id: "geometric-arabesque",
    name: "Geometric Arabesque",
    spec: "Precision geometric art, 30×30 inches",
    image: "/assets/products/geometric-arabesque.png",
    category: "Geometric",
    description:
      "An intricate geometric arabesque pattern inspired by the magnificent tile work of Alhambra and Isfahan. Hand-drawn with mathematical precision, this piece showcases the infinite beauty of Islamic geometric art.",
    features: [
      "Mathematically precise geometric patterns",
      "Museum-quality giclée print",
      "Archival-grade paper or canvas",
      "Rich jewel-tone color palette",
      "Custom framing available",
    ],
    applications: [
      "Study or library accent",
      "Modern living space statement",
      "Office décor",
      "Architectural appreciation gift",
    ],
  },
  {
    id: "golden-mosque",
    name: "Golden Mosque at Dawn",
    spec: "Watercolor landscape, 24×18 inches",
    image: "/assets/products/golden-mosque.png",
    category: "Landscape",
    description:
      "A serene watercolor landscape capturing the golden glow of a majestic mosque at dawn. Soft washes of amber, rose, and blue create a dreamlike atmosphere that evokes the peace of early morning prayer.",
    features: [
      "Original watercolor painting",
      "Arches cold-pressed paper",
      "Subtle metallic gold highlights",
      "Signed by the artist",
      "Includes certificate of authenticity",
    ],
    applications: [
      "Bedroom or living room art",
      "Islamic center lobby display",
      "Collector's piece",
      "Anniversary or Eid gift",
    ],
  },
  {
    id: "ayatul-kursi",
    name: "Ayatul Kursi",
    spec: "Digital calligraphy print, 20×28 inches",
    image: "/assets/products/ayatul-kursi.png",
    category: "Calligraphy",
    description:
      "The Throne Verse (Ayatul Kursi) rendered in elegant Naskh script with a contemporary color palette. A powerful verse of protection, beautifully presented as an art piece that brings both spiritual comfort and visual sophistication.",
    features: [
      "High-resolution digital calligraphy",
      "Printed on 310gsm fine art paper",
      "Acid-free and lignin-free materials",
      "Choice of framed or unframed",
      "Minimalist contemporary design",
    ],
    applications: [
      "Home protection and blessing",
      "Children's room décor",
      "Gift for new Muslims",
      "Ramadan or Eid gifting",
    ],
  },
  {
    id: "abstract-tawhid",
    name: "Abstract Tawhid",
    spec: "Mixed media on canvas, 36×36 inches",
    image: "/assets/products/abstract-tawhid.png",
    category: "Abstract",
    description:
      "A bold contemporary interpretation of the concept of Tawhid (Oneness of God) using flowing abstract forms, gold textures, and deep indigo washes. This statement piece bridges traditional Islamic thought with modern artistic expression.",
    features: [
      "Mixed media: acrylic, gold leaf, ink",
      "Stretched gallery canvas",
      "Bold contemporary aesthetics",
      "One-of-a-kind piece",
      "Varnished for protection",
    ],
    applications: [
      "Gallery or exhibition display",
      "Statement wall in modern home",
      "Corporate office feature wall",
      "Fine art collection",
    ],
  },
  {
    id: "floral-mihrab",
    name: "Floral Mihrab Garden",
    spec: "Botanical illustration, 18×24 inches",
    image: "/assets/products/floral-mihrab.png",
    category: "Floral",
    description:
      "A delicate botanical illustration inspired by the lush garden motifs found in mosque mihrabs and Mughal miniatures. Featuring roses, tulips, and jasmine intertwined with subtle Arabic calligraphy of verses about paradise.",
    features: [
      "Fine botanical illustration style",
      "Watercolor and ink on cold-pressed paper",
      "Intricate floral and vine details",
      "Subtle embedded calligraphy",
      "Hand-finished with gold touches",
    ],
    applications: [
      "Guest room or hallway",
      "Feminine décor spaces",
      "Garden-inspired interiors",
      "Nikah or bridal gift",
    ],
  },
  {
    id: "surah-ikhlas",
    name: "Surah Al-Ikhlas",
    spec: "Minimalist calligraphy, 16×20 inches",
    image: "/assets/products/surah-ikhlas.png",
    category: "Calligraphy",
    description:
      "A clean, minimalist presentation of Surah Al-Ikhlas in contemporary Diwani script. Set against a warm off-white background with a single gold accent line, this piece embodies the clarity and purity of the surah's message.",
    features: [
      "Minimalist contemporary design",
      "Premium matte finish print",
      "Diwani calligraphy style",
      "Warm neutral color palette",
      "Perfect for grouped gallery walls",
    ],
    applications: [
      "Gallery wall arrangement",
      "Minimalist home décor",
      "Prayer room or study",
      "Islamic educational space",
    ],
  },
  {
    id: "tessellation-harmony",
    name: "Tessellation Harmony",
    spec: "Geometric art print, 24×24 inches",
    image: "/assets/products/tessellation-harmony.png",
    category: "Geometric",
    description:
      "A mesmerizing tessellation pattern that demonstrates the infinite mathematical beauty inherent in Islamic geometric art. Inspired by Moroccan zellige tiles, this print uses a sophisticated palette of turquoise, white, and gold.",
    features: [
      "Mathematically generated tessellations",
      "Inspired by Moroccan zellige",
      "Turquoise, white, and gold palette",
      "Printed on heavyweight matte paper",
      "Available framed or unframed",
    ],
    applications: [
      "Bathroom or powder room accent",
      "Kitchen or dining area décor",
      "Architectural interior design use",
      "Gift for math or design enthusiasts",
    ],
  },
  {
    id: "desert-serenity",
    name: "Desert Serenity",
    spec: "Abstract landscape, 30×20 inches",
    image: "/assets/products/desert-serenity.png",
    category: "Landscape",
    description:
      "An abstract landscape that captures the vast, meditative beauty of desert horizons. Soft gradients of sand, ochre, and dusty rose flow into each other, evoking the quiet spirituality of vast open spaces.",
    features: [
      "Abstract contemporary style",
      "Soft gradient color transitions",
      "Giclée print on canvas",
      "Neutral, versatile palette",
      "Gallery-wrapped edges",
    ],
    applications: [
      "Serene bedroom décor",
      "Meditation or yoga space",
      "Spa or wellness center",
      "Housewarming gift",
    ],
  },
];

export const getProductById = (id: string): Product | undefined =>
  products.find((p) => p.id === id);
