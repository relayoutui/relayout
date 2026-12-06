import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// The tests of the CSS and the element run in a real browser, headless. Every test tests what the build made: run
// `npm run build` first.
//
// RELAYOUT_BROWSER picks the browser: `chromium` (the default), `firefox` or `webkit`. CI runs all three, one after
// the other, in the job that builds. Chromium is the Google Chrome on the machine, which GitHub's Ubuntu runners
// have; on a machine without it, `npx playwright install chromium` and take `channel` out. Firefox and WebKit are
// Playwright's own builds: `npx playwright install firefox webkit`. WebKit is the engine of Safari.
const BROWSERS = ['chromium', 'firefox', 'webkit'] as const;
type Browser = (typeof BROWSERS)[number];

const requested = process.env.RELAYOUT_BROWSER ?? 'chromium';
if (!BROWSERS.includes(requested as Browser))
{
    throw new Error(`RELAYOUT_BROWSER is '${requested}', and has to be one of: ${BROWSERS.join(', ')}`);
}
const browser = requested as Browser;

// The tests of the package's command, `relayout check`, run in Node, which it runs in. They don't depend on the
// browser, so they run once, with Chrome: a run for Firefox or WebKit leaves them out.
const commandTests = {
    test: {
        name: 'command',
        include: ['test/cli/**/*.test.ts'],
        environment: 'node',
    },
};

export default defineConfig({
    test: {
        projects: [
            {
                test: {
                    name: browser,
                    include: ['test/*.test.ts'],
                    browser: {
                        enabled: true,
                        provider: playwright(browser === 'chromium' ? { launchOptions: { channel: 'chrome' } } : {}),
                        headless: true,
                        screenshotFailures: false,
                        instances: [{ browser }],
                    },
                },
            },
            ...(browser === 'chromium' ? [commandTests] : []),
        ],
    },
});
