// Shared drawing helpers for the Big Yikes scenes (camp-scene.mjs, climb-scene.mjs): a seeded random, trees, ridges, tents,
// grass, cutting parts out of the mascot art, and taking the picture. The mascot files are private and never changed; they are
// read from the brand repo. Needs Playwright (borrowed from ../raid/node_modules).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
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
const text = fs.readFileSync(file, 'utf8');
const master = text.replace(/<\?xml[^>]*\?>/, '').replace(/#fdcd00|#fccd02/gi, '#ffb833');
// Cutting a part takes seconds. Set BY_SCENE_CACHE to a folder outside any repo and each cut is kept there between runs.
const cacheDir = process.env.BY_SCENE_CACHE, stamp = crypto.createHash('sha1').update(text).digest('hex').slice(0, 12);
if (cacheDir) fs.mkdirSync(cacheDir, { recursive: true });
let cut = null;
const page = async () => { if (!cut) { cut = await browser.newPage(); await cut.setContent('<body>' + master); } return cut; };
// ids: the shapes to keep, by their order in the file ("1-75,113"). trim: the id of the sticker edge to drop.
// restyle: [[ids, {attribute: value}]] applied for this cut only, e.g. an ink edge on fingers that are redrawn over a staff.
async function part(ids, trim, restyle = []) {
  const key = cacheDir && path.join(cacheDir, stamp + '-' + crypto.createHash('sha1').update(JSON.stringify([ids, trim ?? null, restyle])).digest('hex').slice(0, 16) + '.txt');
  if (key && fs.existsSync(key)) return fs.readFileSync(key, 'utf8');
  const got = await (await page()).evaluate(async ({ ids, trim, restyle }) => {
    const S = 2, N = 1080 * S, svg = document.querySelector('svg');
    const all = [...svg.querySelectorAll('path,polygon,ellipse,circle,line,polyline,rect')];
    const set = t => { const k = new Set(); for (const r of String(t).split(',')) { const [a, b] = r.split('-').map(Number); for (let i = a; i <= (b ?? a); i++) k.add(i); } return k; };
    const keep = set(ids), undo = [];
    for (const [which, attrs] of restyle) for (const i of set(which)) for (const [k, v] of Object.entries(attrs)) { undo.push([all[i], k, all[i].getAttribute(k)]); all[i].setAttribute(k, v); }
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
    for (const [e, k, v] of undo) v == null ? e.removeAttribute(k) : e.setAttribute(k, v);
    const blob = await c.convertToBlob({ type: 'image/png' }); const buf = new Uint8Array(await blob.arrayBuffer());
    let t = ''; for (let i = 0; i < buf.length; i += 32768) t += String.fromCharCode(...buf.subarray(i, i + 32768)); return 'data:image/png;base64,' + btoa(t);
  }, { ids, trim, restyle });
  if (key) fs.writeFileSync(key, got);
  return got;
}
return { part, done: async () => { if (cut) await cut.close(); } };
}
export const img = (href, clip, extra = '') => `<image href="${href}" width="1080" height="1080"${clip ? ` clip-path="url(#${clip})"` : ''} ${extra}/>`;

