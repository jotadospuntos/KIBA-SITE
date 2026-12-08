import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import type { PDFFont, PDFPage } from 'pdf-lib';
import { DISCLAIMER, MICHAEL, leadMagnetConfig } from './config';
import type { Report } from './lead';
import { UI, type Lang } from './i18n';

/*
 * The branded lead-magnet report, built with pdf-lib (already a dependency for
 * the debt schedule). Runs in the browser today (the results page downloads
 * it, so nothing is stored), and runs unchanged on the server when the emailed
 * copy is added - the caller passes the image bytes either way.
 *
 * Standard Helvetica: the site's fonts would need fontkit + font files. It
 * only encodes WinAnsi, so anything else (≈, →, emoji) is replaced by safe().
 */

const NAVY = rgb(2 / 255, 0, 98 / 255);
const BLUE = rgb(37 / 255, 99 / 255, 235 / 255);
const INK = rgb(0.09, 0.1, 0.16);
const SLATE = rgb(0.36, 0.4, 0.48);
const LINE = rgb(0.88, 0.9, 0.93);

const W = 612; // US Letter
const H = 792;
const M = 54;

export type ReportPdfInput = {
  report: Report;
  firstName: string;
  date?: Date;
  logoPng: Uint8Array; // public/img/kiba-logo.png (white, sits on the navy band)
  photoJpg: Uint8Array; // Michael's headshot
  lang?: Lang;
};

export async function buildReportPdf({ report, firstName, date = new Date(), logoPng, photoJpg, lang = 'en' }: ReportPdfInput) {
  const t = UI[lang];
  const doc = await PDFDocument.create();
  doc.setTitle(`${report.magnetName} — ${firstName}`);
  doc.setAuthor('Kingdom Impact Business Advisors');
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const logo = await doc.embedPng(logoPng);
  const photo = await doc.embedJpg(photoJpg);

  let page!: PDFPage;
  let y = 0;

  const newPage = () => {
    page = doc.addPage([W, H]);
    page.drawRectangle({ x: 0, y: H - 64, width: W, height: 64, color: NAVY });
    const lh = 30;
    page.drawImage(logo, { x: M, y: H - 47, width: (logo.width / logo.height) * lh, height: lh });
    text(report.magnetName, W - M - bold.widthOfTextAtSize(safe(bold, report.magnetName), 10), H - 37, bold, 10, rgb(1, 1, 1));
    y = H - 100;
  };
  const text = (s: string, x: number, yy: number, f: PDFFont, size: number, color = INK) =>
    page.drawText(safe(f, s), { x, y: yy, font: f, size, color });
  /* Wrapped paragraph; starts a new page when it runs out of room. */
  const para = (s: string, f: PDFFont, size: number, color = INK, indent = 0) => {
    for (const line of wrap(safe(f, s), f, size, W - 2 * M - indent)) {
      if (y < M + 40) newPage();
      text(line, M + indent, y, f, size, color);
      y -= size * 1.45;
    }
  };
  const space = (n: number) => {
    y -= n;
  };

  newPage();
  text(`${t.pdfPreparedFor} ${firstName}`, M, y, font, 10, SLATE);
  const when = date.toLocaleDateString(t.dateLocale, { year: 'numeric', month: 'long', day: 'numeric' });
  text(when, W - M - font.widthOfTextAtSize(safe(font, when), 10), y, font, 10, SLATE);
  space(34);
  para(report.headline, bold, 22, NAVY);
  space(4);
  para(report.summary, font, 11.5);

  for (const s of report.sections) {
    /* An empty heading continues the previous section (a guide's next paragraph). */
    space(s.heading ? 16 : 6);
    if (s.heading) {
      if (y < M + 120) newPage();
      para(s.heading.toUpperCase(), bold, 10, BLUE);
      space(2);
    }
    if (s.body) para(s.body, font, 11);
    for (const b of s.bars ?? []) {
      if (y < M + 50) newPage();
      text(b.label, M, y, font, 10.5);
      const v = `${b.value} / ${b.max}`;
      text(v, W - M - bold.widthOfTextAtSize(v, 10.5), y, bold, 10.5);
      y -= 10;
      const full = W - 2 * M;
      page.drawRectangle({ x: M, y, width: full, height: 6, color: LINE });
      page.drawRectangle({ x: M, y, width: full * Math.max(0, Math.min(1, b.value / b.max)), height: 6, color: BLUE });
      y -= 18;
    }
    for (const item of s.items ?? []) {
      if (y < M + 40) newPage();
      if (s.checkboxes) page.drawRectangle({ x: M, y: y - 1, width: 8, height: 8, borderColor: BLUE, borderWidth: 1 });
      else text('•', M + 2, y, bold, 11, BLUE);
      para(item, font, 11, INK, 14);
      space(3);
    }
  }

  /* Michael's note + booking CTA */
  space(18);
  if (y < M + 170) newPage();
  page.drawLine({ start: { x: M, y: y + 6 }, end: { x: W - M, y: y + 6 }, color: LINE, thickness: 1 });
  space(16);
  page.drawImage(photo, { x: M, y: y - 56, width: 56, height: 56 });
  const top = y;
  text(t.pdfTalk, M + 72, top - 12, bold, 12, NAVY);
  text(`${MICHAEL.name}, ${t.michaelRole}`, M + 72, top - 28, font, 10, SLATE);
  text(t.pdfBook, M + 72, top - 46, font, 10);
  text(leadMagnetConfig.bookingUrl, M + 72, top - 59, font, 9, BLUE);
  y = top - 84;
  text('Kingdom Impact Business Advisors · kibadvisors.com · 251-210-8445', M, y, font, 9, SLATE);

  /* Disclaimer footer on every page */
  for (const p of doc.getPages()) {
    let fy = M - 8;
    for (const line of wrap(safe(font, report.disclaimer ?? DISCLAIMER), font, 8, W - 2 * M).reverse()) {
      p.drawText(line, { x: M, y: fy, font, size: 8, color: SLATE });
      fy += 11;
    }
  }
  return doc.save();
}

function wrap(s: string, f: PDFFont, size: number, width: number): string[] {
  const lines: string[] = [];
  for (const para of s.split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (line && f.widthOfTextAtSize(next, size) > width) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  return lines;
}

/* Swap characters Helvetica (WinAnsi) can't encode, which would make pdf-lib throw. */
function safe(f: PDFFont, s: string): string {
  return Array.from(s.replace(/≈/g, '~').replace(/→/g, '->').replace(/≥/g, '>=').replace(/≤/g, '<='))
    .map((ch) => {
      try {
        f.encodeText(ch);
        return ch;
      } catch {
        return '?';
      }
    })
    .join('');
}
