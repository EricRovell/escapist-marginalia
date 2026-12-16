import { createMemo, For, Show } from "solid-js";

import { translations } from "../../consts";
import { createScale } from "../../lib";

import type { WidgetProps } from "../../types";

import styles from "./f-numbers.module.css";

interface FNumbersProps extends WidgetProps {
	divisions: number;
	from: number;
	label: string;
	to: number;
}

interface ProgressionProps {
	divisions: number;
	fraction: number;
	stop: number;
}

function Progression(props: ProgressionProps) {
	return (
		<math>
			<msup>
				<mrow>
					<mo>(</mo>
					<msqrt><mn>2</mn></msqrt>
					<mo>)</mo>
				</mrow>
				<mrow>
					<mn>{props.stop}</mn>
					<Show when={props.fraction > 0}>
						<mo>+</mo>
						<mfrac>
							<mn>{props.fraction}</mn>
							<mn>{props.divisions}</mn>
						</mfrac>
					</Show>
				</mrow>
			</msup>
		</math>
	);
}

export function FNumbers(props: FNumbersProps) {
	const t = () => translations[props.lang ?? "en"];
	const stops = createMemo(() => createScale(props.from, props.to, props.divisions));

	return (
		<div
			aria-label={props.label}
			class={styles.scroll}
			role="region"
			tabindex={0}
		>
			<table>
				<tbody>
					<tr>
						<th scope="row">{t().F_NUMBER}</th>
						<For each={stops()}>
							{item => (
								<td>
									<span
										class={[ styles.number, item.fraction > 0 && styles.intermediate ]}
									>
										{item.label}
									</span>
								</td>
							)}
						</For>
					</tr>
					<tr>
						<th scope="row">{t().VALUE}</th>
						<For each={stops()}>
							{item => <td>{item.value}</td>}
						</For>
					</tr>
					<tr>
						<th scope="row">{t().PROGRESSION}</th>
						<For each={stops()}>
							{item => (
								<td>
									<Progression
										divisions={props.divisions}
										fraction={item.fraction}
										stop={item.stop}
									/>
								</td>
							)}
						</For>
					</tr>
				</tbody>
			</table>
		</div>
	);
}
