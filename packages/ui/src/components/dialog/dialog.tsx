import { createEffect, createSignal, merge, omit, onCleanup } from "solid-js";

import type { JSX } from "@solidjs/web";

import { lockPageScroll } from "./dialog.helpers";

import type { Classes } from "../../types";

import styles from "./dialog.module.css";

export interface DialogProps extends Omit<JSX.DialogHtmlAttributes<HTMLDialogElement>, "class"> {
	classes?: Classes<"backdrop" | "dialog">;
	lightDismiss?: boolean;
	onClose?: () => void;
	preventPageScroll?: boolean;
}

export function Dialog(allProps: DialogProps) {
	const props = merge({
		lightDismiss: true,
		preventPageScroll: true
	}, allProps);

	const rest = omit(props, "classes", "lightDismiss", "children", "onClose", "open", "preventPageScroll");

	const [ getRef, setRef ] = createSignal<HTMLDialogElement>();
	let unlockScroll: undefined | VoidFunction;
	let disposed = false;

	const handleClose = () => {
		unlockScroll?.();
		unlockScroll = undefined;

		if (!disposed) {
			props.onClose?.();
		}
	};

	const handleLightDismiss = (event: MouseEvent) => {
		if (event.target instanceof Element && event.target.hasAttribute("data-backdrop") && props.lightDismiss) {
			getRef()?.close();
		}
	};

	createEffect(() => ({
		dialog: getRef(),
		open: props.open,
		preventScroll: props.preventPageScroll
	}), ({ dialog, open, preventScroll }) => {

		if (!dialog) {
			return;
		}

		if (open === "" || open === true) {
			if (!dialog.open) {
				dialog.showModal();
			}

			if (preventScroll) {
				const unlock = lockPageScroll();
				unlockScroll = unlock;

				return unlock;
			}
		} else if (dialog.open) {
			dialog.close();
		}

		return undefined;
	});

	onCleanup(() => {
		disposed = true;
		unlockScroll?.();
		const dialog = getRef();

		if (dialog?.open) {
			dialog.close();
		}
	});

	return (
		<dialog
			class={[ styles.dialog, props.classes?.dialog ]}
			onClose={handleClose}
			ref={setRef}
			{...rest}
		>
			<div
				class={[ styles.backdrop, props.classes?.backdrop ]}
				data-backdrop
				onClick={handleLightDismiss}
			>
				{props.children}
			</div>
		</dialog>
	);
}
