// @ts-check
import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";

import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";

import sitemap from "@astrojs/sitemap";
import icon from "astro-icon";
import { template } from "./src/settings.ts";
import rehypeEquationReferences from "./src/lib/rehype-equation-references.mjs";
import { DEFAULT_LOCALE, HTML_LANG, LOCALES } from "./src/i18n/locales.ts";
import rehypeExplicitHeadingIds from "./src/lib/rehype-explicit-heading-ids.mjs";
import rehypeHeadingNumbers from "./src/lib/rehype-heading-numbers.mjs";
import rehypeMathPunctuation from "./src/lib/rehype-math-punctuation.mjs";

// https://astro.build/config
export default defineConfig({
    i18n: { defaultLocale: DEFAULT_LOCALE, locales: [...LOCALES] },
    integrations: [
        react(),
        sitemap({ i18n: { defaultLocale: DEFAULT_LOCALE, locales: HTML_LANG } }),
        icon(),
    ],
    markdown: {
        processor: unified({
            remarkPlugins: [remarkMath],
            rehypePlugins: [
                rehypeExplicitHeadingIds,
                rehypeHeadingNumbers,
                rehypeEquationReferences,
                rehypeMathPunctuation,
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
    site: template.website_url,
    // Scoping adds no specificity, so shared and component rules compare as written.
    scopedStyleStrategy: "where",
});
