import { translations } from "../consts";
import { Conversion } from "./conversion/conversion";
import { Equation } from "./equation/equation";
import { PlaceValues } from "./place-values/place-values";

import type { WidgetProps } from "../types";

export function NumberIntoDecimal(props: WidgetProps) {
	const t = () => translations[props.lang ?? "en"];

	return (
		<Conversion
			initialBase={2}
			initialNumber="10010"
			lang={props.lang}
			title={t().TITLE_NUMBER_INTO_DECIMAL}
			toDecimal
		>
			{value => (
				<>
					<Equation base={10} result={value.decimal} value={value} />
					<PlaceValues showPower showZeros value={value} />
				</>
			)}
		</Conversion>
	);
}
