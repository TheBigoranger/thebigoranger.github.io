import type { CollectionEntry } from "astro:content";
import { HTML_LANG, type Locale } from "../i18n/locales.ts";

/** A post in either language. */
export type BlogEntry = CollectionEntry<"blog"> | CollectionEntry<"blogZh">;

export function compareBlogPosts(a: BlogEntry, b: BlogEntry): number {
  const byDate = b.data.date.getTime() - a.data.date.getTime();
  return byDate || a.id.localeCompare(b.id, "en");
}

/** Throw if a post exists in one language only: its language switch would lead to a missing page. */
export function assertSamePosts(english: { id: string }[], chinese: { id: string }[]): void {
  const missingId = (posts: { id: string }[], others: { id: string }[]) =>
    posts.find(({ id }) => !others.some((other) => other.id === id))?.id;
  for (const [language, id] of [
    ["Chinese", missingId(english, chinese)],
    ["English", missingId(chinese, english)],
  ]) {
    if (id) throw new Error(`Missing ${language} post for "${id}"`);
  }
}

export function blogDateISO(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function formatBlogDate(date: Date, locale: Locale = "en"): string {
  return new Intl.DateTimeFormat(HTML_LANG[locale], {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}
