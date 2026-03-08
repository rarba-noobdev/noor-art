import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, ShoppingBag, User, LogOut, Shield, Search } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useAdmin } from "@/hooks/useAdmin";
import AuthModal from "./AuthModal";

const navLinks = [
  { label: "Home", href: "/", isRoute: true },
  { label: "Collection", href: "/products", isRoute: true },
  { label: "About", href: "/#about", isRoute: false },
  { label: "Contact", href: "/#contact", isRoute: false },
];

const announcements = [
  "Free Shipping on Orders Above ₹2,999",
  "Handcrafted Islamic Art",
  "Authentic Calligraphy Collection",
  "Premium Quality Materials",
  "Worldwide Delivery Available",
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { totalItems, setIsCartOpen } = useCart();
  const { user, signOut } = useAuth();
  const { isAdmin } = useAdmin();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-foreground text-background text-[10px] font-body font-medium tracking-[0.2em] uppercase overflow-hidden whitespace-nowrap">
        <div className="animate-marquee inline-flex items-center gap-10 py-2">
          {[...announcements, ...announcements].map((text, i) => (
            <span key={i} className="flex items-center gap-10">
              <span>{text}</span>
              <span className="text-gold opacity-60">✦</span>
            </span>
          ))}
        </div>
      </div>

      <nav
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-background/95 backdrop-blur-md shadow-sm"
            : "bg-background"
        } border-b border-border`}
      >
        <div className="container mx-auto max-w-7xl flex items-center justify-between h-16 px-6 lg:px-8">
          {/* Left: Hamburger (mobile) + Nav links (desktop) */}
          <div className="flex items-center gap-8">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden text-foreground"
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <ul className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => (
                <li key={link.href}>
                  {link.isRoute ? (
                    <Link to={link.href} className="text-[11px] font-body font-medium tracking-[0.15em] uppercase text-foreground/60 hover:text-foreground transition-colors duration-200">
                      {link.label}
                    </Link>
                  ) : (
                    <a href={link.href} className="text-[11px] font-body font-medium tracking-[0.15em] uppercase text-foreground/60 hover:text-foreground transition-colors duration-200">
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Center: Logo */}
          <Link to="/" className="absolute left-1/2 -translate-x-1/2">
            <span className="font-heading text-2xl md:text-3xl font-semibold text-foreground tracking-[0.05em] leading-none">
              Noor Art
            </span>
          </Link>

          {/* Right: Icons */}
          <div className="flex items-center gap-5">
            {isAdmin && (
              <Link
                to="/admin"
                className="hidden md:flex text-foreground/50 hover:text-foreground transition-colors"
                title="Admin Dashboard"
              >
                <Shield className="w-[17px] h-[17px]" />
              </Link>
            )}

            {user ? (
              <div className="hidden md:flex items-center gap-4">
                <Link to="/account" className="text-foreground/50 hover:text-foreground transition-colors" title="My Account">
                  <User className="w-[17px] h-[17px]" />
                </Link>
                <button
                  onClick={() => signOut()}
                  className="text-foreground/50 hover:text-foreground transition-colors"
                  title="Sign out"
                >
                  <LogOut className="w-[17px] h-[17px]" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="hidden md:flex text-foreground/50 hover:text-foreground transition-colors"
              >
                <User className="w-[17px] h-[17px]" />
              </button>
            )}

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative text-foreground/50 hover:text-foreground transition-colors"
              aria-label="Open cart"
            >
              <ShoppingBag className="w-[17px] h-[17px]" />
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-gold text-white text-[9px] font-bold flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="lg:hidden bg-background border-t border-border">
            <ul className="flex flex-col py-2">
              {navLinks.map((link) => (
                <li key={link.href}>
                  {link.isRoute ? (
                    <Link to={link.href} onClick={() => setIsOpen(false)} className="block px-6 py-3.5 text-[11px] font-body font-medium tracking-[0.15em] uppercase text-foreground/60 hover:text-foreground hover:bg-muted transition-colors">
                      {link.label}
                    </Link>
                  ) : (
                    <a href={link.href} onClick={() => setIsOpen(false)} className="block px-6 py-3.5 text-[11px] font-body font-medium tracking-[0.15em] uppercase text-foreground/60 hover:text-foreground hover:bg-muted transition-colors">
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
              {user && (
                <li>
                  <Link to="/account" onClick={() => setIsOpen(false)} className="block px-6 py-3.5 text-[11px] font-body font-medium tracking-[0.15em] uppercase text-foreground/60 hover:text-foreground hover:bg-muted transition-colors">
                    My Account
                  </Link>
                </li>
              )}
              {isAdmin && (
                <li>
                  <Link to="/admin" onClick={() => setIsOpen(false)} className="block px-6 py-3.5 text-[11px] font-body font-medium tracking-[0.15em] uppercase text-foreground/60 hover:text-foreground hover:bg-muted transition-colors">
                    Admin
                  </Link>
                </li>
              )}
              <li>
                {user ? (
                  <button
                    onClick={() => { signOut(); setIsOpen(false); }}
                    className="block w-full text-left px-6 py-3.5 text-[11px] font-body font-medium tracking-[0.15em] uppercase text-foreground/60 hover:text-foreground hover:bg-muted transition-colors"
                  >
                    Sign Out
                  </button>
                ) : (
                  <button
                    onClick={() => { setAuthOpen(true); setIsOpen(false); }}
                    className="block w-full text-left px-6 py-3.5 text-[11px] font-body font-medium tracking-[0.15em] uppercase text-foreground/60 hover:text-foreground hover:bg-muted transition-colors"
                  >
                    Login / Sign Up
                  </button>
                )}
              </li>
            </ul>
          </div>
        )}
      </nav>

      <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
};

export default Navbar;
