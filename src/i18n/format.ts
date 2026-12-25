import { periodTimestamps } from "../lib/dates.ts";
import type { Locale } from "./locales.ts";

/** Format "May 2026" or "Dec 2026 - Present", the date text used in `src/data`. */
export function formatPeriod(text: string, locale: Locale): string {
  if (locale === "en") return text;

  return periodTimestamps(text)
    .map((timestamp) => {
      if (timestamp === Number.POSITIVE_INFINITY) return "至今";
      if (!timestamp) throw new Error(`Cannot format the period "${text}" in Chinese`);
      const date = new Date(timestamp);
      return `${date.getFullYear()}年${date.getMonth() + 1}月`;
    })
    .join(" – ");
}
