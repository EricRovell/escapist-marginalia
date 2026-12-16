import { Fieldset, Form } from "sketch";
import { InputRange, InputToggle } from "ui";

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
			<Fieldset legend={t().BEHAVIOR}>
				<InputRange
					label={t().BOIDS}
					onChange={event => props.onChange({ boids: event.target.valueAsNumber })}
					output
					value={props.params.boids}
					{...MODEL_RESTRICTIONS.boids}
				/>
				<InputToggle
					checked={props.params.bound}
					label={t().BOUND}
					onChange={event => props.onChange({ bound: event.target.checked })}
				/>
				<InputRange
					label={t().ALIGNMENT}
					onChange={event => props.onChange({ align: event.target.valueAsNumber })}
					output
					value={props.params.align}
					{...MODEL_RESTRICTIONS.align}
				/>
				<InputRange
					label={t().COHESION}
					onChange={event => props.onChange({ cohesion: event.target.valueAsNumber })}
					output
					value={props.params.cohesion}
					{...MODEL_RESTRICTIONS.cohesion}
				/>
				<InputRange
					label={t().SEPARATION}
					onChange={event => props.onChange({ separate: event.target.valueAsNumber })}
					output
					value={props.params.separate}
					{...MODEL_RESTRICTIONS.separate}
				/>
			</Fieldset>
			<Fieldset legend={t().APPEARANCE}>
				<InputRange
					label={t().SCALE}
					onChange={event => props.onChange({ scale: event.target.valueAsNumber })}
					output
					value={props.params.scale}
					{...MODEL_RESTRICTIONS.scale}
				/>
			</Fieldset>
			<Fieldset legend={t().QTREE}>
				<InputToggle
					checked={props.params.qtree}
					label={t().QTREE_OPTIMIZATION}
					onChange={event => props.onChange({ qtree: event.target.checked })}
				/>
				<InputToggle
					checked={props.params.show_qtree}
					disabled={!props.params.qtree}
					label={t().QTREE_APPEARANCE}
					onChange={event => props.onChange({ show_qtree: event.target.checked })}
				/>
				<InputToggle
					checked={props.params.show_perception}
					disabled={!props.params.qtree}
					label={t().PERCEPTION_APPEARANCE}
					onChange={event => props.onChange({ show_perception: event.target.checked })}
				/>
				<InputRange
					label={t().PERCEPTION}
					onChange={event => props.onChange({ perception: event.target.valueAsNumber })}
					output
					value={props.params.perception}
					{...MODEL_RESTRICTIONS.perception}
				/>
			</Fieldset>
		</Form>
	);
}
