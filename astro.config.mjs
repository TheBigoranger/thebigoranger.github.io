// @ts-check
import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";

import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";

import sitemap from "@astrojs/sitemap";
import rehypeEquationReferences from "./src/lib/rehype-equation-references.mjs";
import { DEFAULT_LOCALE, HTML_LANG, LOCALES } from "./src/i18n/locales.ts";
import rehypeExplicitHeadingIds from "./src/lib/rehype-explicit-heading-ids.mjs";
import rehypeHeadingNumbers from "./src/lib/rehype-heading-numbers.mjs";

// https://astro.build/config
export default defineConfig({
    i18n: { defaultLocale: DEFAULT_LOCALE, locales: [...LOCALES] },
    integrations: [
        react(),
        sitemap({ i18n: { defaultLocale: DEFAULT_LOCALE, locales: HTML_LANG } }),
    ],
    markdown: {
        processor: unified({
            remarkPlugins: [remarkMath],
            rehypePlugins: [
                rehypeExplicitHeadingIds,
                rehypeHeadingNumbers,
                rehypeEquationReferences,
                [
                    rehypeKatex,
                    {
                        strict: "warn",
                        trust: (/** @type {{ command: string, protocol: string, url?: string }} */ context) =>
                            typeof context.url === "string" &&
                            context.command === "\\href" &&
                            context.protocol === "_relative" &&
                            context.url.startsWith("#eq-"),
                    },
                ],
            ],
        }),
    },
    vite: {
        plugins: [tailwindcss()],
    },
    site: "https://www.ethanyxu.com",
});
