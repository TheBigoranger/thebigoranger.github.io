import type { Locale } from "./locales.ts";

/** The shape of `T` with every literal string widened, so a translation can differ. */
export type Localized<T> = T extends string
  ? string
  : T extends (...args: infer A) => string
    ? (...args: A) => string
    : { readonly [K in keyof T]: Localized<T[K]> };

/**
 * Pair the English and Chinese text of one area. The type comes from English
 * alone, so a missing key, an extra key or a list of another length in Chinese
 * is a type error.
 */
export function defineMessages<const T extends object>(messages: {
  en: T;
  zh: Localized<NoInfer<T>>;
}): Record<Locale, Localized<T>> {
  // TypeScript cannot relate T to Localized<T> while T is still generic.
  return messages as unknown as Record<Locale, Localized<T>>;
}
