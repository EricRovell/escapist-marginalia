import { createUniqueId, Repeat } from "solid-js";

import { BLADE_PATH, CLOSED_ANGLE, OPEN_ANGLE } from "../../consts";

import styles from "./iris.module.css";

const BLADE_COUNT = 9;
const PITCH = 360 / BLADE_COUNT;

interface IrisProps {
	angle: number;
	animate?: boolean;
	label: string;
}

export function Iris(props: IrisProps) {
	const blade = createUniqueId();
	const bladeMask = createUniqueId();
	const rimMask = createUniqueId();

	return (
		<svg
			aria-label={props.label}
			class={[ styles.iris, props.animate && styles.animated ]}
			role="img"
			viewBox="-26 -26 52 52"
		>
			<defs>
				<mask id={rimMask}>
					<circle fill="white" r="26" />
					<circle
						class={styles.opening}
						fill="black"
						r={16 * (CLOSED_ANGLE - props.angle) / (CLOSED_ANGLE - OPEN_ANGLE)}
					/>
				</mask>
				<path
					class={styles.leaf}
					d={BLADE_PATH}
					id={blade}
					transform={`translate(0 23) rotate(${230 + props.angle}) translate(-0.13 -0.35)`}
				/>
				{/* Hide each blade's tip under its neighbors, including the last under the first. */}
				<mask
					height="52"
					id={bladeMask}
					maskUnits="userSpaceOnUse"
					width="52"
					x="-26"
					y="-26"
				>
					<circle fill="white" r="25" />
					<Repeat count={Math.floor(BLADE_COUNT / 2)}>
						{index => (
							<use
								href={`#${blade}`}
								transform={`rotate(${(index + 1) * PITCH})`}
							/>
						)}
					</Repeat>
				</mask>
			</defs>
			<circle
				class={styles.rim}
				mask={`url(#${rimMask})`}
				r="25"
			/>
			<Repeat count={BLADE_COUNT}>
				{index => (
					<g transform={`rotate(${(index - 0.5) * PITCH})`}>
						<use
							class={styles.blade}
							href={`#${blade}`}
							mask={`url(#${bladeMask})`}
						/>
						<circle class={styles.pin} cy="23" r="0.5" />
					</g>
				)}
			</Repeat>
		</svg>
	);
}
