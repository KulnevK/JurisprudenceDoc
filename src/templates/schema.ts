export type FieldType = "text" | "number" | "date" | "select" | "textarea" | "checkbox";

export interface FieldOption {
  label: string;
  value: string;
}

export interface Field {
  id: string;
  label: string;
  type: FieldType;
  required: boolean;
  default?: string | number | boolean;
  placeholder?: string;
  options?: FieldOption[]; // for select type
  helpText?: string;
}

export interface Section {
  id: string;
  title: string;
  description?: string;
  fields: Field[];
}

export interface DocumentTemplate {
  title: string;
  subtitle?: string;
  body: string; // text with {{variable}} placeholders
}

export type DocumentCategory = "contracts" | "court" | "financial" | "employment";

export interface LegalReference {
  article: string; // e.g. "ст. 454 ГК РФ"
  description: string; // e.g. "Договор купли-продажи"
  url?: string; // optional link to legal source
}

export interface Template {
  slug: string;
  title: string;
  description: string;
  icon?: string; // emoji or icon name
  category: DocumentCategory;
  sections: Section[];
  document_template: DocumentTemplate;
  legal_references?: LegalReference[];
}

export type Answers = Record<string, string | number | boolean | undefined>;
