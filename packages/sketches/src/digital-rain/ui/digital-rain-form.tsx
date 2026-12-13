import { Fieldset, Form } from "sketch";
import { For } from "solid-js";
import { InputColor, InputRange, InputToggle } from "ui";

import { CHARACTER_SETS, MODEL_RESTRICTIONS, translations } from "../consts";
import { useModel } from "../lib";

import type { CharType, FormProps } from "../types";

export function SketchForm(props: FormProps) {
	const { model, resetModel, setModel } = useModel();
	const t = () => translations[props.lang ?? "en"];

	const handleChars = (type: CharType, checked: boolean) => {
		if (checked) {
			setModel(draft => {
				draft.chars.push(type);
			});
		} else {
			setModel(draft => {
				draft.chars = draft.chars.filter(item => item !== type);
			});
		}
	};

	const handleReset = () => {
		resetModel();
		props.onReset();
	};

	return (
		<Form
			aria-label={t().PARAMETERS}
			onReset={handleReset}
			resetLabel={t().RESET}
		>
			<Fieldset legend={t().GENERAL}>
				<InputRange
					label={t().SCALE}
					onChange={event => {
						setModel(draft => {
							draft.scale = event.target.valueAsNumber;
						});
						props.onReset();
					}}
					output
					value={model.scale}
					{...MODEL_RESTRICTIONS.scale}
				/>
				<InputRange
					label={t().DEPTH}
					onChange={event => {
						setModel(draft => {
							draft.depth = event.target.valueAsNumber;
						});
						props.onReset();
					}}
					output
					value={model.depth}
					{...MODEL_RESTRICTIONS.depth}
				/>
				<InputColor
					disabled={model.random_colors}
					label={t().COLOR}
					lang={props.lang}
					onChange={({ valueAsString }) => setModel(draft => {
						draft.color = valueAsString;
					})}
					opaque
					value={model.color}
				/>
				<InputColor
					label={t().BACKGROUND}
					lang={props.lang}
					onChange={({ valueAsString }) => {
						setModel(draft => {
							draft.background = valueAsString;
						});
						props.onReset();
					}}
					value={model.background}
				/>
			</Fieldset>
			<Fieldset legend={t().BEHAVIOR}>
				<InputToggle
					checked={model.distributed}
					label={t().DISTRIBUTED}
					onChange={event => setModel(draft => {
						draft.distributed = event.target.checked;
					})}
				/>
				<InputToggle
					checked={model.random_colors}
					label={t().RANDOM_COLORS}
					onChange={event => setModel(draft => {
						draft.random_colors = event.target.checked;
					})}
				/>
			</Fieldset>
			<Fieldset legend={t().SYMBOLS}>
				<For each={CHARACTER_SETS}>
					{set => (
						<InputToggle
							checked={model.chars.includes(set.type)}
							disabled={model.chars.length === 1 && model.chars[0] === set.type}
							label={t()[set.label]}
							onChange={event => handleChars(set.type, event.target.checked)}
						/>
					)}
				</For>
			</Fieldset>
		</Form>
	);
}
