import { afterEach, describe, expect, it } from 'vitest';
import '../dist/css/relayout.css';
import '../dist/js/relayout.js';
import { FORMS, PAGE_FORMS, layoutOf, mount, round, type Form, type Layout } from './stage.js';

// A column, a row and a grid take the browser's margins off their children, since a flex or grid layout adds a margin
// to the gap rather than collapsing it: a heading and a paragraph in a column with rl-gap-m would be about 40px apart,
// not 8px. The rule is in the cascade layer rl-defaults, so it beats the browser's own styles and loses to a rule of the
// page's, whatever its weight and the load order, unless the page keeps it in a cascade layer declared before
// rl-defaults: a margin the page sets, as a margin-top: auto that pushes a child to the end, still applies. Inside a
// shadow root the component's own rules are where the page's would be. Only the layout's own children lose them, and
// a frame keeps its child's. A dialog and a popover keep theirs, which center them in the window.

const LAYOUTS: Layout[] = ['column', 'row', 'grid'];
const added: HTMLStyleElement[] = [];

/** Adds a style sheet to the head: at its start, so relayout.css and everything after it come later, or at its end. */
function addStyle(css: string, where: 'before' | 'after'): void
{
    const style = document.createElement('style');
    style.textContent = css;
    if (where === 'before') document.head.prepend(style);
    else document.head.append(style);
    added.push(style);
}

afterEach(() =>
{
    for (const style of added.splice(0)) style.remove();
});

/** Text the browser gives margins to: a heading, a paragraph, a list and another paragraph. */
const TEXT = '<h2>Heading</h2><p>Paragraph</p><ul><li>Item</li></ul><p>Paragraph</p>';

const marginsOf = (element: HTMLElement): string[] =>
{
    const style = getComputedStyle(element);
    return [style.marginTop, style.marginBottom];
};

/** The space between each child and the next, top to bottom. */
const spacesBetween = (children: HTMLElement[]): number[] =>
    children.slice(1).map((child, index) =>
    {
        const above = children[index].getBoundingClientRect();
        return round(child.getBoundingClientRect().top - above.bottom);
    });

describe('the browser\'s margins on a layout\'s children', () =>
{
    it('are there on text outside a layout, which is what the rule takes off', async () =>
    {
        const { all, remove } = await mount(`<div>${TEXT}</div>`);
        expect(all('h2, p, ul').every(element => marginsOf(element).every(margin => margin !== '0px'))).toBe(true);
        remove();
    });

    describe.each(FORMS)('in the %s form', form =>
    {
        it.each(LAYOUTS)('come off the children of a %s', async layout =>
        {
            const { all, remove } = await mount(layoutOf(form, layout, [], '', TEXT), { form });
            expect(all('h2, p, ul').map(marginsOf)).toEqual(Array(4).fill(['0px', '0px']));
            remove();
        });

        it('leave a column\'s children as far apart as its gap class', async () =>
        {
            const { all, remove } = await mount(layoutOf(form, 'column', ['rl-gap-m'], '', TEXT), { form });
            expect(spacesBetween(all('h2, p, ul'))).toEqual([8, 8, 8]);
            remove();
        });

        it('leave a row as tall as its tallest child', async () =>
        {
            const { target, all, remove } = await mount(layoutOf(form, 'row', ['rl-gap-m'], '', '<p>Paragraph</p><button>Button</button>'), { form });
            const tallest = Math.max(...all('p, button').map(child => child.getBoundingClientRect().height));
            expect(round(target.getBoundingClientRect().height)).toBe(round(tallest));
            remove();
        });

        it('leave a grid\'s rows as far apart as its gap class', async () =>
        {
            const { all, remove } = await mount(layoutOf(form, 'grid', ['rl-grid-fit-2xl', 'rl-gap-m'], '', '<p>Paragraph</p><p>Paragraph</p>'), { form });
            expect(spacesBetween(all('p'))).toEqual([8]);
            remove();
        });

        it.each(LAYOUTS)('stay on what is inside a child of a %s', async layout =>
        {
            const { all, remove } = await mount(layoutOf(form, layout, [], '', '<div><p>Paragraph</p></div>'), { form });
            expect(marginsOf(all('p')[0])).toEqual(['16px', '16px']);
            remove();
        });

        it('stay on the child of a frame', async () =>
        {
            const { all, remove } = await mount(layoutOf(form, 'frame', [], '', '<p>Paragraph</p>'), { form });
            expect(marginsOf(all('p')[0])).toEqual(['16px', '16px']);
            remove();
        });
    });
});

