import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getSeo } from "./data/settings.ts";
import { localizePath, type Locale } from "./locales.ts";
import { getPosts } from "./posts.ts";

const FEED_LANGUAGE: Record<Locale, string> = { en: "en-us", zh: "zh-cn" };

/** The RSS feed with the posts of one language. */
export async function renderFeed({ site }: APIContext, locale: Locale): Promise<Response> {
  const { title, description } = getSeo(locale);
  const posts = await getPosts(locale);
  return rss({
    title,
    description,
    site: new URL(localizePath("/", locale), site),
    items: posts.map(({ id, data }) => ({
      title: data.title,
      pubDate: data.date,
      description: data.excerpt,
      link: localizePath(`/blog/${id}`, locale),
    })),
    customData: `<language>${FEED_LANGUAGE[locale]}</language>`,
  });
}
