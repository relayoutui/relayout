---
name: relayout
description: Lay out web pages with Relayout (`@relayoutui/relayout`), a CSS library of `rl-` classes. Four layouts (column, row, grid, frame), utilities for gap, padding, alignment, width, fill, scroll and wrapping, and optional extras for borders, colors, fonts and shadows. Use when a project depends on `@relayoutui/relayout` or loads `relayout.css`, when markup has `rl-` classes or an `<rl-div>`, or when asked to build or change a page, a header, a sidebar, an app shell, a form or a grid of cards with Relayout. Covers which class does what and the rules that depend on the parent, checking the class names with `npx @relayoutui/relayout check`, looking at the page at a phone and a desktop width and in dark mode, `<rl-div>` in shadow roots with React and Vue, and the CSS to write where Relayout stops.
license: MIT, in LICENSE at https://github.com/relayoutui/relayout
---

# Relayout

Relayout is a CSS library that lays out pages. Its classes all start with
`rl-`. Four layouts set the direction: `rl-column`, `rl-row`, `rl-grid` and
`rl-frame`. Utilities adjust the positioning: gap, padding, alignment,
width, fill, scroll and wrapping. Optional extras add borders, a palette of
colors, fonts and shadows. `relayout.css` styles nothing until an element
has one of its classes, so it works beside the project's own CSS, one part
of a page at a time.

The layouts adapt on their own: a row wraps when its elements don't fit, a
grid fits as many cells as the width allows, and a fill element takes the
space the others leave. There are no breakpoint classes, and most pages need
none.

**Use the classes for layout and spacing.** Where a class does it, don't
write `display: flex`, `grid-template-columns`, margins between siblings, or
another library's classes. Use only the names Relayout has: a class that
isn't in `relayout.css` does nothing and shows no error, so a made-up or
misspelled name goes unnoticed until the page looks wrong. `check` finds
them (*The loop*). Where Relayout has no class (*Where it stops*), write CSS
of your own for that one part, and keep the classes around it.

## Install

Look first: the project may already load it, from `@relayoutui/relayout` in
`package.json` or a `relayout.css` in its files. This skill describes the
latest release. With an older one, the Changelog
(https://relayout.net/docs/changelog/) says what changed, and `check` checks
against the version installed.

- **With a bundler** (Vite, webpack): `npm install @relayoutui/relayout`,
  then once, in the app's entry:

  ```js
  import '@relayoutui/relayout/relayout.css';
  ```

- **A page with no build:** a `<link>` in the `<head>`, with the version
  pinned, since a release before 1.0 can rename a class.
  `npm view @relayoutui/relayout version` gives the latest:

  ```html
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@relayoutui/relayout@VERSION/dist/css/relayout.css" />
  ```

- **Sass:** `@use "@relayoutui/relayout/dist/css/relayout";`, built with
  `sass --load-path=node_modules`.

The colors are light until the page sets a `color-scheme`. To follow the
system's dark mode, the page's CSS has
`:root { color-scheme: light dark; }`, and `body` takes its colors from the
palette: `<body class="rl-bg-surface rl-color-primary">`.

A page needs only the CSS. The one element, `<rl-div>`, is for markup inside
a shadow root ([references/elements.md](references/elements.md)).

## The loop

Each time you write or change markup:

1. **Write it** with the classes. Look up a class you aren't sure of (*Where
   to look*); never guess one.
2. **Check the names**, in the files you wrote:

   ```sh
   npx @relayoutui/relayout check src
   ```

   It takes files and folders, a folder with its subfolders except
   `node_modules` and folders whose name starts with a dot, and reads any
   kind of file: HTML, JSX, Vue, CSS and the rest. It lists each `rl-`
   class, `--rl-` variable and `<rl->` element that the installed Relayout
   doesn't have, with its file, line and column and what to write: the class
   a typo was meant to be, the sizes of a family, or what replaced a name
   Relayout dropped. It exits with 1 when it lists one. Fix each, and check
   again until it says every name is Relayout's.
