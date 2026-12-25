import { parsePeriod } from "../lib/dates.ts";
import type { Locale } from "./locales.ts";

const MONTH_YEAR = /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* \d{4}$/i;

/** Format "May 2026" or "Dec 2026 - Present", the date text used in `src/data`. */
export function formatPeriod(text: string, locale: Locale): string {
  if (locale === "en") return text;

  return text
    .split(" - ")
    .map((part) => {
      const { start } = parsePeriod(part);
      if (start === Number.POSITIVE_INFINITY) return "至今";
      // Date.parse is lenient: it reads "Spt 2020" as January.
      if (!MONTH_YEAR.test(part.trim())) throw new Error(`Cannot format the period "${text}" in Chinese`);
      const date = new Date(start);
      return `${date.getFullYear()}年${date.getMonth() + 1}月`;
    })
    .join(" – ");
}
