import { createMemo, createSignal } from "solid-js";
import { Button } from "ui";

import type { Point } from "quadtree";

import { Widget } from "../../shared";
import { POINT_LIMIT, translations } from "../consts";
import { createTree, randomPoints } from "../lib";
import { QuadTreeGrid } from "./quadtree-grid/quadtree-grid";

import type { WidgetProps } from "../types";

export function QuadTreeViz(props: WidgetProps) {
	const t = () => translations[props.lang ?? "en"];
	const [ points, setPoints ] = createSignal<Point[]>([]);
	const tree = createMemo(() => createTree(points()));

	function addPoint(point: Point) {
		setPoints(previous => [ ...previous, point ].slice(-POINT_LIMIT));
	}

	return (
		<Widget lang={props.lang} title={t().TITLE_VIZ}>
			<QuadTreeGrid lang={props.lang} onAdd={addPoint} tree={tree()}>
				<Button onClick={() => setPoints(randomPoints())} wide>
					{t().ADD_100}
				</Button>
				<Button
					appearance="outline"
					disabled={!points().length}
					onClick={() => setPoints([])}
					wide
				>
					{t().RESET}
				</Button>
			</QuadTreeGrid>
		</Widget>
	);
}
