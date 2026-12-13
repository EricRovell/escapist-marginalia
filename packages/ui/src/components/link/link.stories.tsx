import { For } from "solid-js";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

import { IconGithub } from "../icon";
import { Link } from "./link";

import styles from "../../stories.module.css";

const appearances = [ "text", "fill", "outline", "ghost" ] as const;
const variants = [ "accent", "neutral", "info", "success", "warning", "danger" ] as const;

const meta = {
	args: {
		appearance: "text",
		children: "Explore sketches",
		href: "#sketches",
		icon: false,
		variant: "accent",
		wide: false
	},
	argTypes: {
		appearance: {
			control: "select",
			options: appearances
		},
		children: { control: "text" },
		href: { control: "text" },
		icon: { control: "boolean" },
		variant: {
			control: "select",
			options: variants
		},
		wide: { control: "boolean" }
	},
	component: Link,
	parameters: { docs: { description: { component: "A convenience wrapper around Button as=\"a\", defaulting to the text appearance. Absolute URLs open in a new tab unless target is explicitly provided." } } },
	tags: [ "autodocs" ],
	title: "Shared UI/Link"
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AppearancesAndVariants: Story = {
	parameters: { controls: { exclude: [ "appearance", "children", "variant" ] } },
	render: args => (
		<div class={styles.matrix}>
			<For each={appearances}>{appearance => (
				<section class={styles.stack}>
					<h3>{appearance}</h3>
					<div class={styles.row}>
						<For each={variants}>
							{variant => <Link {...args} appearance={appearance} variant={variant}>
								{variant}
							</Link>}
						</For>
					</div>
				</section>
			)}</For>
		</div>
	)
};

export const External: Story = {
	args: {
		children: "View source on GitHub",
		href: "https://github.com/ericrovell/escapist-marginalia"
	}
};

export const ExplicitTarget: Story = {
	args: {
		...External.args,
		target: "_self"
	}
};

export const WithIcon: Story = {
	args: {
		...External.args,
		appearance: "outline"
	},
	render: args => <Link {...args}><IconGithub />{args.children}</Link>
};

export const Wide: Story = {
	args: {
		appearance: "fill",
		wide: true
	},
	render: args => <div class={styles.field}><Link {...args} /></div>
};
