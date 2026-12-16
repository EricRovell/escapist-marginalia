import { createSketchPlayer, Sketch } from "sketch";

import { DEFAULT_MODEL, translations } from "../consts";
import { createPolarPrimes } from "../renderer";
import { SketchForm } from "./polar-primes-form";

import type { PolarPrimesProps } from "../types";

export function PolarPrimes(props: PolarPrimesProps) {
	const player = createSketchPlayer({
		create: createPolarPrimes,
		defaults: DEFAULT_MODEL
	});

	const t = () => translations[props.lang ?? "en"];

	return (
		<>
			<Sketch
				aria-description={t().DESCRIPTION}
				aria-label={t().TITLE}
				loop={false}
				player={player}
				title={t().DESCRIPTION}
			/>
			<SketchForm
				lang={props.lang}
				onChange={player.configure}
				onReset={player.restoreDefaults}
				params={player.params}
			/>
		</>
	);
}
