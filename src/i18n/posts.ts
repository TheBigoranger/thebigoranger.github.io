import { getCollection, type CollectionEntry } from "astro:content";
import { compareBlogPosts } from "../lib/blog.ts";
import type { Locale } from "./locales.ts";

export type BlogEntry = CollectionEntry<"blog"> | CollectionEntry<"blogZh">;

/** The posts of one language, newest first. */
export async function getPosts(locale: Locale): Promise<BlogEntry[]> {
  const posts: BlogEntry[] = await getCollection(locale === "zh" ? "blogZh" : "blog");
  return posts.sort(compareBlogPosts as (a: BlogEntry, b: BlogEntry) => number);
}
