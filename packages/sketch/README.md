# Sketch

A small SolidJS playground for generative drawings, particle systems, and simulations. You provide the drawing code and model. The package handles canvas sizing, gestures, animation scheduling, playback, fullscreen, and PNG export.

## Quick start

A sketch needs one factory. The default controls and provider are included:

```tsx
import { Sketch } from "sketch";
import type { CreateSketch } from "sketch";

const createSketch: CreateSketch = () => ({
	draw: ({ context, elapsedTime, height, width }) => {
		const angle = elapsedTime / 1000;
		context.fillStyle = "#7864d9";
		context.beginPath();
		context.arc(width / 2 + Math.cos(angle) * 60, height / 2, 8, 0, Math.PI * 2);
		context.fill();
	}
});

export function Example() {
	return <Sketch autoclear createSketch={createSketch} />;
}
```

Keep mutable simulation state inside the factory. Reset calls it again. All callbacks are optional, so setup-only drawings and draw-only animations are supported. Use `autoclear={false}` (the default) to accumulate pixels.

## Timing and playback

Every renderer receives `{ context, width, height, deltaTime, elapsedTime, frame }`:

| Field | Meaning |
| --- | --- |
| `width`, `height` | Logical drawing dimensions in CSS pixels |
| `deltaTime` | Milliseconds since the previous active frame, capped at 100 ms; zero on the first frame and immediately after resuming |
| `elapsedTime` | Accumulated active time in milliseconds, excluding pauses |
| `frame` | Zero-based draw index; reset when the factory is recreated |

Use `deltaTime / 1000` for velocity-based updates or `elapsedTime` for time-based drawings. Existing callbacks that only use context and dimensions continue to work. Existing blog simulations retain their own per-frame update rules until they adopt timing explicitly.

The toolbar provides reset, play/pause, **step one frame**, stop, PNG download, and fullscreen. Stepping is available while paused and advances simulation time by `1000 / 60` ms per click. Double-clicking the canvas toggles playback.

- `loop={false}` starts paused. The toolbar can still start it.
- Without an explicit `loop`, autoplay respects the initial `prefers-reduced-motion` setting. An explicit `loop={true}` or pressing Play opts into animation.
- Leaving the viewport or hiding the document suspends playback without losing the user's play/pause intent. Resuming does not include the hidden interval in simulation time.
- Reset recreates the renderer and preserves playback. Stop resets and pauses. Renderer reset and model reset are separate actions.

## Frame rate

Pass the optional `fps` prop to `Sketch` or `Canvas` to target an approximate playback draw rate:

```tsx
<Sketch createSketch={createSketch} fps={12} />
```

The scheduler follows browser animation frames and skips draws to stay near the requested rate. The display refresh rate and rendering workload limit the achievable FPS. Late frames are skipped without drawing catch-up bursts. Without a finite positive value, playback follows the display refresh rate.

Changing `fps` updates pacing without recreating the renderer. Setup and resize paints happen immediately. Manual stepping still draws once and advances time by `1000 / 60` ms. The prop adds no toolbar or form control. Digital Rain uses `fps={12}` in place of its old every-fifth-frame workaround, keeping its pace consistent across display refresh rates.

## Canvas gestures

Return `gestures` from your sketch factory or pass it to `Canvas` to opt in. Each callback updates your own state. The runtime redraws on the next playback frame or schedules one draw with `deltaTime` zero while paused. Use `autoclear` or paint the background on every draw when moving a view.

```tsx
import { Sketch, type CreateSketch } from "sketch";

const createSketch: CreateSketch = () => {
	let x = 0;
	let y = 0;
	let scale = 1;

	return {
		draw: ({ context, height, width }) => {
			context.fillStyle = "#7864d9";
			context.beginPath();
			context.arc(width / 2 + x, height / 2 + y, 24 * scale, 0, Math.PI * 2);
			context.fill();
		},
		gestures: {
			pan: ({ dx, dy }) => {
				x += dx;
				y += dy;
			},
			zoom: ({ factor }) => {
				scale = Math.min(4, Math.max(0.25, scale * factor));
			}
		}
	};
};

<Sketch aria-label="Draggable circle" autoclear createSketch={createSketch} loop={false} />;
```

| Callback | Input | Values |
| --- | --- | --- |
| `press` | First finger down, pen tip or primary mouse button, Enter or Space | Contact position, or canvas center for keyboard input |
| `drag` | Primary drag, single touch or arrow keys | `dx`, `dy` since the previous position |
| `pan` | Right drag, Shift-drag or Shift + arrows. Also handles primary input when `drag` is omitted | Same as `drag` |
| `zoom` | Wheel, pinch or +/− keys | Multiply the current scale by `factor` |
| `reset` | Home | Restore the view without resetting playback or model state |

Press, movement and zoom include `x`, `y`, `width` and `height` in the same logical pixels as `draw`. Use `press` for an immediate mark and `drag` for the rest of the stroke, as in [Perlin Paint](../sketches/src/perlin-paint/ui/perlin-paint-render.ts). The second finger of a pinch and dedicated pan input skip `press`. Zoom uses the pointer, pinch midpoint or canvas center for keyboard input. The canvas handles pointer capture and cleanup, accounts for fullscreen letterboxing, and accepts keyboard focus unless you override `tabindex`. Without gestures the canvas keeps its usual input behavior.

Try **Canvas / Rendering / Gestures** for pointer-centered zoom on a 2D grid. [Parallax](../sketches/src/parallax/ui/parallax-render.ts) uses `drag` to orbit and `pan` to move the stack.

