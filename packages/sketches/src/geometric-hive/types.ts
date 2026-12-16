import type { SketchFormProps } from "sketch";
import type { ColorStringHSL } from "ui/types";

import type { translations } from "./consts";

export interface GeometricHiveProps {
	lang?: keyof typeof translations;
}

export type FormProps = GeometricHiveProps & SketchFormProps<Model>;

export interface Model {
	background: ColorStringHSL;
	gap_frequency: number;
	particle_gap: number;
	particle_size: number;
	particle_speed_base: number;
}

export interface ParticleOptions {
	position: Position;
	speedBase: number;
}

export interface Position {
	x: number;
	y: number;
}
