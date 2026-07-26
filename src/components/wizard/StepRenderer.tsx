"use client";

import { Field } from "@/templates/schema";

interface StepRendererProps {
  field: Field;
  value: string | number | boolean | undefined;
  onChange: (fieldId: string, value: string | number | boolean) => void;
  error?: string;
}

export default function StepRenderer({ field, value, onChange, error }: StepRendererProps) {
  const inputBase = "modern-input w-full";
  const errorClass = error ? "!border-red-500/50 !bg-red-500/[0.06]" : "";

  switch (field.type) {
    case "text":
      return (
        <div className="space-y-1.5">
          <label className="block text-sm text-white/60 font-medium">
            {field.label}
            {field.required && <span className="text-red-400/70 ml-1">*</span>}
          </label>
          <input
            type="text"
            value={(value as string) || ""}
            onChange={(e) => onChange(field.id, e.target.value)}
            placeholder={field.placeholder}
            className={`${inputBase} ${errorClass}`}
          />
          {field.helpText && <p className="text-xs text-white/25">{field.helpText}</p>}
          {error && <p className="text-xs text-red-400/80">{error}</p>}
        </div>
      );

    case "number":
      return (
        <div className="space-y-1.5">
          <label className="block text-sm text-white/60 font-medium">
            {field.label}
            {field.required && <span className="text-red-400/70 ml-1">*</span>}
          </label>
          <input
            type="number"
            value={value !== undefined && value !== "" ? String(value) : ""}
            onChange={(e) => onChange(field.id, e.target.value === "" ? "" : Number(e.target.value))}
            placeholder={field.placeholder}
            className={`${inputBase} ${errorClass}`}
          />
          {field.helpText && <p className="text-xs text-white/25">{field.helpText}</p>}
          {error && <p className="text-xs text-red-400/80">{error}</p>}
        </div>
      );

    case "date":
      return (
        <div className="space-y-1.5">
          <label className="block text-sm text-white/60 font-medium">
            {field.label}
            {field.required && <span className="text-red-400/70 ml-1">*</span>}
          </label>
          <input
            type="date"
            value={(value as string) || ""}
            onChange={(e) => onChange(field.id, e.target.value)}
            className={`${inputBase} ${errorClass}`}
          />
          {field.helpText && <p className="text-xs text-white/25">{field.helpText}</p>}
          {error && <p className="text-xs text-red-400/80">{error}</p>}
        </div>
      );

    case "textarea":
      return (
        <div className="space-y-1.5">
          <label className="block text-sm text-white/60 font-medium">
            {field.label}
            {field.required && <span className="text-red-400/70 ml-1">*</span>}
          </label>
          <textarea
            value={(value as string) || ""}
            onChange={(e) => onChange(field.id, e.target.value)}
            placeholder={field.placeholder}
            rows={4}
            className={`${inputBase} resize-none ${errorClass}`}
          />
          {field.helpText && <p className="text-xs text-white/25">{field.helpText}</p>}
          {error && <p className="text-xs text-red-400/80">{error}</p>}
        </div>
      );

    case "select":
      return (
        <div className="space-y-1.5">
          <label className="block text-sm text-white/60 font-medium">
            {field.label}
            {field.required && <span className="text-red-400/70 ml-1">*</span>}
          </label>
          <select
            value={(value as string) || ""}
            onChange={(e) => onChange(field.id, e.target.value)}
            className={`${inputBase} ${errorClass}`}
          >
            <option value="" className="bg-[#1a1a2e]">— Выберите —</option>
            {field.options?.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-[#1a1a2e]">
                {opt.label}
              </option>
            ))}
          </select>
          {field.helpText && <p className="text-xs text-white/25">{field.helpText}</p>}
          {error && <p className="text-xs text-red-400/80">{error}</p>}
        </div>
      );

    case "checkbox":
      return (
        <div className="space-y-1.5">
          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative">
              <input
                type="checkbox"
                checked={Boolean(value)}
                onChange={(e) => onChange(field.id, e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-5 h-5 rounded-md bg-white/[0.05] border border-white/[0.12] peer-checked:bg-indigo-500/30 peer-checked:border-indigo-400/40 transition-all flex items-center justify-center">
                {Boolean(value) && (
                  <svg className="w-3 h-3 text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
            </div>
            <span className="text-sm text-white/60 group-hover:text-white/80 transition-colors">{field.label}</span>
          </label>
          {field.helpText && <p className="text-xs text-white/25 ml-8">{field.helpText}</p>}
          {error && <p className="text-xs text-red-400/80">{error}</p>}
        </div>
      );

    default:
      return null;
  }
}
