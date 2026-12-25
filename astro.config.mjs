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
import rehypeHeadingNumbers from "./src/lib/rehype-heading-numbers.mjs";

// https://astro.build/config
export default defineConfig({
    integrations: [react(), sitemap(), icon()],
    markdown: {
        processor: unified({
            remarkPlugins: [remarkMath],
            rehypePlugins: [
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
    site: template.website_url,
    // Scoping adds no specificity, so shared and component rules compare as written.
    scopedStyleStrategy: "where",
});
