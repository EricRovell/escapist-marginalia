import { Fieldset, Form } from "sketch";
import { InputColor, InputRange } from "ui";

import { MODEL_RESTRICTIONS, translations } from "../consts";
import { useModel } from "../lib";

import type { FormProps } from "../types";

interface RangeProps {
	field: keyof typeof MODEL_RESTRICTIONS;
	label: string;
}

function Range(props: RangeProps) {
	const { model, setModel } = useModel();

	return (
		<InputRange
			label={props.label}
			onInput={event => {
				const field = props.field;
				setModel(draft => {
					draft[field] = event.currentTarget.valueAsNumber;
				});
			}}
			output
			value={model[props.field]}
			{...MODEL_RESTRICTIONS[props.field]}
		/>
	);
}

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
					onChange={({ valueAsString }) => setModel(draft => {
						draft.background = valueAsString;
					})}
					opaque
					value={model.background}
				/>
				<InputColor
					label={t().COLOR}
					lang={props.lang}
					onChange={({ valueAsString }) => setModel(draft => {
						draft.color = valueAsString;
					})}
					value={model.color}
				/>
			</Fieldset>
		</Form>
	);
}
