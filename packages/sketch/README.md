# Sketch

A small SolidJS playground for generative drawings, particle systems, and simulations. You provide the drawing code and model. The package handles canvas sizing, gestures, animation scheduling, playback, fullscreen, and PNG export.

## Package layout

- [runtime/](./src/runtime/) runs without Solid. The player coordinates playback, the scheduler handles animation frames and time, and the lifecycle manages setup, resizing, drawing and cleanup.
- [canvas/](./src/canvas/) connects a canvas element, size and visibility observers, and gesture listeners to the runtime.
- [solid/](./src/solid/) exposes `createSketchPlayer`. It keeps reactive settings and playback controls in the component and gives each renderer plain parameters. The internal [`createCanvasResolution`](./src/solid/create-canvas-resolution.ts) calculates the pixel ratio for each canvas.
- [sketch/](./src/sketch/) provides the stage and toolbar. Its internal [`createSketchState`](./src/sketch/sketch-state.ts) coordinates visibility, fullscreen, resolution, and playback for each mounted sketch. [`Sketch`](./src/sketch/sketch.tsx) moves the stage between hosts and handles PNG downloads.
- [form/](./src/form/) contains the shared form components and props.

## Quick start

Pass a factory to `Sketch` to get an isolated canvas and playback controls.

```tsx
import { Sketch } from "sketch";
import type { RenderArguments, SketchDefinition } from "sketch";

function createSketch(): SketchDefinition {
	function draw({ context, elapsedTime, height, width }: RenderArguments) {
		const angle = elapsedTime / 1000;
		context.fillStyle = "#7864d9";
		context.beginPath();
		context.arc(width / 2 + Math.cos(angle) * 60, height / 2, 8, 0, Math.PI * 2);
		context.fill();
	}

	return {
		draw
	};
}

export function Example() {
	return <Sketch autoclear createSketch={createSketch} />;
}
```

Keep mutable simulation state inside the factory. Reset calls it again. All callbacks are optional, so setup-only drawings and draw-only animations are supported. Use `autoclear={false}` (the default) to accumulate pixels.

## Timing and playback

`setup`, `resize` and `draw` receive `{ context, width, height, deltaTime, elapsedTime, frame }`. The optional `update` receives the same values except `context`.

| Field | Meaning |
| --- | --- |
| `width`, `height` | Logical drawing dimensions in CSS pixels |
| `deltaTime` | Milliseconds since the previous active frame, capped at 100 ms; zero on the first frame, on resize or paused repaint, and immediately after resuming |
| `elapsedTime` | Accumulated active time in milliseconds, excluding pauses |
| `frame` | Zero-based draw index; reset when the factory is recreated |

Advance a simulation in `update` and paint its current state in `draw`. A playback tick or manual step runs `update` before `draw`. Initial setup, resize and paused repaints draw without advancing the simulation. `frame` counts draws, including repaints. Use `deltaTime / 1000` for velocity-based updates or `elapsedTime` for time-based drawings. A draw-only animation still works.

The toolbar provides reset, play/pause, **step one frame**, stop, PNG download, and fullscreen. Stepping is available while paused and advances simulation time by `1000 / 60` ms per click. Double-clicking the canvas toggles playback.

- `loop={false}` starts paused. The toolbar can still start it.
- Without an explicit `loop`, autoplay respects the initial `prefers-reduced-motion` setting. An explicit `loop={true}` or pressing Play opts into animation.
- Leaving the viewport or hiding the document suspends playback without losing the user's play/pause intent. Resuming does not include the hidden interval in simulation time.
- Reset recreates the renderer and preserves playback. Stop resets and pauses. The toolbar restarts with current parameters. A form can restore defaults and restart in one action.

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
import { Sketch } from "sketch";
import type { CanvasDrag, CanvasZoom, RenderArguments, SketchDefinition } from "sketch";

function createSketch(): SketchDefinition {
	let x = 0;
	let y = 0;
	let scale = 1;

	function draw({ context, height, width }: RenderArguments) {
		context.fillStyle = "#7864d9";
		context.beginPath();
		context.arc(width / 2 + x, height / 2 + y, 24 * scale, 0, Math.PI * 2);
		context.fill();
	}

	function pan({ dx, dy }: CanvasDrag) {
		x += dx;
		y += dy;
	}

	function zoom({ factor }: CanvasZoom) {
		scale = Math.min(4, Math.max(0.25, scale * factor));
	}

	const gestures = { pan, zoom };

	return {
		draw,
		gestures
	};
}

