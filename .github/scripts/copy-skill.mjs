// Copies the agent skill, skills/relayout/, and the LICENSE of this checkout over a checkout of
// relayoutui/relayout-skills, and stages them there. A file the skill no longer has is removed with it.
// publish.yml runs it at each release, then commits and pushes; run by hand, it shows what would change
// and commits nothing.
//
//   node .github/scripts/copy-skill.mjs <relayout-skills checkout>
//
// Run from the repo's root.

import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';

const SKILL = path.join('skills', 'relayout');

function fail(message)
{
    console.error(process.env.GITHUB_ACTIONS ? `::error::${message}` : `copy-skill: ${message}`);
    process.exit(1);
}

/** Runs git in the skills checkout, and stops on a failure. */
function git(target, ...args)
{
    const result = spawnSync('git', ['-C', target, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
    if (result.status !== 0) fail(`git ${args.join(' ')} failed in ${target}`);
    return result.stdout;
}

const target = process.argv[2];
if (!target || process.argv.length > 3) fail('usage: node .github/scripts/copy-skill.mjs <relayout-skills checkout>');
if (!existsSync(path.join(SKILL, 'SKILL.md')) || !existsSync('LICENSE')) fail(`no ${SKILL}/SKILL.md or no LICENSE here: run from relayout's root`);
if (!existsSync(path.join(target, '.git'))) fail(`${target} is not a checkout of relayout-skills`);

rmSync(path.join(target, SKILL), { recursive: true, force: true });
mkdirSync(path.join(target, 'skills'), { recursive: true });
cpSync(SKILL, path.join(target, SKILL), { recursive: true });
cpSync('LICENSE', path.join(target, 'LICENSE'));
git(target, 'add', '-A', 'skills', 'LICENSE');

const changed = git(target, 'diff', '--cached', '--stat');
console.log(changed ? `The skill and the LICENSE, against ${target}'s checkout:\n${changed}` : `${target} already has this skill and LICENSE.`);
