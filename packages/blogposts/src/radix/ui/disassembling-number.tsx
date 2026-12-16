import { createSignal } from "solid-js";
import { InputToggle } from "ui";

import { translations } from "../consts";
import { Conversion } from "./conversion/conversion";
import { Equation } from "./equation/equation";
import { PlaceValues } from "./place-values/place-values";

import type { WidgetProps } from "../types";

export function DisassemblingNumber(props: WidgetProps) {
	const t = () => translations[props.lang ?? "en"];
	const [ showPower, setShowPower ] = createSignal(false);

	return (
		<Conversion
			controls={
				<InputToggle
					checked={showPower()}
					label={t().POWER}
					onChange={event => setShowPower(event.currentTarget.checked)}
				/>
			}
			initialBase={10}
			initialNumber="1234"
			lang={props.lang}
			title={t().TITLE_DISASSEMBLING_NUMBER}
		>
			{value => (
				<>
					<Equation value={value} />
					<PlaceValues showPower={showPower()} value={value} />
				</>
			)}
		</Conversion>
	);
}
