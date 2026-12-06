# Relayout

Relayout takes the parts of flexbox and grid that position elements and applies them in a simple, repeatable,
predictable way.

Four layouts set the direction. Utilities adjust the positioning: gap, padding, alignment,
wrapping, scrolling and width. Optional extras add the fine touch.

Use it as CSS classes. Inside another component's shadow root, where the page's CSS doesn't reach,
`<rl-div class="rl-row rl-gap-m">` takes the same classes.

## Installation

```bash
npm install @relayoutui/relayout
```

Or load the CSS from a CDN, in the `<head>`:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@relayoutui/relayout@0.8.1/dist/css/relayout.css" />
```

## Example

```html
<header class="rl-row rl-justify-between rl-gap-l rl-padding-l">
    <span>Acme</span>
    <nav class="rl-row rl-gap-l">
        <a href="#">Product</a>
        <a href="#">Pricing</a>
        <a href="#">Docs</a>
        <button>Sign in</button>
    </nav>
</header>
<main class="rl-column rl-align-center rl-gap-l rl-padding-xl">
    <h2>Ship your next idea</h2>
    <p>The name sits on the left and the links on the right. On a narrow screen the links wrap under the name.</p>
    <div class="rl-row rl-justify-center rl-gap-m">
        <button>Get started</button>
        <button>Learn more</button>
    </div>
</main>
```

## Layouts

| Class | Arranges |
|---|---|
| `rl-column` | Elements one under another, with even spacing |
| `rl-row` | Elements side by side, wrapping onto the next line when they don't fit |
| `rl-grid` | Cells of equal width, as many per line as fit |
| `rl-frame` | Content centered in the space of its parent |

## Utilities

| Classes | Set |
|---|---|
| `rl-gap-*`, `rl-gap-wrap-*`, `rl-padding-*` | The space between elements, between wrapped lines, and inside the layout, on a scale from `xs` to `2xl` |
| `rl-align-*`, `rl-justify-*` | Where elements sit across the layout, and along it |
| `rl-width-*`, `rl-center-self` | A maximum width, and centering in the parent |
| `rl-width-fill`, `rl-height-fill`, `rl-height-full` | An element that takes the space the others leave |
| `rl-height-screen`, `rl-height-screen-min` | The height of the window, exactly or at least |
| `rl-scroll` | The area that scrolls |
| `rl-sticky-top` | A header that stays at the top while the page scrolls |
| `rl-nowrap`, `rl-nowrap-scroll`, `rl-wrap-reverse` | How a row wraps |

## Extras

| Classes | Set |
|---|---|
| `rl-border`, `rl-border-top`, `-bottom`, `-start`, `-end`, `rl-radius-*` | A border, on every side or on one, and rounded corners |
| `rl-divider` | A line between elements |
| `rl-bg-*`, `rl-color-*` | Backgrounds and text colors, from a palette of nine named roles with light and dark values |
| `rl-font-*`, `rl-text-*`, `rl-textline-*` | Font families, weights, sizes and line heights |
| `rl-shadow-*` | A scale of shadows, from `xs` to `xl` |

The colors are light until the page sets a `color-scheme`. To follow the system's dark mode, add this to the page's CSS:

```css
:root { color-scheme: light dark; }
```

## Checking the class names

A class that Relayout doesn't have does nothing and shows no error. To find one:

```bash
npx @relayoutui/relayout check src
```

It lists each `rl-` class, `--rl-` variable and `<rl->` element in the files that the installed Relayout doesn't have,
with the closest name it has, and exits with 1 when it finds one, so it can run in CI. A folder is read with its
subfolders, except `node_modules` and folders whose name starts with a dot.

## Agent skill

A skill that teaches AI coding agents, such as Claude Code, Codex, Cursor and GitHub Copilot, to lay out pages with
Relayout's classes, check the class names and look at the page at a phone and a desktop width.

```bash
gh skill install relayoutui/relayout-skills relayout
```

[relayout.net/docs/agent-skill](https://relayout.net/docs/agent-skill/)

## Docs

[relayout.net/docs](https://relayout.net/docs/)

---

Licensed under the MIT License. See [LICENSE](LICENSE) for full terms.
