import { createSignal, onSettled } from "solid-js";

export function useDocumentVisibility() {
	const [ visible, setVisible ] = createSignal(true);

	function updateVisibility() {
		setVisible(document.visibilityState !== "hidden");
	}

	onSettled(() => {
		updateVisibility();
		document.addEventListener("visibilitychange", updateVisibility);

		return () => document.removeEventListener("visibilitychange", updateVisibility);
	});

	return visible;
}
