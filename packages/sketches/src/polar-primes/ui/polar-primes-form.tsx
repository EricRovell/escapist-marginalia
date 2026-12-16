import { Fieldset, Form } from "sketch";
import { InputColor, InputRange } from "ui";

import { MODEL_RESTRICTIONS, translations } from "../consts";

import type { FormProps } from "../types";

export function SketchForm(props: FormProps) {
	const t = () => translations[props.lang ?? "en"];

	return (
		<Form
			aria-label={t().PARAMETERS}
			onReset={props.onReset}
			resetLabel={t().RESET}
		>
			<Fieldset legend={t().PLOT}>
				<InputRange
					label={t().COUNT}
					onInput={event => props.onChange({ count: event.currentTarget.valueAsNumber })}
					output
					value={props.params.count}
					{...MODEL_RESTRICTIONS.count}
				/>
				<InputRange
					label={t().POINT_SIZE}
					onInput={event => props.onChange({ pointSize: event.currentTarget.valueAsNumber })}
					output
					value={props.params.pointSize}
					{...MODEL_RESTRICTIONS.pointSize}
				/>
			</Fieldset>
			<Fieldset legend={t().COLORS}>
				<InputColor
					label={t().COLOR}
					lang={props.lang}
					onChange={({ valueAsString }) => props.onChange({ color: valueAsString })}
					value={props.params.color}
				/>
				<InputColor
					label={t().BACKGROUND}
					lang={props.lang}
					onChange={({ valueAsString }) => props.onChange({ background: valueAsString })}
					opaque
					value={props.params.background}
				/>
			</Fieldset>
		</Form>
	);
}
