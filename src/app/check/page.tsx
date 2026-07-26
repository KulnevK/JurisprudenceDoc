"use client";

import { useState, useCallback } from "react";
import DocumentUpload from "@/components/document/DocumentUpload";
import type { AnalysisResult } from "@/analyzers/rule-checker";

export default function CheckPage() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ocrProgress, setOcrProgress] = useState(0);

  const handleFile = useCallback(async (file: File) => {
    setIsAnalyzing(true);
    setResult(null);
    setError(null);
    setOcrProgress(0);

    try {
      let response: Response;

      if (file.type === "application/pdf") {
        const formData = new FormData();
        formData.append("file", file);
        response = await fetch("/api/check", {
          method: "POST",
          body: formData,
        });
      } else {
        const Tesseract = await import("tesseract.js");
        const worker = await Tesseract.createWorker("rus", 1, {
          logger: (m: { progress: number }) => {
            if (m.progress > 0) setOcrProgress(Math.round(m.progress * 100));
          },
        });
        const { data } = await worker.recognize(file);
        await worker.terminate();

        const text = data.text || "";
        response = await fetch("/api/check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        });
      }

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Ошибка анализа");
      }

      const analysisResult: AnalysisResult = await response.json();
      setResult(analysisResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Произошла ошибка");
    } finally {
      setIsAnalyzing(false);
      setOcrProgress(0);
    }
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      {/* Header */}
      <div className="mb-10">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div className="text-center md:text-left">
            <div className="inline-flex items-center gap-2 bg-white/[0.04] border border-white/[0.08] rounded-full px-4 py-1.5 text-xs text-white/40 mb-5">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              OCR + Rule-based анализ
            </div>
            <h1 className="text-4xl font-bold text-white/90 mb-3">Проверка документа</h1>
            <p className="text-white/40 max-w-lg text-sm leading-relaxed">
              Загрузите фотографию или PDF юридического документа — распознаем текст
              и выявим возможные проблемы.
            </p>
          </div>
          <div className="hidden md:flex justify-center">
            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-3xl blur-2xl" />
              <img
                src="/images/check.png"
                alt="Проверка документа"
                className="relative rounded-2xl border border-white/[0.08] w-64 h-64 object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Upload */}
      <DocumentUpload onFileSelected={handleFile} isAnalyzing={isAnalyzing} />

      {/* OCR Progress */}
      {isAnalyzing && ocrProgress > 0 && (
        <div className="mt-6 glass rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-white/60">Распознавание текста (OCR)</span>
            <span className="text-sm text-indigo-300 font-medium">{ocrProgress}%</span>
          </div>
          <div className="w-full h-1 bg-white/[0.06] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-300"
              style={{ width: `${ocrProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mt-6 bg-red-500/[0.06] border border-red-400/15 rounded-xl p-5">
          <p className="text-red-300/80 text-sm font-medium">{error}</p>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="mt-10 space-y-6">
          {/* Summary cards */}
          <div className="glass rounded-2xl p-6">
            <h2 className="text-base font-semibold text-white/80 mb-5">Результаты анализа</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-white/70">{result.totalIssues}</div>
                <div className="text-xs text-white/30 mt-1">Всего</div>
              </div>
              <div className="bg-red-500/[0.06] border border-red-400/10 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-red-400">{result.critical}</div>
                <div className="text-xs text-red-400/50 mt-1">Критических</div>
              </div>
              <div className="bg-amber-500/[0.06] border border-amber-400/10 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-amber-400">{result.warnings}</div>
                <div className="text-xs text-amber-400/50 mt-1">Предупреждений</div>
              </div>
              <div className="bg-blue-500/[0.06] border border-blue-400/10 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-blue-400">{result.recommendations}</div>
                <div className="text-xs text-blue-400/50 mt-1">Рекомендаций</div>
              </div>
            </div>
            <p className="text-xs text-white/20 mt-4">
              Распознано символов: {result.charCount.toLocaleString()}
            </p>
          </div>

          {/* Issues list */}
          {result.issues.length > 0 && (
            <div className="space-y-3">
              {result.issues.map((issue, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl p-5 border transition-all ${
                    issue.severity === "critical"
                      ? "bg-red-500/[0.05] border-red-400/12"
                      : issue.severity === "warning"
                      ? "bg-amber-500/[0.05] border-amber-400/12"
                      : "bg-blue-500/[0.05] border-blue-400/12"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                      issue.severity === "critical"
                        ? "bg-red-500/15"
                        : issue.severity === "warning"
                        ? "bg-amber-500/15"
                        : "bg-blue-500/15"
                    }`}>
                      {issue.severity === "critical" && (
                        <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                      )}
                      {issue.severity === "warning" && (
                        <svg className="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      )}
                      {issue.severity === "recommendation" && (
                        <svg className="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className={`font-semibold text-sm ${
                        issue.severity === "critical" ? "text-red-300" :
                        issue.severity === "warning" ? "text-amber-300" : "text-blue-300"
                      }`}>
                        {issue.title}
                      </h3>
                      <p className={`text-sm mt-1 leading-relaxed ${
                        issue.severity === "critical" ? "text-red-400/60" :
                        issue.severity === "warning" ? "text-amber-400/60" : "text-blue-400/60"
                      }`}>
                        {issue.description}
                      </p>
                      {issue.legalReference && (
                        <span className="inline-block mt-2 text-xs bg-white/[0.05] text-white/40 border border-white/[0.08] px-2.5 py-1 rounded-md">
                          {issue.legalReference}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {result.issues.length === 0 && (
            <div className="glass rounded-2xl p-8 text-center">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-400/10 flex items-center justify-center mx-auto mb-4">
                <svg className="w-7 h-7 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-emerald-300/80 font-medium">Явных проблем не обнаружено</p>
              <p className="text-white/30 text-sm mt-1">
                Рекомендуется проверка квалифицированным юристом.
              </p>
            </div>
          )}

          {/* Disclaimer */}
          <div className="bg-amber-500/[0.04] border border-amber-400/10 rounded-xl p-4 flex items-start gap-3">
            <span className="text-amber-400/50 text-sm mt-0.5 shrink-0">⚠</span>
            <div className="text-xs text-amber-300/30 leading-relaxed">
              <p className="mb-1">
                Данный анализ основан на наборе формальных правил и <strong className="text-amber-300/50">не заменяет
                консультацию юриста</strong>. Результаты носят рекомендательный характер.
              </p>
              <a href="/disclaimer" className="text-amber-300/20 hover:text-amber-300/50 underline underline-offset-2 transition-colors">
                Подробнее об отказе от ответственности
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
