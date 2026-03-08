import { useInView } from "@/hooks/useInView";
import { Palette, Shield, Truck, Heart } from "lucide-react";

const values = [
  {
    icon: Palette,
    title: "Handcrafted Quality",
    description: "Every painting is meticulously crafted by skilled artisans, ensuring exceptional detail and lasting beauty.",
  },
  {
    icon: Shield,
    title: "Authentic Designs",
    description: "Our collection features genuine Islamic art rooted in centuries-old traditions of calligraphy and geometry.",
  },
  {
    icon: Truck,
    title: "Worldwide Shipping",
    description: "We deliver carefully packaged artworks to your doorstep, no matter where you are in the world.",
  },
  {
    icon: Heart,
    title: "Made with Devotion",
    description: "Each piece is created with spiritual intention and love, making it more than just wall art.",
  },
];

const WhyUsSection = () => {
  const { ref, isVisible } = useInView();

  return (
    <section id="why-us" className="section-padding bg-background">
      <div ref={ref} className="container mx-auto max-w-7xl">
        <div className={`text-center mb-14 transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <p className="text-[11px] font-body font-medium tracking-[0.3em] uppercase text-gold mb-3">Why Choose Us</p>
          <h2 className="font-heading text-4xl md:text-5xl font-semibold text-foreground leading-tight">The Noor Difference</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {values.map((item, i) => (
            <div
              key={item.title}
              className={`text-center p-8 transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              <div className="w-14 h-14 mx-auto mb-5 flex items-center justify-center rounded-full bg-gold/10">
                <item.icon className="w-6 h-6 text-gold" />
              </div>
              <h3 className="font-heading text-lg font-semibold text-foreground mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground font-body leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyUsSection;
