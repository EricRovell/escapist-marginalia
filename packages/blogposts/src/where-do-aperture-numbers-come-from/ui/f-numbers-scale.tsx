import { createMemo } from "solid-js";

import { translations } from "../consts";
import { stopRange } from "../lib";
import { FNumbers } from "./f-numbers/f-numbers";
import { Widget } from "./widget/widget";

import type { FNumbersScaleProps } from "../types";

export function FNumbersScale(props: FNumbersScaleProps) {
	const t = () => translations[props.lang ?? "en"];
	const range = createMemo(() => stopRange(props.fstopFrom ?? 0, props.fstopTo ?? 11));

	return (
		<Widget lang={props.lang} title={t().TITLE_F_STOPS} wide>
			<FNumbers
				divisions={1}
				from={range().from}
				label={t().TITLE_F_STOPS}
				lang={props.lang}
				to={range().to}
			/>
		</Widget>
	);
}
