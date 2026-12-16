import { createMemo, createSignal } from "solid-js";
import { Button, InputRange } from "ui";
import { clamp } from "utils/math";

import { MAX_STOP, translations } from "../../consts";
import { stopRange } from "../../lib";
import { FNumbers } from "../f-numbers/f-numbers";
import { Widget } from "../widget/widget";

import type { FNumbersScaleIntermediateProps } from "../../types";

import styles from "./f-numbers-scale-intermediate.module.css";

const MAX_DIVISIONS = 7;

export function FNumbersScaleIntermediate(props: FNumbersScaleIntermediateProps) {
	const t = () => translations[props.lang ?? "en"];
	const range = createMemo(() => stopRange(props.fstopFrom ?? 3, props.fstopTo ?? 4));
	const [ from, setFrom ] = createSignal(() => range().from);
	const [ divisions, setDivisions ] = createSignal(() => clamp(Math.trunc(props.step ?? 3), 1, MAX_DIVISIONS));
	const to = () => from() + (range().to - range().from);

	return (
		<Widget lang={props.lang} title={t().TITLE_F_STOPS_STEPS}>
			<FNumbers
				divisions={divisions()}
				from={from()}
				label={t().TITLE_F_STOPS_STEPS}
				lang={props.lang}
				to={to()}
			/>
			<div class={styles.controls}>
				<fieldset class={styles.navigation}>
					<legend>{t().F_STOP}</legend>
					<Button
						appearance="outline"
						disabled={from() <= 0}
						onClick={() => setFrom(value => value - 1)}
						wide
					>
						{t().PREV_F_STOP}
					</Button>
					<Button
						appearance="outline"
						disabled={to() >= MAX_STOP}
						onClick={() => setFrom(value => value + 1)}
						wide
					>
						{t().NEXT_F_STOP}
					</Button>
				</fieldset>
				<InputRange
					aria-valuetext={`1 / ${divisions()}`}
					classes={{ output: styles.fraction }}
					label={t().STEP}
					max={MAX_DIVISIONS}
					min={1}
					onInput={event => setDivisions(event.currentTarget.valueAsNumber)}
					output
					step={1}
					value={divisions()}
				/>
			</div>
		</Widget>
	);
}
