export const LOCALES = ["en", "zh"] as const;
export type Locale = (typeof LOCALES)[number];

/** Served without a URL prefix. */
export const DEFAULT_LOCALE: Locale = "en";

export const HTML_LANG: Record<Locale, string> = { en: "en", zh: "zh-CN" };

/** The language_TERRITORY form that Open Graph requires. */
export const OG_LOCALE: Record<Locale, string> = { en: "en_US", zh: "zh_CN" };

/** Narrow `Astro.currentLocale`; unknown values fall back to the default locale. */
export function getLocale(currentLocale: string | undefined): Locale {
  return LOCALES.find((locale) => locale === currentLocale) ?? DEFAULT_LOCALE;
}

export function otherLocale(locale: Locale): Locale {
  return locale === "en" ? "zh" : "en";
}

/**
 * Convert a root-relative page path, in either language, to `locale`.
 * External URLs and bare hashes are returned unchanged. Do not pass downloads
 * such as `/CV_YichengXu.pdf`; they exist only once.
 */
export function localizePath(path: string, locale: Locale): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  const english = path.replace(/^\/zh(?:\/|(?=[?#])|$)/, "/");
  return locale === "zh" ? `/zh${english}` : english;
}
