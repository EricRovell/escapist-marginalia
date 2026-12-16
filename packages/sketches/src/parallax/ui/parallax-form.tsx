import { Fieldset, Form } from "sketch";
import { InputColor, InputRange } from "ui";

import { MODEL_RESTRICTIONS, translations } from "../consts";

import type { FormProps } from "../types";

interface RangeProps {
	field: keyof typeof MODEL_RESTRICTIONS;
	label: string;
}

export function SketchForm(props: FormProps) {
	const t = () => translations[props.lang ?? "en"];

	function Range(input: RangeProps) {
		return (
			<InputRange
				label={input.label}
				onInput={event => props.onChange({ [input.field]: event.currentTarget.valueAsNumber })}
				output
				value={props.params[input.field]}
				{...MODEL_RESTRICTIONS[input.field]}
			/>
		);
	}

	return (
		<Form
			aria-label={t().PARAMETERS}
			onReset={props.onReset}
			resetLabel={t().RESET}
		>
			<Fieldset legend={t().LAYERS}>
				<Range field="layers" label={t().COUNT} />
				<Range field="size" label={t().SIZE} />
				<Range field="spacing" label={t().SPACING} />
			</Fieldset>
			<Fieldset legend={t().DOTS}>
				<Range field="dots" label={t().PER_LAYER} />
				<Range field="diameter" label={t().DIAMETER} />
				<Range field="speed" label={t().SPEED} />
			</Fieldset>
			<Fieldset legend={t().COLORS}>
				<InputColor
					label={t().BACKGROUND}
					lang={props.lang}
					onChange={({ valueAsString }) => props.onChange({ background: valueAsString })}
					opaque
					value={props.params.background}
				/>
				<InputColor
					label={t().COLOR}
					lang={props.lang}
					onChange={({ valueAsString }) => props.onChange({ color: valueAsString })}
					value={props.params.color}
				/>
			</Fieldset>
		</Form>
	);
}
