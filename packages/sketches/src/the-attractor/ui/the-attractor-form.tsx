import { Fieldset, Form } from "sketch";
import { InputRange } from "ui";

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
				<InputRange
					label={t().ATTRACTORS}
					onChange={event => {
						setModel(draft => {
							draft.attractors = event.target.valueAsNumber;
						});
						props.onReset();
					}}
					output
					value={model.attractors}
					{...MODEL_RESTRICTIONS.attractors}
				/>
			</Fieldset>
			<Fieldset legend={t().PARTICLES}>
				<InputRange
					label={t().COUNT}
					onChange={event => {
						setModel(draft => {
							draft.particles = event.target.valueAsNumber;
						});
						props.onReset();
					}}
					output
					value={model.particles}
					{...MODEL_RESTRICTIONS.particles}
				/>
				<InputRange
					label={t().LIFETIME}
					onChange={event => {
						setModel(draft => {
							draft.lifetime = event.target.valueAsNumber;
						});
						props.onReset();
					}}
					output
					value={model.lifetime}
					{...MODEL_RESTRICTIONS.lifetime}
				/>
			</Fieldset>
		</Form>
	);
}
