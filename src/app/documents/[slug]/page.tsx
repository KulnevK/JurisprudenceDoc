import { loadTemplate } from "@/lib/template-loader";
import { notFound } from "next/navigation";
import WizardForm from "@/components/wizard/WizardForm";

interface DocumentPageProps {
  params: Promise<{ slug: string }>;
}

export default async function DocumentPage({ params }: DocumentPageProps) {
  const { slug } = await params;
  const template = await loadTemplate(slug);

  if (!template) {
    notFound();
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      {/* Breadcrumb */}
      <nav className="mb-8 animate-fade-in-up">
        <ol className="flex items-center gap-2 text-sm">
          <li>
            <a href="/" className="text-white/30 hover:text-white/60 transition-colors">Главная</a>
          </li>
          <li className="text-white/15">/</li>
          <li className="text-white/60">{template.title}</li>
        </ol>
      </nav>

      {/* Title */}
      <div className="mb-8 animate-fade-in-up-delay-1">
        <div className="flex items-center gap-4 mb-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-white/[0.06] flex items-center justify-center text-3xl">
            {template.icon || "📄"}
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white/90">{template.title}</h1>
            <p className="text-sm text-white/40 mt-0.5">{template.description}</p>
          </div>
        </div>
      </div>

      {/* Legal references */}
      {template.legal_references && template.legal_references.length > 0 && (
        <div className="mb-6 glass rounded-xl p-5 animate-fade-in-up-delay-2">
          <h3 className="text-xs font-semibold text-indigo-300/70 uppercase tracking-wider mb-3">Правовая основа</h3>
          <div className="flex flex-wrap gap-2">
            {template.legal_references.map((ref, idx) => (
              <span key={idx} className="inline-flex items-center gap-1.5 bg-indigo-500/[0.08] border border-indigo-400/10 text-indigo-300/60 text-xs px-3 py-1.5 rounded-lg">
                <span className="font-medium">{ref.article}</span>
                <span className="text-indigo-400/30">·</span>
                <span className="text-indigo-300/40">{ref.description}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="mb-8 bg-amber-500/[0.06] border border-amber-400/10 rounded-xl p-4 flex items-start gap-3 animate-fade-in-up-delay-2">
        <span className="text-amber-400/60 text-sm mt-0.5 shrink-0">⚠</span>
        <div className="text-xs text-amber-300/40 leading-relaxed">
          <p className="mb-1">
            Данный шаблон основан на типовых формах законодательства РФ.
            Он <strong className="text-amber-300/60">не является юридической консультацией</strong> и носит исключительно
            информационно-справочный характер. Оператор не несёт ответственности за последствия использования документа.
          </p>
          <a href="/disclaimer" className="text-amber-300/30 hover:text-amber-300/60 underline underline-offset-2 transition-colors">
            Подробнее об отказе от ответственности
          </a>
        </div>
      </div>

      {/* Wizard */}
      <WizardForm template={template} />
    </div>
  );
}
