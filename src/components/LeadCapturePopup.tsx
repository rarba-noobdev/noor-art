import { useState, useEffect, useCallback } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Mail, Phone, X } from "lucide-react";
import { z } from "zod";

const STORAGE_KEY = "tijet-lead-captured";
const LEAD_DATA_KEY = "tijet-captured-lead-data"; // New key for storing lead data
const POPUP_INTERVAL = 15 * 60 * 1000; // 15 minutes

const leadSchema = z.object({
  email: z.string().trim().email("Please enter a valid email").max(255).optional().or(z.literal("")),
  phone: z.string().trim().min(7, "Please enter a valid phone number").max(20).optional().or(z.literal("")),
}).refine((data) => data.email || data.phone, {
  message: "Please provide either email or phone number",
});

const LeadCapturePopup = () => {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { user, loading: authLoading } = useAuth();

  const shouldShow = useCallback(() => {
    if (user) return false;
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return true;
    const timestamp = parseInt(stored, 10);
    return Date.now() - timestamp > POPUP_INTERVAL;
  }, [user]);

  // Initial show after 2s delay
  useEffect(() => {
    if (authLoading) return;
    const timer = setTimeout(() => {
      if (shouldShow()) setOpen(true);
    }, 2000);
    return () => clearTimeout(timer);
  }, [authLoading, shouldShow]);

  // Re-trigger every 15 minutes for non-logged-in users
  useEffect(() => {
    if (authLoading || user) return;
    const interval = setInterval(() => {
      if (shouldShow()) setOpen(true);
    }, POPUP_INTERVAL);
    return () => clearInterval(interval);
  }, [authLoading, user, shouldShow]);

  // Close popup if user logs in
  useEffect(() => {
    if (user) setOpen(false);
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const result = leadSchema.safeParse({ email: email || undefined, phone: phone || undefined });
    if (!result.success) {
      setError(result.error.errors[0]?.message || "Please fill in at least one field");
      return;
    }

    setLoading(true);
    // Store lead locally (no backend)
    try {
      const leads = JSON.parse(localStorage.getItem("tijet-leads") || "[]");
      leads.push({ email: email || null, phone: phone || null, capturedAt: Date.now() });
      localStorage.setItem("tijet-leads", JSON.stringify(leads));
    } catch { /* ignore */ }

    toast.success("Thank you! We'll be in touch soon.");
    localStorage.setItem(STORAGE_KEY, Date.now().toString());
    setOpen(false);
    setEmail("");
    setPhone("");
    setLoading(false);
  };

  const handleDismiss = () => {
    localStorage.setItem(STORAGE_KEY, Date.now().toString());
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) handleDismiss(); }}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden gap-0">
        {/* Header with dark background */}
        <div className="bg-foreground text-background px-8 pt-10 pb-8">
          <DialogHeader>
            <DialogTitle className="font-heading text-3xl uppercase tracking-wide text-center text-background">
              Stay Connected
            </DialogTitle>
          </DialogHeader>
          <p className="text-background/60 text-sm text-center mt-3">
            Get exclusive updates on our latest precision tools and special offers.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="lead-email" className="text-[10px] font-bold tracking-[0.15em] uppercase">
              Email Address
            </Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="lead-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="pl-10 border-0 border-b border-border rounded-none focus-visible:ring-0 focus-visible:border-foreground"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 text-muted-foreground text-xs">
            <div className="flex-1 h-px bg-border" />
            <span className="uppercase tracking-wider font-semibold">or</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="lead-phone" className="text-[10px] font-bold tracking-[0.15em] uppercase">
              Phone Number
            </Label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="lead-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="pl-10 border-0 border-b border-border rounded-none focus-visible:ring-0 focus-visible:border-foreground"
              />
            </div>
          </div>

          {error && <p className="text-destructive text-xs">{error}</p>}

          <Button
            type="submit"
            className="w-full font-heading font-bold text-xs tracking-[0.15em] uppercase py-6 rounded-none"
            disabled={loading}
          >
            {loading ? "Submitting..." : "Get Updates"}
          </Button>

          <button
            type="button"
            onClick={handleDismiss}
            className="w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors uppercase tracking-wider"
          >
            No thanks, maybe later
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default LeadCapturePopup;
