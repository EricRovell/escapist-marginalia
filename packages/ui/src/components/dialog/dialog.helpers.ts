let locks = 0;
let previousStyle: null | string = null;
let previouslyLocked = false;
let scrollY = 0;

export function lockPageScroll(): VoidFunction {
	if (typeof window === "undefined") {
		return () => undefined;
	}

	const body = document.body;

	if (locks++ === 0) {
		previousStyle = body.getAttribute("style");
		previouslyLocked = body.hasAttribute("data-locked");
		scrollY = window.scrollY;
		body.setAttribute("data-locked", "");
		body.style.top = `-${scrollY}px`;
		body.style.position = "fixed";
		body.style.overflowY = "scroll";
		body.style.overscrollBehavior = "none";
	}

	let released = false;

	return () => {
		if (released) {
			return;
		}

		released = true;

		if (--locks > 0) {
			return;
		}

		if (previousStyle === null) {
			body.removeAttribute("style");
		} else {
			body.setAttribute("style", previousStyle);
		}

		if (!previouslyLocked) {
			body.removeAttribute("data-locked");
		}

		window.scrollTo({
			behavior: "instant",
			top: scrollY
		});
	};
}
