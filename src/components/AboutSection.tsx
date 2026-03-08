import { useInView } from "@/hooks/useInView";

const AboutSection = () => {
  const { ref, isVisible } = useInView();

  return (
    <section id="about" className="section-padding bg-section-alt">
      <div ref={ref} className="container mx-auto max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Image */}
          <div className={`transition-all duration-700 delay-200 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <div className="aspect-[4/5] overflow-hidden rounded-sm">
              <img
                src="https://images.unsplash.com/photo-1609599006353-e629aaabfeae?w=800&q=80"
                alt="Islamic calligraphy art being crafted"
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          </div>

          {/* Content */}
          <div className={`transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <p className="text-[11px] font-body font-medium tracking-[0.3em] uppercase text-gold mb-4">Our Story</p>
            <h2 className="font-heading text-4xl md:text-5xl font-semibold text-foreground leading-tight mb-6">
              Art That Speaks<br />
              <span className="italic">to the Soul</span>
            </h2>
            <div className="space-y-4 text-muted-foreground text-sm leading-relaxed font-body">
              <p>
                At Noor Art Gallery, we believe that Islamic art is more than decoration — it is a reflection of divine beauty, a bridge between the spiritual and the tangible.
              </p>
              <p>
                Each piece in our collection is thoughtfully curated or handcrafted by skilled artisans who pour their devotion into every brushstroke. From intricate Arabic calligraphy to mesmerizing geometric patterns, our art celebrates centuries of Islamic artistic tradition while embracing contemporary aesthetics.
              </p>
              <p>
                We source our works from talented artists across the Muslim world, ensuring authenticity, quality, and a deep connection to the rich heritage of Islamic art and architecture.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-6">
              <div>
                <p className="font-heading text-3xl font-semibold text-foreground">200+</p>
                <p className="text-[10px] font-body tracking-[0.15em] uppercase text-muted-foreground mt-1">Artworks</p>
              </div>
              <div>
                <p className="font-heading text-3xl font-semibold text-foreground">50+</p>
                <p className="text-[10px] font-body tracking-[0.15em] uppercase text-muted-foreground mt-1">Artists</p>
              </div>
              <div>
                <p className="font-heading text-3xl font-semibold text-foreground">15+</p>
                <p className="text-[10px] font-body tracking-[0.15em] uppercase text-muted-foreground mt-1">Countries</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