## Fullscreen

Fullscreen moves the existing canvas and its controls into a modal. It preserves canvas identity, renderer state, accumulated pixels, playback, and export. Escape, the close button, or the fullscreen toggle returns it to its original position.

Sketch prepares its bitmap for the current viewport size from the first draw, using the device pixel ratio (or the supplied `pixelRatio`) and the scale needed to fit fullscreen. Inline drawing coordinates stay the same, while the bitmap contains enough pixels for sharp fullscreen rendering, including paused drawings and accumulated trails. This uses more bitmap memory than rendering only for the inline size.

Fullscreen fits that existing bitmap with its aspect ratio preserved. Logical dimensions and backing-store resolution stay fixed during the transition, so entering or leaving fullscreen does not rerun setup or resize. A normal container resize recalculates the required resolution and follows the resize lifecycle below.

## Resource lifecycle and resizing

```tsx
const createSketch: CreateSketch = () => {
	const simulation = createSimulation();

	return {
		setup: ({ context, width, height }) => {
			simulation.initialize(width, height);
			const onPointer = (event: PointerEvent) => simulation.inspect(event);
			context.canvas.addEventListener("pointermove", onPointer);
			return () => context.canvas.removeEventListener("pointermove", onPointer);
		},
		resize: ({ width, height }) => simulation.resize(width, height),
		draw: ({ context, deltaTime }) => {
			simulation.update(deltaTime / 1000);
			simulation.draw(context);
		},
		dispose: () => simulation.dispose()
	};
};
```

`createSimulation()` above represents your own simulation code.

- The factory runs once per mounted renderer, and again on reset or when the supplied factory changes.
- `setup` runs after the canvas has a measured size and before the first draw. It may return a cleanup function.
- On a normal size or pixel-ratio change, the bitmap is cleared and `resize` runs. Reapply drawing transforms/styles there if needed. Setup-owned resources remain active.
- If there is no `resize`, the previous setup cleanup runs and setup runs again. This preserves the existing package's resize behavior.
- Reset and unmount call the current setup cleanup and then `dispose`, once each. `dispose` is for resources allocated by the factory rather than setup.
- Factory, setup, resize, or draw errors stop playback and show an error with a Retry action. Render failures release renderer resources. `onError` can also receive the error for logging.

## Custom forms and model state

Wrap a sketch and custom controls in an explicit `SketchProvider` when they need to share `useSketch()`. A sketch reuses the nearest provider; without one, it creates an isolated provider automatically. Use one provider for each independent sketch.

`useSketch()` exposes playback, step, fullscreen, download, and state helpers. `createModelContext(defaultModel)` creates an independent Solid store per model provider, exposing `model`, `setModel`, and `resetModel`. Defaults must be structured-cloneable. Model reset reconciles the complete default model, including removing added keys and restoring array contents.

`createRenderSignal(constructor)` remains available for existing forms and exposes `getSketch` and `resetSketch`. The blog sketches continue using this API. New sketches can use a single `CreateSketch` factory directly. Read context inside the factory under its provider rather than before mounting the provider.

`Fieldset` and `Form` forward native attributes such as `disabled` and `aria-label` and merge custom classes with the shared styles. The reset button calls `Form`'s `onReset` callback and displays `resetLabel` (default `"Reset"`). The host layout supplies a `controls` grid area alongside the canvas's `sketch` area.

## Canvas without controls

`Canvas` works without a provider for static drawings or custom rendering interfaces. It accepts the same optional `setup`, `draw`, `resize`, and `dispose` callbacks. It draws once unless `loop` is true.

A parent with an explicit size makes the canvas responsive. Numeric `width` and `height` specify CSS-pixel dimensions. `pixelRatio` sets backing-store resolution, defaults to the device ratio, and does not change logical coordinates. Sketch additionally reserves the resolution needed for its fullscreen presentation. `onResize` receives measured logical dimensions. `onError` handles renderer errors; without it, standalone Canvas logs the error and stops scheduling.

Increment the `step` prop to request a paused frame. `resizeToContainer={false}` freezes drawing dimensions while CSS scales the bitmap; Sketch uses this during fullscreen. The initial drawing waits for a real measured size.

## Try it in Storybook

From the repository root:

```sh
pnpm install
pnpm storybook
```

Open the URL printed by Storybook (port 6006 by default). If occupied, use `pnpm storybook --port 6007`. Storybook discovers `*.stories.ts` and `*.stories.tsx` alongside the code in each package. The [Storybook package](../storybook) provides shared styles and a seeded random number generator for the simulation stories.

The Sketch and Canvas stories cover animation, accumulating trails, initial pause, hidden controls, playback interactions, lifecycle and stepping, reduced motion, error recovery, model controls, responsive sizing, high DPI, frozen dimensions, setup-only rendering, fullscreen sharpness, and frame-rate limiting.

Explore [all sketches](../sketches/README.md) and switch between English and Russian using the globe menu. The [Boid](../sketches/src/flocking/boid.stories.tsx), [Quadtree](../quadtree/src/quadtree.stories.tsx) and [Chaos Game generator](../chaos-game/src/chaos-game.stories.tsx) stories demonstrate individual behaviors and algorithms.

```sh
pnpm storybook:build     # static output in storybook-static/
pnpm test:unit           # scheduler, timing, and lifecycle tests
pnpm lint:types          # all packages plus Storybook configuration and stories
```

The Sketch playground includes interaction checks in its stories. Storybook uses the blog's CSS tokens. Applications using Sketch should provide those theme variables or their own component styles.
