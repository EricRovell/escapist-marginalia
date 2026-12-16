import { FULL_FRAME, MAX_FOCAL_LENGTH, translations } from "../../consts";

import type { WidgetProps } from "../../types";

import styles from "./ray-diagram.module.css";

interface RayDiagramProps extends WidgetProps {
	cropFactor: number;
	focalLength: number;
}

const sensorX = MAX_FOCAL_LENGTH + 24;
const fullHeight = FULL_FRAME.height;

export function RayDiagram(props: RayDiagramProps) {
	const t = () => translations[props.lang ?? "en"];
	const focus = () => sensorX - props.focalLength;
	const height = () => fullHeight / props.cropFactor;

	// Similar triangles meet at the focal point. All coordinates are in millimeters.
	function rays(sensorHeight: number) {
		const half = sensorHeight / 2;
		const spread = half * focus() / props.focalLength;

		return `M0 ${-spread} L${sensorX} ${half} V${-half} L0 ${spread} Z`;
	}

	return (
		<svg
			aria-label={t().RAYS}
			class={styles.diagram}
			role="img"
			viewBox="0 -50 152 100"
		>
			<path class={styles.full} d={rays(fullHeight)} />
			<path class={styles.cropped} d={rays(height())} />
			<line class={styles.axis} x1="0" x2={sensorX} y1="0" y2="0" />
			<rect
				class={styles["full-sensor"]}
				height={fullHeight}
				width="2"
				x={sensorX}
				y={-fullHeight / 2}
			/>
			<rect
				class={styles.sensor}
				height={height()}
				width="2"
				x={sensorX}
				y={-height() / 2}
			/>
			<circle class={styles.focus} cx={focus()} cy="0" r="1.6" />
			<path
				class={styles.measure}
				d={`M${focus()} 29 v6 m0 -3 H${sensorX} m0 -3 v6`}
			/>
			<text text-anchor="middle" x={(sensorX + focus()) / 2} y="43">
				{props.focalLength} {t().LENGTH_UNIT}
			</text>
		</svg>
	);
}
