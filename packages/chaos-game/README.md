# Chaos Game

A polygon-based point generator with coefficient or fixed-distance moves and restrictions on vertex choices.

```ts
import { Chaos, createPolygon } from "chaos-game";

const polygon = createPolygon(3, 200);
const chaos = new Chaos(polygon, {
	step: { factor: true, value: 0.5 }
});

const { position, verticeIndex } = chaos.move();
const points = chaos.moves(100);
```

`createPolygon` places vertices around the origin by default. Pass `{ x, y, angle }` as its third argument to position and rotate it; angles are in radians. Each move returns the resulting position and the chosen vertex's coordinates and zero-based index. `counter` records the total moves.

With `factor: true`, the existing recurrence is `(current + vertex) * value` for each coordinate; `0.5` gives a midpoint move. With `factor: false`, `value` is a fixed distance toward the selected vertex.

Restrictions use a history index and cyclic vertex offsets. For example, `distances: [{ index: -1, values: [0], forbidden: true }]` prevents choosing the previous vertex again. If the combined rules allow no vertices, the generator falls back to an unrestricted choice.

For repeatable results, pass `random: () => number` in the options. It must return values in `[0, 1)`. Each generator uses its own source; callers that omit it use `Math.random`.

## Explore in Storybook

Run `pnpm storybook` from the repository root and open **Simulations / Chaos Game**:

The scenarios follow the article linked from the [Chaos Game page](../escapist-marginalia/src/content/sketches/chaos-game/index.en.mdx). Its archived source and interactive examples are in `deprecated/writing/chaos-game/`; the stories preserve their point limits and cyclic offset sets.

- **Step By Step** draws the walking path, one midpoint move at a time.
- **Sierpinski Triangle** and **Colored Triangle** compare the article's 7,500-point monochrome and vertex-colored results.
- **Unrestricted Square** and **Density Map** explain the square's complete coverage and let you compare polygon gaps and overlaps.
- **Square No Repeat**, **Square No Backward Neighbor**, and **Square No Opposite Vertex** use the three original allowed-offset sets: {1, 2, 3}, {1, 2, 4}, and {1, 3, 4}.
- **Restriction Subsets** lets you choose every nonempty allowed-offset subset for the current polygon: 7 for a triangle, 15 for a square, and 31 for a pentagon.
- **Earlier Choice Restrictions** forbids offset {1} from the last choice and {3} from the penultimate.
- **Polygon Flower** and **Pentagon Flower** use the article's coefficient `3 / (n + 3)`.
- **Fixed Distance** explores absolute jumps instead of coefficient-based moves.

Controls adjust geometry, movement, colors, point size, seed, batch size, and point limit. The editable restriction array supports multiple earlier choices, allowed or forbidden offset sets, and deeper history. Playback pauses at the limit. Reset repeats the same seeded choices at the current canvas size, and changing pattern controls starts a fresh drawing. The shared Sketch toolbar also supports fullscreen and PNG export.

See [the generator stories](./src/chaos-game.stories.tsx). Open **Simulations / Chaos Game Sketch** for the [complete sketch](../sketches/src/chaos-game/ui/chaos-game.stories.tsx) with its English and Russian controls.
