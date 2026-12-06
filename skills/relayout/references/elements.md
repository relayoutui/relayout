# `<rl-div>`, for a shadow root

Inside another component's shadow root the page's `relayout.css` doesn't
apply, so a `div` with the classes there is a plain block. The package has
one element for that, `<rl-div>`, which takes the same classes through
`class` and carries their rules with it:

```html
<rl-div class="rl-row rl-gap-m rl-justify-between rl-padding-l">
    <span>Left</span>
    <rl-div class="rl-width-fill">Takes the rest</rl-div>
</rl-div>
```

- **The rule.** In the page, a plain `div`, or the element that carries the
  meaning, with the classes. Inside a shadow root, `<rl-div>` for every
  element that carries an `rl-` class, not only the layouts: a plain `div`
  there gets none of the page's CSS. A child that can't be an `<rl-div>`
  (`img`, `input`) gets what its layout sets on it, such as fill or the
  divider's direction, and not the rules of its own classes.
- It takes every class, the font and text classes too, and a class does the
  same on a `div` in the page and on an `<rl-div>` in a shadow root. In the
  page an `<rl-div>` is never wrong, only not needed.
- A web component can't be a native element. When the element carries the
  meaning (`article`, `nav`, `ul`, `form`), put the classes on it in the
  page, and an `<rl-div>` with them inside it in a shadow root.
- `hidden` hides an `<rl-div>`. `hidden="until-found"` is left to the
  browser.
- It is the only element: a layout is a class on it. A row is
  `<rl-div class="rl-row">`, and a divider
  `<rl-div class="rl-divider"></rl-div>`.

## Loading

The page loads `relayout.css`, whose variables (sizes, colors) reach into
the shadow root, and the script:

- **With a bundler:** `import '@relayoutui/relayout';`, once, anywhere in
  the app's code. The package depends on Lit, so the app shares one copy of
  it. The package exports nothing; importing it registers `<rl-div>`.
- **With no build:** `relayout.bundle.js` from the CDN, which has Lit
  inside:

  ```html
  <script type="module" src="https://cdn.jsdelivr.net/npm/@relayoutui/relayout@VERSION/dist/js/relayout.bundle.js"></script>
  ```

A second copy of the script leaves `<rl-div>` as the first registered it.
Before the script runs, `relayout.css` makes `<rl-div>` a block and styles
its classes in the page, so it has its layout there and doesn't jump. Inside
a shadow root the classes take effect once the script has run.

## React

On `<rl-div>`, write `class`, which works in every version of React. React
18 writes `className` on a custom element as an attribute named `classname`,
which does nothing. On the other elements, `className` as usual.

```jsx
import '@relayoutui/relayout';

export function Toolbar()
{
    return (
        <rl-div class="rl-row rl-gap-m rl-padding-m">
            <button>Save</button>
            <rl-div class="rl-width-fill">Draft</rl-div>
        </rl-div>
    );
}
```

For TypeScript, import the declaration once, anywhere in the project.
Without it, TypeScript reports that `rl-div` doesn't exist on
`JSX.IntrinsicElements`:

```ts
import type {} from '@relayoutui/relayout/types/react';
```

## Vue

Tell Vue the tag is a custom element, or it looks for a component named
`rl-div`. With Vite, in the Vue plugin:

```js
// vite.config.js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
    plugins: [vue({ template: { compilerOptions: { isCustomElement: tag => tag === 'rl-div' } } })],
});
```

Then `<rl-div>` takes `class` and `:class` like any element. For `vue-tsc`
and the editor, import the declaration once:

```ts
import type {} from '@relayoutui/relayout/types/vue';
```

The two type paths hold types only; nothing in them runs.

## Editors

The package ships `custom-elements.json`, which describes `<rl-div>` for
editors and tools that read a custom elements manifest.
