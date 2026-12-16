import { ChaosGameCanvas } from "sketches/chaos-game";
import { Show } from "solid-js";

import { translations } from "../../consts";

import type { ChaosGameProps } from "../../types";

import styles from "./chaos-game.module.css";

export function ChaosGame(props: ChaosGameProps) {
	return (
		<figure class={styles.figure} lang={props.lang ?? "en"}>
			<ChaosGameCanvas
				label={props.caption ?? translations[props.lang ?? "en"].CHAOS_GAME}
				options={{
					point_scale: 0.75,
					points_limit: 7500,
					speed: 150,
					...props.options
				}}
			/>
			<Show when={props.caption}>
				<figcaption>{props.caption}</figcaption>
			</Show>
		</figure>
	);
}
