import { unified } from "@astrojs/markdown-remark";
import mdx from "@astrojs/mdx";
import solid from "@astrojs/solid-js";
import { defineConfig } from "astro/config";
import { resolve } from "node:path";
import nesting from "postcss-nesting";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import { visualizer } from "rollup-plugin-visualizer";

const lang = process.env.LANG === "ru" ? "ru" : "en";

export default defineConfig({
	// Translations share slugs, so each build needs its own content store.
	cacheDir: `./node_modules/.astro/${lang}`,
	integrations: [
		solid(),
		mdx()
	],
	markdown: {
		processor: unified({
			rehypePlugins: [ rehypeKatex ],
			remarkPlugins: [ remarkMath ]
		}),
		shikiConfig: {
			defaultColor: false,
			themes: {
				dark: "poimandres",
				light: "catppuccin-latte"
			}
		}
	},
	outDir: lang === "ru" ? "./dist-ru" : undefined,
	site: "https://example.com",
	vite: {
		css: { postcss: { plugins: [ nesting() ] } },
		plugins: [ process.env.ANALYZE === "true" && visualizer() ],
		resolve: {
			alias: {
				"~": resolve(import.meta.dirname, "./src")
			}
		}
	}
});
