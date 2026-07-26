export type Severity = "critical" | "warning" | "recommendation";

export interface AnalysisIssue {
  severity: Severity;
  title: string;
  description: string;
  legalReference?: string;
}

export interface AnalysisResult {
  totalIssues: number;
  critical: number;
  warnings: number;
  recommendations: number;
  issues: AnalysisIssue[];
  extractedText: string;
  charCount: number;
}

// Interface for future AI analyzer implementation
export interface DocumentAnalyzer {
  analyze(text: string): Promise<AnalysisResult> | AnalysisResult;
}

export class RuleBasedAnalyzer implements DocumentAnalyzer {
  analyze(text: string): AnalysisResult {
    const issues: AnalysisIssue[] = [];
    const lowerText = text.toLowerCase();

    // 1. Check for essential contract sections
    this.checkEssentialSections(lowerText, issues);

    // 2. Check for party identification
    this.checkPartyIdentification(lowerText, issues);

    // 3. Check for dates
    this.checkDates(text, lowerText, issues);

    // 4. Check for penalty clauses
    this.checkPenaltyClauses(text, lowerText, issues);

    // 5. Check for signatures
    this.checkSignatures(lowerText, issues);

    // 6. Check for unilateral clauses
    this.checkUnilateralClauses(lowerText, issues);

    // 7. Check for legal references
    this.checkLegalReferences(text, issues);

    // 8. Check for essential terms
    this.checkEssentialTerms(lowerText, issues);

    const critical = issues.filter((i) => i.severity === "critical").length;
    const warnings = issues.filter((i) => i.severity === "warning").length;
    const recommendations = issues.filter((i) => i.severity === "recommendation").length;

    return {
      totalIssues: issues.length,
      critical,
      warnings,
      recommendations,
      issues,
      extractedText: text,
      charCount: text.length,
    };
  }

  private checkEssentialSections(text: string, issues: AnalysisIssue[]) {
    const requiredSections = [
      { pattern: /предмет|предмет договор/i, name: "Предмет договора", article: "ст. 432 ГК РФ" },
      { pattern: /цена|стоимость|оплат|арендн/i, name: "Условия оплаты / цена", article: "ст. 424 ГК РФ" },
      { pattern: /срок|период|дата/i, name: "Сроки исполнения", article: "ст. 314 ГК РФ" },
      { pattern: /ответственност/i, name: "Ответственность сторон", article: "ст. 393 ГК РФ" },
    ];

    for (const section of requiredSections) {
      if (!section.pattern.test(text)) {
        issues.push({
          severity: "critical",
          title: `Отсутствует раздел: ${section.name}`,
          description: `В документе не найден раздел «${section.name}». Это существенное условие договора.`,
          legalReference: section.article,
        });
      }
    }
  }

  private checkPartyIdentification(text: string, issues: AnalysisIssue[]) {
    const hasParty1 = /именуем|продавец|арендодатель|исполнитель|заимодавец|работодатель|покупатель|арендатор|заказчик|заёмщик|работник/i.test(text);
    const hasPassport = /паспорт|серия.*№|серия.*\d/i.test(text);
    const hasAddress = /адрес|зарегистрирован|прожива/i.test(text);

    if (!hasParty1) {
      issues.push({
        severity: "critical",
        title: "Не идентифицированы стороны договора",
        description: "В документе не удалось определить стороны (Продавец/Покупатель, Арендодатель/Арендатор и т.д.).",
      });
    }

    if (!hasPassport) {
      issues.push({
        severity: "warning",
        title: "Отсутствуют паспортные данные сторон",
        description: "Рекомендуется указывать паспортные данные сторон для идентификации.",
      });
    }

    if (!hasAddress) {
      issues.push({
        severity: "warning",
        title: "Отсутствуют адреса сторон",
        description: "Рекомендуется указывать адреса регистрации или проживания сторон.",
      });
    }
  }

  private checkDates(text: string, lowerText: string, issues: AnalysisIssue[]) {
    // Check for date format issues
    const datePattern = /\d{1,2}[./]\d{1,2}[./]\d{2,4}/g;
    const dates = text.match(datePattern);

    if (dates && dates.length > 0) {
      for (const date of dates) {
        // Check 2-digit year
        if (/\d{1,2}[./]\d{1,2}[./]\d{2}$/.test(date)) {
          issues.push({
            severity: "recommendation",
            title: "Неполный формат даты",
            description: `Дата «${date}» указана с 2-значным годом. Рекомендуется использовать полный формат (4 цифры).`,
          });
        }
      }
    }

    // Check for missing signing date
    if (!/заключ[её]н.*договор|дата.*заключ|подписан/i.test(lowerText) && !/«.*».*\d{4}/.test(text)) {
      issues.push({
        severity: "warning",
        title: "Не указана дата заключения договора",
        description: "Дата заключения договора является важным реквизитом.",
        legalReference: "ст. 425 ГК РФ",
      });
    }
  }

