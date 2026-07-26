import { Answers } from "@/templates/schema";

const ONES = [
  "", "один", "два", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять",
  "десять", "одиннадцать", "двенадцать", "тринадцать", "четырнадцать", "пятнадцать",
  "шестнадцать", "семнадцать", "восемнадцать", "девятнадцать",
];

const TENS = [
  "", "", "двадцать", "тридцать", "сорок", "пятьдесят", "шестьдесят", "семьдесят", "восемьдесят", "девяносто",
];

const HUNDREDS = [
  "", "сто", "двести", "триста", "четыреста", "пятьсот", "шестьсот", "семьсот", "восемьсот", "девятьсот",
];

const THOUSANDS = ["", "тысяча", "тысячи", "тысяч"];
const MILLIONS = ["", "миллион", "миллиона", "миллионов"];
const BILLIONS = ["", "миллиард", "миллиарда", "миллиардов"];

function getPluralForm(n: number, forms: string[]): string {
  const abs = Math.abs(n) % 100;
  const n1 = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (n1 > 1 && n1 < 5) return forms[1];
  if (n1 === 1) return forms[0];
  return forms[2];
}

function convertTriplet(num: number, isThousands: boolean): string {
  const parts: string[] = [];
  const h = Math.floor(num / 100);
  const remainder = num % 100;
  const t = Math.floor(remainder / 10);
  const o = remainder % 10;

  if (h > 0) parts.push(HUNDREDS[h]);
  if (t >= 2) {
    parts.push(TENS[t]);
    if (o > 0) {
      if (isThousands && o === 1) parts.push("одна");
      else if (isThousands && o === 2) parts.push("две");
      else parts.push(ONES[o]);
    }
  } else if (remainder > 0) {
    if (isThousands && remainder === 1) parts.push("одна");
    else if (isThousands && remainder === 2) parts.push("две");
    else parts.push(ONES[remainder]);
  }

  return parts.join(" ");
}

export function numberToWordsRu(num: number): string {
  if (num === 0) return "ноль";

  const parts: string[] = [];
  const absNum = Math.abs(num);

  if (num < 0) parts.push("минус");

  const billions = Math.floor(absNum / 1_000_000_000);
  const millions = Math.floor((absNum % 1_000_000_000) / 1_000_000);
  const thousands = Math.floor((absNum % 1_000_000) / 1_000);
  const ones = absNum % 1_000;

  if (billions > 0) {
    parts.push(convertTriplet(billions, false));
    parts.push(getPluralForm(billions, BILLIONS));
  }
  if (millions > 0) {
    parts.push(convertTriplet(millions, false));
    parts.push(getPluralForm(millions, MILLIONS));
  }
  if (thousands > 0) {
    parts.push(convertTriplet(thousands, true));
    parts.push(getPluralForm(thousands, THOUSANDS));
  }
  if (ones > 0) {
    parts.push(convertTriplet(ones, false));
  }

  return parts.filter(Boolean).join(" ");
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    const months = [
      "января", "февраля", "марта", "апреля", "мая", "июня",
      "июля", "августа", "сентября", "октября", "ноября", "декабря",
    ];
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    return `${day} ${month} ${year} г.`;
  } catch {
    return dateStr;
  }
}

export function renderTemplate(template: string, answers: Answers): string {
  // Process conditional blocks: {{#var}}...{{/var}} and {{^var}}...{{/var}}
  let result = template;

  // Handle positive conditionals {{#var}}...{{/var}}
  result = result.replace(/\{\{#(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (_, key, content) => {
    const value = answers[key] as string | number | boolean | undefined;
    if (value && (value as unknown) !== false && value !== 0 && value !== "") {
      return renderTemplate(content, answers);
    }
    return "";
  });

  // Handle negative conditionals {{^var}}...{{/var}}
  result = result.replace(/\{\{\^(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (_, key, content) => {
    const value = answers[key] as string | number | boolean | undefined;
    if (!value || (value as unknown) === false || value === 0 || value === "") {
      return renderTemplate(content, answers);
    }
    return "";
  });

  // Replace simple variables {{var}}
  result = result.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    // Check for _words suffix (number to words)
    if (key.endsWith("_words")) {
      const baseKey = key.replace(/_words$/, "");
      const numValue = answers[baseKey];
      if (typeof numValue === "number" || (typeof numValue === "string" && !isNaN(Number(numValue)))) {
        return numberToWordsRu(Number(numValue));
      }
      return "";
    }

    // Check for boolean flag variables based on select values
    const value = answers[key];

    if (value === undefined || value === null) return "";

    // Format dates
    if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return formatDate(value);
    }

    // Format numbers with spaces (thousands separator)
    if (typeof value === "number") {
      return value.toLocaleString("ru-RU");
    }

    return String(value);
  });

  return result;
}

export function getRenderedDocument(template: string, answers: Answers): { title: string; body: string } {
  const parsed = JSON.parse(template);
  const title = parsed.title || "";
  const body = renderTemplate(parsed.body, answers);
  return { title, body };
}
