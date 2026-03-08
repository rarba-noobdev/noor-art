import { useInView } from "@/hooks/useInView";
import { Mail, Phone, MapPin, MessageCircle } from "lucide-react";

const ContactSection = () => {
  const { ref, isVisible } = useInView();

  return (
    <section id="contact" className="section-padding bg-section-alt">
      <div ref={ref} className="container mx-auto max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Left */}
          <div className={`transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <p className="text-[11px] font-body font-medium tracking-[0.3em] uppercase text-gold mb-4">Get in Touch</p>
            <h2 className="font-heading text-4xl md:text-5xl font-semibold text-foreground leading-tight mb-6">
              Let's Create Something<br />
              <span className="italic">Beautiful Together</span>
            </h2>
            <p className="text-muted-foreground text-sm leading-relaxed font-body mb-10 max-w-md">
              Have a question about our collection, need a custom piece, or want to commission an artwork? We'd love to hear from you.
            </p>

            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-4 h-4 text-gold" />
                </div>
                <div>
                  <p className="text-[10px] font-body tracking-[0.15em] uppercase text-muted-foreground">Email</p>
                  <p className="text-sm text-foreground font-body">hello@noorartgallery.com</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center flex-shrink-0">
                  <Phone className="w-4 h-4 text-gold" />
                </div>
                <div>
                  <p className="text-[10px] font-body tracking-[0.15em] uppercase text-muted-foreground">Phone / WhatsApp</p>
                  <p className="text-sm text-foreground font-body">+91 98765 43210</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-4 h-4 text-gold" />
                </div>
                <div>
                  <p className="text-[10px] font-body tracking-[0.15em] uppercase text-muted-foreground">Location</p>
                  <p className="text-sm text-foreground font-body">Chennai, Tamil Nadu, India</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: WhatsApp CTA */}
          <div className={`flex items-center transition-all duration-700 delay-200 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <div className="w-full p-10 bg-foreground text-background rounded-sm">
              <h3 className="font-heading text-2xl font-semibold mb-4">Quick Enquiry</h3>
              <p className="text-background/60 text-sm font-body leading-relaxed mb-8">
                The fastest way to reach us is via WhatsApp. Send us a message and we'll respond within a few hours.
              </p>
              <a
                href="https://wa.me/919876543210?text=Hi%20Noor%20Art%20Gallery%2C%20I%27m%20interested%20in%20your%20collection."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 px-8 py-4 bg-[hsl(142,70%,40%)] text-white text-[11px] font-body font-semibold tracking-[0.15em] uppercase hover:bg-[hsl(142,70%,35%)] transition-colors rounded-sm"
              >
                <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
