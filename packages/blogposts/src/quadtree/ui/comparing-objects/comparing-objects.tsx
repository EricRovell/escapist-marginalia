import { createSignal, For, Show } from "solid-js";
import { InputToggle } from "ui";

import { NEIGHBORHOOD, OBJECTS, translations } from "../../consts";
import { createTree } from "../../lib";

import type { ComparingObjectsProps } from "../../types";

import styles from "./comparing-objects.module.css";

const neighbors = createTree(OBJECTS).query(NEIGHBORHOOD);

export function ComparingObjects(props: ComparingObjectsProps) {
	const t = () => translations[props.lang ?? "en"];
	const [ closest, setClosest ] = createSignal(() => props.closest ?? false);

	return (
		<div class={styles.root} lang={props.lang ?? "en"}>
			<svg
				aria-label={closest() ? t().NEAR_OBJECTS : t().ALL_OBJECTS}
				role="img"
				viewBox="0 0 750 500"
			>
				<Show when={closest()}>
					<circle
						class={styles.area}
						cx={NEIGHBORHOOD.x}
						cy={NEIGHBORHOOD.y}
						r={NEIGHBORHOOD.r}
					/>
				</Show>
				<For each={closest() ? neighbors : OBJECTS}>
					{point => (
						<line
							x1={NEIGHBORHOOD.x}
							x2={point.x}
							y1={NEIGHBORHOOD.y}
							y2={point.y}
						/>
					)}
				</For>
				<circle
					class={styles.current}
					cx={NEIGHBORHOOD.x}
					cy={NEIGHBORHOOD.y}
					r="32.17"
				/>
				<For each={OBJECTS}>
					{point => (
						<circle
							class={closest() && !neighbors.includes(point) ? styles.distant : undefined}
							cx={point.x}
							cy={point.y}
							r="32.17"
						/>
					)}
				</For>
			</svg>
			<InputToggle
				checked={closest()}
				label={t().COMPARE_CLOSEST}
				onChange={event => setClosest(event.currentTarget.checked)}
			/>
		</div>
	);
}
