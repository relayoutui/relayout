import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, type AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// The skill's scripts/look.mjs, run as an agent runs it, on pages in a folder of their own. It finds Playwright where
// the script is, in this repo's node_modules, and starts Playwright's Chromium or Google Chrome.

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const LOOK = path.join(ROOT, 'skills', 'relayout', 'scripts', 'look.mjs');
const STYLESHEET = pathToFileURL(path.join(ROOT, 'dist', 'css', 'relayout.css')).href;
const TIMEOUT = 60000;

let folder: string;

/** A page that loads the built relayout.css, with what goes in its head and its body. */
const page = (head: string, body: string) =>
    `<!doctype html><html><head><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="${STYLESHEET}">${head}</head><body style="margin: 0;">${body}</body></html>`;

/** Runs the script in the folder. */
function look(...args: string[])
{
    const result = spawnSync(process.execPath, [LOOK, ...args], { cwd: folder, encoding: 'utf8', timeout: TIMEOUT });
    return { code: result.status, out: result.stdout, err: result.stderr };
}

/** The width and height of a PNG. */
function sizeOf(file: string)
{
    const png = readFileSync(path.join(folder, file));
    return [png.readUInt32BE(16), png.readUInt32BE(20)];
}

beforeAll(() =>
{
    folder = mkdtempSync(path.join(tmpdir(), 'relayout-look-'));
    writeFileSync(path.join(folder, 'clean.html'), page('', '<header class="rl-row rl-justify-between rl-gap-m rl-padding-m"><b>Acme</b><nav class="rl-row rl-gap-m"><a>Docs</a></nav></header>'));
    writeFileSync(path.join(folder, 'wrong.html'), page('<link rel="stylesheet" href="missing.css">', [
        '<div class="rl-row rl-nowrap"><div style="width: 300px;">Side</div><pre id="code" class="rl-width-fill">const line = "long enough to show past the edge of a phone";</pre></div>',
        '<div class="rl-frame" id="flat"><span style="position: absolute;">On no height</span></div>',
        '<details><summary>More</summary><div class="rl-row" id="closed">In a closed details</div></details>',
        '<div hidden><div class="rl-row" id="hidden">Hidden</div></div>',
        '<hr class="rl-divider" id="divider">',
        '<div class="rl-column rl-gap-m"><h2 id="margined" style="margin-bottom: 24px;">Title</h2><p id="plain">Text</p></div>',
        '<div class="rl-row rl-gap-m" style="width: 300px;"><span class="rl-center-self" id="centered">Centered</span></div>',
        '<div class="rl-row rl-gap-m" style="width: 300px;"><span>Start</span><span id="pushed" style="margin-inline-start: auto;">End</span></div>',
        '<div class="rl-column"><h3 id="no-gap" style="margin-bottom: 24px;">Title</h3></div>',
    ].join('')));
    writeFileSync(path.join(folder, 'unstyled.html'), '<!doctype html><html><body><div class="rl-row"><span>A</span></div></body></html>');
});

afterAll(() =>
{
    rmSync(folder, { recursive: true, force: true });
});

describe('look.mjs', () =>
{
    it('takes a picture at each width and in dark mode, and finds nothing on a page that fits', () =>
    {
        const { code, out } = look('clean.html');
        expect(code).toBe(0);
        expect(out).toContain('Nothing found at either width');
        expect(sizeOf('.relayout/clean-phone.png')[0]).toBe(375);
        expect(sizeOf('.relayout/clean-desktop.png')[0]).toBe(1280);
        expect(sizeOf('.relayout/clean-desktop-dark.png')[0]).toBe(1280);
    }, TIMEOUT);

    it('writes the pictures to the folder it is given', () =>
    {
        expect(look('clean.html', '--out', 'pictures').code).toBe(0);
        expect(sizeOf('pictures/clean-phone.png')[0]).toBe(375);
    }, TIMEOUT);

    describe('on a page with what a picture can hide', () =>
    {
        let result: ReturnType<typeof look>;
        beforeAll(() =>
        {
            result = look('wrong.html');
        }, TIMEOUT);

        it('exits with 1', () =>
        {
            expect(result.code).toBe(1);
        });

        it('names the element whose content shows past the phone\'s edge', () =>
        {
            expect(result.out).toMatch(/Phone, 375 px: the page is \d+ px wide, so it scrolls sideways/);
            expect(result.out).toMatch(/<pre id="code" class="rl-width-fill"> .*its content \d+ px wide/);
        });

        it('names the element with content and no height', () =>
        {
            expect(result.out).toMatch(/no height or no width, with content inside:\n {4}<div id="flat" class="rl-frame">/);
        });

        it('names a margin of the page\'s that adds to the gap of its layout, and not the browser\'s, nor one in a layout with no gap', () =>
        {
            expect(result.out).toMatch(/margins that add to the gap of their layout, so the space is wider than the gap \(take them off in the page's CSS\):\n {4}<h2 id="margined">: a margin of 24 px above or below, in a gap of 8 px/);
            expect(result.out).not.toContain('id="plain"');
            expect(result.out).not.toContain('id="no-gap"');
        });

        it('leaves out an auto margin, which places the child', () =>
        {
            expect(result.out).not.toContain('id="centered"');
            expect(result.out).not.toContain('id="pushed"');
        });

        it('leaves out what the page doesn\'t show, and an empty divider', () =>
        {
            expect(result.out).not.toContain('id="closed"');
            expect(result.out).not.toContain('id="hidden"');
            expect(result.out).not.toContain('id="divider"');
        });

        it('names the file the page failed to load', () =>
        {
            expect(result.out).toMatch(/Failed to load:\n {4}\S*missing\.css/);
        });
    });

    it('says when relayout.css isn\'t loaded', () =>
    {
        const { code, out } = look('unstyled.html');
        expect(code).toBe(1);
        expect(out).toContain('Phone, 375 px: relayout.css isn\'t loaded here');
    }, TIMEOUT);

    it('says when a URL doesn\'t open, such as a dev server not running yet, and exits with 2', async () =>
    {
        // A port nothing listens on: one the system gave, closed again
        const server = createServer();
        await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
        const { port } = server.address() as AddressInfo;
        await new Promise(resolve => server.close(resolve));

        const { code, out, err } = look(`http://127.0.0.1:${port}/settings`);
        expect(code).toBe(2);
        expect(out).toBe('');
        expect(err).toMatch(new RegExp(`^Can't open http://127\\.0\\.0\\.1:${port}/settings: net::ERR_CONNECTION_REFUSED`));
        expect(err).toContain('For an app, check that its dev server is running, at this address.');
    }, TIMEOUT);

    it('names a path with no file at it, and exits with 2', () =>
    {
        const { code, err } = look('missing.html');
        expect(code).toBe(2);
        expect(err).toBe('No file at missing.html\n');
    });
});
