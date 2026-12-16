import { For } from "solid-js";

import { Widget } from "../../../shared";
import { SQUARE_OFFSETS, translations } from "../../consts";
import { ChaosGame } from "../chaos-game/chaos-game";

import type { WidgetProps } from "../../types";

import styles from "./square-restrictions.module.css";

export function SquareRestrictions(props: WidgetProps) {
	const t = () => translations[props.lang ?? "en"];

	return (
		<Widget lang={props.lang} title={t().TITLE_SQUARE} wide>
			<div class={styles.examples}>
				<For each={SQUARE_OFFSETS}>
					{(values, index) => (
						<ChaosGame
							caption={t().RULES[index()]}
							lang={props.lang}
							options={{
								polygon_sides: 4,
								polygon_visible: false,
								restrictions: [ {
									index: -1,
									values
								} ]
							}}
						/>
					)}
				</For>
			</div>
		</Widget>
	);
}