<Sketch aria-label="Draggable circle" autoclear createSketch={createSketch} loop={false} />;
```

| Callback | Input | Values |
| --- | --- | --- |
| `press` | First finger down, pen tip or primary mouse button, Enter or Space | Contact position, or canvas center for keyboard input |
| `drag` | Primary drag, single touch or arrow keys | `dx`, `dy` since the previous position |
| `pan` | Right drag, Shift-drag or Shift + arrows. Also handles primary input when `drag` is omitted | Same as `drag` |
| `zoom` | Wheel, pinch or +/− keys | Multiply the current scale by `factor` |
| `reset` | Home | Restore the view without resetting playback or model state |

Press, movement and zoom include `x`, `y`, `width` and `height` in the same logical pixels as `draw`. Use `press` for an immediate mark and `drag` for the rest of the stroke, as in [Perlin Paint](../sketches/src/perlin-paint/renderer/perlin-paint.ts). The second finger of a pinch and dedicated pan input skip `press`. Zoom uses the pointer, pinch midpoint or canvas center for keyboard input. The canvas handles pointer capture and cleanup, accounts for fullscreen letterboxing, and accepts keyboard focus unless you override `tabindex`. Without gestures the canvas keeps its usual input behavior.

Try **Canvas / Rendering / Gestures** for pointer-centered zoom on a 2D grid. [Parallax](../sketches/src/parallax/renderer/parallax.ts) uses `drag` to orbit and `pan` to move the stack.

## Fullscreen

Fullscreen moves the existing canvas and its controls into a modal. It preserves canvas identity, renderer state, accumulated pixels, playback, and export. Escape, the close button, or the fullscreen toggle returns it to its original position.

Sketch prepares its bitmap for the current viewport size from the first draw, using the device pixel ratio (or the supplied `pixelRatio`) and the scale needed to fit fullscreen. Inline drawing coordinates stay the same, while the bitmap contains enough pixels for sharp fullscreen rendering, including paused drawings and accumulated trails. This uses more bitmap memory than rendering only for the inline size.

Fullscreen fits that existing bitmap with its aspect ratio preserved. Logical dimensions and backing-store resolution stay fixed during the transition, so entering or leaving fullscreen does not rerun setup or resize. A normal container resize recalculates the required resolution and follows the resize lifecycle below.

## Resource lifecycle and resizing

```tsx
import type { RenderArguments, SketchDefinition, UpdateArguments } from "sketch";

function createSketch(): SketchDefinition {
	const simulation = createSimulation();

	function setup({ context, width, height }: RenderArguments) {
		simulation.initialize(width, height);

		function onPointer(event: PointerEvent) {
			simulation.inspect(event);
		}

		function cleanup() {
			context.canvas.removeEventListener("pointermove", onPointer);
		}

		context.canvas.addEventListener("pointermove", onPointer);

		return cleanup;
	}

	function resize({ width, height }: RenderArguments) {
		simulation.resize(width, height);
	}

	function update({ deltaTime }: UpdateArguments) {
		simulation.update(deltaTime / 1000);
	}

	function draw({ context }: RenderArguments) {
		simulation.draw(context);
	}

	function dispose() {
		simulation.dispose();
	}

	return {
		dispose,
		draw,
		resize,
		setup,
		update
	};
}
```

`createSimulation()` above represents your own simulation code.

- The factory runs once per mounted renderer, and again on reset or when the supplied factory changes.
- `setup` runs after the canvas has a measured size and before the first draw. It may return a cleanup function.
- On a normal size or pixel-ratio change, the bitmap is cleared and `resize` runs. Reapply drawing transforms/styles there if needed. Setup-owned resources remain active.
- If there is no `resize`, the previous setup cleanup runs and setup runs again. This preserves the existing package's resize behavior.
- Reset and unmount call the current setup cleanup and then `dispose`, once each. `dispose` is for resources allocated by the factory rather than setup.
- Factory, setup, resize, update, gesture, or draw errors stop playback and show an error with a Retry action. Render failures release renderer resources. `onError` can also receive the error for logging.

## Configurable sketches

Create a player inside the Solid component and pass its settings and callbacks to the form. Each renderer receives a private, plain copy of the current parameters. It can run without a Solid owner or context.

```tsx
import { createSketchPlayer, Sketch } from "sketch";
import type { ConfigurableSketch, ConfigureAction, RenderArguments, UpdateArguments } from "sketch";

interface Params {
	radius: number;
	speed: number;
}

