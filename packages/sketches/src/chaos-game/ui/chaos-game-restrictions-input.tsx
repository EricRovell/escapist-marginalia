import { Fieldset } from "sketch";
import { For } from "solid-js";
import { Button, Input, InputToggle } from "ui";
import { clamp } from "utils/math";

import type { VerticeRestrictionRule } from "chaos-game";

import { translations } from "../consts";
import { parseDistances } from "../lib";

import type { FormProps } from "../types";

import styles from "./chaos-game-restrictions-input.module.css";

export function InputChaosRestrictions(props: FormProps) {
	const t = () => translations[props.lang ?? "en"];

	function handleAddRule() {
		const { restrictions } = props.params;
		props.onChange({
			restrictions: [ ...restrictions, {
				forbidden: false,
				index: -1 - restrictions.length,
				values: []
			} ]
		});
	}

	function updateRule(row: number, patch: Partial<VerticeRestrictionRule>) {
		props.onChange({
			restrictions: props.params.restrictions.map((rule, index) => index === row ? {
				...rule,
				...patch
			} : rule)
		});
	}

	function handleRemoveRule(row: number) {
		props.onChange({ restrictions: props.params.restrictions.filter((_, index) => index !== row) });
	}

	return (
		<Fieldset legend={t().RESTRICTIONS}>
			<For
				each={props.params.restrictions}
				fallback={
					<aside class={styles.message}>
						<p>{t().MESSAGE_RESTRICTIONS_1}</p>
						<p>{t().MESSAGE_RESTRICTIONS_2}</p>
					</aside>
				}
				keyed={false}
			>
				{(rule, i) => (
					<div class={styles.rule}>
						<Input
							label={t().VERTEX}
							max={-1}
							min={-props.params.polygon_sides}
							onChange={event => {
								const value = event.currentTarget.valueAsNumber;
								const index = Number.isInteger(value) ? clamp(value, -props.params.polygon_sides, -1) : rule().index;
								event.currentTarget.valueAsNumber = index;
								updateRule(i, { index });
							}}
							type="number"
							value={rule().index}
						/>
						<Input
							label={t().DISTANCES}
							onChange={event => {
								const values = parseDistances(event.currentTarget.value, props.params.polygon_sides);
								updateRule(i, { values });
							}}
							placeholder={t().PLACEHOLDER_DISTANCES}
							value={rule().values.join(",")}
						/>
						<InputToggle
							checked={rule().forbidden}
							label={t().FORBIDDEN}
							onChange={event => {
								updateRule(i, { forbidden: event.currentTarget.checked });
							}}
						/>
						<Button
							onClick={() => handleRemoveRule(i)}
							variant="danger"
							wide
						>
							{t().DELETE}
						</Button>
					</div>
				)}
			</For>
			<div class={styles.controls}>
				<Button
					disabled={props.params.restrictions.length >= props.params.polygon_sides}
					onClick={handleAddRule}
				>
					{t().ADD_RULE}
				</Button>
				<Button
					disabled={props.params.restrictions.length === 0}
					onClick={() => props.onChange({ restrictions: [] })}
				>
					{t().RESET_RULES}
				</Button>
			</div>
		</Fieldset>
	);
}
