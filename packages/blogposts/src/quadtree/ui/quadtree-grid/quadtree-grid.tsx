import { Circle, Point, Rectangle } from "quadtree";
import { createMemo, createSignal, For, Show } from "solid-js";
import { clamp } from "utils/math";

import type { QuadTree } from "quadtree";
import type { ParentProps } from "solid-js";

import { GRID_SIZE, POINT_RADIUS, translations } from "../../consts";
import { gridPosition, treeLeaves } from "../../lib";

import type { WidgetProps } from "../../types";

import styles from "./quadtree-grid.module.css";

interface GridProps extends ParentProps<WidgetProps> {
	onAdd?: (point: Point) => void;
	onMove?: (point: Point) => void;
	region?: Circle | Rectangle;
	tree: QuadTree;
}

export function QuadTreeGrid(props: GridProps) {
	const t = () => translations[props.lang ?? "en"];
	const interactive = () => Boolean(props.onAdd ?? props.onMove);
	const leaves = createMemo(() => treeLeaves(props.tree));
	const points = createMemo(() => interactive() ? leaves().flatMap(leaf => leaf.items) : []);
	const matches = createMemo(() => new Set(props.region ? props.tree.query(props.region) : []));
	const [ cursor, setCursor ] = createSignal(new Point(GRID_SIZE / 2, GRID_SIZE / 2));
	const label = () => props.onAdd ? t().ADD_HINT : props.onMove ? t().MOVE_HINT : t().TITLE_DEPTH;

	function handlePointerDown(event: { currentTarget: SVGSVGElement } & PointerEvent) {
		if (!interactive() || event.button !== 0 || !event.isPrimary) {
			return;
		}

		const point = gridPosition(event, event.currentTarget);

		if (props.onMove) {
			event.currentTarget.setPointerCapture(event.pointerId);
			props.onMove(point);
		} else {
			setCursor(point);
			props.onAdd?.(point);
		}
	}

	function handleKey(event: KeyboardEvent) {
		if (event.altKey || event.ctrlKey || event.metaKey) {
			return;
		}

		if (props.onAdd && (event.key === "Enter" || event.key === " ")) {
			event.preventDefault();
			props.onAdd(cursor());

			return;
		}

		const dx = Number(event.key === "ArrowRight") - Number(event.key === "ArrowLeft");
		const dy = Number(event.key === "ArrowDown") - Number(event.key === "ArrowUp");

		if (dx === 0 && dy === 0) {
			return;
		}

		event.preventDefault();
		const region = props.region;
		const origin = region instanceof Rectangle
			? new Point(region.x + region.w / 2, region.y + region.h / 2)
			: region ?? cursor();
		const step = event.shiftKey ? 100 : 20;
		const point = new Point(
			clamp(origin.x + dx * step, 0, GRID_SIZE),
			clamp(origin.y + dy * step, 0, GRID_SIZE)
		);

		if (props.onMove) {
			props.onMove(point);
		} else {
			setCursor(point);
		}
	}

	return (
		<div class={styles.layout}>
			<svg
				aria-label={label()}
				class={[ styles.grid, props.onAdd && styles.insert, props.onMove && styles.query ]}
				onKeyDown={handleKey}
				onPointerDown={handlePointerDown}
				onPointerMove={event => {
					if (props.onMove && event.currentTarget.hasPointerCapture(event.pointerId)) {
						props.onMove(gridPosition(event, event.currentTarget));
					}
				}}
				role={props.onAdd ? "button" : props.onMove ? "group" : "img"}
				tabindex={interactive() ? 0 : undefined}
				viewBox={`0 0 ${GRID_SIZE} ${GRID_SIZE}`}
			>
				<g class={styles.cells}>
					<For each={leaves()}>
						{leaf => <rect
							height={leaf.height}
							width={leaf.width}
							x={leaf.x}
							y={leaf.y}
						/>}
					</For>
				</g>
				<Show when={props.region instanceof Circle && props.region}>
					{circle => <circle
						class={styles.region}
						cx={circle().x}
						cy={circle().y}
						r={circle().r}
					/>}
				</Show>
				<Show when={props.region instanceof Rectangle && props.region}>
					{rect => (
						<rect
							class={styles.region}
							height={rect().h}
							width={rect().w}
							x={rect().x}
							y={rect().y}
						/>
					)}
				</Show>
				<For each={points()}>
					{point => (
						<circle
							class={matches().has(point) ? styles.match : styles.point}
							cx={point.x}
							cy={point.y}
							r={matches().has(point) ? POINT_RADIUS + 4 : POINT_RADIUS}
						/>
					)}
				</For>
				<Show when={props.onAdd && points().length === 0}>
					<text class={styles.prompt} text-anchor="middle" x="50%" y="50%">
						{t().TOUCH_TO_ADD}
					</text>
				</Show>
				<Show when={props.onAdd}>
					<circle
						class={styles.cursor}
						cx={cursor().x}
						cy={cursor().y}
						r="18"
					/>
				</Show>
			</svg>
			<div class={styles.controls}>
				<output class={styles.count}>
					{props.region ? t().MATCHES : props.onAdd ? t().POINTS : t().CELLS}
					<strong>
						{props.region ? `${matches().size} / ${points().length}` : props.onAdd ? points().length : leaves().length}
					</strong>
				</output>
				{props.children}
			</div>
		</div>
	);
}
