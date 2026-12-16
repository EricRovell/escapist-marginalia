import { Fieldset, Form } from "sketch";
import { InputRange } from "ui";

import { MODEL_RESTRICTIONS, translations } from "../consts";

import type { FormProps, Model } from "../types";

interface RangeProps {
	field: keyof Model;
	label: string;
}

export function SketchForm(props: FormProps) {
	const t = () => translations[props.lang ?? "en"];

	function Range(input: RangeProps) {
		return (
			<InputRange
				label={input.label}
				onInput={event => {
					const field = input.field;
					const value = event.currentTarget.valueAsNumber;
					const changes: Partial<Model> = { [field]: value };

					if (field === "minDiameter") {
						changes.maxDiameter = Math.max(value, props.params.maxDiameter);
					} else if (field === "maxDiameter") {
						changes.minDiameter = Math.min(value, props.params.minDiameter);
					}

					props.onChange(changes);
				}}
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
