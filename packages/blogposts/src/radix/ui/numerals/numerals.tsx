import { For } from "solid-js";

import { NUMERALS, translations } from "../../consts";

import type { NumeralsProps } from "../../types";

import styles from "./numerals.module.css";

export function Numerals(props: NumeralsProps) {
	const lang = () => props.lang ?? "en";

	return (
		<ol
			aria-label={translations[lang()][props.system]}
			class={styles.numerals}
			lang={lang()}
		>
			<For each={NUMERALS[props.system]}>
				{(code, index) => (
					<li>
						<span>{String.fromCodePoint(code)}</span>
						{props.system === "cuneiform-zero" ? 0 : 10 ** index()}
					</li>
				)}
			</For>
		</ol>
	);
}