  private checkPenaltyClauses(text: string, lowerText: string, issues: AnalysisIssue[]) {
    // Check for excessive penalty rates (>0.5% per day)
    const penaltyPatterns = [
      /пен[ия].*?(\d+(?:[.,]\d+)?)\s*%/gi,
      /неустойк.*?(\d+(?:[.,]\d+)?)\s*%/gi,
      /(\d+(?:[.,]\d+)?)\s*%.*?за каждый день/gi,
    ];

    for (const pattern of penaltyPatterns) {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        const rate = parseFloat(match[1].replace(",", "."));
        if (rate > 0.5) {
          issues.push({
            severity: "critical",
            title: "Чрезмерный размер неустойки",
            description: `Размер неустойки ${rate}% — это чрезвычайно высокий размер. Суд может уменьшить неустойку по ст. 333 ГК РФ, но лучше изначально указать разумный размер (не более 0.1-0.3% в день).`,
            legalReference: "ст. 333 ГК РФ",
          });
        }
      }
    }

    // Check if penalty has no cap
    if (/пен[ия]|неустойк/i.test(lowerText) && !/но не более|максимальн|предел|кап/i.test(lowerText)) {
      issues.push({
        severity: "recommendation",
        title: "Неустойка без ограничения максимума",
        description: "Рекомендуется установить максимальный размер неустойки (например, не более 10% от суммы договора).",
      });
    }
  }

  private checkSignatures(text: string, issues: AnalysisIssue[]) {
    if (!/подпис|подпись/i.test(text)) {
      issues.push({
        severity: "critical",
        title: "Отсутствуют подписи сторон",
        description: "В документе не предусмотрены места для подписей сторон. Без подписей договор не будет считаться заключённым.",
        legalReference: "ст. 434 ГК РФ",
      });
    }
  }

  private checkUnilateralClauses(text: string, issues: AnalysisIssue[]) {
    const unilateralPatterns = [
      { pattern: /одностороннем порядк(е|а)/i, desc: "Упоминание одностороннего порядка — проверьте, что права обеих сторон сбалансированы." },
      { pattern: /исключительно.*прав.*одн/i, desc: "Возможно, одна из сторон имеет исключительные права." },
    ];

    for (const { pattern, desc } of unilateralPatterns) {
      if (pattern.test(text)) {
        issues.push({
          severity: "warning",
          title: "Потенциально односторонние условия",
          description: desc,
          legalReference: "ст. 421 ГК РФ (свобода договора)",
        });
      }
    }
  }

  private checkLegalReferences(text: string, issues: AnalysisIssue[]) {
    // Check for references to specific laws
    const lawPattern = /ст\.?\s*\d+\s*(ГК|ТК|НК|КоАП|УК)\s*РФ/gi;
    const matches = text.match(lawPattern);

    if (matches && matches.length > 0) {
      // Verify some common references
      for (const match of matches) {
        // Check if it's a valid-looking reference format
        if (!/ст\.?\s*\d+(\.\d+)?\s*(ГК|ТК|НК|КоАП|УК)\s*РФ/i.test(match)) {
          issues.push({
            severity: "recommendation",
            title: "Некорректный формат ссылки на закон",
            description: `Ссылка «${match}» может быть оформлена некорректно. Правильный формат: «ст. XXX ГК РФ».`,
          });
        }
      }
    } else if (text.length > 500) {
      // Long document without legal references
      issues.push({
        severity: "recommendation",
        title: "Отсутствуют ссылки на законодательство",
        description: "В документе не обнаружены ссылки на статьи кодексов. Рекомендуется указать правовые основания.",
      });
    }
  }

  private checkEssentialTerms(text: string, issues: AnalysisIssue[]) {
    // Check for two copies clause
    if (!/два экземпляр|двух экземпляр/i.test(text)) {
      issues.push({
        severity: "recommendation",
        title: "Не указано количество экземпляров",
        description: "Рекомендуется указать, что договор составлен в двух экземплярах, по одному для каждой стороны.",
      });
    }

    // Check for dispute resolution
    if (!/спор|разногласи|суд|арбитраж|переговор/i.test(text)) {
      issues.push({
        severity: "warning",
        title: "Отсутствует порядок разрешения споров",
        description: "В документе не определён порядок разрешения споров между сторонами.",
        legalReference: "ст. 11 ГК РФ",
      });
    }

    // Check for force majeure
    if (!/непреодолим|форс-мажор|обстоятельств.*сил/i.test(text)) {
      issues.push({
        severity: "recommendation",
        title: "Отсутствует форс-мажор",
        description: "Рекомендуется включить пункт об обстоятельствах непреодолимой силы.",
        legalReference: "ст. 401 ГК РФ",
      });
    }
  }
}
