// Takes the character sheets in design/mascots.html as pictures: one per section, for anyone who needs a file to draw from.
// Needs the site served on :4180 (see .claude/launch.json) and Playwright from the raid tool. From a worktree, set BY_HOME.
//
//   node tools/mascot-sheets.mjs <outdir> [section,section]
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const home = process.env.BY_HOME || path.resolve(import.meta.dirname, '../..'), out = path.resolve(process.argv[2] || 'sheets'), only = (process.argv[3] || 'size,bing-faces,beti-faces,angles,talking,hands,poses,moves').split(',');
const { chromium } = createRequire(pathToFileURL(path.join(home, 'raid/package.json')))('playwright');
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: process.platform === 'win32' ? ['--use-angle=d3d11', '--ignore-gpu-blocklist'] : [] });
const p = await b.newPage({ viewport: { width: 1600, height: 1100 }, deviceScaleFactor: 1.25 }), bad = [];
p.on('pageerror', e => bad.push(e.message));
await p.goto(process.env.BY_SHEETS || 'http://localhost:4180/design/mascots.html?still');
await p.waitForFunction(() => document.querySelectorAll('.puppet').length > 60, null, { timeout: 60000 });
for (const id of only) { const s = p.locator('#' + id); await s.scrollIntoViewIfNeeded(); const h = (await s.boundingBox()).height; await p.setViewportSize({ width: 1600, height: Math.ceil(h) + 40 }); await s.evaluate(e => e.scrollIntoView({ behavior: 'instant' })); await p.waitForTimeout(1500); await s.screenshot({ path: path.join(out, id + '.png') }); }
if (bad.length) console.log('errors on the page:', bad);
console.log(`${only.length} sheets in ${out}`); await b.close();
