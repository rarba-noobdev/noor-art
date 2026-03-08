import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useInView } from "@/hooks/useInView";

const HeroSection = () => {
  const { ref, isVisible } = useInView();

  return (
    <section ref={ref} className="relative overflow-hidden bg-[#2C2421]">
      {/* Background image with overlay */}
      <div className="absolute inset-0">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1564769625905-50e93615e769?w=1920&q=80')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#2C2421]/85 via-[#2C2421]/60 to-transparent" />
      </div>

      <div className="relative container mx-auto max-w-7xl px-6 lg:px-8">
        <div className="min-h-[85vh] flex flex-col justify-center py-24">
          <div className={`max-w-2xl transition-all duration-1000 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <p className="text-[11px] font-body font-medium tracking-[0.3em] uppercase text-gold mb-6">
              Islamic Art Collection
            </p>

            <h1 className="font-heading text-5xl md:text-7xl lg:text-8xl text-white font-semibold leading-[0.95] mb-6">
              Where Faith<br />
              <span className="italic text-gold-light">Meets Art</span>
            </h1>

            <p className="text-white/60 text-base md:text-lg leading-relaxed max-w-md mb-10 font-body">
              Discover handcrafted Islamic paintings and calligraphy that bring serenity, beauty, and spiritual depth to your space.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/products"
                className="inline-flex items-center justify-center gap-3 px-10 py-4 bg-gold text-white text-[11px] font-body font-semibold tracking-[0.15em] uppercase hover:bg-gold/90 transition-all duration-300 rounded-sm"
              >
                Explore Collection <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#about"
                className="inline-flex items-center justify-center gap-3 px-10 py-4 border border-white/30 text-white text-[11px] font-body font-semibold tracking-[0.15em] uppercase hover:bg-white/10 transition-all duration-300 rounded-sm"
              >
                Our Story
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
