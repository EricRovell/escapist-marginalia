import { Point } from "quadtree";
import { createMemo, createSignal, Show } from "solid-js";
import { Button, InputRange } from "ui";
import { createRandom } from "utils/random";

import { Widget } from "../../../shared";
import { GRID_SIZE, translations } from "../../consts";
import { createTree, queryRegion, randomPoints } from "../../lib";
import { QuadTreeGrid } from "../quadtree-grid/quadtree-grid";

import type { WidgetProps } from "../../types";

import styles from "./quadtree-query.module.css";

export function QuadTreeQuery(props: WidgetProps) {
	const t = () => translations[props.lang ?? "en"];
	// Seed only the initial distribution so the server and client render the same points.
	const [ tree, setTree ] = createSignal(createTree(randomPoints(createRandom(2))));
	const [ center, setCenter ] = createSignal(new Point(GRID_SIZE / 2, GRID_SIZE / 2));
	const [ rectangle, setRectangle ] = createSignal(false);
	const [ radius, setRadius ] = createSignal(150);
	const [ width, setWidth ] = createSignal(300);
	const [ height, setHeight ] = createSignal(200);
	const region = createMemo(() => queryRegion(center(), rectangle()
		? {
			height: height(),
			width: width()
		}
		: { radius: radius() }));

	return (
		<Widget lang={props.lang} title={t().TITLE_QUERY}>
			<QuadTreeGrid
				lang={props.lang}
				onMove={setCenter}
				region={region()}
				tree={tree()}
			>
				<label class={styles.shape}>
					{t().BOUNDARY}
					<select
						name="quadtree-boundary-shape"
						onChange={event => setRectangle(event.currentTarget.value === "rect")}
						value={rectangle() ? "rect" : "circle"}
					>
						<option value="circle">{t().CIRCLE}</option>
						<option value="rect">{t().RECT}</option>
					</select>
				</label>
				<Show
					fallback={
						<InputRange
							label={t().RADIUS}
							max={500}
							min={50}
							onInput={event => setRadius(event.currentTarget.valueAsNumber)}
							output
							step={1}
							value={radius()}
						/>
					}
					when={rectangle()}
				>
					<InputRange
						label={t().WIDTH}
						max={500}
						min={50}
						onInput={event => setWidth(event.currentTarget.valueAsNumber)}
						output
						step={1}
						value={width()}
					/>
					<InputRange
						label={t().HEIGHT}
						max={500}
						min={50}
						onInput={event => setHeight(event.currentTarget.valueAsNumber)}
						output
						step={1}
						value={height()}
					/>
				</Show>
				<Button onClick={() => setTree(createTree(randomPoints()))} wide>
					{t().ADD_100}
				</Button>
			</QuadTreeGrid>
		</Widget>
	);
}
