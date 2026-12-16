import { Chaos, createPolygon } from "chaos-game";
import { createMemo, createSignal, For, Show } from "solid-js";
import { Button, InputToggle } from "ui";

import type { Move } from "chaos-game";

import { Widget } from "../../../shared";
import { translations } from "../../consts";
import { formatPoints } from "../../lib";

import type { WidgetProps } from "../../types";

import styles from "./chaos-game-rules.module.css";

const LIMIT = 3000;
const triangle = createPolygon(3, 175, { y: 44 });

export function ChaosGameRules(props: WidgetProps) {
	const t = () => translations[props.lang ?? "en"];
	const [ showPaths, setShowPaths ] = createSignal(true);
	const [ showPoints, setShowPoints ] = createSignal(true);
	const [ moves, setMoves ] = createSignal<Move[]>([]);
	const positions = createMemo(() => moves().map(move => move.position));
	const previous = () => positions().at(-2) ?? {
		x: 0,
		y: 0
	};
	let game = new Chaos(triangle);

	function advance(count: number) {
		const next = game.moves(Math.min(count, LIMIT - game.counter));
		setMoves(current => [ ...current, ...next ]);
	}

	function reset() {
		game = new Chaos(triangle);
		setMoves([]);
	}

	return (
		<Widget lang={props.lang} title={t().TITLE_RULES}>
			<output class={styles.count}>
				{t().STEP_COUNT} <strong>{moves().length}</strong>
			</output>
			<svg
				aria-label={t().TITLE_RULES}
				class={styles.triangle}
				role="img"
				viewBox="-180 -160 360 320"
			>
				<polygon points={formatPoints(triangle.vertices)} />
				<For each={triangle.vertices}>
					{({ x, y }, index) => <text x={x * 1.1} y={y * 1.12}>{index() + 1}</text>}
				</For>
				<Show when={showPaths() && moves().at(-1)}>
					{last => (
						<g class={styles.path}>
							<polyline points={`0,0 ${formatPoints(positions())}`} />
							<line
								x1={previous().x}
								x2={last().position.x}
								y1={previous().y}
								y2={last().position.y}
							/>
							<line
								stroke-dasharray="3 3"
								x1={last().position.x}
								x2={last().verticeCoords.x}
								y1={last().position.y}
								y2={last().verticeCoords.y}
							/>
							<circle
								cx={last().verticeCoords.x}
								cy={last().verticeCoords.y}
								r="3"
							/>
						</g>
					)}
				</Show>
				<Show when={showPoints()}>
					<For each={positions()}>
						{point => <circle cx={point.x} cy={point.y} r="1.25" />}
					</For>
				</Show>
			</svg>
			<div class={styles.row}>
				<InputToggle
					checked={showPaths()}
					label={t().SHOW_PATHS}
					onChange={event => setShowPaths(event.currentTarget.checked)}
				/>
				<InputToggle
					checked={showPoints()}
					label={t().SHOW_POINTS}
					onChange={event => setShowPoints(event.currentTarget.checked)}
				/>
			</div>
			<div class={styles.row}>
				<Button
					disabled={moves().length >= LIMIT}
					onClick={() => advance(1)}
				>
					{t().MAKE_MOVE}
				</Button>
				<Button
					disabled={moves().length >= LIMIT}
					onClick={() => advance(100)}
				>
					{t().MAKE_MOVE_100}
				</Button>
				<Button
					appearance="outline"
					disabled={!moves().length}
					onClick={reset}
				>
					{t().RESET}
				</Button>
			</div>
		</Widget>
	);
}
