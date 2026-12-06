#!/usr/bin/env node
// The package's command, `npx @relayoutui/relayout check <file or folder>…`: lists the rl- names in the files that the
// installed Relayout doesn't have, with the closest one it has, and exits with 1 when it finds one, so it also serves
// in CI. The names come from the package's own relayout.css and custom-elements.json, so they are the release's.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { checkText, readNames } from './check.mjs';

const PACKAGE = new URL('../', import.meta.url);
const REFERENCE = 'https://relayout.net/docs/reference/';
// What a folder is read without: installed packages, and folders such as .git
const SKIPPED_FOLDER = name => name === 'node_modules' || name.startsWith('.');
// A file with a zero byte near its start is binary, such as an image
const SNIFF_BYTES = 8000;

const EXIT = { clean: 0, found: 1, usage: 2 };

const usage = version => `Relayout ${version}

Usage: npx @relayoutui/relayout check <file or folder>…

Lists each rl- class, --rl- variable and <rl-> element in the files that Relayout
${version} doesn't have, with the closest name it has, and exits with 1 when it
finds one. A folder is read with its subfolders, except node_modules and those
whose name starts with a dot.

Every class and variable: ${REFERENCE}`;

/**
 * Lists the files under each path: a file as it is, a folder with its subfolders.
 * @param {string[]} paths as given on the command line
 * @returns {{ files: string[], missing: string[] }} the files, and the paths with nothing at them
 */
function collect(paths)
{
    const files = [];
    const missing = [];
    const walk = folder =>
    {
        for (const entry of readdirSync(folder, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)))
        {
            const full = path.join(folder, entry.name);
            if (entry.isDirectory())
            {
                if (!SKIPPED_FOLDER(entry.name)) walk(full);
            }
            else if (entry.isFile())
            {
                files.push(full);
            }
        }
    };
    for (const given of paths)
    {
        let stats;
        try
        {
            stats = statSync(given);
        }
        catch
        {
            missing.push(given);
            continue;
        }
        if (stats.isDirectory()) walk(given);
        else files.push(given);
    }
    return { files, missing };
}

/**
 * Reads a file as text.
 * @param {string} file
 * @returns {string | null} its text, or null when it is binary
 */
function readText(file)
{
    const bytes = readFileSync(file);
    if (bytes.subarray(0, SNIFF_BYTES).includes(0)) return null;
    return bytes.toString('utf8');
}

/**
 * Runs the command.
 * @param {string[]} args the arguments after the command's name
 * @returns {number} the exit code
 */
function main(args)
{
    const { version } = JSON.parse(readFileSync(new URL('package.json', PACKAGE), 'utf8'));
    const [command, ...paths] = args;

    if (command === '--help' || command === '-h' || command === 'help')
    {
        console.log(usage(version));
        return EXIT.clean;
    }
    if (command === '--version' || command === '-v')
    {
        console.log(version);
        return EXIT.clean;
    }
    if (command !== 'check' || !paths.length)
    {
        console.error(command && command !== 'check' ? `Unknown command: ${command}\n\n${usage(version)}` : usage(version));
        return EXIT.usage;
    }

    const { files, missing } = collect(paths);
    if (missing.length)
    {
        console.error(`No file or folder at ${missing.join(', ')}`);
        return EXIT.usage;
    }

    const names = readNames(
        readFileSync(new URL('dist/css/relayout.css', PACKAGE), 'utf8'),
        JSON.parse(readFileSync(new URL('custom-elements.json', PACKAGE), 'utf8')),
    );

    let read = 0;
    let found = 0;
    const withProblems = new Set();
    for (const file of files)
    {
        const text = readText(file);
        if (text === null) continue;
        read += 1;
        for (const problem of checkText(text, names))
        {
            console.log(`${file}:${problem.line}:${problem.column}  ${problem.name}  ${problem.message}`);
            found += 1;
            withProblems.add(file);
        }
    }

    const filesRead = `${read} file${read === 1 ? '' : 's'}`;
    if (!found)
    {
        console.log(`Checked ${filesRead}: every rl- name is in Relayout ${version}.`);
        return EXIT.clean;
    }
    console.log(`\n${found} name${found === 1 ? '' : 's'} that Relayout ${version} doesn't have, in ${withProblems.size} of ${filesRead}. Every class and variable: ${REFERENCE}`);
    return EXIT.found;
}

process.exitCode = main(process.argv.slice(2));
