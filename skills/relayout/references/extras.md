# Extras

Optional classes for the fine touch: a border, a radius, the divider line,
shadows, the focus ring, a palette of colors, and fonts. `relayout.css` sets
none of it on the page until an element has the class. Use them where the
project has no look of its own; where it has one, keep its CSS and use the
layouts and utilities alone.

## Border

`rl-border` draws `--rl-border-default` (`solid 1px hsl(0, 0%, 50%)`) on
every side. `rl-border-top`, `rl-border-bottom`, `rl-border-start` and
`rl-border-end` draw it on one side, with no radius; start and end follow
the reading direction.

- The variable holds the whole border, width, style and color. The gray is a
  placeholder: set your own on `:root` or a section, with `light-dark()` to
  follow the theme:
  `--rl-border-default: solid 1px light-dark(hsl(0 0% 85%), hsl(0 0% 25%));`.
- Use a side border to separate elements of one kind, such as list items or
  a sidebar from its content, and a divider for a line between two elements.

## Radius

`rl-radius-{0|xs|s|m|l|xl|2xl}`, on the spacing scale (0 to 36px), and
`rl-radius-full` (9999px): round ends at any size, a pill, or a circle on a
square avatar. It shows where the element has a border, a background or a
shadow.

`rl-border` also rounds the corners by `--rl-radius-default` (0 until a page
sets it). That rounding sits in the `rl-defaults` cascade layer, so a rule
of the page's own wins over it, unless the page keeps that rule in a cascade
layer declared before Relayout's, and `rl-radius-*` does too.

## Divider

A line between elements: an empty element, a direct child of a layout. It
takes its direction from the layout: a line across an `rl-column`, a line
down an `rl-row` as tall as the row, and a line across anywhere else.

```html
<hr class="rl-divider" />
```

- A line across between the items of a row needs a column around them.
- Inside a shadow root it is `<rl-div class="rl-divider"></rl-div>`
  ([elements.md](elements.md)).
- It draws `--rl-border-default`.

## Shadow

`rl-shadow-{xs|s|m|l|xl}`, from a hairline to a dialog's, `rl-shadow-inner`
for an inset one, and `rl-shadow-none` to take one off.

## Outline

Every element keeps the focus ring its browser gives it, with an `rl-` class
or without, so `<input class="rl-width-fill">` still shows where the
keyboard is. `rl-outline-none` takes the ring off. The ring is the only sign
of where the keyboard is, so use it only where the page draws its own sign
on `:focus-visible`: a border, a background or a shadow.

## Colors

Nine roles, each a variable with a light and a dark value:

| Role | For |
|---|---|
| `primary` | the text color |
| `muted` | text of less weight: dates, captions, notes |
| `accent` | the brand color: links, the main button |
| `success`, `warning`, `danger`, `info` | states and messages |
| `surface` | the background |
| `surface-alt` | a background that sets a panel or a card apart |

- **Background:**
  `rl-bg-{primary|accent|success|warning|danger|info|surface|surface-alt}`.
  A colored background also sets the text to `surface` (white in light, near
  black in dark), so `rl-bg-primary` is an inverted band. An `rl-color-*`
  beside it sets another.
- **Text:** `rl-color-{primary|muted|accent|success|warning|danger|info}`.
  As text on `surface`, only `primary`, `muted` and `danger` reach the 4.5:1
  contrast normal text needs in the light theme.
- **On a colored background:** white text on `accent` (2.7:1) and `warning`
  (2.6:1) is below 3:1 in the light theme, and on `success` and `info` below
  4.5:1. Give text there a color that stays dark in both themes, in your own
  CSS (`hsl(0, 0%, 10%)`), not `rl-color-primary`, which turns light in the
  dark theme, where the fills are light too. On `success`, set a darker
  light value, `hsl(142, 60%, 33%)`, since neither white nor dark text
  reaches 4.5:1 on it.
- **A brand color:** set the role's variable, light and dark:
  `:root { --rl-color-accent: light-dark(hsl(160, 70%, 35%), hsl(160, 70%, 55%)); }`.
