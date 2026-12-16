import { Fieldset, Form } from "sketch";
import { InputRange } from "ui";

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
			<Fieldset legend={t().FIELD}>
				<InputRange
					label={t().ATTRACTORS}
					onChange={event => props.onChange({ attractors: event.target.valueAsNumber })}
					output
					value={props.params.attractors}
					{...MODEL_RESTRICTIONS.attractors}
				/>
			</Fieldset>
			<Fieldset legend={t().PARTICLES}>
				<InputRange
					label={t().COUNT}
					onChange={event => props.onChange({ particles: event.target.valueAsNumber })}
					output
					value={props.params.particles}
					{...MODEL_RESTRICTIONS.particles}
				/>
				<InputRange
					label={t().LIFETIME}
					onChange={event => props.onChange({ lifetime: event.target.valueAsNumber })}
					output
					value={props.params.lifetime}
					{...MODEL_RESTRICTIONS.lifetime}
				/>
			</Fieldset>
		</Form>
	);
}
