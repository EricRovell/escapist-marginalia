import { For } from "solid-js";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

import { IconPlay } from "../icon";
import { Button } from "./button";

import styles from "../../stories.module.css";

const appearances = [ "fill", "outline", "ghost", "text" ] as const;
const variants = [ "accent", "neutral", "info", "success", "warning", "danger" ] as const;

const meta = {
	args: {
		appearance: "fill",
		children: "Run sketch",
		disabled: false,
		icon: false,
		pending: false,
		variant: "accent",
		wide: false
	},
	argTypes: {
		appearance: {
			control: "select",
			options: appearances
		},
		children: { control: "text" },
		disabled: { control: "boolean" },
		icon: { control: "boolean" },
		pending: { control: "boolean" },
		variant: {
			control: "select",
			options: variants
		},
		wide: { control: "boolean" }
	},
	component: Button,
	parameters: { docs: { description: { component: "Shared button with semantic variants, four appearances, icon sizing, and a pending shimmer that preserves the label and icon. Pending sets aria-busy and respects reduced motion. Use as=\"a\" with href to render a link. Native buttons default to type=\"button\"; disable pending actions explicitly with disabled." } } },
	tags: [ "autodocs" ],
	title: "Shared UI/Button"
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AsLink: Story = {
	args: { children: "Explore sketches" },
	parameters: { controls: { exclude: [ "disabled" ] } },
	render: args => (
		<Button
			appearance={args.appearance}
			as="a"
			href="#sketches"
			icon={args.icon}
			pending={args.pending}
			variant={args.variant}
			wide={args.wide}
		>
			{args.children}
		</Button>
	)
};

export const AppearancesAndVariants: Story = {
	parameters: { controls: { exclude: [ "appearance", "children", "variant" ] } },
	render: args => (
		<div class={styles.matrix}>
			<For each={appearances}>{appearance => (
				<section class={styles.stack}>
					<h3>{appearance}</h3>
					<div class={styles.row}>
						<For each={variants}>
							{variant => <Button {...args} appearance={appearance} variant={variant}>
								{variant}
							</Button>}
						</For>
					</div>
				</section>
			)}</For>
		</div>
	)
};

export const Disabled: Story = { args: { disabled: true } };

export const Pending: Story = { args: {
	children: "Saving sketch",
	disabled: true,
	pending: true
} };

export const PendingAppearances: Story = {
	args: { ...Pending.args },
	parameters: { controls: { exclude: [ "appearance" ] } },
	render: args => (
		<div class={styles.row}>
			<For each={appearances}>
				{appearance => <Button {...args} appearance={appearance}>
					{args.children}
				</Button>}
			</For>
		</div>
	)
};

export const Wide: Story = {
	args: { wide: true },
	render: args => <div class={styles.field}><Button {...args} /></div>
};

export const WithIcon: Story = {
	render: args => <Button {...args}><IconPlay />{args.children}</Button>
};

export const PendingWithIcon: Story = {
	...WithIcon,
	args: { ...Pending.args }
};

export const Alignment: Story = {
	render: args => (
		<div class={styles.row}>
			<Button {...args} />
			<Button
				appearance={args.appearance}
				as="a"
				href="#sketches"
				pending={args.pending}
				variant={args.variant}
				wide={args.wide}
			>
				{args.children}
			</Button>
			<Button {...args}><IconPlay />{args.children}</Button>
		</div>
	)
};

export const IconOnly: Story = {
	args: { icon: true },
	parameters: { controls: { exclude: [ "appearance", "children", "icon", "variant", "wide" ] } },
	render: args => (
		<div class={styles.matrix}>
			<For each={appearances}>{appearance => (
				<section class={styles.stack}>
					<h3>{appearance}</h3>
					<div class={styles.row}>
						<For each={variants}>{variant => (
							<figure class={styles.icon}>
								<Button
									{...args}
									appearance={appearance}
									aria-label={`Run sketch (${variant}, ${appearance})`}
									icon
									variant={variant}
								>
									<IconPlay />
								</Button>
								<figcaption class={styles.caption}>{variant}</figcaption>
							</figure>
						)}</For>
					</div>
				</section>
			)}</For>
		</div>
	)
};
