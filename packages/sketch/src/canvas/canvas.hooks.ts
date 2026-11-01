import { createEffect, onCleanup } from "solid-js";

import type { Accessor } from "solid-js";

type ResizeHandler = ({ height, width }: { height: number; width: number, }) => void;

export function useResizeObserver(ref: Accessor<HTMLElement | undefined>, handler: ResizeHandler) {
	createEffect(() => {
		const element = ref();

		if (!element) {
			return;
		}

		const observer = new ResizeObserver(entries => {
			for (const entry of entries) {
				handler({ height: entry.contentRect.height, width: entry.contentRect.width });
			}
		});

		observer.observe(element);

		onCleanup(() => observer.disconnect());
	});
}

export function useIntersectionObserver(ref: Accessor<HTMLElement | undefined>, handler: (entry: IntersectionObserverEntry) => void, options: IntersectionObserverInit = {}) {
	createEffect(() => {
		const element = ref();

		if (!element) {
			return;
		}

		const observer = new IntersectionObserver(entries => {
			for (const entry of entries) {
				handler(entry);
			}
		}, options);

		observer.observe(element);

		onCleanup(() => observer.disconnect());
	});
}
