# Patterns

Pages and parts to start from. Each is the classes alone, except where it
says what CSS of its own it needs.

## Headers

**Two groups pushed apart.** On a narrow screen the navigation wraps below
the name.

```html
<header class="rl-row rl-justify-between rl-gap-m rl-padding-x-xl rl-padding-y-m">
    <a href="/">Acme</a>
    <nav class="rl-row rl-gap-l">
        <a href="/docs">Docs</a>
        <a href="/pricing">Pricing</a>
    </nav>
</header>
```

**The last child at the end.** `rl-justify-between` is for two children, so
group the others:

```html
<header class="rl-row rl-justify-between rl-gap-m">
    <div class="rl-row rl-gap-m">
        <a href="/">Logo</a>
        <a href="/docs">Docs</a>
        <a href="/pricing">Pricing</a>
    </div>
    <button>Sign in</button>
</header>
```

**A header that stays** while the page scrolls: `rl-sticky-top` with a
background, a sibling of the content.

```html
<body>
    <header class="rl-sticky-top rl-bg-surface rl-row rl-justify-between rl-gap-m rl-padding-m rl-border-bottom">…</header>
    <main>…</main>
</body>
```

## Pages

**Footer at the bottom, the page scrolls.** The column is at least as tall
as the window, and the main area takes the height the header and footer
leave. With more content, the column grows and the page scrolls.

```html
<div class="rl-column rl-height-screen-min">
    <header class="rl-padding-x-xl rl-padding-y-m">…</header>
    <main class="rl-height-fill rl-width-l rl-center-self rl-padding-x-l rl-padding-y-2xl">…</main>
    <footer class="rl-padding-m">…</footer>
</div>
```

**Centered narrow content**, such as a legal page:

```html
<main class="rl-width-l rl-center-self rl-padding-x-l rl-padding-y-2xl">
    <div class="rl-column rl-gap-l">…</div>
</main>
```

**A centered sign-in card.** One element in the middle of the window.
`rl-align-center` also centers the text, which the card inherits, so the
card takes `rl-text-start`.

```html
<div class="rl-column rl-align-center rl-justify-center rl-height-screen-min rl-padding-l">
    <form class="rl-column rl-gap-m rl-padding-l rl-border rl-radius-m rl-width-xs rl-text-start">
        <strong>Sign in</strong>
        <label class="rl-column rl-gap-xs">Email <input type="email" /></label>
        <label class="rl-column rl-gap-xs">Password <input type="password" /></label>
        <button>Sign in</button>
    </form>
</div>
```

**App shell: the header and the sidebar stay, the sidebar and the main area
scroll.** The column is exactly as tall as the window (`rl-height-screen`,
not `-min`), and the row needs `rl-nowrap`. The sidebar's width is the one
line of your own.

```html
<div class="rl-column rl-height-screen">
    <header class="rl-row rl-justify-between rl-padding-m rl-border-bottom">…</header>
    <div class="rl-row rl-nowrap rl-height-fill">
        <nav class="rl-column rl-gap-s rl-padding-m rl-border-end rl-height-fill rl-scroll" style="width: 12em;">
            <a href="#">Nav item 1</a>
            <a href="#">Nav item 2</a>
        </nav>
        <main class="rl-column rl-gap-m rl-padding-m rl-width-fill rl-height-fill rl-scroll">…</main>
    </div>
</div>
```

## Sidebars

**A sidebar that moves below the content on a narrow screen.** The page
scrolls as a whole and nothing scrolls inside. The row sets
`--rl-fill-min: 16rem` in place of the default 8rem, since a main area
narrower than that is too narrow to read beside the sidebar: it drops below
the sidebar under 456px, which is 12em, the gap and 16rem. A smaller
`--rl-fill-min` on the row keeps it beside longer.

```html
<div class="rl-row rl-align-start rl-gap-m" style="--rl-fill-min: 16rem;">
    <aside class="rl-column rl-gap-s rl-padding-m rl-border" style="width: 12em;">
        <a href="#">Nav item 1</a>
        <a href="#">Nav item 2</a>
    </aside>
    <main class="rl-width-fill">…</main>
</div>
```

**The sidebar after the content.** Put it last: it is then on the right, and
it is the sidebar that moves below on a phone, again under 456px. The order of the markup is
the order on a phone; a sidebar on the left that should move below the
content needs `order` in a media or container query of your own.

