"use client";

import { useState, useRef, useCallback } from "react";

interface DocumentUploadProps {
  onFileSelected: (file: File) => void;
  isAnalyzing: boolean;
}

export default function DocumentUpload({ onFileSelected, isAnalyzing }: DocumentUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      const validTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
      if (!validTypes.includes(file.type)) {
        alert("Пожалуйста, загрузите изображение (JPEG, PNG, WebP) или PDF-файл.");
        return;
      }
      if (file.size > 15 * 1024 * 1024) {
        alert("Файл слишком большой. Максимальный размер — 15 МБ.");
        return;
      }
      setSelectedFile(file);
      if (file.type.startsWith("image/")) {
        setPreviewUrl(URL.createObjectURL(file));
      } else {
        setPreviewUrl(null);
      }
      onFileSelected(file);
    },
    [onFileSelected]
  );

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) handleFile(e.target.files[0]);
  };

  return (
    <div className="w-full">
      <div
        className={`relative border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300 cursor-pointer ${
          dragActive
            ? "border-indigo-400/50 bg-indigo-500/[0.06]"
            : selectedFile
            ? "border-emerald-400/30 bg-emerald-500/[0.04]"
            : "border-white/[0.1] hover:border-white/[0.2] hover:bg-white/[0.02]"
        } ${isAnalyzing ? "pointer-events-none opacity-60" : ""}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.pdf"
          onChange={handleChange}
          className="hidden"
        />

        {isAnalyzing ? (
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-2 border-indigo-400/20 border-t-indigo-400 rounded-full animate-spin" />
            <p className="text-indigo-300/80 font-medium text-sm">Анализ документа...</p>
            <p className="text-xs text-white/30">Распознавание текста и проверка правил</p>
          </div>
        ) : selectedFile ? (
          <div className="flex flex-col items-center gap-3">
            {previewUrl ? (
              <img src={previewUrl} alt="Preview" className="max-h-40 rounded-xl border border-white/[0.08] shadow-2xl" />
            ) : (
              <div className="w-14 h-14 bg-red-500/10 border border-red-400/10 rounded-xl flex items-center justify-center">
                <span className="text-2xl">📄</span>
              </div>
            )}
            <div>
              <p className="font-medium text-white/80 text-sm">{selectedFile.name}</p>
              <p className="text-xs text-white/30 mt-0.5">
                {(selectedFile.size / 1024).toFixed(1)} КБ ·{" "}
                {selectedFile.type === "application/pdf" ? "PDF" : "Изображение"}
              </p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedFile(null);
                setPreviewUrl(null);
                if (inputRef.current) inputRef.current.value = "";
              }}
              className="text-xs text-red-400/60 hover:text-red-400 transition-colors"
            >
              Убрать файл
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-white/[0.04] border border-white/[0.08] rounded-2xl flex items-center justify-center">
              <svg className="w-7 h-7 text-white/25" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
              </svg>
            </div>
            <div>
              <p className="text-base font-medium text-white/60">
                Перетащите файл сюда
              </p>
              <p className="text-sm text-white/25 mt-1">
                JPEG, PNG, WebP, PDF · до 15 МБ
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
