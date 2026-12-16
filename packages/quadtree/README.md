# Quadtree

A two-dimensional spatial index with point insertion, circle and rectangle queries, and canvas rendering of subdivisions.

## Explore in Storybook

Run `pnpm storybook` from the repository root and open **Simulations / Quadtree**. The stories use this package's actual geometry and tree classes:

- **Circle Query** and **Rectangle Query** highlight matching points and compare query counts with a full scan.
- **Clustered Points** shows how subdivisions adapt to uneven density.
- **Capacity Limit** shows rejected insertions when full leaves reach the depth limit.
- **Empty Tree** starts with no points for insertion experiments.

Move the pointer to position the query and click to add points. The x/y sliders and **Add point at query** button also support keyboard interaction. Mint points match the gold query region, purple points are stored, and pink crosses are rejected. Controls adjust capacity, depth, query size, distribution, and seed. **Reset points** restores the same seeded fixture at the current canvas size.

See [the stories](./src/quadtree.stories.tsx). The [Boid playground](../sketches/src/flocking/ui/boid.stories.tsx) also uses the quadtree to find nearby boids. Toggle it off to compare with a full neighbor scan.
