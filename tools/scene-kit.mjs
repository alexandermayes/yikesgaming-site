// Shared drawing helpers for the Big Yikes scenes (camp-scene.mjs, climb-scene.mjs): a seeded random, trees, ridges, tents,
// grass, cutting parts out of the mascot art, and taking the picture. The mascot files are private and never changed; they are
// read from the brand repo. Needs Playwright (borrowed from ../raid/node_modules).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const home = process.env.BY_HOME || path.resolve(here, '..');   // the big-yikes folder; set BY_HOME when running from a worktree
export const MASCOTS = path.join(home, 'brand/brand/big-yikes/assets/source/mascots-full.svg');
let seed = 7; export const reseed = n => { seed = n; };
export const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const rr = (a, b) => a + (b - a) * R();
export const W = 2400, H = 1350, INK = '#050505';
export const f = n => Math.round(n * 10) / 10;
export const P = pts => 'M' + pts.map(p => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z';

const req = createRequire(pathToFileURL(path.join(home, 'raid/package.json')));
const { chromium } = req('playwright');
export const browser = await chromium.launch();

// --- parts of the pair, cut from the master -----------------------------
// ids are the order of the shapes in the file. trim drops the yellow sticker edge but keeps the yellow rim light inside it.
export async function openMaster(file) {
const master = fs.readFileSync(file, 'utf8').replace(/<\?xml[^>]*\?>/, '').replace(/#fdcd00|#fccd02/gi, '#ffb833');
const cut = await browser.newPage();
await cut.setContent('<body>' + master);
async function part(ids, trim) {
  return cut.evaluate(async ({ ids, trim }) => {
    const S = 2, N = 1080 * S, svg = document.querySelector('svg');
    const all = [...svg.querySelectorAll('path,polygon,ellipse,circle,line,polyline,rect')];
    const keep = new Set(); for (const r of ids.split(',')) { const [a, b] = r.split('-').map(Number); for (let i = a; i <= (b ?? a); i++) keep.add(i); }
    const draw = async skip => {
      all.forEach((e, i) => e.setAttribute('visibility', keep.has(i) && i !== skip ? 'visible' : 'hidden'));
      const img = new Image(); svg.setAttribute('width', N); svg.setAttribute('height', N);
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg)); await img.decode();
      const c = new OffscreenCanvas(N, N), x = c.getContext('2d'); x.drawImage(img, 0, 0, N, N); return [c, x];
    };
    let [c, x] = await draw(-1);
    if (trim != null) {
      const [, y] = await draw(trim), A = y.getImageData(0, 0, N, N).data, seen = new Uint8Array(N * N), q = [0];
      seen[0] = 1; while (q.length) { const p = q.pop(), px = p % N; for (const n of [p - 1, p + 1, p - N, p + N]) { if (n < 0 || n >= N * N || seen[n] || (n === p - 1 && !px) || (n === p + 1 && px === N - 1)) continue; if (A[n * 4 + 3] > 127) continue; seen[n] = 1; q.push(n); } }
      const D = x.getImageData(0, 0, N, N); for (let i = 0; i < N * N; i++) if (seen[i]) D.data[i * 4 + 3] = A[i * 4 + 3]; x.putImageData(D, 0, 0);
    }
    const blob = await c.convertToBlob({ type: 'image/png' }); const buf = new Uint8Array(await blob.arrayBuffer());
    let t = ''; for (let i = 0; i < buf.length; i += 32768) t += String.fromCharCode(...buf.subarray(i, i + 32768)); return 'data:image/png;base64,' + btoa(t);
  }, { ids, trim });
}
return { part, done: () => cut.close() };
}
export const img = (href, clip, extra = '') => `<image href="${href}" width="1080" height="1080"${clip ? ` clip-path="url(#${clip})"` : ''} ${extra}/>`;