function createOrbit(params: Params): ConfigurableSketch<Params> {
	let angle = 0;

	function update({ deltaTime }: UpdateArguments) {
		angle += params.speed * deltaTime / 1000;
	}

	function draw({ context, height, width }: RenderArguments) {
		context.beginPath();
		context.arc(width / 2 + Math.cos(angle) * 60, height / 2, params.radius, 0, Math.PI * 2);
		context.fill();
	}

	function configure(changes: Partial<Params>): ConfigureAction {
		return "radius" in changes ? "repaint" : "live";
	}

	return {
		configure,
		draw,
		update
	};
}

export function Orbit() {
	const player = createSketchPlayer({
		create: createOrbit,
		defaults: { radius: 8, speed: 1 }
	});

	return (
		<>
			<Sketch autoclear player={player} />
			<label>
				Radius
				<input
					type="range"
					min="1"
					value={player.params.radius}
					onInput={event => player.configure({ radius: event.currentTarget.valueAsNumber })}
				/>
			</label>
			<button onClick={player.restoreDefaults}>Restore defaults</button>
		</>
	);
}
```

Use one player per mounted sketch. Read `player.params` in JSX and send partial changes to `player.configure`. Parameters must be structured-cloneable. Each patch replaces the supplied top-level fields, so supply a new array when editing a list. The player applies the patch to the renderer's copy before calling its optional `configure(changes)` callback.

| Return value | Result |
| --- | --- |
| `"live"` | Use the new settings on the next update. Preserve accumulated pixels while paused. |
| `"repaint"` | Keep the instance and request a draw. Paused requests share one animation frame. Playback keeps its FPS limit. |
| `"restart"` | Recreate the renderer with the current settings. This is the default when `configure` is omitted. |

The player exposes `play()`, `pause()`, `step()`, `stop()`, `restart()`, `invalidate()` and `restoreDefaults()`. A factory can request the smaller playback interface through its second argument, as in `createChaosGame(model, { pause })` and `createPerlinPaint(model, { isPaused })`. For a standalone `createSketch` factory the playback interface is its only argument.

`Fieldset` and `Form` forward native attributes such as `disabled` and `aria-label` and merge custom classes with the shared styles. The reset button calls `Form`'s `onReset` callback and displays `resetLabel` (default `"Reset"`). The host layout supplies a `controls` grid area alongside the canvas's `sketch` area.

## Canvas without controls

`Canvas` supports static drawings and custom rendering interfaces. It accepts the same optional `setup`, `update`, `draw`, `resize`, and `dispose` callbacks. It draws once unless `loop` is true.

A parent with an explicit size makes the canvas responsive. Numeric `width` and `height` specify CSS-pixel dimensions. `pixelRatio` sets backing-store resolution, defaults to the device ratio, and does not change logical coordinates. Sketch additionally reserves the resolution needed for its fullscreen presentation. `onResize` receives measured logical dimensions. `onError` handles renderer errors; without it, standalone Canvas logs the error and stops scheduling.

Use `controlsRef` to receive `step()` and `invalidate()` for manual steps and paused repaints. It receives `undefined` when disconnected. Incrementing the `step` prop also requests a paused step. `resizeToContainer={false}` freezes drawing dimensions while CSS scales the bitmap; Sketch uses this during fullscreen. The initial drawing waits for a real measured size.

## Try it in Storybook

From the repository root:

```sh
pnpm install
pnpm storybook
```

Open the URL printed by Storybook (port 6006 by default). If occupied, use `pnpm storybook --port 6007`. Storybook discovers `*.stories.ts` and `*.stories.tsx` alongside the code in each package. The [Storybook package](../storybook) provides shared styles and a seeded random number generator for the simulation stories.

The Sketch and Canvas stories cover animation, accumulating trails, initial pause, hidden controls, playback interactions, lifecycle and stepping, reduced motion, error recovery, model controls, responsive sizing, high DPI, frozen dimensions, setup-only rendering, fullscreen sharpness, and frame-rate limiting.

Explore [all sketches](../sketches/README.md) and switch between English and Russian using the globe menu. The [Boid](../sketches/src/flocking/ui/boid.stories.tsx), [Quadtree](../quadtree/src/quadtree.stories.tsx) and [Chaos Game generator](../chaos-game/src/chaos-game.stories.tsx) stories demonstrate individual behaviors and algorithms.

```sh
pnpm storybook:build     # static output in storybook-static/
pnpm test:unit           # scheduler, timing, and lifecycle tests
pnpm lint:types          # all packages plus Storybook configuration and stories
```

The Sketch playground includes interaction checks in its stories. Storybook uses the blog's CSS tokens. Applications using Sketch should provide those theme variables or their own component styles.
