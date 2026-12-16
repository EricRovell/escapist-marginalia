import { createSignal } from "solid-js";
import { Button } from "ui";

import { Widget } from "../../../shared";
import { translations } from "../../consts";
import { formatSet, randomRestrictions } from "../../lib";
import { ChaosGame } from "../chaos-game/chaos-game";
import { PolygonControls } from "../polygon-controls/polygon-controls";

import type { WidgetProps } from "../../types";

import styles from "./random-restriction.module.css";

const INITIAL_RULES = {
	last: [ 1 ],
	penultimate: [ 3 ]
};

export function RandomRestriction(props: WidgetProps) {
	const t = () => translations[props.lang ?? "en"];
	const [ sides, setSides ] = createSignal(4);
	const [ rules, setRules ] = createSignal(INITIAL_RULES);

	function changePolygon(value: number) {
		setSides(value);
		setRules(INITIAL_RULES);
	}

	return (
		<Widget lang={props.lang} title={t().TITLE_RANDOM}>
			<ChaosGame
				lang={props.lang}
				options={{
					points_limit: 12000,
					polygon_sides: sides(),
					polygon_visible: false,
					restrictions: [
						{
							forbidden: true,
							index: -1,
							values: rules().last
						},
						{
							forbidden: true,
							index: -2,
							values: rules().penultimate
						}
					]
				}}
			/>
			<dl aria-live="polite" class={styles.rules}>
				<dt>{t().LAST}</dt>
				<dd>{formatSet(rules().last)}</dd>
				<dt>{t().PENULTIMATE}</dt>
				<dd>{formatSet(rules().penultimate)}</dd>
			</dl>
			<PolygonControls
				lang={props.lang}
				max={10}
				onChange={changePolygon}
				sides={sides()}
			>
				<Button
					onClick={() => setRules(randomRestrictions(sides()))}
					wide
				>
					{t().GENERATE}
				</Button>
			</PolygonControls>
		</Widget>
	);
}
