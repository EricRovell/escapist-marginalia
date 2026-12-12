import type { ColorStringHSL } from "ui/types";

import type { translations } from "./consts";

export interface GeometricHiveProps {
	lang?: keyof typeof translations;
}

export interface FormProps extends GeometricHiveProps {
	onReset: VoidFunction;
}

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
