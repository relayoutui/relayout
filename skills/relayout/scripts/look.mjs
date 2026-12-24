#!/usr/bin/env node
// Takes pictures of a page at a phone and a desktop width, and at the desktop width in dark mode, and measures in the
// same browser what a picture can hide: a page wider than the phone, which scrolls sideways; an element with an rl-
// class and content inside that has no height or no width; margins that add to the gap of a layout; relayout.css not
// loaded; and files the page failed to load.
//
//   node look.mjs <file or URL> [--out <folder>]
//
// The pictures go to --out, `.relayout` in the current folder by default, named after the page: index-phone.png,
// index-desktop.png and index-desktop-dark.png for index.html. Exits with 1 when it finds something, 2 when it can't
// run. Needs Playwright in the project (npm install --no-save playwright) and a browser for it: Playwright's Chromium
// (npx playwright install chromium) or Google Chrome.

import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const VIEWS = [
    { name: 'phone', width: 375, height: 800, colorScheme: 'light', measure: true },
    { name: 'desktop', width: 1280, height: 800, colorScheme: 'light', measure: true },
    { name: 'desktop-dark', width: 1280, height: 800, colorScheme: 'dark', measure: false },
];
// How long to wait for a page to stop loading, such as an app's dev server, before taking it as it is
const SETTLE_MS = 10000;
// The most elements listed for one finding
const LISTED = 5;

/**
 * Loads Playwright from the project in the current folder, or from where this script is.
 * @returns {{ chromium: import('playwright').BrowserType } | null} Playwright, or null when neither has it
 */
function loadPlaywright()
{
    for (const from of [path.join(process.cwd(), 'package.json'), fileURLToPath(import.meta.url)])
    {
        try
        {
            return createRequire(from)('playwright');
        }
        catch
        {
            // not installed there
        }
    }
    return null;
}

/**
 * Starts Playwright's Chromium, or Google Chrome when that doesn't start.
 * @param {import('playwright').BrowserType} chromium
 * @returns {Promise<{ browser: import('playwright').Browser | null, errors: string[] }>} the browser, or null with
 *   why each didn't start
 */
async function launch(chromium)
{
    const errors = [];
    for (const [name, options] of [['Playwright\'s Chromium', {}], ['Google Chrome', { channel: 'chrome' }]])
    {
        try
        {
            return { browser: await chromium.launch(options), errors };
        }
        catch (error)
        {
            errors.push(`${name}: ${firstLine(error)}`);
        }
    }
    return { browser: null, errors };
}

/**
 * @param {unknown} error
 * @returns {string} the first line of its message, without Playwright's `browserType.launch: ` or `page.goto: `
 */
const firstLine = error => String(error instanceof Error ? error.message : error).split('\n')[0].replace(/^[\w.]+: /, '');

/**
 * Measures the page, in the browser.
 * @returns {{ loaded: boolean, pageWidth: number, viewWidth: number, outside: string[], empty: string[], margins: string[] }}
 */
