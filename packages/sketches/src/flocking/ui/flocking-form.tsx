import { Fieldset, Form } from "sketch";
import { InputRange, InputToggle } from "ui";

import { MODEL_RESTRICTIONS, translations } from "../consts";
import { useModel } from "../lib";

import type { FlockingProps } from "../types";

interface Props extends FlockingProps {
	/**
	 * Reset renderer.
	 */
	onReset?: VoidFunction;
}

export function SketchForm(props: Props) {
	const { model, resetModel, setModel } = useModel();
	const t = () => translations[props.lang ?? "en"];

	const handleReset = () => {
		resetModel();
		props.onReset?.();
	};

	return (
		<Form
			aria-label={t().PARAMETERS}
			onReset={handleReset}
			resetLabel={t().RESET}
		>
			<Fieldset legend={t().BEHAVIOR}>
				<InputRange
					label={t().BOIDS}
					onChange={event => {
						setModel(draft => {
							draft.boids = event.target.valueAsNumber;
						});
						props.onReset?.();
					}}
					output
					value={model.boids}
					{...MODEL_RESTRICTIONS.boids}
				/>
				<InputToggle
					checked={model.bound}
					label={t().BOUND}
					onChange={event => setModel(draft => {
						draft.bound = event.target.checked;
					})}
				/>
				<InputRange
					label={t().ALIGNMENT}
					onChange={event => setModel(draft => {
						draft.align = event.target.valueAsNumber;
					})}
					output
					value={model.align}
					{...MODEL_RESTRICTIONS.align}
				/>
				<InputRange
					label={t().COHESION}
					onChange={event => setModel(draft => {
						draft.cohesion = event.target.valueAsNumber;
					})}
					output
					value={model.cohesion}
					{...MODEL_RESTRICTIONS.cohesion}
				/>
				<InputRange
					label={t().SEPARATION}
					onChange={event => setModel(draft => {
						draft.separate = event.target.valueAsNumber;
					})}
					output
					value={model.separate}
					{...MODEL_RESTRICTIONS.separate}
				/>
			</Fieldset>
			<Fieldset legend={t().APPEARANCE}>
				<InputRange
					label={t().SCALE}
					onChange={event => {
						setModel(draft => {
							draft.scale = event.target.valueAsNumber;
						});
						props.onReset?.();
					}}
					output
					value={model.scale}
					{...MODEL_RESTRICTIONS.scale}
				/>
			</Fieldset>
			<Fieldset legend={t().QTREE}>
				<InputToggle
					checked={model.qtree}
					label={t().QTREE_OPTIMIZATION}
					onChange={event => setModel(draft => {
						draft.qtree = event.target.checked;
					})}
				/>
				<InputToggle
					checked={model.show_qtree}
					disabled={!model.qtree}
					label={t().QTREE_APPEARANCE}
					onChange={event => setModel(draft => {
						draft.show_qtree = event.target.checked;
					})}
				/>
				<InputToggle
					checked={model.show_perception}
					disabled={!model.qtree}
					label={t().PERCEPTION_APPEARANCE}
					onChange={event => setModel(draft => {
						draft.show_perception = event.target.checked;
					})}
				/>
				<InputRange
					label={t().PERCEPTION}
					onChange={event => setModel(draft => {
						draft.perception = event.target.valueAsNumber;
					})}
					output
					value={model.perception}
					{...MODEL_RESTRICTIONS.perception}
				/>
			</Fieldset>
		</Form>
	);
}
