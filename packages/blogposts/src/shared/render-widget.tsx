import type { Component } from "solid-js";
import type { StoryContext } from "storybook-solidjs-vite";

import type { WidgetProps } from "./types";

export function renderWidget<Props extends WidgetProps>(Widget: Component<Props>) {
	return (args: Props, { globals }: Pick<StoryContext, "globals">) => (
		<Widget {...args} lang={globals.lang === "ru" ? "ru" : "en"} />
	);
}