function measure()
{
    const describe = (element) =>
    {
        const box = element.getBoundingClientRect();
        const classes = element.getAttribute('class');
        const text = (element.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);
        const tag = `<${element.localName}${element.id ? ` id="${element.id}"` : ''}${classes ? ` class="${classes}"` : ''}>`;
        const content = element.scrollWidth > element.clientWidth + 1 ? `, its content ${element.scrollWidth} px wide` : '';
        return `${tag}${text ? ` "${text}"` : ''}, ${Math.round(box.width)} × ${Math.round(box.height)} px at x ${Math.round(box.left)}${content}`;
    };

    const probe = document.createElement('div');
    probe.className = 'rl-row';
    document.body.append(probe);
    const loaded = getComputedStyle(probe).display === 'flex';
    probe.remove();

    // The deepest elements whose box, or content that shows past it such as a long line of code, is past the right or
    // the left edge, outside any box that scrolls or clips them
    const viewWidth = document.documentElement.clientWidth;
    const pageWidth = document.documentElement.scrollWidth;
    const outside = [];
    const walk = (parent) =>
    {
        for (const child of parent.children)
        {
            if (!child.getClientRects().length) continue;
            const clips = getComputedStyle(child).overflowX !== 'visible';
            const box = child.getBoundingClientRect();
            const right = clips ? box.right : Math.max(box.right, box.left + child.scrollWidth);
            const before = outside.length;
            if (!clips) walk(child);
            if (outside.length === before && (right > viewWidth + 0.5 || box.left < -0.5)) outside.push(child);
        }
    };
    if (pageWidth > viewWidth) walk(document.body);

    // Elements with an rl- class and content, shown but with no height or no width. An element the page doesn't
    // show (hidden, in a closed details, in a parent with display: none) has no box at all, and isn't listed.
    const empty = [...document.querySelectorAll('[class]')].filter(element =>
    {
        if (![...element.classList].some(name => name.startsWith('rl-'))) return false;
        if (!element.children.length && !(element.textContent ?? '').trim()) return false;
        if (!element.getClientRects().length) return false;
        const closed = element.closest('details:not([open])');
        if (closed && !element.closest('summary')) return false;
        const box = element.getBoundingClientRect();
        return box.height < 1 || box.width < 1;
    });

    // Children of a layout with a gap whose margins add to it: in a column or a grid those above and below, in a row
    // those at the sides. relayout.css takes the browser's margins above and below off a layout's children, so in a
    // column or a grid these are the page's own; in a row they can be the browser's too, at the sides of a figure or
    // a blockquote
    const margins = [];
    for (const layout of document.querySelectorAll('.rl-column, .rl-row, .rl-grid'))
    {
        const style = getComputedStyle(layout);
        const across = layout.classList.contains('rl-row');
        const gap = parseFloat(across ? style.columnGap : style.rowGap) || 0;
        if (gap < 0.5 || !layout.getClientRects().length) continue;
        for (const child of layout.children)
        {
            if (!child.getClientRects().length) continue;
            const own = getComputedStyle(child);
            if (own.position === 'absolute' || own.position === 'fixed') continue;
            // An auto margin places the child, as rl-center-self or a margin that pushes it to the end do: it is
            // left out, though the browser gives its size in px
            const set = child.computedStyleMap();
            const sides = across ? ['margin-left', 'margin-right'] : ['margin-top', 'margin-bottom'];
            const margin = Math.max(0, ...sides
                .filter(side => set.get(side)?.toString() !== 'auto')
                .map(side => parseFloat(own.getPropertyValue(side)) || 0));
            if (margin < 0.5) continue;
            const tag = `<${child.localName}${child.id ? ` id="${child.id}"` : ''}${child.getAttribute('class') ? ` class="${child.getAttribute('class')}"` : ''}>`;
            margins.push(`${tag}: a margin of ${Math.round(margin)} px ${across ? 'at its side' : 'above or below'}, in a gap of ${Math.round(gap)} px`);
        }
    }

    return { loaded, pageWidth, viewWidth, outside: outside.map(describe), empty: empty.map(describe), margins };
}

/**
 * @param {Buffer} png
 * @returns {string} its size, `375 × 1420 px`
 */
const sizeOf = png => `${png.readUInt32BE(16)} × ${png.readUInt32BE(20)} px`;

/**
 * @param {string} target a file or a URL, as given
 * @returns {{ url: string, name: string } | null} the URL to open and the name for the pictures, or null when there
 *   is no file at the path
 */
