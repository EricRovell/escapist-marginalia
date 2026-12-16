import { createMemo } from "solid-js";
import { clamp, round } from "utils/math";

import { getColorChannels, getColorPosition } from "../../lib";

import type { ColorModelHSL } from "../../../../types";
import type { ColorLabels } from "../../types";

import shared from "../shared.module.css";
import styles from "./color-area.module.css";

interface Props {
	color: ColorModelHSL;
	labels: ColorLabels;
	onChange: (channels: Pick<ColorModelHSL, "l" | "s">) => void;
}

export function ColorArea(props: Props) {
	const position = createMemo(() => getColorPosition(props.color));

	function pick(event: { currentTarget: HTMLDivElement } & PointerEvent) {
		const { height, left, top, width } = event.currentTarget.getBoundingClientRect();
		const x = clamp((event.clientX - left) / width);
		const y = clamp((event.clientY - top) / height);
		props.onChange(getColorChannels(x * 100, (1 - y) * 100));
	}

	function handleKey(event: KeyboardEvent) {
		if (event.altKey || event.ctrlKey || event.metaKey) {
			return;
		}

		const { brightness, saturation } = position();
		const step = event.shiftKey ? 10 : 1;
		let x = saturation;
		let y = brightness;

		switch (event.key) {
			case "ArrowLeft": x -= step; break;
			case "ArrowRight": x += step; break;
			case "ArrowDown": y -= step; break;
			case "ArrowUp": y += step; break;
			case "Home": x = 0; break;
			case "End": x = 100; break;
			default: return;
		}

		event.preventDefault();
		props.onChange(getColorChannels(clamp(x, 0, 100), clamp(y, 0, 100)));
	}

	return (
		<div
			aria-label={props.labels.COLOR_AREA}
			aria-valuenow={round(position().saturation)}
			aria-valuetext={`${props.labels.SATURATION} ${round(position().saturation)}%, ${props.labels.BRIGHTNESS} ${round(position().brightness)}%`}
			autofocus
			class={[ shared.control, styles.area ]}
			onKeyDown={handleKey}
			onPointerDown={event => {
				if (event.isPrimary && event.button === 0) {
					event.currentTarget.setPointerCapture(event.pointerId);
					pick(event);
				}
			}}
			onPointerMove={event => {
				if (event.isPrimary && event.currentTarget.hasPointerCapture(event.pointerId)) {
					pick(event);
				}
			}}
			role="slider"
			tabindex={0}
		>
			<span
				class={styles.marker}
				style={{
					left: `${position().saturation}%`,
					top: `${100 - position().brightness}%`
				}}
			/>
		</div>
	);
}
