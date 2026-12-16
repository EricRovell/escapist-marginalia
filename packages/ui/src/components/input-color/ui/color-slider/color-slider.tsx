import shared from "../shared.module.css";
import styles from "./color-slider.module.css";

interface Props {
	kind: "hue" | "opacity";
	label: string;
	onChange: (value: number) => void;
	value: number;
}

export function ColorSlider(props: Props) {
	const isHue = () => props.kind === "hue";

	return (
		<input
			aria-label={props.label}
			aria-valuetext={`${props.value}${isHue() ? "°" : "%"}`}
			class={[ shared.control, styles.slider, styles[props.kind] ]}
			max={isHue() ? 360 : 100}
			min={0}
			onInput={event => props.onChange(event.currentTarget.valueAsNumber)}
			step={1}
			type="range"
			value={props.value}
		/>
	);
}
