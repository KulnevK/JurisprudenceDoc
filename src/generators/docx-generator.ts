import {
  Document,
  Paragraph,
  TextRun,
  AlignmentType,
  Packer,
  Footer,
  PageNumber,
  NumberFormat,
} from "docx";
import { renderTemplate } from "./template-engine";
import { Answers } from "@/templates/schema";

// GOST R 7.0.97 constants
// Margins in DXA (twips): 1mm ≈ 56.69 DXA
const MARGIN_LEFT = 1134;   // 20mm
const MARGIN_RIGHT = 567;   // 10mm
const MARGIN_TOP = 1134;    // 20mm
const MARGIN_BOTTOM = 1134; // 20mm

// Font size in half-points: 14pt = 28
const FONT_SIZE_BODY = 28;
const FONT_SIZE_TITLE = 32; // 16pt for title
const FONT_SIZE_HEADER = 28; // 14pt for section headers

// First line indent: 1.25cm ≈ 709 DXA
const FIRST_LINE_INDENT = 709;

// Line spacing: 1.5 (in 240ths of a line: 1.5 * 240 = 360)
const LINE_SPACING = 360;

export async function generateDocx(
  templateTitle: string,
  templateBody: string,
  answers: Answers
): Promise<Buffer> {
  const body = renderTemplate(templateBody, answers);
  const paragraphs = body.split("\n");

  const children: Paragraph[] = [];

  // Title — centered, bold, 16pt
  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: templateTitle,
          bold: true,
          size: FONT_SIZE_TITLE,
          font: "Times New Roman",
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 200, line: LINE_SPACING },
    })
  );

  // Empty line after title
  children.push(
    new Paragraph({
      children: [],
      spacing: { after: 200, line: LINE_SPACING },
    })
  );

  // Body paragraphs
  for (const line of paragraphs) {
    const trimmed = line.trim();
    if (trimmed === "") {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: "", size: FONT_SIZE_BODY, font: "Times New Roman" })],
          spacing: { line: LINE_SPACING },
        })
      );
      continue;
    }

    // Detect section headers (e.g. "1. ПРЕДМЕТ ДОГОВОРА" or all-caps lines)
    const isSectionHeader =
      /^[А-ЯЁ\s]{5,}$/.test(trimmed) || /^\d+\.\s+[А-ЯЁ\s]+$/.test(trimmed);

    if (isSectionHeader) {
      // Section headers: bold, centered or with indent, 14pt
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: trimmed,
              bold: true,
              size: FONT_SIZE_HEADER,
              font: "Times New Roman",
            }),
          ],
          alignment: AlignmentType.CENTER,
          spacing: { before: 300, after: 200, line: LINE_SPACING },
        })
      );
    } else {
      // Regular text: justified, 14pt, first line indent 1.25cm
      const skipIndent = trimmed.startsWith("г.") || trimmed.startsWith("Подпись:");
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: trimmed,
              size: FONT_SIZE_BODY,
              font: "Times New Roman",
            }),
          ],
          alignment: AlignmentType.JUSTIFIED,
          spacing: { line: LINE_SPACING },
          indent: skipIndent ? undefined : { firstLine: FIRST_LINE_INDENT },
        })
      );
    }
  }

  // GOST: page numbers centered at top, starting from page 2
  const footer = new Footer({
    children: [
      new Paragraph({
        children: [
          new TextRun({
            children: [PageNumber.CURRENT],
            size: 20, // 10pt for page numbers
            font: "Times New Roman",
          }),
        ],
        alignment: AlignmentType.CENTER,
      }),
    ],
  });

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: MARGIN_TOP,
              bottom: MARGIN_BOTTOM,
              left: MARGIN_LEFT,
              right: MARGIN_RIGHT,
            },
            pageNumbers: {
              start: 1,
              formatType: NumberFormat.DECIMAL,
            },
          },
          titlePage: true, // Suppresses footer on first page (GOST: numbering from page 2)
        },
        footers: {
          default: footer,
          first: new Footer({ children: [new Paragraph({ children: [] })] }),
        },
        children,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  return Buffer.from(buffer);
}
