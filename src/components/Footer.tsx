import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-foreground text-background">
      <div className="container mx-auto max-w-7xl px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
          {/* Brand */}
          <div>
            <h3 className="font-heading text-2xl font-semibold mb-4 tracking-wide">Noor Art</h3>
            <p className="text-background/60 text-sm leading-relaxed max-w-xs">
              Curating exquisite Islamic art that bridges tradition and contemporary design. Each piece is a celebration of faith, beauty, and craftsmanship.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-[11px] font-body font-semibold tracking-[0.2em] uppercase text-background/40 mb-5">Quick Links</h4>
            <ul className="space-y-3">
              <li><Link to="/products" className="text-sm text-background/60 hover:text-background transition-colors">Collection</Link></li>
              <li><a href="/#about" className="text-sm text-background/60 hover:text-background transition-colors">Our Story</a></li>
              <li><a href="/#contact" className="text-sm text-background/60 hover:text-background transition-colors">Contact</a></li>
              <li><Link to="/account" className="text-sm text-background/60 hover:text-background transition-colors">My Account</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-[11px] font-body font-semibold tracking-[0.2em] uppercase text-background/40 mb-5">Get in Touch</h4>
            <ul className="space-y-3 text-sm text-background/60">
              <li>hello@noorartgallery.com</li>
              <li>+91 98765 43210</li>
              <li>Chennai, India</li>
            </ul>
            <div className="flex items-center gap-4 mt-6">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-background/40 hover:text-background transition-colors text-sm">Instagram</a>
              <span className="text-background/20">·</span>
              <a href="https://pinterest.com" target="_blank" rel="noopener noreferrer" className="text-background/40 hover:text-background transition-colors text-sm">Pinterest</a>
            </div>
          </div>
        </div>

        <div className="border-t border-background/10 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[11px] text-background/30 tracking-wider">
            © {new Date().getFullYear()} Noor Art Gallery. All rights reserved.
          </p>
          <p className="text-[11px] text-background/30 tracking-wider">
            Handcrafted with faith & love
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
