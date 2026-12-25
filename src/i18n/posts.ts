import { getCollection } from "astro:content";
import { compareBlogPosts, type BlogEntry } from "../lib/blog.ts";
import type { Locale } from "./locales.ts";

/** The posts of one language, newest first. */
export async function getPosts(locale: Locale): Promise<BlogEntry[]> {
  const posts: BlogEntry[] = await getCollection(locale === "zh" ? "blogZh" : "blog");
  return posts.sort(compareBlogPosts);
}