describe('a dialog and a popover in a layout', () =>
{
    /** Whether the element is as far from the window's bottom as from its top. */
    const centered = (element: HTMLElement): boolean =>
    {
        const box = element.getBoundingClientRect();
        return Math.abs(box.top - (innerHeight - box.bottom)) <= 1;
    };

    describe.each(FORMS)('in the %s form', form =>
    {
        it.each(LAYOUTS)('opens a modal dialog in a %s in the middle of the window', async layout =>
        {
            const { all, remove } = await mount(layoutOf(form, layout, ['rl-gap-m'], '', '<p>Paragraph</p><dialog>Dialog</dialog>'), { form });
            const [dialog] = all('dialog') as HTMLDialogElement[];
            dialog.showModal();
            expect(centered(dialog)).toBe(true);
            dialog.close();
            remove();
        });

        it.each(LAYOUTS)('opens a popover in a %s in the middle of the window', async layout =>
        {
            const { all, remove } = await mount(layoutOf(form, layout, ['rl-gap-m'], '', '<p>Paragraph</p><div popover>Popover</div>'), { form });
            const [popover] = all('[popover]');
            popover.showPopover();
            expect(centered(popover)).toBe(true);
            popover.hidePopover();
            remove();
        });
    });
});

/** Where a rule of the page's own is: the page's style sheet, before or after relayout.css, or the component's. */
const PLACES: { form: Form; where: 'before' | 'after'; name: string }[] = [
    ...PAGE_FORMS.flatMap(form => (['before', 'after'] as const).map(where => ({ form, where, name: `the ${form} form, from a style sheet ${where} relayout.css` }))),
    { form: 'shadow', where: 'after', name: 'the shadow form, from the component\'s style sheet' },
];

/** Mounts the markup with the rule in the page's style sheet, or in the component's in the shadow form. */
async function mountWith(form: Form, css: string, where: 'before' | 'after', html: string)
{
    if (form !== 'shadow') addStyle(css, where);
    return mount(html, form === 'shadow' ? { form, componentCss: css } : { form });
}

describe('a margin of the page\'s own on a layout\'s child', () =>
{
    describe.each(PLACES)('in $name', ({ form, where }) =>
    {
        // A cascade layer declared before relayout.css is under the rule's: see the last test
        it.each([
            { name: 'a rule for the element', css: 'h2 { margin-top: 32px; }' },
            { name: 'a rule with no weight', css: ':where(h2) { margin-top: 32px; }' },
            ...where === 'after' ? [{ name: 'a rule in a cascade layer', css: '@layer page { h2 { margin-top: 32px; } }' }] : [],
        ])('applies with $name', async ({ css }) =>
        {
            const { all, remove } = await mountWith(form, css, where, layoutOf(form, 'column', ['rl-gap-m'], '', TEXT));
            expect(marginsOf(all('h2')[0])).toEqual(['32px', '0px']);
            remove();
        });

        it('pushes a child to the end of a column with margin-top: auto', async () =>
        {
            const html = layoutOf(form, 'column', ['rl-gap-m'], 'height: 200px;', '<p>Paragraph</p><p class="push">Paragraph</p>');
            const { target, all, remove } = await mountWith(form, '.push { margin-top: auto; }', where, html);
            const [, pushed] = all('p');
            expect(round(pushed.getBoundingClientRect().bottom)).toBe(round(target.getBoundingClientRect().bottom));
            remove();
        });
    });

    // A rule of the page's own in a cascade layer declared before relayout.css is under the rule's layer, as with the
    // padding default. Recorded here so a change to it is noticed. An <rl-div> in the page has relayout.css's rules too,
    // so it is the same there.
    it.each(PAGE_FORMS)('is taken off from a cascade layer declared before relayout.css, in the %s form', async form =>
    {
        addStyle('@layer page { h2 { margin-top: 32px; } }', 'before');
        const { all, remove } = await mount(layoutOf(form, 'column', [], '', TEXT), { form });
        expect(marginsOf(all('h2')[0])).toEqual(['0px', '0px']);
        remove();
    });
});
