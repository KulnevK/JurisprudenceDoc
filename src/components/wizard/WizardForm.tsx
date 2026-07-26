"use client";

import { useState, useCallback } from "react";
import { Template, Answers, Section } from "@/templates/schema";
import StepRenderer from "./StepRenderer";

interface WizardFormProps {
  template: Template;
}

export default function WizardForm({ template }: WizardFormProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>(() => {
    const initial: Answers = {};
    for (const section of template.sections) {
      for (const field of section.fields) {
        if (field.default !== undefined) {
          initial[field.id] = field.default;
        }
      }
    }
    return initial;
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewData, setPreviewData] = useState<{ title: string; body: string } | null>(null);

  const sections = template.sections;
  const currentSection: Section = sections[currentStep];
  const totalSteps = sections.length;
  const progress = ((currentStep + 1) / totalSteps) * 100;

  const handleChange = useCallback((fieldId: string, value: string | number | boolean) => {
    setAnswers((prev) => ({ ...prev, [fieldId]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[fieldId];
      return next;
    });
  }, []);

  const validateStep = (): boolean => {
    const newErrors: Record<string, string> = {};
    for (const field of currentSection.fields) {
      if (field.required) {
        const val = answers[field.id];
        if (val === undefined || val === null || val === "" || val === false) {
          newErrors[field.id] = "Это поле обязательно для заполнения";
        }
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep()) {
      setCurrentStep((prev) => Math.min(prev + 1, totalSteps - 1));
    }
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const handleGenerate = async (format: "preview" | "pdf" | "docx") => {
    if (format === "preview") {
      setIsGenerating(true);
      try {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            templateSlug: template.slug,
            answers,
            format: "preview",
          }),
        });
        const data = await res.json();
        setPreviewData(data);
      } catch (err) {
        console.error("Preview error:", err);
      } finally {
        setIsGenerating(false);
      }
    } else {
      try {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            templateSlug: template.slug,
            answers,
            format,
          }),
        });

        if (!res.ok) throw new Error("Generation failed");

        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${template.slug}.${format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } catch (err) {
        console.error("Download error:", err);
      }
    }
  };

  const isLastStep = currentStep === totalSteps - 1;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-white/50">
            Шаг <span className="text-white/80 font-medium">{currentStep + 1}</span> из {totalSteps}
          </span>
          <span className="text-xs text-white/30">{Math.round(progress)}%</span>
        </div>
        <div className="w-full h-1 bg-white/[0.06] rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Step pills */}
        <div className="flex gap-1.5 mt-4 overflow-x-auto pb-1">
          {sections.map((section, idx) => (
            <button
              key={section.id}
              onClick={() => {
                if (idx < currentStep) setCurrentStep(idx);
              }}
              className={`shrink-0 text-xs py-1.5 px-3 rounded-lg transition-all duration-200 ${
                idx === currentStep
                  ? "bg-indigo-500/15 text-indigo-300 border border-indigo-400/20 font-medium"
                  : idx < currentStep
                  ? "bg-emerald-500/10 text-emerald-300/60 border border-emerald-400/10 cursor-pointer hover:bg-emerald-500/15"
                  : "bg-white/[0.03] text-white/25 border border-white/[0.05]"
              }`}
            >
              {idx < currentStep && <span className="mr-1">✓</span>}
              {section.title}
            </button>
          ))}
        </div>
      </div>

      {/* Form card */}
      <div className="glass rounded-2xl p-7 mb-6">
        <h2 className="text-lg font-semibold text-white/85 mb-1">{currentSection.title}</h2>
        {currentSection.description && (
          <p className="text-sm text-white/35 mb-7">{currentSection.description}</p>
        )}

        <div className="space-y-5">
          {currentSection.fields.map((field) => (
            <StepRenderer
              key={field.id}
              field={field}
              value={answers[field.id]}
              onChange={handleChange}
              error={errors[field.id]}
            />
          ))}
        </div>
      </div>

      {/* Nav buttons */}
      <div className="flex justify-between items-center">
        <button
          onClick={handlePrev}
          disabled={currentStep === 0}
          className="px-5 py-2.5 text-sm font-medium rounded-xl bg-white/[0.05] text-white/60 border border-white/[0.08] hover:bg-white/[0.08] hover:text-white/80 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          ← Назад
        </button>

        {isLastStep ? (
          <div className="flex gap-2">
            <button
              onClick={() => handleGenerate("preview")}
              disabled={isGenerating}
              className="px-4 py-2.5 text-sm font-medium rounded-xl bg-white/[0.05] text-white/60 border border-white/[0.08] hover:bg-white/[0.08] disabled:opacity-40 transition-all"
            >
              {isGenerating ? "..." : "Предпросмотр"}
            </button>
            <button
              onClick={() => handleGenerate("pdf")}
              className="px-5 py-2.5 text-sm font-medium rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 text-white hover:from-indigo-500 hover:to-indigo-400 shadow-lg shadow-indigo-500/20 transition-all"
            >
              PDF
            </button>
            <button
              onClick={() => handleGenerate("docx")}
              className="px-5 py-2.5 text-sm font-medium rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 text-white hover:from-emerald-500 hover:to-emerald-400 shadow-lg shadow-emerald-500/20 transition-all"
            >
              DOCX
            </button>
          </div>
        ) : (
          <button
            onClick={handleNext}
            className="px-6 py-2.5 text-sm font-medium rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 text-white hover:from-indigo-500 hover:to-indigo-400 shadow-lg shadow-indigo-500/20 transition-all"
          >
            Далее →
          </button>
        )}
      </div>

      {/* Preview */}
      {previewData && (
        <div className="mt-8 glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-semibold text-white/80">Предпросмотр</h3>
            <div className="flex gap-2">
              <button
                onClick={() => handleGenerate("pdf")}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-400/20 hover:bg-indigo-500/30 transition-all"
              >
                PDF
              </button>
              <button
                onClick={() => handleGenerate("docx")}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-400/20 hover:bg-emerald-500/30 transition-all"
              >
                DOCX
              </button>
            </div>
          </div>
          <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-6">
            <h4 className="text-center font-bold text-base text-white/80 mb-4">{previewData.title}</h4>
            <div className="whitespace-pre-wrap text-sm leading-relaxed text-white/60 font-serif">
              {previewData.body}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
