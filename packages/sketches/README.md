# Sketches

Interactive SolidJS sketches shared by the site and Storybook. Each sketch lives in `packages/sketches/src/{name}` and has an explicit package export at `sketches/{name}`. The package exports TypeScript source, like the other private workspace packages.

All sketches default to English and accept `lang="ru"`. Run `pnpm storybook` from the repository root to explore them. Use the globe menu in the toolbar to switch all sketch playgrounds between English and Russian.

Each sketch keeps simulation logic, canvas rendering, and the Solid UI separate. In this example, `{name}` stands for the sketch's directory name.

```text
src/{name}/
	lib/
		simulation.ts
		simulation.test.ts
		index.ts
	renderer/
		{name}.ts
		draw.ts             # Optional drawing helper
		index.ts
	ui/
		{name}.tsx
		{name}-form.tsx
		{name}.stories.tsx
		index.ts
	consts/
		default-model.ts
		translations.ts
		index.ts
	types.ts
	index.ts
```

The renderer is a TypeScript factory with no Solid imports. It receives plain parameters and may use a small playback interface. Declare callbacks as named functions inside the factory and return them by shorthand, as in `return { configure, draw, setup, update }`. Advance the simulation in `update` and paint in `draw` so gestures and form edits work while paused. Let the renderer decide whether a change applies on the next tick, repaints, or restarts. See the [player API](../sketch/README.md#configurable-sketches).

Each layer directory exposes named exports through `index.ts`. Import other layers through these entry points and sibling files directly. The sketch's public `index.ts` exports the component and its props by name. Keep stories out of the public API.

The host supplies the existing UI theme variables and a CSS grid with `sketch` and `controls` areas. Create one player in the Solid component. Keep the canvas and parameter form as sibling grid items in one hydrated island. Pass the form its parameters, change handler and reset handler as props. The colocated full-sketch stories demonstrate the desktop and mobile layout.

The `sketch` package provides the rendering runtime and reusable form components. Individual simulations belong here. Declare each imported workspace or external dependency in this package. Additional sketches can add subpath exports without becoming separate workspace packages.
