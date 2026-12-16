// @vitest-environment jsdom

import { createRoot, flush } from "solid-js";
import { afterEach, expect, test, vi } from "vitest";

import { useDocumentVisibility } from "./use-document-visibility";

afterEach(() => {
	vi.restoreAllMocks();
});

test("reads the initial visibility and stops listening when its owner is disposed", () => {
	const visibility = vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
	const { dispose, visible } = createRoot(dispose => ({
		dispose,
		visible: useDocumentVisibility()
	}));

	try {
		flush();
		expect(visible()).toBe(false);

		visibility.mockReturnValue("visible");
		document.dispatchEvent(new Event("visibilitychange"));
		flush();
		expect(visible()).toBe(true);
	} finally {
		dispose();
	}

	visibility.mockClear();
	document.dispatchEvent(new Event("visibilitychange"));
	expect(visibility).not.toHaveBeenCalled();
});
