import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { checkText, readNames } from '../../cli/check.mjs';

// The agent skill in skills/relayout, as the Agent Skills format (https://agentskills.io/specification) wants it, and
// with only the names Relayout has.

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const SKILL = path.join(ROOT, 'skills', 'relayout');
const read = (file: string) => readFileSync(path.join(SKILL, file), 'utf8');
const files = readdirSync(SKILL, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => path.relative(SKILL, path.join(entry.parentPath, entry.name)));
const skill = read('SKILL.md');
const frontMatter = Object.fromEntries(
    /^---\n([\s\S]*?)\n---\n/.exec(skill)![1].split('\n').map(line => [line.slice(0, line.indexOf(':')), line.slice(line.indexOf(':') + 1).trim()]),
);

/** The relative links of a markdown file, without their anchors. */
const linksOf = (text: string) => [...text.matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)].map(match => match[1]).filter(link => !/^[a-z]+:/.test(link));

describe('SKILL.md', () =>
{
    it('is named as its folder, in lowercase letters and hyphens', () =>
    {
        expect(frontMatter.name).toBe(path.basename(SKILL));
        expect(frontMatter.name).toMatch(/^[a-z0-9-]+$/);
    });

    it('has a description of at most 1,024 characters', () =>
    {
        expect(frontMatter.description.length).toBeGreaterThan(0);
        expect(frontMatter.description.length).toBeLessThanOrEqual(1024);
    });

    it('names the license', () =>
    {
        expect(frontMatter.license).toMatch(/^MIT/);
    });

    it('is shorter than 500 lines', () =>
    {
        expect(skill.split('\n').length).toBeLessThan(500);
    });

    it('links each reference', () =>
    {
        const references = files.filter(file => file.startsWith(`references${path.sep}`)).map(file => file.split(path.sep).join('/'));
        expect(references.length).toBeGreaterThan(0);
        expect(new Set(linksOf(skill))).toEqual(new Set(references));
    });
});

describe('the skill\'s files', () =>
{
    const names = readNames(readFileSync(path.join(ROOT, 'dist', 'css', 'relayout.css'), 'utf8'), JSON.parse(readFileSync(path.join(ROOT, 'custom-elements.json'), 'utf8')));

    it.each(files)('use only the names Relayout has: %s', file =>
    {
        expect(checkText(read(file), names).map(problem => `${problem.line}:${problem.column} ${problem.name}: ${problem.message}`)).toEqual([]);
    });

    it.each(files.filter(file => file.endsWith('.md')))('link only to files of the skill, one folder deep: %s', file =>
    {
        for (const link of linksOf(read(file)))
        {
            const target = path.normalize(path.join(path.dirname(file), link));
            expect(files, `${file} links ${link}`).toContain(target);
            expect(target.split(path.sep).length, `${file} links ${link}`).toBeLessThanOrEqual(2);
        }
    });
});
