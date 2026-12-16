import type { VerticeRestrictionRule } from "chaos-game";
import type { SketchFormProps } from "sketch";
import type { ColorStringHSL } from "ui/types";

import type { translations } from "./consts";

export interface ChaosGameProps {
	lang?: keyof typeof translations;
}

export interface ChaosGameCanvasProps {
	label: string;
	options?: Partial<Model>;
}

export type FormProps = ChaosGameProps & SketchFormProps<Model>;

export interface Model {
	point_scale: number;
	points_color: ColorStringHSL;
	points_color_wheel: boolean;
	points_limit: number;
	polygon_color: ColorStringHSL;
	polygon_line_width: number;
	polygon_origin_theta: number;
	polygon_scale: number;
	polygon_sides: number;
	polygon_visible: boolean;
	restrictions: VerticeRestrictionRule[];
	speed: number;
	step_coef: number;
	step_distance: number;
	step_factor: boolean;
}
