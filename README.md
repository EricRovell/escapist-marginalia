# Hi

This is my personal blog repository. It will be mostly about programming and photography.

## Development

Use Node.js 24 and run `pnpm install` at the repository root. Start the site with `pnpm dev`.

Run `pnpm lint` for ESLint, TypeScript, Astro, Stylelint, ls-lint, Markdownlint and Knip. Use `pnpm lint:code:fix` or `pnpm lint:markdown:fix` to apply automatic fixes. Run `pnpm test:unit` for the workspace and tooling tests.

## Component playground

Run `pnpm storybook` to explore the workspace components, sketches and [blog post widgets](./packages/blogposts). Use `pnpm storybook:build` for a static build. The [Storybook package](./packages/storybook) contains the configuration and shared story helpers.

## Licence

### Blogposts

All my blog posts are available under the [Creative Commons Attribution NonCommercial-ShareAlike 4.0 International][cc-by-nc-sa] licence.

### Code

All my code in the lab is available under the [Apache 2.0][apache] licence.

### Photos

My photos and artworks are available under the [Creative Commons Attribution NonCommercial-ShareAlike 4.0 International][cc-by-nc-sa] licence.

[cc-by-nc-sa]: https://creativecommons.org/licenses/by-nc-sa/4.0/
[apache]: https://www.apache.org/licenses/LICENSE-2.0
