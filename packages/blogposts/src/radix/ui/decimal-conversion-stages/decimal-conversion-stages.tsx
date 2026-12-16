import { For } from "solid-js";

import { translations } from "../../consts";
import { conversionStages } from "../../lib";
import { Conversion } from "../conversion/conversion";

import type { WidgetProps } from "../../types";

import styles from "./decimal-conversion-stages.module.css";

export function DecimalConversionStages(props: WidgetProps) {
	const t = () => translations[props.lang ?? "en"];

	return (
		<Conversion
			initialBase={2}
			initialNumber="101"
			lang={props.lang}
			title={t().TITLE_DECIMAL_CONVERSION_STAGES}
		>
			{value => {
				const ranks = [ ...value ].reverse();
				const base = value.radix;

				return (
					<>
						<div class={styles.scroll}>
							<table>
								<thead>
									<tr>
										<For each={ranks}>
											{([ , power ]) => <th scope="col">{base}<sup>{power}</sup></th>}
										</For>
									</tr>
								</thead>
								<tbody>
									<tr>
										<For each={ranks}>
											{([ digit ]) => <td>{digit}</td>}
										</For>
									</tr>
								</tbody>
							</table>
						</div>
						<ol class={styles.stages}>
							<For each={conversionStages(value)}>
								{({ current, digit, power, remaining }) => (
									<li>
										<span>
											{base}<sup>{power}</sup> ≤ {current} &lt; {base}<sup>{power + 1}</sup>
										</span>
										<span>
											{current} − <b>{digit}</b> × {base}<sup>{power}</sup> = {remaining}
										</span>
									</li>
								)}
							</For>
						</ol>
					</>
				);
			}}
		</Conversion>
	);
}
