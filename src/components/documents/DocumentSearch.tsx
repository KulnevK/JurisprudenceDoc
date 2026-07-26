"use client";

import { useState, useMemo } from "react";
import { Template } from "@/templates/schema";
import { categoryLabels, categoryOrder } from "@/lib/template-loader";

interface DocumentSearchProps {
  templates: Template[];
}

export default function DocumentSearch({ templates }: DocumentSearchProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return templates;
    return templates.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
    );
  }, [query, templates]);

  const grouped = useMemo(() => {
    const map: Record<string, Template[]> = {};
    for (const t of filtered) {
      if (!map[t.category]) map[t.category] = [];
      map[t.category].push(t);
    }
    return map;
  }, [filtered]);

  return (
    <div>
      {/* Search input */}
      <div className="relative mb-10 max-w-md mx-auto">
        <svg
          className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25 pointer-events-none z-10"
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск документов..."
          style={{ paddingLeft: "2.5rem", paddingRight: "1rem", paddingTop: "0.75rem", paddingBottom: "0.75rem" }}
          className="w-full modern-input rounded-xl text-sm text-white/80 placeholder:text-white/25 focus:outline-none focus:border-indigo-500/30 focus:ring-1 focus:ring-indigo-500/20 transition-all"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Results count */}
      {query && (
        <p className="text-sm text-white/30 mb-6 text-center">
          Найдено: {filtered.length}{" "}
          {filtered.length === 1 ? "документ" : filtered.length < 5 ? "документа" : "документов"}
        </p>
      )}

      {/* Grouped templates */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-4xl mb-4">🔍</div>
          <p className="text-white/40 text-sm">
            По запросу «{query}» ничего не найдено
          </p>
        </div>
      ) : (
        categoryOrder.map((cat) => {
          const items = grouped[cat];
          if (!items || items.length === 0) return null;
          return (
            <div key={cat} className="mb-12">
              <div className="flex items-center gap-3 mb-5">
                <h3 className="text-sm font-medium text-white/50 uppercase tracking-wider">
                  {categoryLabels[cat]}
                </h3>
                <span className="text-xs bg-white/[0.05] text-white/30 px-2 py-0.5 rounded">
                  {items.length}
                </span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((template) => (
                  <TemplateCard key={template.slug} template={template} />
                ))}
              </div>
            </div>
          );
        })
      )}

      {/* Check document card - always visible */}
      <div className="mt-8">
        <a
          href="/check"
          className="flex items-center gap-4 glass rounded-2xl p-6 border border-dashed border-indigo-500/20 hover:border-indigo-500/40 transition-all group"
        >
          <div className="w-12 h-12 rounded-xl bg-indigo-500/20 border border-indigo-400/10 flex items-center justify-center text-2xl shrink-0">
            🔍
          </div>
          <div className="flex-1">
            <h3 className="text-base font-semibold text-indigo-300/80 group-hover:text-indigo-200 transition-colors">
              Проверить документ
            </h3>
            <p className="text-sm text-white/30">
              Загрузите фото или PDF — найдём юридические ошибки и нарушения
            </p>
          </div>
          <svg
            className="w-5 h-5 text-indigo-400/30 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all shrink-0"
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </a>
      </div>
    </div>
  );
}

function TemplateCard({ template }: { template: Template }) {
  return (
    <a
      href={`/documents/${template.slug}`}
      className="glass rounded-2xl p-6 glow-hover group transition-all duration-300 hover:-translate-y-1"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-white/[0.06] flex items-center justify-center text-2xl">
          {template.icon || "📄"}
        </div>
        <svg
          className="w-5 h-5 text-white/20 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all"
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
        </svg>
      </div>
      <h3 className="text-base font-semibold text-white/85 mb-1.5 group-hover:text-white transition-colors">
        {template.title}
      </h3>
      <p className="text-sm text-white/35 leading-relaxed mb-5 line-clamp-2">
        {template.description}
      </p>
      <div className="flex items-center gap-2">
        <span className="text-xs bg-white/[0.06] text-white/40 px-2.5 py-1 rounded-md">
          {template.sections.length} шагов
        </span>
        <span className="text-xs bg-white/[0.06] text-white/40 px-2.5 py-1 rounded-md">
          PDF + DOCX
        </span>
        {template.legal_references && template.legal_references.length > 0 && (
          <span className="text-xs bg-indigo-500/10 text-indigo-300/60 px-2.5 py-1 rounded-md">
            {template.legal_references.length} ст.
          </span>
        )}
      </div>
    </a>
  );
}
