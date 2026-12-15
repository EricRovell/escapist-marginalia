import { Fieldset, Form } from "sketch";
import { InputRange } from "ui";

import { MODEL_RESTRICTIONS, translations } from "../consts";
import { useModel } from "../lib";

import type { FormProps, Model } from "../types";

interface RangeProps {
	field: keyof Model;
	label: string;
}

function Range(props: RangeProps) {
	const { model, setModel } = useModel();

	return (
		<InputRange
			label={props.label}
			onInput={event => {
				const field = props.field;
				const value = event.currentTarget.valueAsNumber;
				setModel(draft => {
					draft[field] = value;

					if (field === "minDiameter") {
						draft.maxDiameter = Math.max(value, draft.maxDiameter);
					} else if (field === "maxDiameter") {
						draft.minDiameter = Math.min(value, draft.minDiameter);
					}
				});
			}}
			output
			value={model[props.field]}
			{...MODEL_RESTRICTIONS[props.field]}
		/>
	);
}

export function SketchForm(props: FormProps) {
	const { resetModel } = useModel();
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
			<Fieldset legend={t().CIRCLES}>
				<Range field="rate" label={t().RATE} />
				<Range field="limit" label={t().LIMIT} />
				<Range field="minDiameter" label={t().MIN_DIAMETER} />
				<Range field="maxDiameter" label={t().MAX_DIAMETER} />
				<Range field="growth" label={t().GROWTH} />
				<Range field="opacity" label={t().OPACITY} />
			</Fieldset>
			<Fieldset legend={t().COLOR}>
				<Range field="scale" label={t().SCALE} />
				<Range field="speed" label={t().SPEED} />
				<Range field="saturation" label={t().SATURATION} />
				<Range field="lightness" label={t().LIGHTNESS} />
			</Fieldset>
		</Form>
	);
}
