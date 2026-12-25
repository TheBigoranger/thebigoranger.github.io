import { getCollection } from "astro:content";
import { assertSamePosts, compareBlogPosts, type BlogEntry } from "../lib/blog.ts";
import type { Locale } from "./locales.ts";

/** The posts of one language, newest first. Throws if a post is not translated. */
export async function getPosts(locale: Locale): Promise<BlogEntry[]> {
  const [english, chinese] = await Promise.all([getCollection("blog"), getCollection("blogZh")]);
  assertSamePosts(english, chinese);
  const posts: BlogEntry[] = locale === "zh" ? chinese : english;
  return posts.sort(compareBlogPosts);
}
