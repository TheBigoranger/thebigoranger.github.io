import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const postSchema = z.object({
    title: z.string(),
    date: z.coerce.date(),
    excerpt: z.string(),
    tags: z.array(z.string()).default([]),
});

const definePosts = (base: string) =>
    defineCollection({ loader: glob({ pattern: "**/*.md", base }), schema: postSchema });

// The Chinese posts need their own folder: the glob is recursive.
export const collections = {
    blog: definePosts("./src/content/BlogPosts"),
    blogZh: definePosts("./src/content/BlogPostsZh"),
};
