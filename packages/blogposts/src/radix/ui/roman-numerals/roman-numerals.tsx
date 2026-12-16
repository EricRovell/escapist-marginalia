import { createSignal, Show } from "solid-js";
import { Input } from "ui";

import { Widget } from "../../../shared";
import { translations } from "../../consts";
import { toRoman } from "../../lib";

import type { WidgetProps } from "../../types";

import styles from "./roman-numerals.module.css";

export function RomanNumerals(props: WidgetProps) {
	const t = () => translations[props.lang ?? "en"];
	const [ number, setNumber ] = createSignal("0");
	const [ edited, setEdited ] = createSignal(false);
	const roman = () => toRoman(Number(number()));
	const invalid = () => edited() && !roman();

	return (
		<Widget
			lang={props.lang}
			level={4}
			title={t().TITLE_ROMAN_NUMERALS}
		>
			<output class={styles.roman}>{roman() || "N"}</output>
			<Input
				aria-invalid={invalid() ? "true" : undefined}
				classes={{ root: styles.input }}
				error={invalid()}
				label={t().ARABIC}
				max={3999}
				min={1}
				onInput={event => {
					setEdited(true);
					setNumber(event.currentTarget.value);
				}}
				type="number"
				value={number()}
			/>
			<Show when={invalid()}>
				<span role="alert">{t().MESSAGE_INVALID_ROMAN_VALUE}</span>
			</Show>
		</Widget>
	);
}
