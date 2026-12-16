import type { SketchFormProps } from "sketch";
import type { ColorStringHSL } from "ui/types";

import type { translations } from "./consts";

export interface BehaviorCoef {
	align: number;
	cohesion: number;
	perception: number;
	separate: number;
}

export interface BoidOptions {
	forceLimit: number;
	mass: number;
	scale: number;
	separation: number;
	speedLimit: number;
	x: number;
	y: number;
}

export interface FlockingProps {
	lang?: keyof typeof translations;
}

export type FormProps = FlockingProps & SketchFormProps<Model>;

export interface Model {
	align: number;
	boids: number;
	bound: boolean;
	capacity: number;
	cohesion: number;
	color: ColorStringHSL;
	perception: number;
	qtree: boolean;
	scale: number;
	separate: number;
	show_perception: boolean;
	show_qtree: boolean;
}
