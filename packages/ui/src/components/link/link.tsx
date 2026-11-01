import { Button } from "../button/button";

import type { ButtonProps } from "../button/button";

export type LinkProps = Omit<Extract<ButtonProps, { as: "a" }>, "as" | "pending">;

export function Link(props: LinkProps) {
	return (
		<Button
			appearance="text"
			as="a"
			target={props.href?.includes("://") ? "_blank" : undefined}
			{...props}
		/>
	);
}