3. **Look at the page.** The script `scripts/look.mjs`, in this skill's
   folder, takes pictures of it at a phone width (375 px) and a desktop
   width (1280 px), and at the desktop width in dark mode, and measures what
   a picture can hide:

   ```sh
   node <this skill's folder>/scripts/look.mjs index.html
   node <this skill's folder>/scripts/look.mjs http://localhost:5173/settings
   ```

   A plain HTML file opens as it is. A page of an app needs its dev server:
   start it, in the background, and give the script its address. The script
   writes the pictures to `.relayout/` in the current folder, and prints:

   - a page wider than the phone, which scrolls sideways, and the elements
     that stick out;
   - an element with an `rl-` class and content inside that has no height or
     no width, such as a frame whose parent has no height;
   - an element whose margin adds to the gap of its layout: one the page's
     CSS sets, or the browser's at the sides of a `figure` or a `blockquote`
     in a row (*Writing it*);
   - `relayout.css` not loaded on the page, and each file the page failed to
     load.

   It needs Playwright in the project: `npm install --no-save playwright`,
   once. When it can't start a browser, it says why; with none installed,
   run `npx playwright install chromium`. When no browser can run at all,
   say so, and ask the developer to look at both widths. When it can't open
   the page, check that the dev server is running at that address.

   Read every picture and compare it with what was asked: the columns and
   their order, what wraps or stacks at the phone width, what sticks out or
   is cut, alignment and spacing, and what should line up across cards side
   by side, such as their buttons at the bottom
   ([patterns.md](references/patterns.md), *Cards whose buttons line up*).
   In the dark picture, check that the text reads on its background, where
   the page follows dark mode. Fix what is off, then check and look again:
   a fix moves what comes after it.
4. **Tell the developer** what changed, which widths you looked at, and what
   you couldn't check.

## A page

```html
<body class="rl-bg-surface rl-color-primary rl-font-sans">
    <div class="rl-column rl-height-screen-min">
        <header class="rl-border-bottom">
            <div class="rl-row rl-justify-between rl-gap-m rl-width-xl rl-center-self rl-padding-x-l rl-padding-y-m">
                <strong>Acme</strong>
                <nav class="rl-row rl-gap-l">
                    <a href="/docs">Docs</a>
                    <a href="/pricing">Pricing</a>
                    <a href="/login">Sign in</a>
                </nav>
            </div>
        </header>
        <main class="rl-column rl-gap-2xl rl-height-fill rl-width-xl rl-center-self rl-padding-x-l rl-padding-y-2xl">
            <section class="rl-column rl-align-center rl-gap-l">
                <h1>Ship your next idea</h1>
                <p class="rl-color-muted">Plans, docs and a team that answers.</p>
                <div class="rl-row rl-justify-center rl-gap-m">
                    <a href="/start">Get started</a>
                    <a href="/docs">Read the docs</a>
                </div>
            </section>
            <section class="rl-grid rl-grid-fit-l rl-gap-l">
                <article class="rl-column rl-gap-s rl-padding-l rl-border rl-radius-m">
                    <h2 class="rl-text-xl">Fast</h2>
                    <p>Pages in a day.</p>
                </article>
                <article class="rl-column rl-gap-s rl-padding-l rl-border rl-radius-m">
                    <h2 class="rl-text-xl">Plain</h2>
                    <p>Classes that say what they do.</p>
                </article>
                <article class="rl-column rl-gap-s rl-padding-l rl-border rl-radius-m">
                    <h2 class="rl-text-xl">Yours</h2>
                    <p>Your own CSS beside it.</p>
                </article>
            </section>
        </main>
        <footer class="rl-border-top rl-color-muted">
            <div class="rl-row rl-justify-between rl-gap-m rl-width-xl rl-center-self rl-padding-x-l rl-padding-y-m">
                <span>© Acme</span>
                <a href="/privacy">Privacy</a>
            </div>
        </footer>
    </div>
</body>
```

