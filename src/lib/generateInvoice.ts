import jsPDF from "jspdf";
import { getActiveTier } from "./pricing";

interface InvoiceItem {
  product_name: string;
  product_spec: string | null;
  quantity: number;
  unit_price?: number;
  category?: string;
}

interface InvoiceData {
  orderNumber: string;
  date: string;
  customerName: string;
  email: string;
  phone: string;
  company?: string;
  gstNumber?: string;
  address: string;
  shippingAddress?: string;
  items: InvoiceItem[];
  couponCode?: string;
  couponDiscount?: number;
  notes?: string;
}

// ── Colors ──
const BLACK: [number, number, number] = [0, 0, 0];
const TEXT: [number, number, number] = [40, 40, 40];
const MUTED: [number, number, number] = [120, 120, 120];
const LIGHT_GRAY: [number, number, number] = [180, 180, 180];
const GREEN: [number, number, number] = [22, 128, 57];
const BG: [number, number, number] = [245, 245, 239]; // warm off-white

const formatINR = (n: number) =>
  `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const formatDate = (dateStr: string): string => {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  } catch {
    return dateStr;
  }
};

export const generateInvoice = (data: InvoiceData) => {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pw = doc.internal.pageSize.getWidth(); // 210
  const ph = doc.internal.pageSize.getHeight(); // 297
  const ml = 20; // left margin
  const mr = pw - 20; // right edge (190)
  const contentW = mr - ml; // 170

  // ════════════════════════════════════════════
  //  BACKGROUND — warm off-white
  // ════════════════════════════════════════════
  doc.setFillColor(...BG);
  doc.rect(0, 0, pw, ph, "F");

  // ════════════════════════════════════════════
  //  TOP SECTION
  // ════════════════════════════════════════════
  let y = 32;

  // "Invoice" — large bold, left aligned
  doc.setFontSize(52);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...BLACK);
  doc.text("Invoice", ml, y);

  // Date and Invoice number — right side, small
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...TEXT);
  const formattedDate = formatDate(data.date);
  doc.text(formattedDate, mr, y - 10, { align: "right" });

  doc.setFontSize(10);
  doc.text(`Invoice No. ${data.orderNumber}`, mr, y - 4, { align: "right" });

  // ════════════════════════════════════════════
  //  DIVIDER
  // ════════════════════════════════════════════
  y += 6;
  doc.setDrawColor(...BLACK);
  doc.setLineWidth(0.5);
  doc.line(ml, y, mr, y);

  // ════════════════════════════════════════════
  //  BILLED TO / FROM
  // ════════════════════════════════════════════
  y += 10;

  // Left — Billed to
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...MUTED);
  doc.text("Billed to:", ml, y);

  let billedY = y + 6;
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...TEXT);
  doc.text(data.customerName, ml, billedY);
  billedY += 5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...TEXT);

  const billedLines: string[] = [];
  if (data.phone) billedLines.push(data.phone);
  // Split address by commas for separate lines
  const addressParts = data.address.split(",").map(s => s.trim()).filter(Boolean);
  billedLines.push(...addressParts);
  if (data.email) billedLines.push(data.email);
  if (data.company) billedLines.push(data.company);
  if (data.gstNumber) billedLines.push(`GST: ${data.gstNumber}`);

  billedLines.forEach(line => {
    doc.text(line, ml, billedY);
    billedY += 4.5;
  });

  // Right — From
  const rx = ml + contentW * 0.55;
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...MUTED);
  doc.text("From:", rx, y);

  let fromY = y + 6;
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...TEXT);
  doc.text("Noor Art Gallery", rx, fromY);
  fromY += 5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  const fromLines = [
    "No. 4/182, Sowripalayam Road,",
    "Peelamedu, Coimbatore – 641004",
    "Tamil Nadu, India",
    "",
    "GSTIN: 33AYRPS5765L1ZF",
    "Phone: +91 88387 51336",
    "Email: psgimpexsales@gmail.com",
    "Web: www.tijet.in",
  ];
  fromLines.forEach(line => {
    if (line === "") { fromY += 2; return; }
    doc.text(line, rx, fromY);
    fromY += 4.5;
  });

  // ════════════════════════════════════════════
  //  ITEMS TABLE
  // ════════════════════════════════════════════
  y = Math.max(billedY, fromY) + 12;

  // Calculate pricing
  let subtotal = 0;
  let totalBulkDiscount = 0;
  const hasPrice = data.items.some(i => i.unit_price && i.unit_price > 0);

  const processedItems = data.items.map(item => {
    const unitPrice = item.unit_price || 0;
    const tier = getActiveTier(item.quantity);
    const discPct = tier.discountPercent;
    const fullLine = unitPrice * item.quantity;
    const lineTotal = fullLine * (1 - discPct / 100);
    subtotal += fullLine;
    totalBulkDiscount += fullLine - lineTotal;
    return { ...item, unitPrice, lineTotal };
  });

  // Column positions
  const colDesc = ml;
  const colRate = ml + contentW * 0.55;
  const colQty = ml + contentW * 0.72;
  const colAmount = mr;

  // Header line above
  doc.setDrawColor(...BLACK);
  doc.setLineWidth(0.5);
  doc.line(ml, y, mr, y);
  y += 6;

  // Column headers
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...TEXT);
  doc.text("Description", colDesc, y);
  doc.text("Rate", colRate, y);
  doc.text("Qty", colQty, y);
  doc.text("Amount", colAmount, y, { align: "right" });

  y += 3;
  // Header line below
  doc.setLineWidth(0.5);
  doc.line(ml, y, mr, y);
  y += 5;

  // Table rows
  processedItems.forEach((item, i) => {
    // Check for page overflow
    if (y > ph - 80) {
      doc.addPage();
      doc.setFillColor(...BG);
      doc.rect(0, 0, pw, ph, "F");
      y = 25;
    }

    // Product name (bold)
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...TEXT);
    doc.text(item.product_name, colDesc, y);

    // Spec/category below (smaller, gray)
    if (item.product_spec || item.category) {
      doc.setFontSize(7.5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(...MUTED);
      doc.text(item.product_spec || item.category || "", colDesc, y + 4);
    }

    // Rate
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...TEXT);
    doc.text(item.unitPrice > 0 ? formatINR(item.unitPrice) : "Quote", colRate, y);

    // Qty
    doc.text(String(item.quantity), colQty, y);

    // Amount
    doc.text(item.unitPrice > 0 ? formatINR(item.lineTotal) : "Quote", colAmount, y, { align: "right" });

    y += (item.product_spec || item.category) ? 11 : 8;

    // Row separator
    doc.setDrawColor(...LIGHT_GRAY);
    doc.setLineWidth(0.2);
    doc.line(ml, y - 2, mr, y - 2);
  });

  // ════════════════════════════════════════════
  //  TOTALS — right aligned
  // ════════════════════════════════════════════
  y += 4;

  // Full-width line above totals
  doc.setDrawColor(...BLACK);
  doc.setLineWidth(0.5);
  doc.line(ml, y, mr, y);
  y += 8;

  const totalsLeft = ml + contentW * 0.55;

  const drawTotalsRow = (label: string, value: string, opts?: { bold?: boolean; color?: [number, number, number]; large?: boolean }) => {
    const fontSize = opts?.large ? 12 : 9;
    doc.setFontSize(fontSize);
    doc.setFont("helvetica", opts?.bold ? "bold" : "normal");
    doc.setTextColor(...(opts?.color || TEXT));
    doc.text(label, totalsLeft, y);
    doc.text(value, mr, y, { align: "right" });
    y += opts?.large ? 10 : 6;
  };

  if (hasPrice) {
    drawTotalsRow("Subtotal", formatINR(subtotal));

    if (totalBulkDiscount > 0) {
      drawTotalsRow("Bulk Discount", `−${formatINR(totalBulkDiscount)}`, { color: GREEN });
    }

    if (data.couponCode && data.couponDiscount && data.couponDiscount > 0) {
      drawTotalsRow(`Coupon "${data.couponCode}"`, `−${formatINR(data.couponDiscount)}`, { color: GREEN });
    }

    const netAmount = subtotal - totalBulkDiscount - (data.couponDiscount || 0);
    const gst = netAmount * 0.18;
    drawTotalsRow("GST (18%)", formatINR(gst));

    y += 2;
    const grandTotal = netAmount + gst;
    drawTotalsRow("Total", formatINR(grandTotal), { bold: true, large: true });
  } else {
    if (data.couponCode) {
      drawTotalsRow("Coupon Applied", data.couponCode, { color: GREEN });
    }
    drawTotalsRow("Pricing", "On Enquiry", { bold: true, large: true });
  }

  // ════════════════════════════════════════════
  //  ORDER NOTES
  // ════════════════════════════════════════════
  if (data.notes) {
    y += 4;
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...MUTED);
    doc.text("ORDER NOTES", ml, y);
    y += 5;
    doc.setFontSize(8);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(...TEXT);
    const noteLines = doc.splitTextToSize(data.notes, contentW);
    noteLines.forEach((l: string) => {
      doc.text(l, ml, y);
      y += 4;
    });
  }

  // ════════════════════════════════════════════
  //  BOTTOM SECTION
  // ════════════════════════════════════════════
  const bottomY = Math.max(y + 16, ph - 58);

  // Full-width divider
  doc.setDrawColor(...BLACK);
  doc.setLineWidth(0.5);
  doc.line(ml, bottomY, mr, bottomY);

  let leftY = bottomY + 8;
  let rightY = bottomY + 8;

  // Left — Payment Information
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...TEXT);
  doc.text("Payment Information", ml, leftY);
  leftY += 6;

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...TEXT);
  const paymentLines = [
    "Bank Name: Bank of India",
    "Account No: 8612101000 02631",
    "IFSC: BKID0008612",
    "Branch: Peelamedu, Coimbatore",
    "",
    "Payment via WhatsApp Enquiry",
  ];
  paymentLines.forEach(line => {
    if (line === "") { leftY += 2; return; }
    doc.text(line, ml, leftY);
    leftY += 4;
  });

  // Right — TIJET Contact
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...TEXT);
  doc.text("Noor Art Gallery", rx, rightY);
  rightY += 6;

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  const contactLines = [
    "No. 4/182, Sowripalayam Road,",
    "Peelamedu, Coimbatore – 641004",
    "Tamil Nadu, India",
    "",
    "WhatsApp: +91 88387 51336",
    "Email: psgimpexsales@gmail.com",
    "Web: www.tijet.in",
  ];
  contactLines.forEach(line => {
    if (line === "") { rightY += 2; return; }
    doc.text(line, rx, rightY);
    rightY += 4;
  });

  // ════════════════════════════════════════════
  //  FOOTER DISCLAIMER
  // ════════════════════════════════════════════
  const disclaimerY = Math.max(leftY, rightY) + 8;
  doc.setFontSize(7);
  doc.setFont("helvetica", "italic");
  doc.setTextColor(...LIGHT_GRAY);
  doc.text(
    "This is a computer-generated invoice. Thank you for your purchase from Noor Art Gallery.",
    pw / 2,
    Math.min(disclaimerY, ph - 10),
    { align: "center" }
  );

  // ════════════════════════════════════════════
  //  SAVE
  // ════════════════════════════════════════════
  const safeName = data.customerName.replace(/[^a-zA-Z0-9]/g, "-");
  doc.save(`NoorArt-Invoice-${data.orderNumber}-${safeName}.pdf`);
};
