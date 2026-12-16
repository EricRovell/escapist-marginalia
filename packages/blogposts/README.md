# Blog posts

Each post lives in `src/{name}/`. The directory name can differ from the public slug. Keep the translated MDX files and cover at the root of that directory. Add helpers, Solid 2 widgets and tests as needed.

```text
src/{name}/
	index.en.mdx
	index.ru.mdx
	cover.{ext}
	consts/
		translations.ts
		index.ts
	lib/
		{helper}.ts
		{helper}.test.ts
		index.ts
	ui/
		{styled-widget}/
			{styled-widget}.tsx
			{styled-widget}.module.css
		{unstyled-widget}.tsx
		widgets.stories.tsx
		widgets.test.tsx
		index.ts
	types.ts
	index.ts
```

Keep independent helpers in separate files under `lib/`. Give each styled component its own directory under `ui/` with the component and its CSS module together. Components without styles can live directly in `ui/`. See the [aperture article](./src/where-do-aperture-numbers-come-from) for a working example.

Keep the same `slug` in both translations and set `lang` to match each file. The site uses `BLOGPOSTS_DIR` from `blogposts` to load the selected translation into the Writing collection and publish it at `/writing/{slug}`. The site owns routing, layout and the theme.

For an interactive post, export the widgets and their props from the post's `index.ts` and add a `blogposts/{name}` subpath in [package.json](./package.json). Import the widgets in MDX and pass `lang={frontmatter.lang}`. Use `client:visible` for controls below the fold. Static illustrations and tables can render without a client directive.

Run `pnpm storybook` from the repository root. Group the stories under `blogposts/{name}/widgets`. The shared [`renderWidget` helper](./src/shared/render-widget.tsx) passes the language selected in the globe menu to each widget. Run `pnpm test:unit packages/blogposts` to check the calculations and controls.
