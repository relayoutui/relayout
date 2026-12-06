import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DROPPED, checkText, readNames } from '../../cli/check.mjs';

// The check behind `relayout check`, on the names of the built stylesheet and the package's element manifest. A
// text is read as words, so the same rules hold in HTML, JSX, Vue and CSS.

const ROOT = new URL('../../', import.meta.url);
const read = (file: string) => readFileSync(new URL(file, ROOT), 'utf8');
const names = readNames(read('dist/css/relayout.css'), JSON.parse(read('custom-elements.json')));

/** The problems of a text, as `name: message`, in order. */
const problemsOf = (text: string) => checkText(text, names).map(problem => `${problem.name}: ${problem.message}`);

describe('the names of Relayout', () =>
{
    it('are read from the stylesheet and the element manifest', () =>
    {
        expect(names.classes).toContain('rl-row');
        expect(names.classes).toContain('rl-gap-wrap-2xl');
        expect(names.classes).toContain('rl-bg-surface-alt');
        expect(names.variables).toContain('--rl-fill-min');
        expect(names.elements).toEqual(new Set(['rl-div']));
        expect(names.layers).toEqual(new Set(['rl-defaults']));
    });

    it('include a variable the stylesheet reads but never sets', () =>
    {
        expect(names.variables).toContain('--rl-padding-default');
    });

    it('leave out the names the stylesheet only has in comments', () =>
    {
        const withComment = readNames('/* .rl-old --rl-old */ .rl-new { gap: var(--rl-gap) }', { modules: [] });
        expect([...withComment.classes, ...withComment.variables]).toEqual(['rl-new', '--rl-gap']);
    });
});

describe('a text that uses only Relayout\'s names', () =>
{
    it.each([
        ['HTML', '<main class="rl-column rl-gap-l rl-padding-xl"><div class="rl-row rl-nowrap"><input class="rl-width-fill"></div></main>'],
        ['JSX', '<nav className="rl-row rl-justify-between rl-gap-m" />'],
        ['a shadow root', '<rl-div class="rl-grid rl-grid-fit-l"><span>Cell</span></rl-div>'],
        ['CSS', ':root { color-scheme: light dark; --rl-color-accent: hsl(160 70% 35%); } .nav { gap: var(--rl-space-m); }'],
        ['a cascade layer', '@layer rl-defaults, app;'],
        ['the element named in a script', 'document.createElement(\'rl-div\'); customElements.get("rl-div");'],
        ['a name the code completes', 'const gap = `rl-gap-${size}`; const color = `var(--rl-color-${role})`;'],
        ['words that only contain rl-', 'curl-request girl-card data-rl-row block--rl-row'],
    ])('has no problem: %s', (_, text) =>
    {
        expect(problemsOf(text)).toEqual([]);
    });
});

describe('an unknown class', () =>
{
    it('is listed with nothing to write when no name is close', () =>
    {
        expect(problemsOf('<aside class="rl-sidebar">')).toEqual(['rl-sidebar: not a class of Relayout']);
    });

    it.each([
        ['rl-colum', 'rl-column'],
        ['rl-jsutify-between', 'rl-justify-between'],
        ['rl-text-centre', 'rl-text-center'],
        ['rl-centre-self', 'rl-center-self'],
    ])('that is a typo names the class meant: %s', (typo, meant) =>
    {
        expect(problemsOf(typo)).toEqual([`${typo}: not a class: did you mean ${meant}?`]);
    });

    it.each([
        ['rl-gap-medium', 'rl-gap-m'],
        ['rl-padding-large', 'rl-padding-l'],
        ['rl-radius-lg', 'rl-radius-l'],
        ['rl-text-sm', 'rl-text-s'],
    ])('that spells out a size names the step of the scale: %s', (written, meant) =>
    {
        expect(problemsOf(written)).toEqual([`${written}: not a class: did you mean ${meant}?`]);
    });

    it.each([
        ['rl-gap-4', 'rl-gap- ends in 0, xs, s, m, l, xl or 2xl'],
        ['rl-justify-around', 'rl-justify- ends in start, center, end or between'],
        ['rl-border-b', 'rl-border- ends in top, bottom, start or end'],
    ])('that is close to no class lists the classes that start as it does: %s', (written, family) =>
    {
        expect(problemsOf(written)).toEqual([`${written}: not a class: ${family}`]);
    });

    it.each([
        ['rl-stack', 'removed in 0.2.0: write rl-column'],
        ['rl-color-text-muted', 'removed in 0.6.0: write rl-color-muted'],
        ['rl-text-right', 'removed in 0.8.0: write rl-text-end'],
        ['rl-gradient-warm', 'removed in 0.8.0: write a linear-gradient() of your own'],
        ['rl-bg-secondary', 'removed in 0.8.0'],
    ])('that Relayout dropped names what replaced it: %s', (old, message) =>
    {
        expect(problemsOf(old)).toEqual([`${old}: ${message}`]);
    });

    it('that is the start of a name the code completes is listed when no class starts so', () =>
    {
        expect(problemsOf('const gap = `rl-gapp-${size}`;')).toEqual(['rl-gapp-…: no class of Relayout starts with rl-gapp-']);
    });
});

