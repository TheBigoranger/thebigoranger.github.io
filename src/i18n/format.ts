import type { Locale } from "./locales.ts";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Format "May 2026" or "Dec 2026 - Present", the date text used in `src/data`. */
export function formatPeriod(text: string, locale: Locale): string {
  if (locale === "en") return text;

  return text
    .split(" - ")
    .map((part) => {
      if (part === "Present") return "至今";
      const [, name, year] = /^([A-Z][a-z]{2}) (\d{4})$/.exec(part) ?? [];
      const month = MONTHS.indexOf(name) + 1;
      if (!month) throw new Error(`Cannot format the period "${text}" in Chinese`);
      return `${year}年${month}月`;
    })
    .join(" – ");
}
