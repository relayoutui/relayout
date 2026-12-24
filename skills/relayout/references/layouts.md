# Layouts

Four layouts set the direction of their children: `rl-column`, `rl-row`,
`rl-grid` and `rl-frame`. Each is `box-sizing: border-box`, and spaces its
children by `--rl-gap-default` (0) until an `rl-gap-*` class says otherwise.
A column, a row and a grid take the browser's margins above and below off
their children, so the gap is the only space between them. A margin the
page's CSS sets still applies, unless the page keeps it in a cascade layer
declared before Relayout's ([SKILL.md](../SKILL.md), *With Tailwind*). A
frame's child, a `dialog` and a popover keep the browser's.

## `rl-column`

Children one under another, each the full width of the column
(`align-items: stretch`), from the top (`justify-content: start`). Use it
for page structure, forms, and any run of elements with even spacing.

```html
<div class="rl-column rl-gap-l">
    <div>Item 1</div>
    <div>Item 2</div>
</div>
```

- The children of a column don't shrink. Only a child with `rl-height-fill`
  gives up height, so one can scroll inside the column (*Fill and scroll*).
- `rl-align-start`, `rl-align-center` and `rl-align-end` place the children
  across the column, and align their text the same way. `rl-text-start`,
  `rl-text-center` or `rl-text-end` on the column, or a rule of the page's
  own for the column, wins over that text alignment:
  `rl-column rl-align-center rl-text-start` centers the children and starts
  each line of their text at the start. A page rule for the column in a
  cascade layer declared before Relayout's loses to that alignment. A rule
  for a child sets that child's own alignment, in any layer.
- In a column with `rl-align-*`, a child is as wide as its content.
  `rl-width-fill` on the child stretches it across again.

## `rl-row`

Children side by side, centered across the row (`align-items: center`), from
the start (`justify-content: start`). **It wraps by default:** elements that
don't fit continue on the next line. Use it for headers, toolbars,
navigation, groups of buttons, tags, and a sidebar beside content.

```html
<div class="rl-row rl-gap-s">
    <span>Node.js</span>
    <span>Python</span>
    <span>PHP</span>
</div>
```

- `rl-nowrap` keeps the children on one line, where they get narrower
  instead of wrapping.
- `rl-nowrap-scroll` keeps them on one line and scrolls the row sideways, by
  touch too: a strip of tags or cards.
- `rl-wrap-reverse` wraps the lines upward.
- `rl-justify-between` pushes two groups to the ends. `rl-width-fill` on one
  child makes it take the rest of the width (*Fill and scroll*).
- `rl-align-start` puts the children at the top, which a sidebar beside
  content wants. `rl-align-baseline` lines up text of different sizes on one
  baseline.

## `rl-grid`

Cells of equal width. Each has a minimum width, as many fit side by side as
the width allows, the ones that don't fit continue on a new line, and the
cells widen to share what is left. Use it for cards, a gallery, and equal
columns that stack on a phone.

```html
<div class="rl-grid rl-grid-fit-l rl-gap-l">
    <div>Card</div>
    <div>Card</div>
    <div>Card</div>
</div>
```

| Class | Minimum width of a cell |
|---|---|
| `rl-grid-fit-xs`, `rl-grid-fill-xs` | 3.125rem (50px) |
| `rl-grid-fit-s`, `rl-grid-fill-s` | 6.25rem (100px), the default |
| `rl-grid-fit-m`, `rl-grid-fill-m` | 9.375rem (150px) |
| `rl-grid-fit-l`, `rl-grid-fill-l` | 12.5rem (200px) |
| `rl-grid-fit-xl`, `rl-grid-fill-xl` | 15.625rem (250px) |
| `rl-grid-fit-2xl`, `rl-grid-fill-2xl` | 20rem (320px) |

- `rl-grid-fit-*` (`auto-fit`) lets the cells grow over empty columns: three
  cards in a wide grid share its width. `rl-grid-fill-*` (`auto-fill`) keeps
  the empty columns: three cards keep the width they would have in a full
  line.
- A cell is never wider than the grid: in a grid narrower than one cell's
  minimum, the one column shrinks to fit.
- **A grid takes its width from its parent.** When its width comes from its
  content, it is one column: in a row without `rl-width-fill`, in a column
  with `rl-align-start`, `-center` or `-end`, and in an inline-block. Give
  it a width: in a row, `rl-width-fill`.
- `rl-gap-wrap-*` sets the gap between the rows of cells apart from the gap
  between cells.
- Set columns (`repeat(3, 1fr)`) and a cell across two columns are CSS of
  your own: `grid-template-columns` on the grid, `grid-column` on the cell.

