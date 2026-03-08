import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import ProductsSection from "@/components/ProductsSection";
import WhyUsSection from "@/components/WhyUsSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import CartDrawer from "@/components/CartDrawer";
import BackToTop from "@/components/BackToTop";
import LeadCapturePopup from "@/components/LeadCapturePopup";
import WinBackPopup from "@/components/WinBackPopup";
import SEO from "@/components/SEO";

const Index = () => {
  return (
    <>
      <SEO
        title="Islamic Art Paintings & Calligraphy | Noor Art Gallery"
        description="Discover exquisite Islamic art paintings, Arabic calligraphy, and geometric art. Handcrafted with love, inspired by faith. Shop our curated collection."
        keywords="Islamic art, Arabic calligraphy, Islamic paintings, geometric art, Islamic wall art, Muslim art, Quran calligraphy"
        canonicalUrl="https://noorartgallery.com/"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Noor Art Gallery",
          url: "https://noorartgallery.com",
          logo: "https://noorartgallery.com/favicon.ico",
          description: "Curating exquisite Islamic art paintings and calligraphy. Handcrafted with love, inspired by faith.",
          address: {
            "@type": "PostalAddress",
            addressLocality: "Chennai",
            addressCountry: "IN",
          },
          sameAs: [],
          contactPoint: {
            "@type": "ContactPoint",
            telephone: "+91-9876543210",
            contactType: "sales",
          },
        }}
      />
      <Navbar />
      <HeroSection />
      <ProductsSection />
      <AboutSection />
      <WhyUsSection />
      <TestimonialsSection />
      <ContactSection />
      <Footer />
      <WhatsAppButton />
      <CartDrawer />
      <BackToTop />
      <LeadCapturePopup />
      <WinBackPopup />
    </>
  );
};

export default Index;
