import { BRAND } from "@/lib/services-data";
import { formatDate, lineTotal, money } from "@/lib/billing";

const LEFT = 48;
const RIGHT = 564;
const BOTTOM = 730;

export async function buildBillingPdf(doc) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "pt", format: "letter" });
  const isQuote = doc.type === "quote";
  let y = 0;

  const ensureSpace = (height) => {
    if (y + height > BOTTOM) {
      pdf.addPage();
      y = 60;
    }
  };

  pdf.setFillColor(10, 10, 10).rect(0, 0, 612, 84, "F");
  pdf.setFillColor(255, 26, 26).rect(0, 84, 612, 5, "F");
  pdf.setFont("helvetica", "bold").setFontSize(20).setTextColor(255, 255, 255);
  pdf.text("PARENTI DIGITAL", LEFT, 50);
  pdf.text(isQuote ? "QUOTE" : "INVOICE", RIGHT, 50, { align: "right" });

  pdf.setTextColor(20, 20, 20).setFontSize(11);
  pdf.text(isQuote ? "Prepared for" : "Bill to", LEFT, 124);
  pdf.text(doc.number, RIGHT, 124, { align: "right" });
  pdf.setFont("helvetica", "normal").setFontSize(10);
  const client = [doc.client_name, doc.organization, doc.client_email].filter(Boolean);
  pdf.text(client, LEFT, 142);
  const dates = [`Issued ${formatDate(doc.issue_date)}`];
  if (doc.due_date) dates.push(`${isQuote ? "Valid until" : "Due"} ${formatDate(doc.due_date)}`);
  pdf.text(dates, RIGHT, 142, { align: "right" });

  y = 210;
  pdf.setFont("helvetica", "bold");
  pdf.text("Description", LEFT, y);
  pdf.text("Qty", 390, y, { align: "right" });
  pdf.text("Price", 475, y, { align: "right" });
  pdf.text("Amount", RIGHT, y, { align: "right" });
  pdf.setDrawColor(255, 26, 26).line(LEFT, y + 8, RIGHT, y + 8);
  pdf.setFont("helvetica", "normal").setDrawColor(220, 220, 220);
  y += 26;

  for (const item of doc.items) {
    const lines = pdf.splitTextToSize(item.description, 290);
    const height = lines.length * 12 + 14;
    ensureSpace(height);
    pdf.text(lines, LEFT, y);
    pdf.text(String(item.quantity), 390, y, { align: "right" });
    pdf.text(money(item.unit_price), 475, y, { align: "right" });
    pdf.text(money(lineTotal(item)), RIGHT, y, { align: "right" });
    pdf.line(LEFT, y + height - 18, RIGHT, y + height - 18);
    y += height;
  }

  ensureSpace(40);
  y += 14;
  pdf.setFont("helvetica", "bold").setFontSize(14);
  pdf.text("Total", 390, y, { align: "right" });
  pdf.text(money(doc.total), RIGHT, y, { align: "right" });
  y += 36;

  pdf.setFont("helvetica", "normal").setFontSize(10);
  for (const line of doc.notes ? pdf.splitTextToSize(doc.notes, RIGHT - LEFT) : []) {
    ensureSpace(14);
    pdf.text(line, LEFT, y);
    y += 14;
  }

  pdf.setFontSize(9).setTextColor(110, 110, 110);
  pdf.text(`Parenti Digital  |  ${BRAND.email}  |  ${BRAND.phone}`, 306, 764, { align: "center" });
  return pdf;
}