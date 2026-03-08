import { MessageCircle } from "lucide-react";

const WhatsAppButton = () => (
  <a
    href="https://wa.me/919876543210?text=Hi%2C%20I%27d%20like%20to%20know%20more%20about%20Noor%20Art%20Gallery%20artworks."
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Chat on WhatsApp"
    className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-[hsl(142,70%,45%)] hover:bg-[hsl(142,70%,40%)] shadow-lg flex items-center justify-center transition-all hover:scale-110 rounded-full"
  >
    <MessageCircle className="w-7 h-7 text-white" />
  </a>
);

export default WhatsAppButton;