```html
<div class="rl-row rl-align-start rl-gap-m" style="--rl-fill-min: 16rem;">
    <main class="rl-width-fill">…</main>
    <aside style="width: 12em;">…</aside>
</div>
```

**A picture beside text.** The text takes the width the picture leaves, and
moves below it when less than 8rem is left.

```html
<div class="rl-row rl-align-start rl-gap-l">
    <img src="picture.jpg" alt="" style="width: 8em;" />
    <div class="rl-column rl-gap-s rl-width-fill">
        <strong>A title</strong>
        <p>The text beside the picture.</p>
    </div>
</div>
```

## Forms

**A label above its field** is a column:
`<label class="rl-column rl-gap-xs">Email <input type="email" /></label>`,
and the form a column of them.

**A field and a button.** `rl-nowrap` keeps them on one line, so the field
gets narrower instead of wrapping.

```html
<div class="rl-row rl-nowrap rl-gap-m">
    <input class="rl-width-fill" placeholder="Search" />
    <button>Search</button>
</div>
```

**Labels beside their fields**, in two aligned columns: a grid whose first
column is as wide as the longest label. Set columns have no class, so that
is one line of your own on the grid.

```html
<form class="rl-grid rl-align-center rl-gap-m" style="grid-template-columns: max-content 1fr;">
    <label for="name">Name</label>
    <input id="name" />
    <label for="email">Email address</label>
    <input id="email" type="email" />
</form>
```

**Two fields side by side that stack on a phone:** a grid,
`rl-grid rl-grid-fit-xl rl-gap-m`, with a labeled column in each cell.

## Cards and columns

**A card:**

```html
<article class="rl-column rl-gap-m rl-padding-m rl-border rl-radius-m">
    <div class="rl-row rl-justify-between rl-gap-m">
        <strong>Title</strong>
        <a href="#">Action</a>
    </div>
    <hr class="rl-divider" />
    <p>Card body content.</p>
</article>
```

**A grid of cards** that stacks on a phone:

```html
<div class="rl-grid rl-grid-fit-l rl-gap-l">
    <article class="rl-column rl-gap-m rl-padding-l rl-border rl-radius-m rl-bg-surface-alt">
        <h3>Card title</h3>
        <p>Description</p>
    </article>
</div>
```

**Cards whose buttons line up**, such as pricing plans. The cells of a
grid row are as tall as the tallest, and in each card the part above the
button takes the height left (`rl-height-fill`), so every button sits at
the bottom of its card, whatever is above it. In an `rl-row`, which
centers its children, add `rl-align-stretch` to make the cards as tall.

```html
<div class="rl-grid rl-grid-fit-l rl-gap-l">
    <article class="rl-column rl-gap-m rl-padding-l rl-border rl-radius-m">
        <h3>Team</h3>
        <ul class="rl-column rl-gap-xs rl-height-fill">
            <li>Unlimited members</li>
            <li>Unlimited notes</li>
        </ul>
        <a href="#">Choose Team</a>
    </article>
</div>
```

**Equal columns that stack** on narrow screens:
`<div class="rl-grid rl-gap-m">`, a cell for each.

**Equal columns that never stack:**

```html
<div class="rl-row rl-nowrap rl-gap-m">
    <div class="rl-width-fill">First</div>
    <div class="rl-width-fill">Second</div>
    <div class="rl-width-fill">Third</div>
</div>
```

**Tags:**

```html
<div class="rl-row rl-gap-xs">
    <span class="rl-border rl-radius-full rl-padding-x-s">React</span>
    <span class="rl-border rl-radius-full rl-padding-x-s">TypeScript</span>
</div>
```

## Header links that fold into a menu

Wrapping is the default when the links don't fit. To fold them behind a
button instead, put them in a `<details>`: the `<summary>` is the button and
the links sit inside it, so nothing is linked by `id` and no JavaScript is
needed. Whether to fold is a choice about a width, which a class can't make,
so this needs CSS of its own: a container query (`32em` here, your choice),
which follows the width of an element instead of the window's.