- The outer column is at least as tall as the window
  (`rl-height-screen-min`), and the main area takes the height the header
  and footer leave (`rl-height-fill`), so the footer stays at the bottom of
  a short page. A longer page grows and scrolls.
- The browser gives `body` an 8px margin, which makes a column as tall as
  the window 16px taller than it, so a short page scrolls. The page's CSS
  sets `body { margin: 0; }`. The headings and paragraphs need nothing: a
  layout takes the browser's margins off its children (*Writing it*).
- The header's two groups are pushed to its ends (`rl-justify-between`). On
  a phone, the links wrap below the name.
- The main area is at most 1024px wide (`rl-width-xl`) and centered
  (`rl-center-self`). The header and the footer run across the window with
  their borders, and the rows inside them take the main area's width,
  centering and side padding, so all three line up.
- The hero's column centers its children and their text (`rl-align-center`).
- The grid puts as many cards side by side as fit at 200px or more each
  (`rl-grid-fit-l`), and stacks them on a phone.

## What depends on the parent

Each class does one thing, but where it applies depends on the element
around it. These ten rules are what goes wrong most:

1. **A row wraps by default.** Elements that don't fit continue on the next
   line. `rl-nowrap` keeps them on one line, where they get narrower
   instead.
2. **Fill goes on the child, and its direction comes from the parent.** In a
   row, `rl-width-fill` takes the width the others leave, and
   `rl-height-fill` stretches the child to the row's height. In a column,
   `rl-height-fill` takes the height the others leave, and `rl-width-fill`
   stretches it across. A fill element in a wrapping row is at least 8rem
   (128px) wide, so with less left it moves to a line of its own. The
   content beside a sidebar sets 16rem on its row
   ([patterns.md](references/patterns.md), *Sidebars*).
3. **A row that holds scrolling areas needs `rl-nowrap`.** A wrapping row
   grows to fit its tallest child, so nothing in it ever overflows, and
   nothing scrolls.
4. **`rl-scroll` goes on the innermost area only.** A scrolling box clips
   the shadows, focus rings and dropdowns inside it, and an `rl-sticky-top`
   inside it sticks to it, not to the window.
5. **A grid takes its width from its parent.** In a row it needs
   `rl-width-fill`, and in a column with `rl-align-start` or
   `rl-align-center` a width: as wide as its content, it is one column.
6. **A divider is a direct child of a layout, and follows it.** An empty
   `<hr class="rl-divider">` is a line across a column and a line down a
   row.
7. **`rl-justify-between` is for two children.** With three or more, each
   wrapped line is spaced on its own, and nothing lines up. To push one
   child to the end, group the others in a row.
8. **`rl-width-*` only limits the width, and `rl-center-self` centers.** A
   centered wrapper takes both.
9. **A frame needs a parent with a height.** It centers its content in the
   width and the height of its parent, so in a parent as tall as its content
   it has nothing to center in.
10. **Two `rl-height-fill` children share the height by their content.**
    Each gets its content's height and an equal share of what is left. Equal
    panes need CSS of your own (*Where it stops*).

[references/layouts.md](references/layouts.md) says more on each.

## Writing it

- Put a layout on the container, and the utilities that place it (gap,
  padding, alignment) beside it. On a child go only the classes that
  describe its place in the parent: `rl-width-fill`, `rl-height-fill`,
  `rl-scroll` and `rl-center-self`.
- Use the element that carries the meaning (`header`, `nav`, `main`, `ul`,
  `form`, `button`) and put the classes on it. A plain `div` only where no
  element fits.
- Space siblings with `rl-gap-*`, not margins. `rl-padding-*` is the space
  inside.
- The browser gives headings, paragraphs, lists, `pre`, `figure` and
  `blockquote` a margin above and below. A column, a row and a grid take
  those off their children, so the gap is the only space between them. A
  margin the page's own CSS sets still applies, and adds to the gap rather
  than merging with it, unless the page keeps it in a cascade layer declared
  before Relayout's (*With Tailwind*, below). Running text, such as an
  article or the body of a docs page, keeps its margins: put it in an
  element with no layout class, where they space it as the browser does.
