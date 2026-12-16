import { Fieldset, Form } from "sketch";
import { For } from "solid-js";
import { InputColor, InputRange, InputToggle } from "ui";

import { CHARACTER_SETS, MODEL_RESTRICTIONS, translations } from "../consts";

import type { CharType, FormProps } from "../types";

export function SketchForm(props: FormProps) {
	const t = () => translations[props.lang ?? "en"];

	const handleChars = (type: CharType, checked: boolean) => {
		const { chars } = props.params;
		props.onChange({ chars: checked ? [ ...chars, type ] : chars.filter(item => item !== type) });
	};

	return (
		<Form
			aria-label={t().PARAMETERS}
			onReset={props.onReset}
			resetLabel={t().RESET}
		>
			<Fieldset legend={t().GENERAL}>
				<InputRange
					label={t().SCALE}
					onChange={event => props.onChange({ scale: event.target.valueAsNumber })}
					output
					value={props.params.scale}
					{...MODEL_RESTRICTIONS.scale}
				/>
				<InputRange
					label={t().DEPTH}
					onChange={event => props.onChange({ depth: event.target.valueAsNumber })}
					output
					value={props.params.depth}
					{...MODEL_RESTRICTIONS.depth}
				/>
				<InputColor
					disabled={props.params.random_colors}
					label={t().COLOR}
					lang={props.lang}
					onChange={({ valueAsString }) => props.onChange({ color: valueAsString })}
					opaque
					value={props.params.color}
				/>
				<InputColor
					label={t().BACKGROUND}
					lang={props.lang}
					onChange={({ valueAsString }) => props.onChange({ background: valueAsString })}
					value={props.params.background}
				/>
			</Fieldset>
			<Fieldset legend={t().BEHAVIOR}>
				<InputToggle
					checked={props.params.distributed}
					label={t().DISTRIBUTED}
					onChange={event => props.onChange({ distributed: event.target.checked })}
				/>
				<InputToggle
					checked={props.params.random_colors}
					label={t().RANDOM_COLORS}
					onChange={event => props.onChange({ random_colors: event.target.checked })}
				/>
			</Fieldset>
			<Fieldset legend={t().SYMBOLS}>
				<For each={CHARACTER_SETS}>
					{set => (
						<InputToggle
							checked={props.params.chars.includes(set.type)}
							disabled={props.params.chars.length === 1 && props.params.chars[0] === set.type}
							label={t()[set.label]}
							onChange={event => handleChars(set.type, event.target.checked)}
						/>
					)}
				</For>
			</Fieldset>
		</Form>
	);
}
