import { splitProps } from "solid-js";
import { Button, Dialog, type DialogProps } from "ui";
import { IconCancel } from "ui/icons";

import styles from "./modal-fullscreen.module.css";

export function ModalFullscreen(allprops: DialogProps) {
	const [ props, rest ] = splitProps(allprops, [ "children" ]);

	return (
		<Dialog {...rest}>
			<div class={styles.wrapper}>
				{props.children}
				<Button
					appearance="fill"
					aria-label="Close fullscreen"
					class={styles.close}
					icon
					onClick={rest.onClose}
					title="Close fullscreen"
					variant="neutral"
				>
					<IconCancel />
				</Button>
			</div>
		</Dialog>
	);
}
