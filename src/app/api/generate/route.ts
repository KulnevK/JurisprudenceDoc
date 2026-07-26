import { NextRequest, NextResponse } from "next/server";
import { loadTemplate } from "@/lib/template-loader";
import { generateDocx } from "@/generators/docx-generator";
import { generatePdf } from "@/generators/pdf-generator";
import { renderTemplate } from "@/generators/template-engine";
import { Answers } from "@/templates/schema";

// Ensure Node.js runtime for pdfkit (uses fs for fonts)
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { templateSlug, answers, format } = body as {
      templateSlug: string;
      answers: Answers;
      format: "pdf" | "docx" | "preview";
    };

    if (!templateSlug || !answers) {
      return NextResponse.json(
        { error: "templateSlug and answers are required" },
        { status: 400 }
      );
    }

    const template = await loadTemplate(templateSlug);
    if (!template) {
      return NextResponse.json(
        { error: "Template not found" },
        { status: 404 }
      );
    }

    const { title, body: templateBody } = template.document_template;

    if (format === "preview") {
      const renderedBody = renderTemplate(templateBody, answers);
      return NextResponse.json({ title, body: renderedBody });
    }

    if (format === "docx") {
      const buffer = await generateDocx(title, templateBody, answers);
      const blob = new Blob([new Uint8Array(buffer) as unknown as BlobPart], {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });
      return new NextResponse(blob, {
        status: 200,
        headers: {
          "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "Content-Disposition": `attachment; filename="${templateSlug}.docx"`,
        },
      });
    }

    if (format === "pdf") {
      const buffer = await generatePdf(title, templateBody, answers);
      const blob = new Blob([new Uint8Array(buffer) as unknown as BlobPart], { type: "application/pdf" });
      return new NextResponse(blob, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${templateSlug}.pdf"`,
        },
      });
    }

    return NextResponse.json(
      { error: "Invalid format. Use 'pdf', 'docx', or 'preview'" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Generate error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
