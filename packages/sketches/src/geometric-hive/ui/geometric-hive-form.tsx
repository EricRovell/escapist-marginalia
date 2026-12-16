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
			<Fieldset legend={t().FIELD}>
				<InputColor
					label={t().BACKGROUND}
					lang={props.lang}
					onChange={({ valueAsString }) => props.onChange({ background: valueAsString })}
					value={props.params.background}
				/>
			</Fieldset>
			<Fieldset legend={t().PARTICLES}>
				<InputRange
					label={t().PARTICLE_GAP}
					onChange={event => props.onChange({ particle_gap: event.target.valueAsNumber })}
					output
					value={props.params.particle_gap}
					{...MODEL_RESTRICTIONS.particle_gap}
				/>
				<InputRange
					label={t().PARTICLE_SIZE}
					onChange={event => props.onChange({ particle_size: event.target.valueAsNumber })}
					output
					value={props.params.particle_size}
					{...MODEL_RESTRICTIONS.particle_size}
				/>
				<InputRange
					label={t().PARTICLE_SPEED_BASE}
					onChange={event => props.onChange({ particle_speed_base: event.target.valueAsNumber })}
					output
					value={props.params.particle_speed_base}
					{...MODEL_RESTRICTIONS.particle_speed_base}
				/>
			</Fieldset>
			<Fieldset legend={t().GAPS}>
				<InputRange
					label={t().GAP_FREQUENCY}
					onChange={event => props.onChange({ gap_frequency: event.target.valueAsNumber })}
					output
					value={props.params.gap_frequency}
					{...MODEL_RESTRICTIONS.gap_frequency}
				/>
			</Fieldset>
		</Form>
	);
}
