// The check behind `relayout check`: the names Relayout has, read from the stylesheet and the element manifest the
// package ships, and the rl- names a text uses that aren't among them. A text is read as words, with no parsing, so
// HTML, JSX, Vue, CSS and the rest are read the same way.

/**
 * @typedef {'class' | 'variable' | 'element'} Kind
 *
 * @typedef {object} Names
 * @property {Set<string>} classes every class, such as `rl-row`
 * @property {Set<string>} variables every custom property, such as `--rl-fill-min`
 * @property {Set<string>} elements every element, such as `rl-div`
 * @property {Set<string>} layers every cascade layer, such as `rl-defaults`
 *
 * @typedef {object} Problem
 * @property {number} line 1-based
 * @property {number} column 1-based, at the start of the name as written
 * @property {Kind} kind
 * @property {string} name the name as written: `rl-stack`, `--rl-color-text`, `<rl-row>`, or `rl-gapp-…` for the
 *   start of a name that the text completes, such as `rl-gapp-${size}`
 * @property {string} message what is wrong, and what to write instead when that is known
 */

/**
 * Names Relayout had and dropped, with the release that dropped each and what to write instead, as the changelog
 * says. A name a release renames or drops is added here, so the check names what replaced it.
 * @type {Record<'class' | 'variable', Record<string, { since: string, write: string | null }>>}
 */
export const DROPPED = {
    class: {
        'rl-stack': { since: '0.2.0', write: 'rl-column' },
        'rl-cluster': { since: '0.2.0', write: 'rl-row' },
        'rl-flank': { since: '0.2.0', write: 'rl-row, with rl-width-fill on the child that takes the rest' },
        'rl-flank-end': { since: '0.2.0', write: 'rl-row, with rl-width-fill on the child that takes the rest' },
        'rl-split': { since: '0.2.0', write: 'rl-row rl-justify-between' },
        'rl-split-equal': { since: '0.2.0', write: 'rl-grid, or rl-row rl-nowrap with rl-width-fill on each child' },
        'rl-color-text-muted': { since: '0.6.0', write: 'rl-color-muted' },
        'rl-text-muted': { since: '0.6.0', write: 'rl-color-muted' },
        'rl-color-text': { since: '0.8.0', write: 'rl-color-primary' },
        'rl-text-left': { since: '0.8.0', write: 'rl-text-start' },
        'rl-text-right': { since: '0.8.0', write: 'rl-text-end' },
        'rl-bg-secondary': { since: '0.8.0', write: null },
        'rl-color-secondary': { since: '0.8.0', write: null },
        'rl-gradient-primary': { since: '0.8.0', write: 'a linear-gradient() of your own' },
        'rl-gradient-accent': { since: '0.8.0', write: 'a linear-gradient() of your own' },
        'rl-gradient-subtle': { since: '0.8.0', write: 'a linear-gradient() of your own' },
        'rl-gradient-warm': { since: '0.8.0', write: 'a linear-gradient() of your own' },
        'rl-gradient-cool': { since: '0.8.0', write: 'a linear-gradient() of your own' },
    },
    variable: {
        '--rl-color-text-muted': { since: '0.6.0', write: '--rl-color-muted' },
        '--rl-color-text': { since: '0.8.0', write: '--rl-color-primary' },
        '--rl-color-secondary': { since: '0.8.0', write: null },
        '--rl-gradient-primary': { since: '0.8.0', write: null },
        '--rl-gradient-accent': { since: '0.8.0', write: null },
        '--rl-gradient-subtle': { since: '0.8.0', write: null },
        '--rl-gradient-warm': { since: '0.8.0', write: null },
        '--rl-gradient-cool': { since: '0.8.0', write: null },
    },
};

