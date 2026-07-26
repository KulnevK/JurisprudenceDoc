import PDFDocument from "pdfkit";
import * as fs from "fs";
import * as path from "path";
import { renderTemplate } from "./template-engine";
import { Answers } from "@/templates/schema";

// GOST R 7.0.97 constants
// Margins in points: 1mm ≈ 2.835pt
const MARGIN_LEFT = 57;    // 20mm
const MARGIN_RIGHT = 28;   // 10mm
const MARGIN_TOP = 57;     // 20mm
const MARGIN_BOTTOM = 57;  // 20mm

// Font size
const FONT_SIZE_BODY = 14;    // 14pt (GOST standard)
const FONT_SIZE_TITLE = 16;   // 16pt for title
const FONT_SIZE_HEADER = 14;  // 14pt for section headers

// First line indent: 1.25cm ≈ 35.4pt
const FIRST_LINE_INDENT = 35.4;

// Line spacing factor: 1.5 (полуторный интервал)
// pdfkit default line height = fontSize * 1.128
// For 1.5x: desired = 14 * 1.5 = 21pt, default = 14 * 1.128 = 15.79pt
// lineGap = 21 - 15.79 = 5.21pt
const LINE_GAP = 5.2;

// Load fonts as buffers to avoid path resolution issues in bundled environments
function loadFontBuffer(relativePath: string): Buffer | null {
  const fullPath = path.join(/* turbopackIgnore: true */ process.cwd(), relativePath);
  if (fs.existsSync(fullPath)) {
    return fs.readFileSync(fullPath);
  }
  return null;
}

const fontRegularBuffer = loadFontBuffer("public/fonts/PTSans-Regular.ttf");
const fontBoldBuffer = loadFontBuffer("public/fonts/PTSans-Bold.ttf");

export function generatePdf(
  templateTitle: string,
  templateBody: string,
  answers: Answers
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      // Determine which font to use
      const regularFont = fontRegularBuffer ?? "Helvetica";
      const boldFont = fontBoldBuffer ?? regularFont;

      const doc = new PDFDocument({
        size: "A4",
        margins: {
          top: MARGIN_TOP,
          bottom: MARGIN_BOTTOM,
          left: MARGIN_LEFT,
          right: MARGIN_RIGHT,
        },
      });

      const chunks: Uint8Array[] = [];
      doc.on("data", (chunk: Uint8Array) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      // Register fonts from buffers
      if (fontRegularBuffer) {
        doc.registerFont("Regular", fontRegularBuffer);
      }
      if (fontBoldBuffer) {
        doc.registerFont("Bold", fontBoldBuffer);
      }

      const fontRegular = fontRegularBuffer ? "Regular" : "Helvetica";
      const fontBold = fontBoldBuffer ? "Bold" : fontRegular;

      const pageWidth = doc.page.width - MARGIN_LEFT - MARGIN_RIGHT;

      // Title — centered, bold, 16pt
      doc.font(fontBold).fontSize(FONT_SIZE_TITLE);
      doc.text(templateTitle, MARGIN_LEFT, doc.y, {
        align: "center",
        width: pageWidth,
        lineGap: LINE_GAP,
      });
      doc.moveDown(1.5);

      // Body
      const body = renderTemplate(templateBody, answers);
      const lines = body.split("\n");

      for (const line of lines) {
        const trimmed = line.trim();

        if (trimmed === "") {
          doc.moveDown(0.5);
          if (doc.y > doc.page.height - MARGIN_BOTTOM - 30) {
            doc.addPage();
          }
          continue;
        }

        // Section header detection
        const isSectionHeader =
          /^[А-ЯЁ\s]{5,}$/.test(trimmed) || /^\d+\.\s+[А-ЯЁ\s]+$/.test(trimmed);

        if (isSectionHeader) {
          // Check page break before header
          if (doc.y > doc.page.height - MARGIN_BOTTOM - 60) {
            doc.addPage();
          }
          doc.moveDown(0.5);
          doc.font(fontBold).fontSize(FONT_SIZE_HEADER);
          doc.text(trimmed, MARGIN_LEFT, doc.y, {
            align: "center",
            width: pageWidth,
            lineGap: LINE_GAP,
          });
          doc.moveDown(0.5);
        } else {
          // Check page break
          if (doc.y > doc.page.height - MARGIN_BOTTOM - 30) {
            doc.addPage();
          }
          doc.font(fontRegular).fontSize(FONT_SIZE_BODY);

          const skipIndent = trimmed.startsWith("г.") || trimmed.startsWith("Подпись:");
          doc.text(trimmed, MARGIN_LEFT, doc.y, {
            align: "justify",
            width: pageWidth,
            indent: skipIndent ? 0 : FIRST_LINE_INDENT,
            lineGap: LINE_GAP,
          });
        }
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}
