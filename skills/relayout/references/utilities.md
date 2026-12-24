# Utilities

Utilities adjust how a layout places its children: the space between and
inside, the width, the alignment, the height and what stays in view. They go
on the layout, except the few that describe a child's place in its parent:
`rl-width-fill`, `rl-height-fill`, `rl-scroll` and `rl-center-self`.

## The spacing scale

Gap and padding take the same seven steps:

| Step | Value |
|---|---|
| `0` | 0 |
| `xs` | 0.125rem (2px) |
| `s` | 0.25rem (4px) |
| `m` | 0.5rem (8px) |
| `l` | 1rem (16px) |
| `xl` | 1.5rem (24px) |
| `2xl` | 2.25rem (36px) |

The steps are the variables `--rl-space-0` to `--rl-space-2xl`, which a page
can read in its own CSS (`margin-top: var(--rl-space-xl)`) or change for the
whole page (`:root { --rl-space-m: 0.75rem; }`). A value between two steps
is a line of CSS of your own.

## Gap

`rl-gap-{0|xs|s|m|l|xl|2xl}`: the space between the children of a column, a
row or a grid. Use it in place of margins between siblings.

```html
<div class="rl-column rl-gap-l">…</div>
<div class="rl-row rl-gap-s">…</div>
```

`rl-gap-wrap-{0|xs|s|m|l|xl|2xl}` sets the gap between the lines of a
wrapping row, or the rows of a grid, apart from the gap between elements:
`rl-gap-l rl-gap-wrap-xs` is 16px across and 2px down. It does nothing in a
column.

`--rl-gap-default` (0) is the gap of every layout without an `rl-gap-*`
class.

## Padding

`rl-padding-{size}` on every side, `rl-padding-x-{size}` on the start and
the end (left and right), `rl-padding-y-{size}` on the top and the bottom,
each with the steps of the scale.

```html
<section class="rl-padding-l">…</section>
<main class="rl-padding-x-l rl-padding-y-2xl">…</main>
```

`--rl-padding-default` isn't defined until a page sets it. Set, it pads
every column, row, grid and frame without an `rl-padding-*` class. It sits
in the `rl-defaults` cascade layer, so a padding rule of the page's own
wins over it, unless the page keeps that rule in a cascade layer declared
before Relayout's.

## Width

`rl-width-*` sets a maximum width, and `width: 100%` below it. It doesn't
center: `rl-center-self` (`margin-inline: auto`) centers the element in its
parent, across only. Without it, the parent places the element, and its
`rl-align-*` or `rl-justify-*` apply.

| Class | Maximum width |
|---|---|
| `rl-width-xs` | 20rem (320px) |
| `rl-width-s` | 30rem (480px) |
| `rl-width-m` | 40rem (640px) |
| `rl-width-l` | 48rem (768px) |
| `rl-width-xl` | 64rem (1024px) |
| `rl-width-2xl` | 80rem (1280px) |

```html
<main class="rl-width-l rl-center-self rl-padding-x-l">…</main>
```

`rl-width-fill` is not a width limit: it is the fill utility
([layouts.md](layouts.md), *Fill and scroll*). A set width, such as a
sidebar's, is CSS of your own (`width: 14rem`).

## Alignment and justification

On a layout, to place its children:

| Class | Sets | In a row | In a column |
|---|---|---|---|
| `rl-align-start` | `align-items: start` | at the top | at the start, and their text too |
| `rl-align-center` | `align-items: center` | in the middle, the default | centered, and their text too |
| `rl-align-end` | `align-items: end` | at the bottom | at the end, and their text too |
| `rl-align-stretch` | `align-items: stretch` | as tall as the row | as wide as the column, the default |
| `rl-align-baseline` | `align-items: baseline` | text of different sizes on one line | |
| `rl-justify-start` | `justify-content: start` | from the start, the default | from the top, the default |
| `rl-justify-center` | `justify-content: center` | centered | centered, in a column with a height |
| `rl-justify-end` | `justify-content: end` | at the end | at the bottom, in a column with a height |
| `rl-justify-between` | `justify-content: space-between` | the first at the start, the last at the end | the first at the top, the last at the bottom |

The text alignment that `rl-align-*` sets on a column is a default, in the
`rl-defaults` cascade layer: `rl-text-start`, `rl-text-center` or
`rl-text-end` on the column wins over it, and so does a rule of the page's
own for the column, unless the page keeps that rule in a cascade layer
declared before Relayout's. A rule for a child sets that child's own
alignment, in any layer.

## Height

| Class | Sets | Use |
|---|---|---|
| `rl-height-fill` | the height the others leave in a column, the row's height in a row | a main area between a header and a footer |
| `rl-height-full` | `height: 100%` | the single child of an element with a height, such as an app's root |
| `rl-height-screen` | `height: 100dvh` | an app shell exactly as tall as the window, with `rl-scroll` on the areas inside |
| `rl-height-screen-min` | `min-height: 100dvh` | a page at least as tall as the window, which grows and scrolls |

Use the two screen classes on the page's root or a section meant to fill the
window, never `100vh`, which is taller than the window on a phone while its
toolbar shows. Inside a layout, `rl-height-fill`.

## Wrapping

On a row: `rl-nowrap` keeps the children on one line, `rl-nowrap-scroll`
keeps them on one line and scrolls the row sideways, and `rl-wrap-reverse`
wraps the lines upward ([layouts.md](layouts.md)).

## Scroll

`rl-scroll` (`overflow: auto`) on the element that should scroll, the
innermost only ([layouts.md](layouts.md), *Fill and scroll*).

## Sticky

`rl-sticky-top`: `position: sticky; top: 0; z-index: 1`. A header that stays
at the top while the page scrolls, or the `<th>` cells of a table in an
`rl-scroll` area.

- It sticks to the nearest box that scrolls, while its parent is in view, so
  keep it a sibling of the content, not in a wrapper with the elements above
  it.
- Give it a background, such as `rl-bg-surface`, so the content doesn't show
  through.
- Its z-index keeps a `position: relative` card under it. The page's
  dropdowns and dialogs set a higher one. A second sticky element under it
  needs its own `top`: the first one's height.

```html
<body>
    <header class="rl-sticky-top rl-bg-surface rl-row rl-justify-between rl-gap-m rl-padding-m rl-border-bottom">…</header>
    <main>…</main>
</body>
```
