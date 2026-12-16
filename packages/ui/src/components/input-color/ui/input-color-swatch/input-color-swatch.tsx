import { Button } from "../../../button/button";
import { toColorString } from "../../lib";

import type { ColorModelHSL } from "../../../../types";
import type { InputColorProps } from "../../types";

import shared from "../shared.module.css";
import styles from "./input-color-swatch.module.css";

interface Props extends Pick<InputColorProps, "classes" | "disabled" | "label"> {
	color: ColorModelHSL;
	pickerID: string;
}

export function InputColorSwatch(props: Props) {
	return (
		<label class={[ styles.root, props.classes?.root ]}>
			<span class={[ styles.label, props.classes?.label ]}>
				{props.label}
			</span>
			<Button
				class={[ shared.square, styles.swatch, props.classes?.swatch ]}
				disabled={props.disabled}
				popovertarget={props.pickerID}
				style={{
					"--color": toColorString(props.color),
					"--solid-color": toColorString(props.color, true)
				}}
			/>
		</label>
	);
}
