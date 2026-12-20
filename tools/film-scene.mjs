// Films one act of a scene on the real page, frame by frame, on a clock this script steps itself. Nothing is dropped or doubled however busy the
// computer is, so a picture shows what really happens at that moment. Then it puts the frames on one sheet (frames.jpg) to look through.
// Needs the site served on :4180 (see .claude/launch.json) and Playwright from the raid tool. From a worktree, set BY_HOME.
//
//   node tools/film-scene.mjs <outdir> '<scene selector>' <act number, or auto> [seconds] [ms between frames] [page]
//   node tools/film-scene.mjs films/flares '[data-camp]:not([data-scene])' 0 5 120
//   node tools/film-scene.mjs films/join '[data-cameo=join]' 1 3 80 join/
// Acts are numbered as they're listed in the scene's show() call. The climb has no acts: give the milliseconds to wait before filming.
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const home = process.env.BY_HOME || path.resolve(import.meta.dirname, '../..'), [dir, sel, act = '0', secs = '5', every = '120', page = ''] = process.argv.slice(2);
if (!sel) { console.log("node tools/film-scene.mjs <outdir> '<scene selector>' <act> [seconds] [ms between frames] [page]"); process.exit(1); }
const { chromium } = createRequire(pathToFileURL(path.join(home, 'raid/package.json')))('playwright'), out = path.resolve(dir);
fs.mkdirSync(out, { recursive: true }); for (const f of fs.readdirSync(out)) if (/^\d{3}\.png$/.test(f)) fs.unlinkSync(path.join(out, f));
const b = await chromium.launch({ args: process.platform === 'win32' ? ['--use-angle=d3d11', '--ignore-gpu-blocklist'] : [] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } }), bad = []; p.on('pageerror', e => bad.push(e.message));
await p.addInitScript(() => {
  // the page's clock: runs as usual until freeze(), then only when step() says so
  const real = performance.now.bind(performance), frame = window.requestAnimationFrame.bind(window), day = Date.now(); let t = 0, live = true, queue = [], last = real();
  performance.now = () => t; Date.now = () => day + t; window.requestAnimationFrame = f => queue.push(f);
  const run = () => { const q = queue; queue = []; q.forEach(f => f(t)); };
  const pump = () => { const n = real(); if (live) { t += Math.min(50, n - last); run(); } last = n; frame(pump); }; frame(pump);
  // and the scenes, as each one starts
  const shows = [], cast = []; let m;
  Object.defineProperty(window, 'BYMascots', { configurable: true, get: () => m, set(v) { const show = v.show, make = v.make; v.show = (box, acts, o) => { const run = show(box, acts, o); shows.push({ box, acts, run }); return run; }; v.make = (...a) => make(...a).then(x => { cast.push(x); return x; }); m = v; } });
  window.film = { shows, cast, freeze() { live = false; }, step(ms) { const end = t + ms; while (t < end - 0.01) { t += Math.min(1000 / 60, end - t); run(); } } };
});
await p.goto((process.env.BY_SITE || 'http://localhost:4180/') + page);
await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), sel);
const wait = { timeout: 90000, polling: 30 };
if (sel.includes('climb')) { await p.waitForFunction(() => film.cast.length > 1, null, wait); await p.waitForTimeout(+act || 300); await p.evaluate(() => film.freeze()); }
else {
  await p.waitForFunction(s => (film.on = film.shows.find(x => x.box.matches(s))), sel, wait);
  if (act !== 'auto') { await p.waitForFunction(() => film.on.run.busy() ? !(film.seen = true) : film.seen, null, wait); await p.evaluate(i => { film.freeze(); film.on.run.play(film.on.acts[i]); }, +act); } else await p.evaluate(() => film.freeze());
}
const clip = await p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(), x = Math.max(0, r.x), y = Math.max(0, r.y); return { x, y, width: Math.min(innerWidth - x, r.width), height: Math.min(innerHeight, r.bottom) - y }; }, sel), n = Math.round(secs * 1000 / every), shots = [];
for (let i = 0; i < n; i++) { const buf = await p.screenshot({ path: path.join(out, String(i).padStart(3, '0') + '.png'), clip }); shots.push(buf.toString('base64')); await p.evaluate(ms => film.step(ms), +every); }
const s = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await s.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(${clip.width > 900 ? 4 : 6},1fr);gap:4px">${shots.map(x => `<img style="width:100%;display:block" src="data:image/png;base64,${x}">`).join('')}`);
await s.waitForFunction(() => [...document.images].every(i => i.complete)); await s.screenshot({ path: path.join(out, 'frames.jpg'), type: 'jpeg', quality: 85, fullPage: true });
if (bad.length) console.log('errors on the page:', bad); console.log(`${n} frames and frames.jpg in ${out}`); await b.close();
