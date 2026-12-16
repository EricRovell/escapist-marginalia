import { createSignal } from "solid-js";
import { InputRange } from "ui";

import { Widget } from "../../shared";
import { translations } from "../consts";
import { ChaosGame } from "./chaos-game/chaos-game";
import { PolygonControls } from "./polygon-controls/polygon-controls";

import type { ChaosGameStepsProps } from "../types";

export function ChaosGameSteps(props: ChaosGameStepsProps) {
	const t = () => translations[props.lang ?? "en"];
	const factor = () => props.factor ?? true;
	const [ sides, setSides ] = createSignal(4);
	const [ coefficient, setCoefficient ] = createSignal(0.5);
	const [ distance, setDistance ] = createSignal(30);

	return (
		<Widget lang={props.lang} title={t().TITLE_STEPS}>
			<ChaosGame
				lang={props.lang}
				options={{
					points_limit: 10000,
					polygon_sides: sides(),
					polygon_visible: false,
					step_coef: coefficient(),
					step_distance: distance(),
					step_factor: factor()
				}}
			/>
			<PolygonControls
				lang={props.lang}
				onChange={setSides}
				sides={sides()}
			>
				<InputRange
					label={factor() ? t().STEP_FACTOR : t().STEP_VALUE}
					max={factor() ? 1 : 300}
					min={factor() ? 0.1 : 0}
					onInput={event => (factor() ? setCoefficient : setDistance)(event.currentTarget.valueAsNumber)}
					output
					step={factor() ? 0.01 : 1}
					value={factor() ? coefficient() : distance()}
				/>
			</PolygonControls>
		</Widget>
	);
}
