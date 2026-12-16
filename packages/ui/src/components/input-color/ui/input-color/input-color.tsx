import { createSignal, createUniqueId, Show } from "solid-js";

import { Button } from "../../../button/button";
import { translations } from "../../consts";
import { toColorString } from "../../lib";
import { createColorPicker } from "../../model";
import { ColorArea } from "../color-area/color-area";
import { ColorPreview } from "../color-preview/color-preview";
import { ColorSlider } from "../color-slider/color-slider";
import { InputColorSwatch } from "../input-color-swatch/input-color-swatch";

import type { InputColorProps } from "../../types";

import styles from "./input-color.module.css";

export function InputColor(props: InputColorProps) {
	const pickerID = createUniqueId();
	const [ picker, setPicker ] = createSignal<HTMLFieldSetElement>();
	const { commit, current, draft, reset, update } = createColorPicker(props);
	const labels = () => translations[props.lang ?? "en"];

	function select() {
		commit();
		picker()?.hidePopover();
	}

	return (
		<>
			<InputColorSwatch
				classes={props.classes}
				color={current()}
				disabled={props.disabled}
				label={props.label}
				pickerID={pickerID}
			/>
			<fieldset
				aria-label={labels().HEADER}
				class={styles.picker}
				id={pickerID}
				onBeforeToggle={event => {
					if (event.newState === "open") {
						reset();
					}
				}}
				onKeyDown={event => {
					if (event.key === "Enter" && !event.isComposing && !(event.target instanceof HTMLButtonElement)) {
						event.preventDefault();
						select();
					}
				}}
				popover="auto"
				ref={setPicker}
				style={{
					"--color": toColorString(draft()),
					"--hue": `hsl(${draft().h}deg 100% 50%)`,
					"--solid-color": toColorString(draft(), true)
				}}
			>
				<header class={styles["picker-header"]}>
					{labels().HEADER}
					<ColorPreview
						current={toColorString(current())}
						draft={toColorString(draft())}
						labels={labels()}
					/>
				</header>
				<ColorArea color={draft()} labels={labels()} onChange={update} />
				<ColorSlider
					kind="hue"
					label={labels().HUE}
					onChange={h => update({ h })}
					value={draft().h}
				/>
				<Show when={!props.opaque}>
					<ColorSlider
						kind="opacity"
						label={labels().OPACITY}
						onChange={o => update({ o })}
						value={draft().o}
					/>
				</Show>
				<footer class={styles["picker-footer"]}>
					<Button onClick={select} wide>
						{labels().SELECT}
					</Button>
					<Button
						appearance="outline"
						onClick={() => picker()?.hidePopover()}
						wide
					>
						{labels().CANCEL}
					</Button>
				</footer>
			</fieldset>
		</>
	);
}
