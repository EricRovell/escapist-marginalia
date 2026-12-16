import type { SketchFormProps } from "sketch";

import type { translations } from "./consts";

export interface TheAttractorProps {
	lang?: keyof typeof translations;
}

export type FormProps = SketchFormProps<Model> & TheAttractorProps;

export interface Model {
	attractors: number;
	lifetime: number;
	particles: number;
}

export interface Attractor {
	direction: -1 | 1;
	expAngularVelocityCoef: number;
	expAngularVelocityMultCoef: number;
	radialVelocityCoef: number;
	radius: number;
	x: number;
	y: number;
}

export interface Particle {
	lifetime: number;
	lightness: number;
	saturation: number;
	x: number;
	y: number;
}
