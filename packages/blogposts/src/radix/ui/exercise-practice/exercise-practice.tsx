import { radix } from "@ericrovell/radix";
import { createMemo, createSignal, For, Show } from "solid-js";
import { Button } from "ui";
import { randInt } from "utils/random";

import { DIGITS, translations } from "../../consts";
import { parseNumeral } from "../../lib";
import { Equation } from "../equation/equation";

import type { ExerciseSettings, WidgetProps } from "../../types";

import styles from "./exercise-practice.module.css";

interface ExercisePracticeProps extends WidgetProps {
	onFinish: VoidFunction;
	settings: ExerciseSettings;
}

export function ExercisePractice(props: ExercisePracticeProps) {
	const t = () => translations[props.lang ?? "en"];
	const nextNumber = () => randInt(props.settings.min, props.settings.max);
	const [ number, setNumber ] = createSignal(nextNumber());
	const [ answer, setAnswer ] = createSignal("");
	const [ checked, setChecked ] = createSignal(false);
	const source = createMemo(() => radix(number()).setRadix(props.settings.from));
	const limit = createMemo(() => source().setRadix(props.settings.to).getRanks().length + 5);
	const digits = createMemo(() => DIGITS.slice(0, props.settings.to).split(""));
	const correct = createMemo(() => checked() && parseNumeral(answer(), props.settings.to)?.decimal === number());
	let answerField!: HTMLInputElement;

	function edit(value: string) {
		setChecked(false);
		setAnswer(value);
		answerField.focus({ preventScroll: true });
	}

	function handleKey(event: KeyboardEvent) {
		if (event.altKey || event.ctrlKey || event.metaKey) {
			return;
		}

		const key = event.key.toUpperCase();

		if (event.key === "Backspace") {
			edit(answer().slice(0, -1));
		} else if (event.key === "Delete") {
			edit("");
		} else if (event.key === "Enter" && event.target === answerField && answer()) {
			setChecked(true);
		} else if (digits().includes(key) && answer().length < limit()) {
			edit(answer() + key);
		} else {
			return;
		}

		event.preventDefault();
	}

	return (
		<>
			<Equation
				base={props.settings.to}
				operator={checked() ? correct() ? "=" : "≠" : "→"}
				result={checked() ? answer() : "?"}
				value={source()}
			/>
			<div class={styles.keyboard} onKeyDown={handleKey}>
				<input
					aria-label={t().ANSWER}
					autofocus
					class={styles.answer}
					readonly
					ref={answerField}
					value={answer()}
				/>
				<div class={styles.status} role="status">
					<Show
						fallback={!answer() && t().PLACEHOLDER_NUMERALS}
						when={checked()}
					>
						<span class={correct() ? styles.correct : styles.incorrect}>
							{correct() ? t().CORRECT : t().INCORRECT}
						</span>
					</Show>
				</div>
				<div class={styles.digits}>
					<For each={digits()}>
						{(digit, index) => (
							<Button
								appearance="outline"
								disabled={answer().length >= limit()}
								onClick={() => edit(answer() + digit)}
								title={String(index())}
							>
								{digit}
							</Button>
						)}
					</For>
				</div>
				<div class={styles.actions}>
					<Button
						appearance="ghost"
						disabled={!answer()}
						onClick={() => edit(answer().slice(0, -1))}
					>
						{t().UNDO}
					</Button>
					<Button
						appearance="ghost"
						disabled={!answer()}
						onClick={() => edit("")}
					>
						{t().RESET}
					</Button>
					<Button disabled={!answer()} onClick={() => setChecked(true)}>
						{t().CHECK}
					</Button>
				</div>
			</div>
			<div class={styles.actions}>
				<Button appearance="outline" onClick={props.onFinish}>
					{t().NEW_EXERCISE}
				</Button>
				<Button
					onClick={() => {
						edit("");
						setNumber(nextNumber());
					}}
				>
					{t().ANOTHER_NUMBER}
				</Button>
			</div>
		</>
	);
}
