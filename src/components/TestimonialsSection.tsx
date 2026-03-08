import { useInView } from "@/hooks/useInView";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Fatima Al-Rashidi",
    location: "Dubai, UAE",
    text: "The Bismillah calligraphy piece is absolutely breathtaking. The gold leaf details catch the light beautifully. It's become the soul of our living room.",
    rating: 5,
  },
  {
    name: "Ahmed Hassan",
    location: "Chennai, India",
    text: "I ordered the Ayatul Kursi for my mother's birthday. The quality exceeded our expectations — the packaging was pristine and the art is mesmerizing.",
    rating: 5,
  },
  {
    name: "Sarah Mitchell",
    location: "London, UK",
    text: "As an interior designer, I'm very selective about art. The geometric pieces from Noor Art are stunning — my clients absolutely love them.",
    rating: 5,
  },
];

const TestimonialsSection = () => {
  const { ref, isVisible } = useInView();

  return (
    <section className="section-padding bg-background">
      <div ref={ref} className="container mx-auto max-w-7xl">
        <div className={`text-center mb-14 transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <p className="text-[11px] font-body font-medium tracking-[0.3em] uppercase text-gold mb-3">Testimonials</p>
          <h2 className="font-heading text-4xl md:text-5xl font-semibold text-foreground leading-tight">What Our Collectors Say</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, i) => (
            <div
              key={t.name}
              className={`p-8 bg-section-alt rounded-sm transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              <div className="flex gap-1 mb-4">
                {[...Array(t.rating)].map((_, j) => (
                  <Star key={j} className="w-4 h-4 fill-gold text-gold" />
                ))}
              </div>
              <p className="text-sm text-foreground font-body leading-relaxed italic mb-6">"{t.text}"</p>
              <div>
                <p className="text-sm font-semibold text-foreground font-body">{t.name}</p>
                <p className="text-[11px] text-muted-foreground font-body">{t.location}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
