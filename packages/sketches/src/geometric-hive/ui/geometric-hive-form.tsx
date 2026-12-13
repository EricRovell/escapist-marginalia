import { Fieldset, Form } from "sketch";
import { InputColor, InputRange } from "ui";

import { MODEL_RESTRICTIONS, translations } from "../consts";
import { useModel } from "../lib";

import type { FormProps } from "../types";

export function SketchForm(props: FormProps) {
	const { model, resetModel, setModel } = useModel();
	const t = () => translations[props.lang ?? "en"];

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
			<Fieldset legend={t().FIELD}>
				<InputColor
					label={t().BACKGROUND}
					lang={props.lang}
					onChange={({ valueAsString }) => setModel(draft => {
						draft.background = valueAsString;
					})}
					value={model.background}
				/>
			</Fieldset>
			<Fieldset legend={t().PARTICLES}>
				<InputRange
					label={t().PARTICLE_GAP}
					onChange={event => {
						setModel(draft => {
							draft.particle_gap = event.target.valueAsNumber;
						});
						props.onReset();
					}}
					output
					value={model.particle_gap}
					{...MODEL_RESTRICTIONS.particle_gap}
				/>
				<InputRange
					label={t().PARTICLE_SIZE}
					onChange={event => {
						setModel(draft => {
							draft.particle_size = event.target.valueAsNumber;
						});
						props.onReset();
					}}
					output
					value={model.particle_size}
					{...MODEL_RESTRICTIONS.particle_size}
				/>
				<InputRange
					label={t().PARTICLE_SPEED_BASE}
					onChange={event => {
						setModel(draft => {
							draft.particle_speed_base = event.target.valueAsNumber;
						});
						props.onReset();
					}}
					output
					value={model.particle_speed_base}
					{...MODEL_RESTRICTIONS.particle_speed_base}
				/>
			</Fieldset>
			<Fieldset legend={t().GAPS}>
				<InputRange
					label={t().GAP_FREQUENCY}
					onChange={event => {
						setModel(draft => {
							draft.gap_frequency = event.target.valueAsNumber;
						});
						props.onReset();
					}}
					output
					value={model.gap_frequency}
					{...MODEL_RESTRICTIONS.gap_frequency}
				/>
			</Fieldset>
		</Form>
	);
}
