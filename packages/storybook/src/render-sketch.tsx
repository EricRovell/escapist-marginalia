import type { Component } from "solid-js";
import type { StoryContext } from "storybook-solidjs-vite";

import styles from "./sketch.module.css";

export function renderSketch<Props extends { lang?: "en" | "ru" }>(Sketch: Component<Props>) {
	return (args: Props, { globals }: Pick<StoryContext, "globals">) => {
		const lang = () => globals.lang === "ru" ? "ru" : "en";

		return (
			<div class={styles.layout} lang={lang()}>
				<Sketch {...args} lang={lang()} />
			</div>
		);
	};
}
