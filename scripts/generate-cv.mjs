// Generates public/Zuhair-Saleh-CV.pdf from src/content/en.json.
// Plain text, standard fonts, single column: built to be read by ATS parsers.
import PDFDocument from "pdfkit";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(fs.readFileSync(path.join(root, "src/content/en.json"), "utf8"));
const out = path.join(root, "public/Zuhair-Saleh-CV.pdf");

const INK = "#111111";
const MUTED = "#555555";
const ACCENT = "#1F2A44";

const doc = new PDFDocument({
  size: "A4",
  margins: { top: 46, bottom: 46, left: 52, right: 52 },
  info: { Title: `${data.name} - ${data.title} - CV`, Author: data.name, Subject: "Curriculum Vitae" },
});
doc.pipe(fs.createWriteStream(out));

const W = doc.page.width - doc.page.margins.left - doc.page.margins.right;

function heading(text) {
  doc.moveDown(0.9);
  doc.font("Helvetica-Bold").fontSize(10).fillColor(ACCENT).text(text.toUpperCase(), { characterSpacing: 1.2 });
  const y = doc.y + 2;
  doc.moveTo(doc.page.margins.left, y).lineTo(doc.page.margins.left + W, y).lineWidth(0.6).strokeColor("#cfcfe0").stroke();
  doc.moveDown(0.45);
}
const body = (t, o = {}) => doc.font("Helvetica").fontSize(10).fillColor(INK).text(t, { lineGap: 2, ...o });
const muted = (t, o = {}) => doc.font("Helvetica").fontSize(9.5).fillColor(MUTED).text(t, { lineGap: 1.5, ...o });

// ---- header
doc.font("Helvetica-Bold").fontSize(26).fillColor(INK).text(data.name, { lineGap: 0 });
doc.font("Helvetica").fontSize(12.5).fillColor(ACCENT).text(`${data.title}  |  ${data.positioning}`);
doc.moveDown(0.4);
const c = data.contact;
doc.font("Helvetica").fontSize(9.5).fillColor(INK);
doc.text(`Email: ${c.email}   |   Phone: ${c.phoneDisplay}`, { link: `mailto:${c.email}` });
doc.text(`GitHub: ${c.github}`, { link: c.github, continued: false });
doc.text(`LinkedIn: ${c.linkedin}`, { link: c.linkedin });

// ---- summary
heading("Professional Summary");
body(`${data.title} focused on mobile and backend. ${data.tagline} Experience spans commerce, logistics, retail operations, education and booking platforms, typically with multiple user roles, wallets or payments, notifications and third-party integrations.`);

// ---- skills
heading("Technical Skills");
for (const g of data.skills) {
  doc.font("Helvetica-Bold").fontSize(10).fillColor(INK).text(`${g.group}: `, { continued: true });
  doc.font("Helvetica").text(g.items.join(", "), { lineGap: 2 });
}

// ---- experience
heading("Professional Experience");
for (const e of data.experience) {
  doc.font("Helvetica-Bold").fontSize(10.5).fillColor(INK).text(e.company, { continued: true });
  doc.font("Helvetica").fillColor(MUTED).text(`  -  ${e.role}`);
  doc.moveDown(0.15);
}

// ---- projects
heading("Selected Projects");
for (const p of data.featured) {
  doc.font("Helvetica-Bold").fontSize(10.5).fillColor(INK).text(p.name, { lineGap: 1 });
  body(p.summary);
  muted(`Highlights: ${p.capabilities.join("; ")}.`);
  muted(`Technology: ${p.stack.join(", ")}.`);
  doc.moveDown(0.55);
}

if (doc.y > doc.page.height - 210) doc.addPage();
doc.font("Helvetica-Bold").fontSize(10.5).fillColor(INK).text("Other Work", { lineGap: 2 });
for (const p of data.other) {
  const name = p.name;
  doc.font("Helvetica-Bold").fontSize(9.5).fillColor(INK).text(`${name}: `, { continued: true, lineGap: 2 });
  doc.font("Helvetica").fillColor(INK).text(`${p.summary} Technology: ${p.stack.join(", ")}.`);
  doc.moveDown(0.15);
}

// ---- languages
heading("Languages");
body(data.languages.map((l) => `${l.name} (${l.level})`).join("   |   "));

doc.end();
doc.on("end", () => {});
console.log("CV written to public/Zuhair-Saleh-CV.pdf");
