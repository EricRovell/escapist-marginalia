import { Fieldset } from "sketch";
import { For } from "solid-js";
import { Button, Input, InputToggle } from "ui";
import { clamp } from "utils/math";

import { translations } from "../consts";
import { parseDistances, useModel } from "../lib";

import type { FormProps } from "../types";

import styles from "./chaos-game-restrictions-input.module.css";

export function InputChaosRestrictions(props: FormProps) {
	const { model, setModel } = useModel();
	const t = () => translations[props.lang ?? "en"];

	const handleAddRule = () => {
		const index = model.restrictions.length;
		setModel(draft => {
			draft.restrictions.push({
				forbidden: false,
				index: -1 - index,
				values: []
			});
		});
	};

	const handleRemoveRule = (index: number) => {
		setModel(draft => {
			draft.restrictions.splice(index, 1);
		});
		props.onReset();
	};

	const handleResetRules = () => {
		setModel(draft => {
			draft.restrictions = [];
		});
		props.onReset();
	};

	return (
		<Fieldset legend={t().RESTRICTIONS}>
			<For
				each={model.restrictions}
				fallback={
					<aside class={styles.message}>
						<p>{t().MESSAGE_RESTRICTIONS_1}</p>
						<p>{t().MESSAGE_RESTRICTIONS_2}</p>
					</aside>
				}
			>
				{(rule, i) => (
					<div class={styles.rule}>
						<Input
							label={t().VERTEX}
							max={-1}
							min={-model.polygon_sides}
							onChange={event => {
								const value = event.currentTarget.valueAsNumber;
								const index = Number.isInteger(value) ? clamp(value, -model.polygon_sides, -1) : rule.index;
								event.currentTarget.valueAsNumber = index;
								const row = i();
								setModel(draft => {
									draft.restrictions[row].index = index;
								});
								props.onReset();
							}}
							type="number"
							value={rule.index}
						/>
						<Input
							label={t().DISTANCES}
							onChange={event => {
								const values = parseDistances(event.currentTarget.value, model.polygon_sides);
								const row = i();
								setModel(draft => {
									draft.restrictions[row].values = values;
								});
								props.onReset();
							}}
							placeholder={t().PLACEHOLDER_DISTANCES}
							value={rule.values.join(",")}
						/>
						<InputToggle
							checked={rule.forbidden}
							label={t().FORBIDDEN}
							onChange={event => {
								const row = i();
								setModel(draft => {
									draft.restrictions[row].forbidden = event.currentTarget.checked;
								});
								props.onReset();
							}}
						/>
						<Button
							onClick={() => handleRemoveRule(i())}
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
					disabled={model.restrictions.length >= model.polygon_sides}
					onClick={handleAddRule}
				>
					{t().ADD_RULE}
				</Button>
				<Button
					disabled={model.restrictions.length === 0}
					onClick={handleResetRules}
				>
					{t().RESET_RULES}
				</Button>
			</div>
		</Fieldset>
	);
}