export const ink = (w = 9, c = INK) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
// A length of wood from a to b: ink, the wood, a lit edge on one side and a shaded one on the other.
export function wood([x1, y1], [x2, y2], w = 17, c = ['#A9682F', '#D9944A', '#6E411E'], edge = 14) {
  const d = `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`, L = Math.hypot(x2 - x1, y2 - y1), nx = (y2 - y1) / L, ny = -(x2 - x1) / L;
  const side = (k, col, sw) => `<path d="M${f(x1 + nx * k)} ${f(y1 + ny * k)}L${f(x2 + nx * k)} ${f(y2 + ny * k)}" fill="none" stroke="${col}" stroke-width="${f(sw)}" stroke-linecap="round"/>`;
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + edge}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c[0]}" stroke-width="${w}" stroke-linecap="round"/>` + side(-w * .28, c[2], w * .3) + side(w * .3, c[1], w * .22);
}
export const along = ([x1, y1], [x2, y2], t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
// A closed shape through points, with every corner rounded off: stones, puddles of light, anything lumpy.
export function lump(pts, k = .5) {
  const n = pts.length, m = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; let d = '';
  for (let i = 0; i < n; i++) { const p = pts[i], a = m(p, pts[(i + n - 1) % n], k / 2), b = m(p, pts[(i + 1) % n], k / 2); d += (i ? 'L' : 'M') + f(a[0]) + ' ' + f(a[1]) + 'Q' + f(p[0]) + ' ' + f(p[1]) + ' ' + f(b[0]) + ' ' + f(b[1]); }
  return d + 'Z';
}
// A stone: a lumpy outline, a lit top on the side the light comes from (dir -1 left, 1 right), a crack.
export function stone(x, y, w, h, c = ['#3A4748', '#6F8384', '#232C2D'], dir = -1, sw = 8) {
  const j = () => rr(.9, 1.1), base = [[-w, h * .5], [-w * 1.04 * j(), -h * .15], [-w * .62, -h * .92 * j()], [w * .1, -h * 1.05 * j()], [w * .78, -h * .72 * j()], [w * 1.05 * j(), h * .05], [w * .9, h * .62], [0, h * .78]].map(([a, b]) => [x + a, y + b]);
  const top = [[-w * .78, -h * .12], [-w * .5, -h * .7], [w * .08, -h * .82], [w * .55, -h * .5], [w * .1, -h * .3], [-w * .3, -h * .02]].map(([a, b]) => [x + a * dir * -1, y + b]);
  return `<path d="${lump(base, .7)}" fill="${c[0]}" ${ink(sw)}/><path d="${lump(base.slice(4).concat([[x - w * .2, y + h * .3]]), .7)}" fill="${c[2]}" opacity=".55"/><path d="${lump(top, .8)}" fill="${c[1]}"/><path d="M${f(x + w * .2)} ${f(y - h * .2)}l${f(w * .16)} ${f(h * .34)}l${f(-w * .1)} ${f(h * .24)}" fill="none" stroke="${INK}" stroke-width="${f(sw * .5)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${lump(base, .7)}" fill="none" ${ink(sw)}/>`;
}
// A thin flat cloud: a few rounded bars.
export function cloud(x, y, w, c, op = .5) {
  let s = ''; const n = 3 + Math.floor(R() * 2);
  for (let i = 0; i < n; i++) { const ww = w * rr(.4, 1), h = rr(10, 20) * (w / 400 + .5); s += `<rect x="${f(x + rr(-.3, .3) * w - ww / 2)}" y="${f(y + (i - n / 2) * h * .8)}" width="${f(ww)}" height="${f(h)}" rx="${f(h / 2)}" fill="${c}"/>`; }
  return `<g opacity="${op}">${s}</g>`;
}
// Stars: mostly dots, a few with four points.
export function stars(n, w, top, bottom, fade) {
  let s = '';
  for (let i = 0; i < n; i++) { const x = rr(0, w), y = rr(top, bottom), r = rr(1.1, 2.7), o = f(rr(.25, .9) * Math.max(.1, 1 - y / fade));
    s += R() < .09 ? `<path d="M${f(x)} ${f(y - r * 4)}L${f(x + r * .8)} ${f(y - r * .8)}L${f(x + r * 4)} ${f(y)}L${f(x + r * .8)} ${f(y + r * .8)}L${f(x)} ${f(y + r * 4)}L${f(x - r * .8)} ${f(y + r * .8)}L${f(x - r * 4)} ${f(y)}L${f(x - r * .8)} ${f(y - r * .8)}Z" fill="#EAF3F2" opacity="${o}"/>` : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#DCE9EC" opacity="${o}"/>`; }
  return s;
}
// A peak drawn as planes: its outline, a lit face, ribs running down from the ridge, and a two-tone snow cap.
// peak [x,y]; left and right are the slopes going down from it; c = [shade, lit, rib, snow, snow shade].
export function mountain(peak, left, right, base, c, snow = 1, light = -1) {
  const rough = (pts, a) => pts.flatMap((p, i) => i ? [[(pts[i - 1][0] + p[0]) / 2 + rr(-a, a), (pts[i - 1][1] + p[1]) / 2 + rr(-a, a) * .6], p] : [p]);
  const L = rough([peak, ...left], 9), Rt = rough([peak, ...right], 9), [px, py] = peak, bot = Math.max(L.at(-1)[1], Rt.at(-1)[1], base);
  let s = `<path d="${P([...L.slice().reverse(), ...Rt.slice(1), [Rt.at(-1)[0], bot], [L.at(-1)[0], bot]])}" fill="${c[0]}"/>`;
  // the spine wanders down from the peak; the lit face is everything on the light's side of it
  const spine = [[px, py]]; for (let i = 1; i <= 7; i++) spine.push([px + rr(-1, 1) * 26 * i * .6 + light * -14 * i, py + (bot - py) * i / 7]);
  const lit = light < 0 ? L : Rt;
  s += `<path d="${P([...spine, [lit.at(-1)[0], bot], ...lit.slice().reverse()])}" fill="${c[1]}"/>`;
  // ribs: thin wedges that follow the fall line on both faces
  const edge = (side, y) => { const q = side < 0 ? L : Rt; for (let j = 1; j < q.length; j++) if (y <= q[j][1]) { const a = q[j - 1], b = q[j]; return a[0] + (b[0] - a[0]) * Math.max(0, Math.min(1, (y - a[1]) / ((b[1] - a[1]) || 1))); } return q.at(-1)[0]; };
  for (let i = 0; i < 26; i++) { const t = rr(.16, .96), y = py + (bot - py) * t, xl = edge(-1, y), xr = edge(1, y), x = xl + (xr - xl) * rr(.08, .92), sp = spine[Math.min(7, Math.round(t * 7))][0];
    const onLit = light < 0 ? x < sp : x > sp, away = x < px ? -1 : 1, len = rr(50, 130) * (.4 + t), wd = rr(14, 34) * (.4 + t);
    if (x - wd < xl + 12 || x + wd > xr - 12) continue;
    s += `<path d="M${f(x)} ${f(y)}L${f(x + away * len * .42 + wd)} ${f(y + len)}L${f(x + away * len * .42 - wd * .3)} ${f(y + len * .78)}Z" fill="${onLit ? c[0] : c[2]}" opacity="${onLit ? .55 : .9}"/>`; }
  if (snow) { const k = snow, q = a => a.map(([x, y]) => [px + x * k, py + y * k]);
    const eL = y => edge(-1, py + y * k) - px, eR = y => edge(1, py + y * k) - px;
    s += `<path d="${P([[px, py], [px + eL(50) + 2, py + 50 * k], [px + eL(104) + 4, py + 104 * k], ...q([[-78, 150], [-58, 122], [-44, 176], [-22, 128], [-4, 196], [10, 132]])])}" fill="${light < 0 ? c[3] : c[4]}"/>`;
    s += `<path d="${P([[px, py], ...q([[10, 132], [26, 178], [40, 126], [62, 164], [70, 118]]), [px + eR(96) - 4, py + 96 * k], [px + eR(46) - 2, py + 46 * k]])}" fill="${light < 0 ? c[4] : c[3]}"/>`; }
  return s;
}

// --- trees -------------------------------------------------------------
// A near tree. The outline is fir()'s, then three things give it form: the half away from the light is darker, each bough
// throws a band of shade on the one below, and on the lit side the tips of the boughs catch the light.
// c = [bough, shade, trunk]; lit = { dir, c } says which side the light is on and its colour.
export function pine(x, base, h, w, c, tiers = 9, lit) {
  const top = base - h, L = [], Rr = [], T = [];
  for (let i = 0; i < tiers; i++) {
    const t = (i + 1) / tiers, y = top + h * (0.06 + 0.88 * t), prev = top + h * (0.06 + 0.88 * (i / tiers));
    const hl = (w / 2) * Math.pow(t, 0.85) * rr(0.82, 1.12), hr = (w / 2) * Math.pow(t, 0.85) * rr(0.82, 1.12);
    const il = hl * rr(0.42, 0.56), ir = hr * rr(0.42, 0.56);
    L.push([x - hl * .72, prev + (y - prev) * .62], [x - hl, y + h * .012], [x - hl * .78, y - h * .004], [x - il, y - h * .012]);
    Rr.push([x + hr * .72, prev + (y - prev) * .62], [x + hr, y + h * .012], [x + hr * .78, y - h * .004], [x + ir, y - h * .012]);
    T.push({ y, prev, hl, hr, il, ir });
  }
  const foot = [[x + w * .05, base - h * .05], [x + w * .05, base + 8], [x - w * .05, base + 8], [x - w * .05, base - h * .05]];
  let s = `<path d="${P([[x, top], ...Rr, ...foot, ...L.slice().reverse()])}" fill="${c[0]}"/>`;
  s += `<path d="M${f(x - w * .05)} ${f(base - h * .05)}h${f(w * .1)}V${f(base + 8)}h${f(-w * .1)}Z" fill="${c[2]}"/>`;
  // the dark half, with a ragged edge down the middle
  const d = lit ? -lit.dir : 1, side = d > 0 ? Rr : L, mid = [[x, top]];
  for (let i = 0; i < tiers; i++) { const { y, prev } = T[i], hw = d > 0 ? T[i].hr : T[i].hl; mid.push([x + d * hw * .16, prev + (y - prev) * .7], [x - d * hw * .05, y - h * .004]); }
  s += `<path d="${P([...side, [x + d * w * .05, base - h * .05], ...mid.slice(1).reverse()])}" fill="${c[1]}" opacity=".75"/>`;
  // shade under each bough
  for (let i = 0; i < tiers - 1; i++) { const { y, il, ir } = T[i], st = (T[i + 1].y - y);
    s += `<path d="${P([[x - il, y - h * .012], [x + ir, y - h * .012], [x + ir * .62, y + st * .26], [x + ir * .2, y + st * .12], [x - il * .18, y + st * .3], [x - il * .6, y + st * .14]])}" fill="${c[1]}"/>`; }
  if (lit) { const pts = []; for (let i = 0; i < tiers; i++) { const { y, prev } = T[i], hw = lit.dir > 0 ? T[i].hr : T[i].hl; pts.push(`M${f(x + lit.dir * hw * .3)} ${f(prev + (y - prev) * .5)}L${f(x + lit.dir * hw * .96)} ${f(y + h * .006)}L${f(x + lit.dir * hw * .74)} ${f(y - h * .008)}L${f(x + lit.dir * hw * .5)} ${f(y - h * .002)}Z`); }
    s += `<path d="${pts.join('')}" fill="${lit.c}"/>`; }
  return s;
}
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

// A small tent: guy ropes and pegs, a seam, the door flap folded back, and if it is lit, light on the ground in front.
export function tent(x, y, s, lit) {
  const a = lit ? '#E79A4A' : '#1C3B47', b = lit ? '#B5622A' : '#132A34', door = lit ? '#FFD98A' : '#0B1A21';
  return `<g transform="translate(${x} ${y}) scale(${s})">${lit ? '<ellipse cx="6" cy="6" rx="150" ry="20" fill="#E79A4A" opacity=".2"/>' : ''}<g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M-48 -30L-104 4M64 -30L128 6" fill="none" stroke-width="3"/><path d="M-104 4l-5 -12M128 6l5 -12" fill="none" stroke-width="4"/><path d="M-70 0L0-96L92 0Z" fill="${b}"/><path d="M-70 0L0-96L26 0Z" fill="${a}"/><path d="M0 -96L58 0M0 -96L-46 0" fill="none" stroke-width="2.5" opacity=".45"/><path d="M-30 0L0-70L8 0Z" fill="${door}" stroke-width="3"/><path d="M-30 0L0 -70L-16 -4Z" fill="${b}" stroke-width="3"/><path d="M0-96l-9-16M0-96l10-14" fill="none"/></g></g>`;
}
export function tuft(x, y, s, c) { let d = ''; const n = 5 + Math.floor(R() * 3); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 7, h = rr(18, 40) * s; d += `M${f(x + a * s - 4 * s)} ${f(y)}L${f(x + a * s * 1.9 + rr(-4, 4))} ${f(y - h)}L${f(x + a * s + 4 * s)} ${f(y)}Z`; } return `<path d="${d}" fill="${c}"/>`; }

// --- the living settings ------------------------------------------------------------------------------------------------------
// layer('trees') in a drawing says: from here on this belongs to the layer "trees". The mark is a comment, so the still doesn't change.
// set() then pictures each layer on its own, a little wider than the scene so it can drift, and writes down where the stars are and every
// blade of grass, which assets/js/world.js draws itself. tools/set-pack.py packs the layers into one sheet. A layer called "live" is left out:
// it is something the page draws live.
export const layer = n => `<!--@${n}-->`;
export async function set(out, id, drawing, w, h) {
  const dir = path.join(out, 'set-' + id), M = 40, defs = (drawing.match(/<defs>[\s\S]*?<\/defs>/g) || []).join(''), bits = drawing.replace(/<defs>[\s\S]*?<\/defs>/g, '').split(/<!--@(.+?)-->/), info = { w, h, margin: M, names: [], stars: [], grass: {} };
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const at = {}; for (let i = 1; i < bits.length; i += 2) if (bits[i] !== 'live') { if (!(bits[i] in at)) info.names.push(bits[i]); at[bits[i]] = (at[bits[i]] || '') + bits[i + 1]; }
  for (const n of info.names.slice()) {
    let s = at[n];
    if (n === 'stars') { for (const m of s.matchAll(/<circle cx="([\d.-]+)" cy="([\d.-]+)" r="([\d.]+)"[^>]*opacity="([\d.]+)"|<path d="M([\d.-]+) ([\d.-]+)L[\d.-]+ [\d.-]+L([\d.-]+) ([\d.-]+)[^>]*opacity="([\d.]+)"/g)) info.stars.push(m[1] ? [+m[1], +m[2], +m[3], +m[4]] : [+m[5], f(+m[8]), f((+m[7] - +m[5]) / 4), +m[9], 1]); info.names = info.names.filter(k => k !== n); continue; }
    s = s.replace(/<path class="live"[^>]*>/g, '');   // smoke and steam: the page has its own
    const blades = {};
    s = s.replace(/<path d="((?:M[\d.-]+ [\d.-]+L[\d.-]+ [\d.-]+L[\d.-]+ [\d.-]+Z){5,7})" fill="(#\w+)"\/>/g, (_, d, c) => { for (const b of d.split('M').slice(1)) (blades[c] ||= []).push(...b.match(/-?[\d.]+/g).map(v => Math.round(v))); return ''; });
    if (Object.keys(blades).length) info.grass[n] = blades;
    if (!s.trim()) { info.names = info.names.filter(k => k !== n); continue; }
    await shot(dir, n, [[defs + `<g transform="translate(${M} ${M})">${s}</g>`, h + 2 * M]], [0, 0, w + 2 * M, h + 2 * M], true, 1, w + 2 * M);
  }
  fs.writeFileSync(path.join(dir, 'set.json'), JSON.stringify(info));
}

export const wrap = (b, h, w = W) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${b}</svg>`;
const uri = s => 'data:image/svg+xml;base64,' + Buffer.from(s).toString('base64');
export async function shot(out, name, layers, [x, y, w, h], clear, scale = clear ? 1.5 : 1, sw = W) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  await page.setContent(`<body style="margin:0;overflow:hidden;background:${clear ? 'transparent' : '#090908'}">${layers.map(([s, lh]) => `<img src="${uri(wrap(s, lh, sw))}" style="position:absolute;left:${-x}px;top:${-y}px;width:${sw}px;height:${lh}px">`).join('')}`);
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(out, name + '.png'), omitBackground: !!clear });
  await page.close();
}
