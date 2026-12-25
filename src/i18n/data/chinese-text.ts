/** Look up the Chinese text of an English record; throw if it has none. */
export function chineseText<T>(texts: Readonly<Record<string, T>>, key: string): T {
  if (!Object.hasOwn(texts, key)) {
    throw new Error(`Missing Chinese text for "${key}". Add it in src/i18n/data/.`);
  }
  return texts[key];
}
