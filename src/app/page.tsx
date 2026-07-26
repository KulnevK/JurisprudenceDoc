import { loadAllTemplates } from "@/lib/template-loader";
import DocumentSearch from "@/components/documents/DocumentSearch";

export default async function HomePage() {
  const templates = await loadAllTemplates();

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 pt-20 pb-16">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="animate-fade-in-up">
                <div className="inline-flex items-center gap-2 bg-white/[0.05] border border-white/[0.08] rounded-full px-4 py-1.5 text-xs text-white/60 mb-8">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {templates.length} шаблонов документов на основе ГК, ТК и ГПК РФ
                </div>
              </div>
              <h1 className="text-5xl sm:text-6xl font-bold tracking-tight mb-6 animate-fade-in-up-delay-1">
                <span className="text-white/90">Юридические документы</span>
                <br />
                <span className="gradient-text">за считанные минуты</span>
              </h1>
              <p className="text-lg text-white/40 max-w-xl mb-10 animate-fade-in-up-delay-2 leading-relaxed">
                Ответьте на вопросы — получите готовый договор в PDF или DOCX.
                Все шаблоны основаны на законодательстве Российской Федерации.
              </p>
              <div className="flex items-center gap-4 animate-fade-in-up-delay-3">
                <a
                  href="#templates"
                  className="bg-gradient-to-r from-indigo-600 to-indigo-500 text-white px-7 py-3 rounded-xl font-medium text-sm hover:from-indigo-500 hover:to-indigo-400 transition-all shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40"
                >
                  Создать документ
                </a>
                <a
                  href="/check"
                  className="bg-white/[0.05] text-white/70 border border-white/[0.1] px-7 py-3 rounded-xl font-medium text-sm hover:bg-white/[0.08] hover:text-white/90 hover:border-white/[0.15] transition-all"
                >
                  Проверить документ
                </a>
              </div>
            </div>
            <div className="hidden md:block animate-fade-in-up-delay-2">
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-3xl blur-3xl" />
                <img
                  src="/images/hero.png"
                  alt="Юридические документы"
                  className="relative rounded-2xl border border-white/[0.08] shadow-2xl shadow-indigo-500/10 w-full"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Templates with search */}
      <section id="templates" className="max-w-6xl mx-auto px-6 pb-20">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-1 h-6 rounded-full bg-gradient-to-b from-indigo-500 to-purple-500" />
          <h2 className="text-xl font-semibold text-white/80">Все документы</h2>
        </div>
        <DocumentSearch templates={templates} />
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-1 h-6 rounded-full bg-gradient-to-b from-emerald-500 to-teal-500" />
          <h2 className="text-xl font-semibold text-white/80">Как это работает</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { num: "01", title: "Выберите шаблон", desc: "Подберите подходящий тип документа из библиотеки", color: "from-indigo-500/20 to-blue-500/20" },
            { num: "02", title: "Заполните данные", desc: "Ответьте на вопросы пошагового мастера — это быстро", color: "from-purple-500/20 to-pink-500/20" },
            { num: "03", title: "Скачайте документ", desc: "Получите готовый договор в PDF или DOCX формате", color: "from-emerald-500/20 to-teal-500/20" },
          ].map((step) => (
            <div key={step.num} className="glass rounded-2xl p-6 group">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${step.color} border border-white/[0.06] flex items-center justify-center mb-4`}>
                <span className="text-sm font-bold text-white/70">{step.num}</span>
              </div>
              <h3 className="font-semibold text-white/80 mb-2">{step.title}</h3>
              <p className="text-sm text-white/35 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Legal basis promo */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="glass rounded-2xl p-8 sm:p-10">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="text-center md:text-left">
              <h2 className="text-2xl font-bold text-white/85 mb-3">
                Основано на законодательстве РФ
              </h2>
              <p className="text-white/40 max-w-lg text-sm leading-relaxed mb-6">
                Все шаблоны документов соответствуют положениям Гражданского и Трудового кодексов.
                Документы оформлены по ГОСТ Р 7.0.97.
              </p>
              <div className="flex flex-wrap justify-center md:justify-start gap-3">
                {[
                  "ГК РФ",
                  "ТК РФ",
                  "ГПК РФ",
                  "ЗоЗПП",
                  "ГОСТ Р 7.0.97",
                  "Times New Roman 14pt",
                  "PDF + DOCX",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="text-xs bg-white/[0.05] text-white/50 border border-white/[0.08] px-3 py-1.5 rounded-lg"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex justify-center">
              <div className="relative">
                <div className="absolute -inset-6 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-full blur-3xl" />
                <img
                  src="/images/scales.png"
                  alt="Весы правосудия"
                  className="relative rounded-2xl border border-white/[0.08] w-72 h-72 object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
