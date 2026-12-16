# UI

Shared Solid UI components used by the blog and sketch controls.

Import `useDocumentVisibility` from `ui/primitives` inside a Solid component. It returns a boolean accessor that tracks whether the tab is visible and removes its listener when the component unmounts.

`Button` renders a native button by default. Pass `as="a"` and anchor props to use the same styles for navigation:

```tsx
<Button onClick={runSketch}>Run sketch</Button>
<Button as="a" href="/sketches">Explore sketches</Button>
```

Props, event handlers, and refs are typed for the selected element. Native buttons default to `type="button"`; anchors do not receive a button type. `Link` wraps `Button as="a"` with the text appearance and opens absolute URLs in a new tab by default. An explicit `target` overrides that behavior.

`pending` keeps the label and icon visible, adds a shimmer behind the content, and sets `aria-busy`. With reduced motion enabled, the highlight stays still. Pass `disabled` to prevent repeat actions while a native button is pending.

Run `pnpm storybook` from the workspace root and open **Shared UI** to explore buttons, links, text inputs, range inputs, toggles, the HSL color picker, dialogs, icons, and the binary loader. Stories are colocated with the components in `src/components`.

Use the Controls panel to adjust props. The input, range, toggle, color, and dialog stories synchronize interactions back to Controls. The button and link galleries compare appearances and semantic variants; the icon gallery shows every export from `ui/icons`.

Run `pnpm storybook:types` and `pnpm --filter ui tsc` to check story types, or `pnpm storybook:build` to generate the static playground.
