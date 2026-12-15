# Sketches

Interactive SolidJS sketches shared by the site and Storybook. Each sketch lives in `packages/sketches/src/{name}` and has an explicit package export at `sketches/{name}`. The package exports TypeScript source, like the other private workspace packages.

```tsx
import { ChaosGame } from "sketches/chaos-game";
import { DigitalRain } from "sketches/digital-rain";
import { Flocking } from "sketches/flocking";
import { GeometricHive } from "sketches/geometric-hive";
import { Parallax } from "sketches/parallax";
import { PerlinPaint } from "sketches/perlin-paint";
import { TheAttractor } from "sketches/the-attractor";

<ChaosGame lang="ru" />;
<DigitalRain />;
<Flocking lang="en" />;
<GeometricHive />;
<Parallax />;
<PerlinPaint />;
<TheAttractor />;
```

All sketches default to English and accept `lang="ru"`. Run `pnpm storybook` from the repository root to explore them. Use the globe menu in the toolbar to switch all sketch playgrounds between English and Russian.

- [Chaos Game](./src/chaos-game/ui/chaos-game.stories.tsx) combines the [point generator](../chaos-game) with a canvas and a vertex rule editor. The [generator stories](../chaos-game/src/chaos-game.stories.tsx) demonstrate individual patterns.
- [Digital Rain](./src/digital-rain/ui/digital-rain.stories.tsx) draws falling characters at 12 FPS. Combine digits, katakana, math symbols and uppercase letters, then adjust the colors and trail depth.
- [Flocking](./src/flocking/ui/flocking.stories.tsx) simulates a flock with adjustable steering and spatial queries. The [Boid playground](./src/flocking/boid.stories.tsx) demonstrates the individual behaviors.
- [Geometric Hive](./src/geometric-hive/ui/geometric-hive.stories.tsx) moves colored squares into neighboring empty cells. Adjust the spacing, size, speed, and background as the grid evolves.
- [Parallax](./src/parallax/ui/parallax.stories.tsx) sends dots bouncing across translucent squares. Drag to orbit the stack and scroll to zoom. Adjust the layers, dots and colors as it plays.
- [Perlin Paint](./src/perlin-paint/ui/perlin-paint.stories.tsx) colors growing circles with 3D simplex noise. Tap or drag inside the frame to add paint. Set circles per second to zero to paint by hand. Inspired by [Zed Dash’s CodePen](https://codepen.io/z-/pen/GRJvoJR).
- [The Attractor](./src/the-attractor/ui/the-attractor.stories.tsx) traces particles as they move through a field of attractors. Adjust the number of attractors, particle count, and lifetime.

Each sketch groups its code into four layers. A small layer can be a single file such as `types.ts` or `consts.ts`. Split it into a directory when it grows.

```text
src/flocking/
	index.ts     # Public entry point for sketches/flocking
	lib/         # Boid simulation, model provider, and hooks
	consts/      # Default model, input limits, and translations
	types.ts     # Shared model and component types
	ui/          # Component, parameter form, and canvas renderer
```

The canvas renderer lives in `ui` because it connects the simulation to the sketch runtime and model context. Each layer directory exposes named exports through `index.ts`. Import other layers through these entry points and sibling files directly. The sketch's public `index.ts` exports the component and its props by name. Keep stories out of the public API.

The site owns article MDX, covers, routes, SEO, and the hydration directive. Its `sketch.mdx` imports the component and passes the site's selected language. Sketch implementations must not import app modules or use the app's `~` alias.

The host supplies the existing UI theme variables and a CSS grid with `sketch` and `controls` areas. The canvas and parameter form are sibling grid items sharing one Solid provider tree. Keep them in one hydrated island so that model and playback context remain shared. The colocated full-sketch stories demonstrate the desktop and mobile layout.

The `sketch` package provides the rendering runtime and reusable form components. Individual simulations belong here. Declare each imported workspace or external dependency in this package. Additional sketches can add subpath exports without becoming separate workspace packages.
