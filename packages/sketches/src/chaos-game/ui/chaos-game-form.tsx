import { Fieldset, Form } from "sketch";
import { InputColor, InputRange, InputToggle } from "ui";

import { MODEL_RESTRICTIONS, translations } from "../consts";
import { InputChaosRestrictions } from "./chaos-game-restrictions-input";

import type { FormProps } from "../types";

export function SketchForm(props: FormProps) {
	const t = () => translations[props.lang ?? "en"];

	return (
		<Form
			aria-label={t().PARAMETERS}
			onReset={props.onReset}
			resetLabel={t().RESET}
		>
			<Fieldset legend={t().POLYGON}>
				<InputToggle
					checked={props.params.polygon_visible}
					label={t().POLYGON_VISIBLE}
					onChange={event => props.onChange({ polygon_visible: event.target.checked })}
				/>
				<InputRange
					label={t().POLYGON_SIDES}
					onChange={event => props.onChange({ polygon_sides: event.target.valueAsNumber })}
					output
					value={props.params.polygon_sides}
					{...MODEL_RESTRICTIONS.polygon_sides}
				/>
				<InputRange
					label={t().POLYGON_SCALE}
					onChange={event => props.onChange({ polygon_scale: event.target.valueAsNumber })}
					output
					value={props.params.polygon_scale}
					{...MODEL_RESTRICTIONS.polygon_scale}
				/>
				<InputRange
					label={t().POLYGON_ORIGIN_THETA}
					onChange={event => props.onChange({ polygon_origin_theta: event.target.valueAsNumber })}
					output
					value={props.params.polygon_origin_theta}
					{...MODEL_RESTRICTIONS.polygon_origin_theta}
				/>
				<InputRange
					disabled={!props.params.polygon_visible}
					label={t().POLYGON_LINE_WIDTH}
					onChange={event => props.onChange({ polygon_line_width: event.target.valueAsNumber })}
					output
					value={props.params.polygon_line_width}
					{...MODEL_RESTRICTIONS.polygon_line_width}
				/>
				<InputColor
					disabled={!props.params.polygon_visible}
					label={t().POLYGON_COLOR}
					lang={props.lang}
					onChange={({ valueAsString }) => props.onChange({ polygon_color: valueAsString })}
					value={props.params.polygon_color}
				/>
			</Fieldset>
			<Fieldset legend={t().POINTS}>
				<InputRange
					label={t().POINTS_LIMIT}
					onChange={event => props.onChange({ points_limit: event.target.valueAsNumber })}
					output
					value={props.params.points_limit}
					{...MODEL_RESTRICTIONS.points_limit}
				/>
				<InputRange
					label={t().POINT_SCALE}
					onChange={event => props.onChange({ point_scale: event.target.valueAsNumber })}
					output
					value={props.params.point_scale}
					{...MODEL_RESTRICTIONS.point_scale}
				/>
				<InputRange
					label={t().SPEED}
					onChange={event => props.onChange({ speed: event.target.valueAsNumber })}
					output
					value={props.params.speed}
					{...MODEL_RESTRICTIONS.speed}
				/>
				<InputToggle
					checked={props.params.points_color_wheel}
					label={t().POINTS_COLOR_WHEEL}
					onChange={event => props.onChange({ points_color_wheel: event.target.checked })}
				/>
				<InputColor
					disabled={props.params.points_color_wheel}
					label={t().POINTS_COLOR}
					lang={props.lang}
					onChange={({ valueAsString }) => props.onChange({ points_color: valueAsString })}
					value={props.params.points_color}
				/>
			</Fieldset>
			<Fieldset legend={t().STEP}>
				<InputToggle
					checked={props.params.step_factor}
					label={t().STEP_FACTOR}
					onChange={event => props.onChange({ step_factor: event.target.checked })}
				/>
				<InputRange
					disabled={!props.params.step_factor}
					label={t().STEP_COEF}
					onChange={event => props.onChange({ step_coef: event.target.valueAsNumber })}
					output
					value={props.params.step_coef}
					{...MODEL_RESTRICTIONS.step_coef}
				/>
				<InputRange
					disabled={props.params.step_factor}
					label={t().STEP_DISTANCE}
					onChange={event => props.onChange({ step_distance: event.target.valueAsNumber })}
					output
					value={props.params.step_distance}
					{...MODEL_RESTRICTIONS.step_distance}
				/>
			</Fieldset>
			<InputChaosRestrictions {...props} />
		</Form>
	);
}
