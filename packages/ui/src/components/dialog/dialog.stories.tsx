import { createUniqueId } from "solid-js";
import { useArgs } from "storybook/preview-api";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

import { Button } from "../button/button";
import { Dialog } from "./dialog";

import type { DialogProps } from "./dialog";

import styles from "../../stories.module.css";

const meta = {
	args: {
		lightDismiss: true,
		open: false,
		preventPageScroll: true
	},
	argTypes: {
		lightDismiss: { control: "boolean" },
		open: { control: "boolean" },
		preventPageScroll: { control: "boolean" }
	},
	component: Dialog,
	parameters: { docs: { description: { component: "A controlled native modal dialog. Open it with the trigger or Controls, then close with the button, Escape, or the backdrop. Content supplies its own panel styling." } } },
	render: args => {
		const [ , updateArgs ] = useArgs<DialogProps>();
		const titleId = createUniqueId();

		return (
			<div class={styles.stack}>
				<Button onClick={() => updateArgs({ open: true })}>
					Open dialog
				</Button>
				<p class={styles.caption}>
					Light dismiss: {args.lightDismiss ? "enabled" : "disabled"}. Page scroll lock: {args.preventPageScroll ? "enabled" : "disabled"}.
				</p>
				<Dialog
					{...args}
					aria-labelledby={titleId}
					onClose={() => updateArgs({ open: false })}
				>
					<section class={styles.card}>
						<h2 id={titleId}>Sketch settings</h2>
						<p>
							Adjust the dialog controls, or close this panel to return to the playground.
						</p>
						<Button onClick={() => updateArgs({ open: false })}>
							Close dialog
						</Button>
					</section>
				</Dialog>
			</div>
		);
	},
	tags: [ "autodocs" ],
	title: "Shared UI/Dialog"
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithoutLightDismiss: Story = { args: { lightDismiss: false } };

export const WithoutScrollLock: Story = { args: { preventPageScroll: false } };
