import { createUniqueId, Show } from "solid-js";

import { PHOTO } from "../../consts";

import type { SensorFormat } from "../../types";

import styles from "./projected-photo.module.css";

type Size = Pick<SensorFormat, "height" | "width">;

interface ProjectedPhotoProps {
	circular?: boolean;
	imageSrc?: string;
	imageWidth: number;
	label: string;
	reference?: Size;
	sensor?: Size;
	view: Size;
}

export function ProjectedPhoto(props: ProjectedPhotoProps) {
	const photo = createUniqueId();
	const clip = createUniqueId();
	const frame = () => props.sensor ?? props.view;

	return (
		<svg
			aria-label={props.label}
			class={[ styles.photo, props.circular && styles.circle ]}
			role="img"
			viewBox={`${-props.view.width / 2} ${-props.view.height / 2} ${props.view.width} ${props.view.height}`}
		>
			<defs>
				<image
					height={props.imageWidth}
					href={props.imageSrc ?? PHOTO}
					id={photo}
					preserveAspectRatio="xMidYMid slice"
					width={props.imageWidth}
					x={-props.imageWidth / 2}
					y={-props.imageWidth / 2}
				/>
				<clipPath id={clip}>
					<rect
						height={frame().height}
						width={frame().width}
						x={-frame().width / 2}
						y={-frame().height / 2}
					/>
				</clipPath>
			</defs>
			<Show when={props.sensor}>
				<use class={styles.blur} href={`#${photo}`} />
			</Show>
			<use clip-path={`url(#${clip})`} href={`#${photo}`} />
			<Show when={props.sensor}>
				{sensor => (
					<rect
						class={styles.sensor}
						height={sensor().height}
						vector-effect="non-scaling-stroke"
						width={sensor().width}
						x={-sensor().width / 2}
						y={-sensor().height / 2}
					/>
				)}
			</Show>
			<Show when={props.reference}>
				{reference => (
					<rect
						class={styles.reference}
						height={reference().height}
						vector-effect="non-scaling-stroke"
						width={reference().width}
						x={-reference().width / 2}
						y={-reference().height / 2}
					/>
				)}
			</Show>
		</svg>
	);
}
