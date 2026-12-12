# Storybook

The private `@escapist/storybook` package runs the workspace playground. [config/](./config) contains the Storybook configuration, theme and preview styles. Keep `*.stories.ts` and `*.stories.tsx` beside the code they demonstrate in each package.

Run these commands from the repository root.

| Command | Purpose |
| --- | --- |
| `pnpm storybook` | Start the development server on port 6006 |
| `pnpm storybook:types` | Type-check the configuration, helpers and all workspace stories |
| `pnpm storybook:build` | Build the static site in `storybook-static/` at the repository root |

## Shared helpers

Add `"@escapist/storybook": "workspace:*"` to a package's `devDependencies` when its stories need the helpers in [src/](./src).

```ts
import { createRandom } from "@escapist/storybook";

import styles from "@escapist/storybook/exploration.module.css";
```

Calling `createRandom(seed)` with the same seed produces the same sequence on each reset. See the [Boid stories](../sketches/src/flocking/boid.stories.tsx) for an example.

Full sketches use the `layout` class from `@escapist/storybook/sketch.module.css` to place the canvas and parameter form side by side on desktop and stack them on smaller screens.
