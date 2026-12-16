import { Icon } from "../../../icon/icon";

import type { ColorStringHSL } from "../../../../types";
import type { ColorLabels } from "../../types";

import shared from "../shared.module.css";
import styles from "./color-preview.module.css";

interface Props {
	current: ColorStringHSL;
	draft: ColorStringHSL;
	labels: ColorLabels;
}

function PreviewSwatch(props: { color: ColorStringHSL; label: string }) {
	return (
		<span
			aria-label={`${props.label} ${props.color}`}
			class={[ shared.square, styles.swatch ]}
			role="img"
			style={{ "--color": props.color }}
			title={props.label}
		/>
	);
}

export function ColorPreview(props: Props) {
	return (
		<span class={styles.preview}>
			<PreviewSwatch
				color={props.current}
				label={props.labels.CURRENT_COLOR}
			/>
			<Icon aria-hidden="true" viewBox="0 0 16 16">
				<path
					d="M1.5 8h13m-5-5 5 5-5 5"
					fill="none"
					stroke="currentColor"
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="1.5"
				/>
			</Icon>
			<PreviewSwatch
				color={props.draft}
				label={props.labels.NEW_COLOR}
			/>
		</span>
	);
}
