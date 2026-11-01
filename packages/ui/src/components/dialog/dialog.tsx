import { createEffect, createSignal, type JSX, mergeProps, onCleanup, splitProps } from "solid-js";
import { classnames } from "utils";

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
	const mergedProps = mergeProps({ lightDismiss: true, preventPageScroll: true }, allProps);
	const [ props, rest ] = splitProps(mergedProps, [ "classes", "lightDismiss", "children", "onClose", "open", "preventPageScroll" ]);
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
		if ((event.target as HTMLElement).hasAttribute("data-backdrop") && props.lightDismiss) {
			getRef()?.close();
		}
	};

	createEffect(() => {
		const dialog = getRef();

		if (!dialog) {
			return;
		}

		if (props.open) {
			if (!dialog.open) {
				dialog.showModal();
			}

			if (props.preventPageScroll) {
				const unlock = lockPageScroll();
				unlockScroll = unlock;
				onCleanup(unlock);
			}
		} else if (dialog.open) {
			dialog.close();
		}
	});

	onCleanup(() => {
		disposed = true;
		unlockScroll?.();
		getRef()?.close();
	});

	return (
		<dialog class={classnames(styles.dialog, props.classes?.dialog)} onClose={handleClose} ref={setRef} {...rest}>
			<div class={classnames(styles.backdrop, props.classes?.backdrop)} data-backdrop onClick={handleLightDismiss}>
				{props.children}
			</div>
		</dialog>
	);
}