- **No gradient classes:** write
  `background-image: linear-gradient(135deg, var(--rl-color-accent), var(--rl-color-danger))`
  in your own CSS.

### Light and dark

Each role is `light-dark()`, so it follows the `color-scheme` of the element
that uses it, and Relayout sets none: the colors are light until the page
sets one.

- To follow the system, write `:root { color-scheme: light dark; }` once.
  The browser then draws its own background, default text, form controls and
  scrollbars dark in dark mode too, so give `body` its colors from the
  roles: `<body class="rl-bg-surface rl-color-primary">`.
- A theme switch sets `color-scheme: dark` or `light` on `html`.
- A dark panel in a light page sets `color-scheme: dark` on itself.
- A browser without `light-dark()` (before 2024) shows the light values.

## Fonts and text

Nothing sets a font on the page until a class does.

- **Family:** `rl-font-sans` (the system's), `rl-font-serif`,
  `rl-font-mono`, and `rl-font-sans-alt`, `rl-font-serif-alt`,
  `rl-font-mono-alt`, which are the same until a page sets
  `--rl-font-sans-alt` and the others to a second family.
- **Weight:** `rl-font-bold` (700), `rl-font-medium` (500),
  `rl-font-regular` (400).
- **Size:** `rl-text-xs` 0.625rem (10px), `rl-text-s` 0.75rem (12px),
  `rl-text-m` 0.875rem (14px), `rl-text-l` 1rem (16px, the normal size),
  `rl-text-xl` 1.5rem (24px), `rl-text-2xl` 2.25rem (36px).
- **Style:** `rl-text-italic`, `rl-text-underline`, `rl-text-strike`.
- **Alignment:** `rl-text-start`, `rl-text-center`, `rl-text-end`, which
  follow the reading direction.
- **Case:** `rl-text-uppercase`, `rl-text-lowercase`, `rl-text-capitalize`.
- **Line height:** `rl-textline-tight` (1.25), `rl-textline-normal` (1.5),
  `rl-textline-loose` (2).
- **Wrapping:** `rl-text-wrap`, `rl-text-nowrap`, and `rl-text-truncate`,
  which keeps the text on one line and ends it with `…`.

## Custom properties

Set on `:root` they change the whole page, and on an element what is inside
it.

```css
:root {
    /* The defaults of every layout */
    --rl-gap-default: var(--rl-space-0);
    --rl-radius-default: var(--rl-space-0);
    --rl-border-default: solid 1px hsl(0, 0%, 50%);
    --rl-fill-min: 8rem;  /* the minimum of a fill child in a wrapping row */
    /* --rl-padding-default isn't defined until a page sets it */

    /* The scales */
    --rl-space-0: 0;  --rl-space-xs: 0.125rem;  --rl-space-s: 0.25rem;  --rl-space-m: 0.5rem;
    --rl-space-l: 1rem;  --rl-space-xl: 1.5rem;  --rl-space-2xl: 2.25rem;
    --rl-text-xs: 0.625rem;  --rl-text-s: 0.75rem;  --rl-text-m: 0.875rem;
    --rl-text-l: 1rem;  --rl-text-xl: 1.5rem;  --rl-text-2xl: 2.25rem;

    /* The roles, each light-dark(light, dark) */
    --rl-color-primary  --rl-color-muted  --rl-color-accent  --rl-color-success  --rl-color-warning
    --rl-color-danger  --rl-color-info  --rl-color-surface  --rl-color-surface-alt

    /* Fonts and shadows */
    --rl-font-sans  --rl-font-serif  --rl-font-mono  --rl-font-sans-alt  --rl-font-serif-alt  --rl-font-mono-alt
    --rl-shadow-xs  --rl-shadow-s  --rl-shadow-m  --rl-shadow-l  --rl-shadow-xl  --rl-shadow-inner
}
```

The widths and the grid's cells have variables too, `--rl-width-xs` to
`--rl-width-2xl` and `--rl-grid-xs` to `--rl-grid-2xl`.
https://relayout.net/docs/reference/ lists every one, with its default and
the classes that read it.
