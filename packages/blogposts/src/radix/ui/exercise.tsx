import { createSignal, Show } from "solid-js";

import { Widget } from "../../shared";
import { translations } from "../consts";
import { ExercisePractice } from "./exercise-practice/exercise-practice";
import { ExerciseSetup } from "./exercise-setup/exercise-setup";

import type { ExerciseSettings, WidgetProps } from "../types";

export function Exercise(props: WidgetProps) {
	const t = () => translations[props.lang ?? "en"];
	const [ settings, setSettings ] = createSignal<ExerciseSettings>();

	return (
		<Widget lang={props.lang} title={t().TITLE_EXERCISE}>
			<Show
				fallback={<ExerciseSetup lang={props.lang} onBegin={setSettings} />}
				keyed
				when={settings()}
			>
				{options => (
					<ExercisePractice
						lang={props.lang}
						onFinish={() => setSettings(undefined)}
						settings={options}
					/>
				)}
			</Show>
		</Widget>
	);
}
