import { createMemo, createSignal } from "solid-js";
import { InputRange } from "ui";
import { clamp } from "utils/math";

import { Widget } from "../../shared";
import { MAX_DEPTH, translations } from "../consts";
import { depthTree } from "../lib";
import { QuadTreeGrid } from "./quadtree-grid/quadtree-grid";

import type { QuadTreeDepthProps } from "../types";

export function QuadTreeDepth(props: QuadTreeDepthProps) {
	const t = () => translations[props.lang ?? "en"];
	const [ depth, setDepth ] = createSignal(() => clamp(Math.round(props.depth ?? 1), 1, MAX_DEPTH));
	const tree = createMemo(() => depthTree(depth()));

	return (
		<Widget lang={props.lang} title={t().TITLE_DEPTH}>
			<QuadTreeGrid lang={props.lang} tree={tree()}>
				<InputRange
					label={t().DEPTH}
					max={MAX_DEPTH}
					min={1}
					onInput={event => setDepth(event.currentTarget.valueAsNumber)}
					output
					step={1}
					value={depth()}
				/>
			</QuadTreeGrid>
		</Widget>
	);
}
