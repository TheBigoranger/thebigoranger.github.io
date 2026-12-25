import rss from "@astrojs/rss";
import { getSeo } from "../../i18n/data/settings";
import { localizePath } from "../../i18n/locales";
import { getPosts } from "../../i18n/posts";

export async function GET(context) {
    const { title, description } = getSeo("zh");
    const posts = await getPosts("zh");
    return rss({
        title,
        description,
        site: context.site,
        items: posts.map((post) => ({
            title: post.data.title,
            pubDate: post.data.date,
            description: post.data.excerpt,
            link: localizePath(`/blog/${post.id}`, "zh"),
        })),
        customData: `<language>zh-cn</language>`,
    });
}
