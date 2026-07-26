import { Template, DocumentCategory } from "@/templates/schema";

const templateModules: Record<string, () => Promise<Template>> = {
  "lease-agreement": () =>
    import("@/templates/lease-agreement.json").then((m) => m.default as Template),
  "loan-agreement": () =>
    import("@/templates/loan-agreement.json").then((m) => m.default as Template),
  "sale-agreement": () =>
    import("@/templates/sale-agreement.json").then((m) => m.default as Template),
  "service-agreement": () =>
    import("@/templates/service-agreement.json").then((m) => m.default as Template),
  "employment-contract": () =>
    import("@/templates/employment-contract.json").then((m) => m.default as Template),
  "car-sale-agreement": () =>
    import("@/templates/car-sale-agreement.json").then((m) => m.default as Template),
  "car-rental-agreement": () =>
    import("@/templates/car-rental-agreement.json").then((m) => m.default as Template),
  "court-order-cancellation": () =>
    import("@/templates/court-order-cancellation.json").then((m) => m.default as Template),
  "insurance-refund": () =>
    import("@/templates/insurance-refund.json").then((m) => m.default as Template),
  "contractor-agreement": () =>
    import("@/templates/contractor-agreement.json").then((m) => m.default as Template),
  "employment-termination": () =>
    import("@/templates/employment-termination.json").then((m) => m.default as Template),
};

export const categoryLabels: Record<DocumentCategory, string> = {
  contracts: "Договоры",
  court: "Судебные заявления",
  financial: "Финансовые документы",
  employment: "Трудовые документы",
};

export const categoryOrder: DocumentCategory[] = ["contracts", "employment", "financial", "court"];

export async function loadTemplate(slug: string): Promise<Template | null> {
  const loader = templateModules[slug];
  if (!loader) return null;
  try {
    return await loader();
  } catch {
    return null;
  }
}

export async function loadAllTemplates(): Promise<Template[]> {
  const slugs = Object.keys(templateModules);
  const templates = await Promise.all(slugs.map((slug) => loadTemplate(slug)));
  return templates.filter((t): t is Template => t !== null);
}

export function getAvailableSlugs(): string[] {
  return Object.keys(templateModules);
}

export async function loadTemplatesByCategory(category: DocumentCategory): Promise<Template[]> {
  const all = await loadAllTemplates();
  return all.filter((t) => t.category === category);
}

export async function getGroupedTemplates(): Promise<Record<DocumentCategory, Template[]>> {
  const all = await loadAllTemplates();
  const grouped: Record<string, Template[]> = {};
  for (const t of all) {
    if (!grouped[t.category]) grouped[t.category] = [];
    grouped[t.category].push(t);
  }
  return grouped as Record<DocumentCategory, Template[]>;
}
