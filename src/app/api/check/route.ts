import { NextRequest, NextResponse } from "next/server";
import { RuleBasedAnalyzer } from "@/analyzers/rule-checker";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const analyzer = new RuleBasedAnalyzer();

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || "";

    // Option 1: JSON with extracted text (from client-side OCR)
    if (contentType.includes("application/json")) {
      const body = await request.json();
      const { text } = body as { text?: string };

      if (!text || text.trim().length < 20) {
        return NextResponse.json(
          { error: "Не удалось распознать достаточно текста для анализа. Попробуйте загрузить более качественное изображение." },
          { status: 400 }
        );
      }

      const result = analyzer.analyze(text.trim());
      return NextResponse.json(result);
    }

    // Option 2: PDF file upload
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file") as File | null;

      if (!file) {
        return NextResponse.json({ error: "Файл не загружен" }, { status: 400 });
      }

      if (file.type === "application/pdf") {
        const { PDFParse } = await import("pdf-parse");
        const buffer = Buffer.from(await file.arrayBuffer());
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const parser: any = new PDFParse({ data: buffer, verbosity: 0 });
        const textResult = await parser.getText();
        const text: string = typeof textResult === "string" ? textResult : (textResult?.text || "");
        await parser.destroy();

        if (text.trim().length < 20) {
          return NextResponse.json(
            { error: "Не удалось извлечь достаточно текста из PDF. Возможно, документ содержит сканированные изображения." },
            { status: 400 }
          );
        }

        const result = analyzer.analyze(text.trim());
        return NextResponse.json(result);
      }

      return NextResponse.json({ error: "Неподдерживаемый тип файла" }, { status: 400 });
    }

    return NextResponse.json({ error: "Неподдерживаемый Content-Type" }, { status: 400 });
  } catch (err) {
    console.error("Analysis error:", err);
    return NextResponse.json(
      { error: "Произошла ошибка при анализе документа" },
      { status: 500 }
    );
  }
}
