import { createSignal, Show } from "solid-js";
import { Button, Input } from "ui";

import { DIGITS, translations } from "../../consts";

import type { ExerciseSettings, WidgetProps } from "../../types";

import styles from "./exercise-setup.module.css";

interface ExerciseSetupProps extends WidgetProps {
	onBegin: (settings: ExerciseSettings) => void;
}

export function ExerciseSetup(props: ExerciseSetupProps) {
	const t = () => translations[props.lang ?? "en"];
	const [ invalidRange, setInvalidRange ] = createSignal(false);

	function begin(form: HTMLFormElement) {
		const data = new FormData(form);
		const min = Number(data.get("min"));
		const max = Number(data.get("max"));

		if (min > max) {
			setInvalidRange(true);

			return;
		}

		props.onBegin({
			from: Number(data.get("from")),
			max,
			min,
			to: Number(data.get("to"))
		});
	}

	return (
		<form
			class={styles.setup}
			onInput={() => setInvalidRange(false)}
			onSubmit={event => {
				event.preventDefault();
				begin(event.currentTarget);
			}}
		>
			<h4>{t().SETUP}</h4>
			<Input
				label={t().NUMBER_MIN}
				max={999999}
				min={1}
				name="min"
				required
				type="number"
				value={16}
			/>
			<Input
				label={t().NUMBER_MAX}
				max={1000000}
				min={2}
				name="max"
				required
				type="number"
				value={255}
			/>
			<Input
				label={t().RADIX_FROM}
				max={DIGITS.length}
				min={2}
				name="from"
				required
				type="number"
				value={10}
			/>
			<Input
				label={t().RADIX_TO}
				max={DIGITS.length}
				min={2}
				name="to"
				required
				type="number"
				value={2}
			/>
			<Show when={invalidRange()}>
				<span role="alert">{t().MESSAGE_INVALID_RANGE}</span>
			</Show>
			<Button type="submit" wide>{t().BEGIN}</Button>
		</form>
	);
}
