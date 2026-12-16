import { createMemo, createSignal, Show } from "solid-js";
import { Input } from "ui";

import type { Radix } from "@ericrovell/radix";
import type { JSX } from "@solidjs/web";

import { Widget } from "../../../shared";
import { DIGITS, translations } from "../../consts";
import { parseNumeral } from "../../lib";

import type { WidgetProps } from "../../types";

import styles from "./conversion.module.css";

interface ConversionProps extends WidgetProps {
	children: (value: Radix) => JSX.Element;
	controls?: JSX.Element;
	initialBase: number;
	initialNumber: string;
	title: string;
	toDecimal?: boolean;
}

export function Conversion(props: ConversionProps) {
	const t = () => translations[props.lang ?? "en"];
	const [ number, setNumber ] = createSignal(() => props.initialNumber);
	const [ base, setBase ] = createSignal(() => props.initialBase);
	const maxBase = () => props.toDecimal ? DIGITS.length : 64;
	const validBase = () => Number.isInteger(base()) && base() >= 2 && base() <= maxBase();

	const value = createMemo(() => {
		if (!validBase()) {
			return;
		}

		const input = parseNumeral(number(), props.toDecimal ? base() : 10);

		if (!input || input.decimal > 100000) {
			return;
		}

		return props.toDecimal ? input : input.setRadix(base());
	});

	return (
		<Widget lang={props.lang} level={4} title={props.title}>
			<div class={styles.controls}>
				<Input
					aria-invalid={validBase() && !value() ? "true" : undefined}
					error={validBase() && !value()}
					inputmode={props.toDecimal && base() > 10 ? "text" : "numeric"}
					label={t().NUMBER}
					maxlength={32}
					onInput={event => setNumber(event.currentTarget.value)}
					spellcheck="false"
					value={number()}
				/>
				<Input
					aria-invalid={validBase() ? undefined : "true"}
					error={!validBase()}
					label={t().RADIX}
					max={maxBase()}
					min={2}
					onInput={event => setBase(event.currentTarget.valueAsNumber)}
					type="number"
					value={Number.isNaN(base()) ? "" : base()}
				/>
				{props.controls}
			</div>
			<Show
				fallback={
					<span class={styles.error} role="alert">
						{validBase() ? t().MESSAGE_INVALID_NUMBER : `${t().MESSAGE_INVALID_RADIX} ${maxBase()}.`}
					</span>
				}
				keyed
				when={value()}
			>
				{value => props.children(value)}
			</Show>
		</Widget>
	);
}