```html
<style>
    .shell { container-type: inline-size; }
    .menu { position: relative; }
    .menu > summary {
        display: flex; align-items: center; justify-content: center;
        box-sizing: border-box; width: 2.25rem; height: 2.25rem;
        border: var(--rl-border-default); border-radius: 0.5rem;
        list-style: none; cursor: pointer;
    }
    .menu > summary::-webkit-details-marker { display: none; }
    /* A layer over the page that belongs to the summary: a click outside the menu closes it */
    .menu[open] > summary::before { content: ""; position: fixed; inset: 0; z-index: 1; }
    .menu > nav {
        position: absolute; top: calc(100% + 0.5rem); right: 0; z-index: 2; width: max-content;
        border: var(--rl-border-default); border-radius: 0.5rem;
        background: var(--rl-color-surface-alt); box-shadow: var(--rl-shadow-m);
    }
    @container (min-width: 32em) {
        /* The links show inline, whether the details is open or not */
        .menu::details-content { content-visibility: visible; }
        .menu > summary { display: none; }
        /* The nav is a column in the menu and a row here: a class can't change with the width */
        .menu > nav {
            position: static; flex-direction: row; width: auto;
            padding: 0; border: 0; background: none; box-shadow: none;
        }
    }
</style>

<div class="shell">
    <header class="rl-row rl-nowrap rl-justify-between rl-gap-m rl-padding-m">
        <strong>Acme</strong>
        <details class="menu">
            <summary aria-label="Menu">⋮</summary>
            <nav class="rl-column rl-gap-l rl-padding-l">
                <a href="#">Product</a>
                <a href="#">Pricing</a>
                <a href="#">Docs</a>
            </nav>
        </details>
    </header>
</div>
```

- A divider in the nav needs
  `width: 0; height: auto; border-top: 0; border-left: var(--rl-border-default)`
  in the query to stand upright, since the classes don't change with the
  width.
- Esc doesn't close it. The Popover API (`popover` on the nav,
  `popovertarget` on a button) gives Esc and focus handling, but names the
  menu by `id`.
- `::details-content` is a recent CSS feature: check it against the browsers
  the project supports.

## A sidebar that folds into a drawer

The same `<details>` holds the sidebar. Below the width a button in the
header opens it as a drawer over the page, with the rest dimmed, and the
main area has the full width. From the width up it is a column of the row.

```html
<style>
    .shell { position: relative; container-type: inline-size; }
    /* Below the width the button sits at the start of the header, which leaves room for it */
    .shell > header {
        min-height: calc(2.25rem + 2 * var(--rl-space-m));
        padding-left: calc(2.25rem + 2 * var(--rl-space-m));
    }
    .drawer > summary {
        position: absolute; top: var(--rl-space-m); left: var(--rl-space-m);
        display: flex; align-items: center; justify-content: center;
        box-sizing: border-box; width: 2.25rem; height: 2.25rem;
        border: var(--rl-border-default); border-radius: 0.5rem;
        list-style: none; cursor: pointer;
    }
    .drawer > summary::-webkit-details-marker { display: none; }
    /* A layer over the window that belongs to the summary: a click on it closes the drawer */
    .drawer[open] > summary::before {
        content: ""; position: fixed; inset: 0; z-index: 1; background: hsl(0 0% 0% / 0.5);
    }
    .drawer > aside {
        position: absolute; inset: 0 auto 0 0; z-index: 2; width: min(12rem, 85%); overflow: auto;
        border-right: var(--rl-border-default); background: var(--rl-color-surface); box-shadow: var(--rl-shadow-xl);
    }
    @container (min-width: 32em) {
        .shell > header { min-height: 0; padding-left: var(--rl-space-m); }
        .drawer::details-content { content-visibility: visible; }
        .drawer > summary { display: none; }
        .drawer { align-self: stretch; border-right: var(--rl-border-default); }
        .drawer > aside { position: static; width: 12rem; border-right: 0; background: none; box-shadow: none; }
    }
</style>

<div class="shell rl-column rl-height-screen">
    <header class="rl-row rl-gap-m rl-padding-m rl-border-bottom"><strong>Acme</strong></header>
    <div class="rl-row rl-nowrap rl-height-fill">
        <details class="drawer">
            <summary aria-label="Sections">☰</summary>
            <aside>
                <nav class="rl-column rl-gap-m rl-padding-m">
                    <a href="#">Overview</a>
                    <a href="#">Layouts</a>
                </nav>
            </aside>
        </details>
        <main class="rl-column rl-gap-m rl-width-fill rl-height-fill rl-scroll rl-padding-m">…</main>
    </div>
</div>
```

- Below the width the button and the drawer are placed against `.shell`,
  since nothing between them is positioned: the button over the start of
  the header, the drawer over the whole page, header included. With nothing
  left in its flow, the `<details>` takes no width in the row.
- The header's padding and height leave room for the button. The `rl-`
  classes can't, since they don't change with the width.
- Like the menu, it closes on a click outside, not on Esc.