function resolveTarget(target)
{
    let url;
    if (/^[a-z][a-z0-9+.-]*:\/\//i.test(target))
    {
        url = new URL(target);
    }
    else
    {
        try
        {
            if (!statSync(target).isFile()) return null;
        }
        catch
        {
            return null;
        }
        url = pathToFileURL(path.resolve(target));
    }
    const last = url.pathname.split('/').filter(Boolean).at(-1);
    const name = last ? decodeURIComponent(last).replace(/\.[^.]*$/, '').replace(/[^\w.-]+/g, '-') || 'page' : 'page';
    return { url: url.href, name };
}

/**
 * @param {string[]} args
 * @returns {Promise<number>} the exit code
 */
async function main(args)
{
    const outAt = args.indexOf('--out');
    const out = outAt === -1 ? '.relayout' : args[outAt + 1];
    const targets = outAt === -1 ? args : args.filter((_, index) => index !== outAt && index !== outAt + 1);
    if (targets.length !== 1 || !out)
    {
        console.error('Usage: node look.mjs <file or URL> [--out <folder>]');
        return 2;
    }
    const target = resolveTarget(targets[0]);
    if (!target)
    {
        console.error(`No file at ${targets[0]}`);
        return 2;
    }

    const playwright = loadPlaywright();
    if (!playwright)
    {
        console.error('Playwright isn\'t installed in this project: run npm install --no-save playwright, then this again.');
        return 2;
    }
    const { browser, errors } = await launch(playwright.chromium);
    if (!browser)
    {
        console.error('Playwright couldn\'t start a browser:');
        for (const error of errors) console.error(`    ${error}`);
        console.error('With none installed, run npx playwright install chromium, then this again.');
        return 2;
    }

    mkdirSync(out, { recursive: true });
    const pictures = [];
    const findings = [];
    const failed = new Set();
    try
    {
        for (const view of VIEWS)
        {
            const context = await browser.newContext({ viewport: { width: view.width, height: view.height }, colorScheme: view.colorScheme });
            const page = await context.newPage();
            page.on('requestfailed', request => failed.add(`${request.url()} (${request.failure()?.errorText ?? 'failed'})`));
            page.on('response', response =>
            {
                if (response.status() >= 400) failed.add(`${response.url()} (${response.status()})`);
            });
            try
            {
                await page.goto(target.url, { waitUntil: 'networkidle', timeout: SETTLE_MS });
            }
            catch (error)
            {
                // A page that is still loading is taken as it is. One that doesn't open is most often an app whose
                // dev server isn't running yet, or runs at another address
                if (error?.name !== 'TimeoutError')
                {
                    console.error(`Can't open ${target.url}: ${firstLine(error)}`);
                    console.error('For an app, check that its dev server is running, at this address.');
                    return 2;
                }
            }
            await page.evaluate(() => document.fonts.ready.then(() => true));

            const file = path.join(out, `${target.name}-${view.name}.png`);
            const png = await page.screenshot({ fullPage: true });
            writeFileSync(file, png);
            pictures.push(`${file}  ${sizeOf(png)}`);

            if (view.measure)
            {
                const measured = await page.evaluate(measure);
                const at = `${view.name[0].toUpperCase()}${view.name.slice(1)}, ${view.width} px`;
                if (!measured.loaded)
                {
                    findings.push(`${at}: relayout.css isn't loaded here, so no rl- class does anything. Check the <link> or the import.`);
                }
                if (measured.pageWidth > measured.viewWidth)
                {
                    findings.push(`${at}: the page is ${measured.pageWidth} px wide, so it scrolls sideways. Past the edge:`);
                    for (const element of measured.outside.slice(0, LISTED)) findings.push(`    ${element}`);
                }
                if (measured.empty.length)
                {
                    findings.push(`${at}: no height or no width, with content inside:`);
                    for (const element of measured.empty.slice(0, LISTED)) findings.push(`    ${element}`);
                }
                if (measured.margins.length)
                {
                    findings.push(`${at}: margins that add to the gap of their layout, so the space is wider than the gap (take them off in the page's CSS):`);
                    for (const element of measured.margins.slice(0, LISTED)) findings.push(`    ${element}`);
                    if (measured.margins.length > LISTED) findings.push(`    and ${measured.margins.length - LISTED} more`);
                }
            }
            await context.close();
        }
    }
    finally
    {
        await browser.close();
    }

    if (failed.size)
    {
        findings.push('Failed to load:');
        for (const request of failed) findings.push(`    ${request}`);
    }
    console.log(`Pictures of ${target.url}, to read:`);
    for (const picture of pictures) console.log(`    ${picture}`);
    for (const finding of findings) console.log(finding);
    if (!findings.length) console.log('Nothing found at either width: compare the pictures with what was asked.');
    return findings.length ? 1 : 0;
}

process.exitCode = await main(process.argv.slice(2));