// An rl- word, not inside another word (`girl-card`, `data-rl-x`, `block--rl-x`), with what comes before it: `--`
// for a custom property, `<` or `</` for an element. A dash after it is the start of a name the text completes.
const WORD = /(?<![\w-])(--|<\/?)?(rl-[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*)(-?)/g;

/**
 * Reads the names Relayout has.
 * @param {string} css the text of relayout.css
 * @param {{ modules?: { declarations?: { tagName?: string }[] }[] }} manifest the package's custom-elements.json
 * @returns {Names} the names
 */
export function readNames(css, manifest)
{
    const plain = css.replace(/\/\*[\s\S]*?\*\//g, '');
    const layers = [...plain.matchAll(/@layer\s+([^{;]+)/g)].flatMap(match => match[1].split(',').map(name => name.trim()));
    const tags = (manifest.modules ?? []).flatMap(module => module.declarations ?? []).map(declaration => declaration.tagName);
    return {
        classes: new Set([...plain.matchAll(/\.(rl-[\w-]+)/g)].map(match => match[1])),
        variables: new Set([...plain.matchAll(/--rl-[\w-]+/g)].map(match => match[0])),
        elements: new Set(tags.filter(tag => typeof tag === 'string')),
        layers: new Set(layers.filter(name => name.startsWith('rl-'))),
    };
}

/**
 * Lists the rl- names a text uses that Relayout doesn't have.
 * @param {string} text the text of a file
 * @param {Names} names what Relayout has, from readNames()
 * @returns {Problem[]} one for each unknown name, in the order of the text
 */
export function checkText(text, names)
{
    const problems = [];
    const lineStarts = [0];
    for (let index = text.indexOf('\n'); index !== -1; index = text.indexOf('\n', index + 1)) lineStarts.push(index + 1);

    for (const match of text.matchAll(WORD))
    {
        const [, before = '', word, dash] = match;
        // A closing tag repeats its opening tag, which is checked
        if (before === '</') continue;
        const kind = before === '--' ? 'variable' : before.startsWith('<') ? 'element' : 'class';
        const name = kind === 'variable' ? `--${word}` : word;
        const message = dash ? checkStart(`${name}-`, kind, names) : checkName(name, kind, names);
        if (!message) continue;

        const line = lastAtOrBefore(lineStarts, match.index);
        problems.push({
            line: line + 1,
            column: match.index - lineStarts[line] + 1,
            kind,
            name: kind === 'element' ? `<${word}>` : dash ? `${name}-…` : name,
            message,
        });
    }
    return problems;
}

/**
 * Checks a whole name.
 * @param {string} name such as `rl-row` or `--rl-fill-min`
 * @param {Kind} kind
 * @param {Names} names
 * @returns {string | null} what is wrong, or null when Relayout has the name
 */
function checkName(name, kind, names)
{
    if (kind === 'variable')
    {
        if (names.variables.has(name)) return null;
        return dropped(DROPPED.variable[name]) ?? unknown('a variable', name, names.variables);
    }
    if (kind === 'element')
    {
        if (names.elements.has(name)) return null;
        const element = [...names.elements][0] ?? 'rl-div';
        const as = names.classes.has(name) ? name : DROPPED.class[name]?.write;
        return as && names.classes.has(as)
            ? `not an element: write <${element} class="${as}">, with each attribute as a class`
            : `not an element: the one element is <${element}>`;
    }
    // A class, or the element or a layer named outside a tag: `createElement('rl-div')`, `@layer rl-defaults`
    if (names.classes.has(name) || names.elements.has(name) || names.layers.has(name)) return null;
    return dropped(DROPPED.class[name]) ?? unknown('a class', name, names.classes);
}

/**
 * Checks the start of a name that the text completes, such as `rl-gap-` in `rl-gap-${size}`.
 * @param {string} start the start, ending in a dash
 * @param {Kind} kind
 * @param {Names} names
 * @returns {string | null} what is wrong, or null when a name of Relayout starts so
 */
function checkStart(start, kind, names)
{
    const pool = kind === 'variable' ? names.variables : kind === 'element' ? names.elements : names.classes;
    if ([...pool].some(name => name.startsWith(start))) return null;
    return `no ${kind === 'variable' ? 'variable' : kind === 'element' ? 'element' : 'class'} of Relayout starts with ${start}`;
}

/**
 * @param {{ since: string, write: string | null } | undefined} entry from DROPPED
 * @returns {string | null} the message for a dropped name, or null when the name wasn't dropped
 */
function dropped(entry)
{
    if (!entry) return null;
    return `removed in ${entry.since}${entry.write ? `: write ${entry.write}` : ''}`;
}

/**
 * Says what to write for an unknown name, in this order: the size it spells out (`rl-gap-medium` is `rl-gap-m`), the
 * name a typo was meant to be (`rl-colum` is `rl-column`), the names that differ from it in the last part
 * (`rl-justify-around`: start, center, end or between), or nothing when none of these is found (`rl-sidebar`).
 * @param {string} what such as `a class`
 * @param {string} name the unknown name
 * @param {Set<string>} pool the names of its kind
 * @returns {string} the message
 */
function unknown(what, name, pool)
{
    const meant = spelledSize(name, pool) ?? nearest(name, pool);
    if (meant) return `not ${what}: did you mean ${meant}?`;
    const family = familyOf(name, pool);
    if (family)
    {
        const ends = family.ends.length === 1 ? family.ends[0] : `${family.ends.slice(0, -1).join(', ')} or ${family.ends.at(-1)}`;
        return `not ${what}: ${family.start} ends in ${ends}`;
    }
    return `not ${what} of Relayout`;
}

// A size written out, or as other libraries write it, and the step of Relayout's scale it is
const SIZE_WORDS = { small: 's', medium: 'm', large: 'l', xsmall: 'xs', xlarge: 'xl', sm: 's', md: 'm', lg: 'l' };

/**
 * @param {string} name such as `rl-gap-medium` or `rl-padding-lg`
 * @param {Set<string>} pool
 * @returns {string | null} the name with Relayout's step of the size, when that name exists
 */
function spelledSize(name, pool)
{
    const at = name.lastIndexOf('-');
    const step = SIZE_WORDS[name.slice(at + 1).toLowerCase()];
    const sized = step ? `${name.slice(0, at + 1)}${step}` : null;
    return sized && pool.has(sized) ? sized : null;
}

/**
 * Finds the names that differ from an unknown one in the last part only, such as the sizes of `rl-gap-` for
 * `rl-gap-4`.
 * @param {string} name the unknown name
 * @param {Iterable<string>} pool the names to choose from
 * @returns {{ start: string, ends: string[] } | null} the start they share and their last parts, in the stylesheet's
 *   order, or null when there are none or the start is only `rl-`, which every name shares
 */
function familyOf(name, pool)
{
    const start = name.slice(0, name.lastIndexOf('-') + 1);
    if (start === 'rl-' || start === '--rl-') return null;
    const ends = [...pool].filter(other => other.startsWith(start) && !other.slice(start.length).includes('-')).map(other => other.slice(start.length));
    return ends.length ? { start, ends } : null;
}

/**
 * Finds the name a typo was meant to be: one or two edits from it, as `rl-colum` is from `rl-column` and
 * `rl-jsutify-between` from `rl-justify-between`. A short name gets one edit, so `rl-col` isn't read as `rl-row`. A
 * number in place of a size (`rl-p-4`) is a step of another library's scale, and gets none. Nor does a name that adds
 * a part to a real one: `rl-border-b` is more likely `rl-border-bottom` than `rl-border`.
 * @param {string} name the unknown name
 * @param {Iterable<string>} pool the names to choose from
 * @returns {string | null} the nearest name, the first in the stylesheet on a tie, or null when none is that close
 */
export function nearest(name, pool)
{
    if (/-\d+$/.test(name)) return null;
    const limit = name.replace(/^(--)?rl-/, '').length >= 6 ? 2 : 1;
    let best = null;
    let bestDistance = Infinity;
    for (const candidate of pool)
    {
        if (name.startsWith(`${candidate}-`)) continue;
        const distance = editDistance(name, candidate);
        if (distance < bestDistance)
        {
            best = candidate;
            bestDistance = distance;
        }
    }
    return bestDistance <= limit ? best : null;
}

/**
 * The edits that turn one string into another: insert, delete or replace a character, or swap two next to each
 * other (`jsutify` is one edit from `justify`).
 * @param {string} a
 * @param {string} b
 * @returns {number} the number of edits
 */
function editDistance(a, b)
{
    const rows = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
    for (let i = 1; i <= a.length; i++)
    {
        for (let j = 1; j <= b.length; j++)
        {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
            if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
        }
    }
    return rows[a.length][b.length];
}

/**
 * @param {number[]} starts ascending
 * @param {number} value
 * @returns {number} the index of the last start at or before the value
 */
function lastAtOrBefore(starts, value)
{
    let low = 0;
    let high = starts.length - 1;
    while (low < high)
    {
        const middle = (low + high + 1) >> 1;
        if (starts[middle] <= value) low = middle;
        else high = middle - 1;
    }
    return low;
}
