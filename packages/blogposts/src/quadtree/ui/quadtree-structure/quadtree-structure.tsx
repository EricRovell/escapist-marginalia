import { For } from "solid-js";

import { translations } from "../../consts";

import type { WidgetProps } from "../../types";

import styles from "./quadtree-structure.module.css";

export function QuadTreeStructure(props: WidgetProps) {
	const t = () => translations[props.lang ?? "en"];

	return (
		<svg
			aria-label={t().STRUCTURE}
			class={styles.structure}
			lang={props.lang ?? "en"}
			role="img"
			viewBox="-3 -3 631 406"
		>
			<rect height="100" width="100" x="225" />
			<For each={[ 0, 1, 2, 3 ]}>
				{index => {
					const x = index * 150;
					const right = index === 0 || index === 3;
					const bottom = index >= 2;

					return (
						<g>
							<line x1="275" x2={x + 50} y1="100" y2="150" />
							<line x1="350" x2={x + 125} y1="250" y2="300" />
							<circle cx={x + 50} cy="150" r="3" />
							<circle cx={x + 125} cy="300" r="3" />
							<rect height="100" width="100" x={x} y="150" />
							<rect
								height="50"
								width="50"
								x={x + (right ? 50 : 0)}
								y={bottom ? 200 : 150}
							/>
							<rect height="100" width="100" x={x + 75} y="300" />
							<rect height="50" width="50" x={x + 125} y="350" />
							<rect
								height="25"
								width="25"
								x={x + (right ? 150 : 125)}
								y={bottom ? 375 : 350}
							/>
						</g>
					);
				}}
			</For>
			<circle cx="275" cy="100" r="3" />
			<circle cx="350" cy="250" r="3" />
		</svg>
	);
}
