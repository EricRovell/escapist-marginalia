import { createSignal, createUniqueId, For } from "solid-js";

import { APERTURES, translations } from "../../consts";
import { bladeAngle } from "../../lib";
import { Iris } from "../iris/iris";
import { Widget } from "../widget/widget";

import type { WidgetProps } from "../../types";

import styles from "./diaphragm-f-number.module.css";

export function DiaphragmFNumber(props: WidgetProps) {
	const t = () => translations[props.lang ?? "en"];
	const [ stop, setStop ] = createSignal(0);
	const name = createUniqueId();

	return (
		<Widget lang={props.lang} title={t().TITLE_DIAPHRAGM_F_STOP}>
			<Iris
				angle={bladeAngle(stop())}
				animate
				label={`${t().APERTURE_NUMBER} f/${APERTURES[stop()]}`}
			/>
			<fieldset class={styles.apertures}>
				<legend>{t().APERTURE_NUMBER}</legend>
				<For each={APERTURES}>
					{(value, index) => (
						<label>
							<input
								checked={index() === stop()}
								name={name}
								onChange={() => setStop(index())}
								type="radio"
								value={value}
							/>
							<span>f/{value}</span>
						</label>
					)}
				</For>
			</fieldset>
		</Widget>
	);
}
