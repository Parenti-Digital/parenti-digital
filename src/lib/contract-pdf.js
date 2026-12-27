import { formatDate } from "@/lib/billing";
import { splitSections } from "@/lib/contract-terms";
import { formatSigned } from "@/lib/contracts";
import { BRAND } from "@/lib/services-data";

const LEFT = 48;
const RIGHT = 564;
const BOTTOM = 730;

export async function buildContractPdf(contract) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "pt", format: "letter" });
  let y = 0;

  const ensureSpace = (height) => {
    if (y + height > BOTTOM) {
      pdf.addPage();
      y = 60;
    }
  };
  const write = (text, { size = 10, bold = false, leading = 15 } = {}) => {
    pdf.setFont("helvetica", bold ? "bold" : "normal").setFontSize(size);
    for (const line of pdf.splitTextToSize(text, RIGHT - LEFT)) {
      ensureSpace(leading);
      pdf.text(line, LEFT, y);
      y += leading;
    }
  };

  pdf.setFillColor(10, 10, 10).rect(0, 0, 612, 84, "F");
  pdf.setFillColor(255, 26, 26).rect(0, 84, 612, 5, "F");
  pdf.setFont("helvetica", "bold").setFontSize(20).setTextColor(255, 255, 255);
  pdf.text("PARENTI DIGITAL", LEFT, 50);
  pdf.text("CONTRACT", RIGHT, 50, { align: "right" });
  pdf.setTextColor(20, 20, 20);

  y = 128;
  write(contract.title, { size: 17, bold: true, leading: 22 });
  write(`${contract.number}  |  ${formatDate(contract.issue_date)}`);
  y += 8;
  const client = [contract.client_name, contract.organization].filter(Boolean).join(", ");
  write(`Between Parenti Digital LLC ("Parenti Digital") and ${client} ("Client").`);

  const { key, all } = splitSections(contract.sections);
  all.forEach((section, index) => {
    if (section.detail && index === key.length) {
      y += 20;
      ensureSpace(90);
      write("Full terms", { size: 15, bold: true, leading: 20 });
    }
    y += 12;
    ensureSpace(50);
    write(`${index + 1}. ${section.heading}`, { size: 12, bold: true, leading: 18 });
    write(section.body);
  });

  y += 24;
  ensureSpace(150);
  const signatures = [
    ["For Parenti Digital", contract.owner_name, contract.owner_signed_at],
    ["For the Client", contract.signed_name, contract.signed_at],
  ];
  for (const [label, name, date] of signatures) {
    write(label, { bold: true });
    y += 8;
    pdf.setFont("times", "italic").setFontSize(18);
    if (name) pdf.text(name, LEFT, y + 6, { maxWidth: 480 });
    pdf.setDrawColor(150, 150, 150).line(LEFT, y + 12, 340, y + 12);
    y += 26;
    write(date ? `Signed electronically ${formatSigned(date)}` : "Not signed yet", { size: 9 });
    y += 6;
  }

  const pages = pdf.getNumberOfPages();
  pdf.setFont("helvetica", "normal").setFontSize(9).setTextColor(110, 110, 110);
  for (let page = 1; page <= pages; page += 1) {
    pdf.setPage(page);
    pdf.text(`${contract.number}  |  ${BRAND.email}  |  Page ${page} of ${pages}`, 306, 764, {
      align: "center",
    });
  }
  return pdf;
}

export const downloadContract = async (contract) =>
  (await buildContractPdf(contract)).save(`${contract.number}.pdf`);