import { createPolygon } from "chaos-game";
import { createMemo, createSignal, For } from "solid-js";

import { Widget } from "../../../shared";
import { translations } from "../../consts";
import { formatPoints } from "../../lib";
import { PolygonControls } from "../polygon-controls/polygon-controls";

import type { WidgetProps } from "../../types";

import styles from "./polygon-density-map.module.css";

export function PolygonDensityMap(props: WidgetProps) {
	const t = () => translations[props.lang ?? "en"];
	const [ sides, setSides ] = createSignal(4);
	const vertices = createMemo(() => createPolygon(sides(), 40).vertices);
	const points = createMemo(() => formatPoints(vertices()));

	return (
		<Widget lang={props.lang} title={t().TITLE_DENSITY}>
			<svg
				aria-label={t().TITLE_DENSITY}
				class={styles.map}
				role="img"
				viewBox="-190 -190 380 380"
			>
				<polygon points={points()} />
				<For each={vertices()}>
					{({ x, y }) => {
						const halfway = `translate(${x / 2} ${y / 2}) scale(0.5)`;

						return (
							<>
								<polygon points={points()} transform={halfway} />
								<g transform={`translate(${3.5 * x} ${3.5 * y})`}>
									<polygon points={points()} />
									<polygon points={points()} transform={halfway} />
								</g>
							</>
						);
					}}
				</For>
			</svg>
			<PolygonControls
				lang={props.lang}
				onChange={setSides}
				sides={sides()}
			/>
		</Widget>
	);
}