For equal columns that never stack, use a row: `rl-row rl-nowrap` with
`rl-width-fill` on each child.

## `rl-frame`

Centers its content in the width and the height of its parent, and keeps
each child inside it. An image in it gets `object-fit: contain`: the whole
image shows, with empty bands where its shape differs. Use it for images,
media, and one thing in the middle of a box.

```html
<div style="height: 12rem;">
    <div class="rl-frame">
        <img src="photo.jpg" alt="" />
    </div>
</div>
```

- **The frame is `height: 100%`, so its parent needs a height.** In a parent
  as tall as its content, the frame is too, and has nothing to center in.
- A child doesn't scroll on its own: put `rl-scroll` on the child that
  should.
- A crop to a shape (`aspect-ratio`, `object-fit: cover`) is CSS of your own
  on the image.

## Fill and scroll

A child grows with `rl-width-fill` or `rl-height-fill`. Both go on the
**child**, and which way each grows depends on its **parent's direction**:

| | in an `rl-row` | in an `rl-column` |
|---|---|---|
| `rl-width-fill` | takes the width the others leave | stretches across the column, with `rl-align-*` on the column too |
| `rl-height-fill` | stretches to the row's height | takes the height the others leave |

- Any child can fill, not only the first or the last. Two fill children of a
  row share its width equally, whatever their content. In a column, each
  gets its content's height and an equal share of what is left, so they are
  the same height only when their content is.
- **The minimum in a row that wraps.** A fill child there is at least
  `--rl-fill-min` wide, 8rem (128px), or the row's width when that is less,
  so it moves to a line of its own before it gets narrower. `--rl-fill-min`
  is a length: a larger one on the row moves the child sooner, as the 16rem
  the content beside a sidebar sets ([patterns.md](patterns.md),
  *Sidebars*), a smaller one keeps it beside the others longer, and `0px`
  keeps it beside them at any width. In a row with `rl-nowrap` the
  child has no minimum, and can shrink below its content. In an
  `rl-nowrap-scroll` strip it takes what is left, down to its longest word.
- Content wider than a fill child, such as a long line of code or a table,
  shows past it rather than widening it: put `rl-scroll` on that content.
- **Fill needs a row whose width comes from its parent.** A row as wide as
  its content (in a column with `rl-align-start`, `-center` or `-end`, in a
  popover or a menu placed with `position: absolute`, in an inline-block)
  has no space to fill, and a fill child narrower than the minimum moves
  below the others. Leave `rl-width-fill` off there, or set
  `--rl-fill-min: 0px` on that row.
- A fill child in a column can shrink below its content, and the column's
  other children never shrink: only the fill child gives up space.

**Scrolling is separate: `rl-scroll`** (`overflow: auto`). `rl-height-fill`
and `rl-height-full` don't scroll on their own. Put `rl-scroll` on the
element that should scroll, and only on the innermost one: a scrolling box
clips the dropdowns, tooltips, shadows and focus rings inside it, and an
`rl-sticky-top` inside it sticks to it, not to the window.

- A row whose children scroll inside a set height needs `rl-nowrap`: a
  wrapping row grows to fit its tallest child, so nothing in it ever
  overflows.
- `rl-height-full` (`height: 100%`) is as tall as the parent whatever the
  others are, so beside siblings it pushes the ones after it out of the
  parent. Use it for a single child, such as an app's root. `rl-height-fill`
  takes what the others leave, and works only in a column or a row.
- Two `rl-height-fill` children of a column split its height by their
  content, not equally. Equal panes take `flex: 1 1 0; min-height: 0` in
  your own CSS, with `rl-scroll` on each.

```html
<!-- the field takes the width the button leaves -->
<div class="rl-row rl-nowrap rl-gap-m">
    <input class="rl-width-fill" />
    <button>Search</button>
</div>
```

## `rl-justify-between`

`justify-content: space-between`: the first child at the start, the last at
the end, which suits two children. With three or more, each wrapped line of
a row is spaced on its own, so nothing lines up with the line above: group
the children into two. In a column with a height, the first child sits at
the top and the last at the bottom.

## Nesting

Layouts nest: a column of rows, a row with a column in it, a grid of
columns. Each element is one layout, and a child that is itself a layout
takes its parent's fill and alignment like any child.

```html
<article class="rl-column rl-gap-m rl-padding-l rl-border rl-radius-m">
    <div class="rl-row rl-justify-between rl-gap-m">
        <strong>Title</strong>
        <span class="rl-color-muted">Today</span>
    </div>
    <hr class="rl-divider" />
    <p>The body of the card.</p>
</article>
```
