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

export interface BoidSimulationOptions extends BehaviorCoef {
	bound: boolean;
	capacity: number;
	count: number;
	forceLimit: number;
	scale: number;
	speedLimit: number;
	useQuadtree: boolean;
}

export interface FlockOptions extends BehaviorCoef {
	boids: number;
	bound: boolean;
	capacity: number;
	qtree: boolean;
	scale: number;
}

export interface FlockingProps {
	lang?: keyof typeof translations;
}

export type FormProps = FlockingProps & SketchFormProps<Model>;

export interface Model extends FlockOptions {
	color: ColorStringHSL;
	show_perception: boolean;
	show_qtree: boolean;
}
