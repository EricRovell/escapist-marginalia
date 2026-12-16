import { createMemo } from "solid-js";

import { FULL_FRAME, PHOTO_FOCAL_LENGTH, translations } from "../consts";
import { sensorSize } from "../lib";
import { ProjectedPhoto } from "./projected-photo/projected-photo";

import type { WidgetProps } from "../types";

interface LensProjectionProps extends WidgetProps {
	captured?: boolean;
	cropFactor: number;
	focalLength?: number;
}

const diameter = Math.hypot(FULL_FRAME.width, FULL_FRAME.height);
const circle = {
	height: diameter,
	width: diameter
};

export function LensProjection(props: LensProjectionProps) {
	const t = () => translations[props.lang ?? "en"];
	const sensor = createMemo(() => sensorSize(props.cropFactor));
	const scale = () => (props.focalLength ?? PHOTO_FOCAL_LENGTH) / PHOTO_FOCAL_LENGTH;

	return (
		<ProjectedPhoto
			circular={!props.captured}
			imageWidth={diameter * scale()}
			label={`${props.captured ? t().CAPTURED_IMAGE : t().IMAGE_CIRCLE} — ${t().PHOTO}`}
			sensor={props.captured ? undefined : sensor()}
			view={props.captured ? sensor() : circle}
		/>
	);
}
