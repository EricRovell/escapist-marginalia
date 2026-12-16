import { createMemo, createSignal, For } from "solid-js";
import { Button } from "ui";
import { range } from "utils/math";

import { Widget } from "../../../shared";
import { translations } from "../../consts";
import { formatSet, restrictionSubsets } from "../../lib";
import { ChaosGame } from "../chaos-game/chaos-game";
import { PolygonControls } from "../polygon-controls/polygon-controls";

import type { WidgetProps } from "../../types";

import styles from "./restriction-subsets.module.css";

const PER_PAGE = 8;

export function RestrictionSubsets(props: WidgetProps) {
	const t = () => translations[props.lang ?? "en"];
	const [ sides, setSides ] = createSignal(4);
	const [ page, setPage ] = createSignal(1);
	const choices = createMemo(() => restrictionSubsets(sides()));
	const pages = () => Math.ceil(choices().length / PER_PAGE);
	const shown = createMemo(() => choices().slice((page() - 1) * PER_PAGE, page() * PER_PAGE));

	function changePolygon(value: number) {
		setSides(value);
		setPage(1);
	}

	return (
		<Widget lang={props.lang} title={t().TITLE_SUBSETS} wide>
			<div class={styles.gallery}>
				<For each={shown()}>
					{values => (
						<ChaosGame
							caption={formatSet(values)}
							lang={props.lang}
							options={{
								point_scale: values.length === 1 ? 2 : 0.75,
								points_limit: 4500,
								polygon_sides: sides(),
								polygon_visible: false,
								restrictions: [ {
									index: -1,
									values
								} ]
							}}
						/>
					)}
				</For>
			</div>
			<PolygonControls
				lang={props.lang}
				onChange={changePolygon}
				sides={sides()}
			>
				<div class={styles.pagination}>
					<Button
						appearance="outline"
						aria-label={t().PREVIOUS}
						disabled={page() === 1}
						onClick={() => setPage(current => current - 1)}
					>
						←
					</Button>
					<label>
						{t().PAGE}
						<select
							onChange={event => setPage(Number(event.currentTarget.value))}
							value={page()}
						>
							<For each={Array.from(range(1, pages() + 1))}>
								{number => <option value={number}>{number}</option>}
							</For>
						</select>
						/ {pages()}
					</label>
					<Button
						appearance="outline"
						aria-label={t().NEXT}
						disabled={page() === pages()}
						onClick={() => setPage(current => current + 1)}
					>
						→
					</Button>
				</div>
			</PolygonControls>
		</Widget>
	);
}
