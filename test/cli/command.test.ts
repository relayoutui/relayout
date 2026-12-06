import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

// `relayout check`, run as npx runs it: the package's bin, in a project folder, on its files.

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const pkg = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const COMMAND = path.join(ROOT, pkg.bin.relayout);

let project: string;

beforeEach(() =>
{
    project = mkdtempSync(path.join(tmpdir(), 'relayout-check-'));
});

afterEach(() =>
{
    rmSync(project, { recursive: true, force: true });
});

/** Writes a file of the project, with its folders. */
function write(file: string, content: string | Buffer)
{
    mkdirSync(path.dirname(path.join(project, file)), { recursive: true });
    writeFileSync(path.join(project, file), content);
}

/** Runs the command in the project. */
function relayout(...args: string[])
{
    const result = spawnSync(process.execPath, [COMMAND, ...args], { cwd: project, encoding: 'utf8' });
    return { code: result.status, out: result.stdout, err: result.stderr };
}

describe('the package', () =>
{
    it('names the command relayout, which npx @relayoutui/relayout runs, and ships it', () =>
    {
        expect(Object.keys(pkg.bin)).toEqual(['relayout']);
        expect(pkg.files).toContain(path.dirname(pkg.bin.relayout));
        expect(readFileSync(COMMAND, 'utf8')).toMatch(/^#!\/usr\/bin\/env node\n/);
    });
});

describe('relayout check', () =>
{
    it('says every name is Relayout\'s, and exits with 0, when it is', () =>
    {
        write('index.html', '<main class="rl-column rl-gap-l"><p>Hello</p></main>');
        const { code, out } = relayout('check', 'index.html');
        expect(code).toBe(0);
        expect(out).toBe(`Checked 1 file: every rl- name is in Relayout ${pkg.version}.\n`);
    });

    it('lists each unknown name with its file, line and column, and exits with 1', () =>
    {
        write('src/page.html', '<main>\n  <div class="rl-row rl-sidebar">\n</main>');
        write('src/app.css', '.app { color: var(--rl-color-text); }');
        const { code, out } = relayout('check', 'src');
        expect(code).toBe(1);
        expect(out.split('\n')).toEqual([
            `${path.join('src', 'app.css')}:1:19  --rl-color-text  removed in 0.8.0: write --rl-color-primary`,
            `${path.join('src', 'page.html')}:2:22  rl-sidebar  not a class of Relayout`,
            '',
            `2 names that Relayout ${pkg.version} doesn't have, in 2 of 2 files. Every class and variable: https://relayout.net/docs/reference/`,
            '',
        ]);
    });

    it('reads a folder\'s subfolders, but not node_modules, folders that start with a dot, or binary files', () =>
    {
        write('src/components/card.vue', '<div class="rl-colum"></div>');
        write('node_modules/lib/index.html', '<div class="rl-sidebar"></div>');
        write('.cache/page.html', '<div class="rl-sidebar"></div>');
        write('src/logo.png', Buffer.from('rl-sidebar\0', 'latin1'));
        const { code, out } = relayout('check', '.');
        expect(code).toBe(1);
        expect(out).toContain(`${path.join('src', 'components', 'card.vue')}:1:13  rl-colum  not a class: did you mean rl-column?`);
        expect(out).not.toContain('rl-sidebar');
        expect(out).toContain('in 1 of 1 file.');
    });

    it('reads a file it is given by name, in a folder that starts with a dot too', () =>
    {
        write('.storybook/preview.html', '<div class="rl-sidebar"></div>');
        expect(relayout('check', path.join('.storybook', 'preview.html')).code).toBe(1);
    });

    it('names a path with nothing at it, and exits with 2', () =>
    {
        const { code, err } = relayout('check', 'missing.html');
        expect(code).toBe(2);
        expect(err).toBe('No file or folder at missing.html\n');
    });

    it.each([[[]], [['check']], [['lint', 'src']]])('shows how to run it, and exits with 2, when the command is wrong: %j', args =>
    {
        const { code, err } = relayout(...args);
        expect(code).toBe(2);
        expect(err).toContain('Usage: npx @relayoutui/relayout check <file or folder>…');
    });

    it('shows how to run it, and exits with 0, when asked', () =>
    {
        const { code, out } = relayout('--help');
        expect(code).toBe(0);
        expect(out).toContain('Usage: npx @relayoutui/relayout check <file or folder>…');
    });
});