- **With Tailwind**, which keeps its CSS in cascade layers, load Relayout
  into a layer of its own between Tailwind's `base` and `components`.
  Loaded after Tailwind without it, Relayout's defaults, which sit in the
  `rl-defaults` layer, beat Tailwind's classes: `mt-4` on a layout's child
  gives no margin. The first line sets the order, so it comes first:

  ```css
  @layer theme, base, relayout, components, utilities;
  @import "@relayoutui/relayout/relayout.css" layer(relayout);
  @import "tailwindcss";
  ```
- Say what grows: the element that should take the rest of a row is
  `rl-width-fill`, and of a column `rl-height-fill`.
- Classes combine freely:
  `<div class="rl-column rl-gap-m rl-padding-l rl-border rl-radius-m rl-width-l">`.
- A page wrapper is `rl-width-*` with `rl-center-self`, with
  `rl-padding-x-*` so the content keeps off the edges on a phone.
- The height of the window is `rl-height-screen` for an app shell that
  scrolls inside, and `rl-height-screen-min` for a page that grows and
  scrolls. Inside a layout, `rl-height-fill`.
- The extras are optional. Use the palette, fonts and shadows when the
  project has no colors or type of its own; keep the project's where it has
  them.
- Every element with an `rl-` class keeps the browser's focus ring. Take it
  off with `rl-outline-none` only where the page draws its own on
  `:focus-visible`.
- Each scale is closed: gap and padding go `0`, `xs`, `s`, `m`, `l`, `xl`,
  `2xl` (0 to 36px), and so do the text sizes and the widths, without `0`. A
  number or a word such as `medium` is no size of Relayout's.

## Where it stops

These have no class. Write the CSS for that one part, in the project's
stylesheet or a `style` attribute, and keep the classes around it:

- **A change at a width:** hiding an element on a phone, or turning a row
  into a column all at once. A media query, or a container query to follow
  an element's width. [references/patterns.md](references/patterns.md) has a
  menu and a drawer that fold this way.
- **Set columns and spans:** `grid-template-columns: repeat(3, 1fr)`,
  `2fr 1fr`, `max-content 1fr` for labels beside fields;
  `grid-column: span 2` or `1 / -1`, on an `rl-grid`.
- **A sidebar's width:** `width: 14rem` on the sidebar.
- **A shape for media:**
  `aspect-ratio: 16 / 9; width: 100%; object-fit: cover` on the image.
- **Anything over the page:** badges, dropdowns, tooltips and dialogs:
  `position: absolute` against a `position: relative` parent, or a
  `<dialog>`.
- **Equal panes, one above the other:** `flex: 1 1 0; min-height: 0` on
  each, with `rl-scroll`.
- **A value outside a scale:** a line of CSS (`padding: 12px`), or the
  scale's variable for the whole page (`:root { --rl-space-m: 0.75rem; }`).
- **The look of components:** buttons, inputs, links, the colors and fonts
  of a brand. Relayout places elements; how they look is the project's.

## Where to look

| File | What it covers |
|---|---|
| [references/layouts.md](references/layouts.md) | `rl-column`, `rl-row`, `rl-grid` and its cell sizes, `rl-frame`, fill and scroll, wrapping |
| [references/utilities.md](references/utilities.md) | The spacing scale, gap, padding, width, alignment and justification, height, sticky |
| [references/extras.md](references/extras.md) | Border, radius, divider, shadow, outline, the palette and dark mode, fonts and text, the custom properties |
| [references/elements.md](references/elements.md) | `<rl-div>` inside a shadow root, loading its script, React, Vue and TypeScript |
| [references/patterns.md](references/patterns.md) | Pages and parts to start from: headers, a page with its footer at the bottom, an app shell, sidebars, a menu and a drawer that fold, forms, cards |

Every class and custom property, built from the stylesheet of the latest
release, is on https://relayout.net/docs/reference/. The docs are at
https://relayout.net/docs/.
