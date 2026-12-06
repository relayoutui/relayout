#!/usr/bin/env node
// Takes pictures of a page at a phone and a desktop width, and at the desktop width in dark mode, and measures in the
// same browser what a picture can hide: a page wider than the phone, which scrolls sideways; an element with an rl-
// class and content inside that has no height or no width; relayout.css not loaded; and files the page failed to load.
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
 * Starts Playwright's Chromium, or Google Chrome when that isn't installed.
 * @param {import('playwright').BrowserType} chromium
 * @returns {Promise<import('playwright').Browser | null>} the browser, or null when neither starts
 */
async function launch(chromium)
{
    for (const options of [{}, { channel: 'chrome' }])
    {
        try
        {
            return await chromium.launch(options);
        }
        catch
        {
            // try the next
        }
    }
    return null;
}

/**
 * Measures the page, in the browser.
 * @returns {{ loaded: boolean, pageWidth: number, viewWidth: number, outside: string[], empty: string[] }}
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

    return { loaded, pageWidth, viewWidth, outside: outside.map(describe), empty: empty.map(describe) };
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
    const browser = await launch(playwright.chromium);
    if (!browser)
    {
        console.error('Playwright found no browser: run npx playwright install chromium, then this again.');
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
                if (error?.name !== 'TimeoutError') throw error;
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
