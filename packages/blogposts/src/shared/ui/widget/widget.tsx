import type { ParentProps } from "solid-js";

import type { WidgetProps } from "../../types";

import styles from "./widget.module.css";

interface WidgetLayoutProps extends ParentProps<WidgetProps> {
	level?: 3 | 4;
	title: string;
	wide?: boolean;
}

export function Widget(props: WidgetLayoutProps) {
	return (
		<section
			class={[ styles.widget, props.wide && styles.wide ]}
			lang={props.lang ?? "en"}
		>
			{props.level === 4 ? <h4>{props.title}</h4> : <h3>{props.title}</h3>}
			{props.children}
		</section>
	);
}