// --- trees -------------------------------------------------------------
export function fir(x, base, h, w, fill, tiers = 9, lit) {
  const L = [], Rr = [];
  const top = base - h;
  for (let i = 0; i < tiers; i++) {
    const t = (i + 1) / tiers, y = top + h * (0.06 + 0.88 * t), prev = top + h * (0.06 + 0.88 * (i / tiers));
    const half = (w / 2) * Math.pow(t, 0.85) * rr(0.82, 1.12);
    const half2 = (w / 2) * Math.pow(t, 0.85) * rr(0.82, 1.12);
    const inn = half * rr(0.42, 0.56), inn2 = half2 * rr(0.42, 0.56);
    L.push([x - half * .72, prev + (y - prev) * .62], [x - half, y + h * .012], [x - half * .78, y - h * .004], [x - inn, y - h * .012]);
    Rr.push([x + half2 * .72, prev + (y - prev) * .62], [x + half2, y + h * .012], [x + half2 * .78, y - h * .004], [x + inn2, y - h * .012]);
  }
  const body = P([[x, top], ...Rr, [x + w * .05, base - h * .05], [x + w * .05, base + 8], [x - w * .05, base + 8], [x - w * .05, base - h * .05], ...L.reverse()]);
  let s = `<path d="${body}" fill="${fill}"/>`;
  if (lit) { // one flat highlight on the fire side
    const pts = []; for (let i = 1; i < tiers; i++) { const t = i / tiers, y = top + h * (0.06 + 0.88 * t), hw = (w / 2) * Math.pow(t, .85) * .62; pts.push(`M${f(x + lit.dir * hw * .25)} ${f(y - h * .05)}l${f(lit.dir * hw * .7)} ${f(h * .05)}l${f(-lit.dir * hw * .35)} ${f(-h * .006)}Z`); }
    s += `<path d="${pts.join('')}" fill="${lit.c}"/>`;
  }
  return s;
}
export function forest(n, x0, x1, base, jitter, hMin, hMax, fill, skip) {
  let s = ''; const step = (x1 - x0) / n;
  for (let i = 0; i < n; i++) { const x = x0 + step * (i + rr(.1, .9)); if (skip && skip(x)) continue; const h = rr(hMin, hMax); s += fir(x, base + rr(-jitter, jitter), h, h * rr(.36, .46), fill, Math.round(rr(7, 10))); }
  return s;
}
export function ridge(y, amp, step, fill, base, bump) {
  const pts = [[-20, base]]; for (let x = -20; x <= W + step; x += step) pts.push([x, y - rr(0, amp) - (bump ? bump(x) : 0)]);
  pts.push([W + 20, base]); return `<path d="${P(pts)}" fill="${fill}"/>`;
}

export function tent(x, y, s, lit) {
  const a = lit ? '#E79A4A' : '#1C3B47', b = lit ? '#B5622A' : '#132A34';
  return `<g transform="translate(${x} ${y}) scale(${s})" stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M-70 0L0-96L92 0Z" fill="${b}"/><path d="M-70 0L0-96L26 0Z" fill="${a}"/><path d="M-30 0L0-70L8 0Z" fill="${lit ? '#FFD98A' : '#0B1A21'}" stroke-width="3"/><path d="M0-96l-9-16M0-96l10-14" fill="none"/></g>`;
}
export function tuft(x, y, s, c) { let d = ''; const n = 5 + Math.floor(R() * 3); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 7, h = rr(18, 40) * s; d += `M${f(x + a * s - 4 * s)} ${f(y)}L${f(x + a * s * 1.9 + rr(-4, 4))} ${f(y - h)}L${f(x + a * s + 4 * s)} ${f(y)}Z`; } return `<path d="${d}" fill="${c}"/>`; }

export const wrap = (b, h, w = W) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${b}</svg>`;
const uri = s => 'data:image/svg+xml;base64,' + Buffer.from(s).toString('base64');
export async function shot(out, name, layers, [x, y, w, h], clear, scale = clear ? 1.5 : 1, sw = W) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  await page.setContent(`<body style="margin:0;overflow:hidden;background:${clear ? 'transparent' : '#090908'}">${layers.map(([s, lh]) => `<img src="${uri(wrap(s, lh, sw))}" style="position:absolute;left:${-x}px;top:${-y}px;width:${sw}px;height:${lh}px">`).join('')}`);
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(out, name + '.png'), omitBackground: !!clear });
  await page.close();
}