describe('a variable', () =>
{
    it('is checked against the variables, not the classes', () =>
    {
        expect(problemsOf('gap: var(--rl-gap-m);')).toEqual(['--rl-gap-m: not a variable: --rl-gap- ends in default']);
    });

    it('that is a typo names the variable meant', () =>
    {
        expect(problemsOf('color: var(--rl-colour-muted);')).toEqual(['--rl-colour-muted: not a variable: did you mean --rl-color-muted?']);
    });

    it('that Relayout dropped names what replaced it', () =>
    {
        expect(problemsOf('color: var(--rl-color-text);')).toEqual(['--rl-color-text: removed in 0.8.0: write --rl-color-primary']);
    });
});

describe('an element', () =>
{
    it('that was a layout names the rl-div that replaced it, once for its two tags', () =>
    {
        expect(problemsOf('<rl-row rl-gap-m><span>Text</span></rl-row>')).toEqual([
            '<rl-row>: not an element: write <rl-div class="rl-row">, with each attribute as a class',
        ]);
    });

    it('whose layout Relayout renamed names the new class', () =>
    {
        expect(problemsOf('<rl-stack></rl-stack>')).toEqual([
            '<rl-stack>: not an element: write <rl-div class="rl-column">, with each attribute as a class',
        ]);
    });

    it('that never was one names the one element there is', () =>
    {
        expect(problemsOf('<rl-card></rl-card>')).toEqual(['<rl-card>: not an element: the one element is <rl-div>']);
    });
});

describe('a problem', () =>
{
    it('gives the line and column where the name starts', () =>
    {
        const [problem] = checkText('<main>\n  <div class="rl-row rl-sidebar">\n</main>', names);
        expect(problem).toMatchObject({ line: 2, column: 22, kind: 'class', name: 'rl-sidebar' });
    });

    it('is listed for each place the name is written', () =>
    {
        expect(checkText('rl-stack\nrl-stack', names).map(problem => problem.line)).toEqual([1, 2]);
    });
});

describe('the dropped names', () =>
{
    it('name only classes and variables that Relayout has, where they name one', () =>
    {
        const written = (write: string | null) => [...(write ?? '').matchAll(/(?<![\w-])(--)?rl-[\w-]+/g)].map(match => match[0]);
        for (const entry of Object.values(DROPPED.class)) for (const name of written(entry.write)) expect(names.classes).toContain(name);
        for (const entry of Object.values(DROPPED.variable)) for (const name of written(entry.write)) expect(names.variables).toContain(name);
    });

    it('are none that Relayout has', () =>
    {
        for (const name of Object.keys(DROPPED.class)) expect(names.classes).not.toContain(name);
        for (const name of Object.keys(DROPPED.variable)) expect(names.variables).not.toContain(name);
    });
});

describe('the files the package ships', () =>
{
    it.each(['dist/css/relayout.css', 'dist/js/relayout.js', 'dist/js/relayout.bundle.js', 'custom-elements.json', 'README.md', 'types/react.d.ts', 'types/vue.d.ts'])('use only Relayout\'s names: %s', file =>
    {
        expect(problemsOf(read(file))).toEqual([]);
    });
});
