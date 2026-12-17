// Draws the climb: the mountain behind the home page's raid progress, and Bing and Beti kitted out to walk up it.
// Original vector art, flat shapes. The trail has one stop per boss; the torches, the lit part of the trail and where the
// pair stand are not in the picture: assets/js/climb.js draws those from the boss list, so a new kill needs no redraw.
// Bing and Beti come whole from the approved master; only the pack, the staff and the flag are new. Zev approved it Dec 17, 2026.
//
//   node tools/climb-scene.mjs <outdir>
//
// Writes PNGs and climb-points.json (the stops, in scene units, for climb.js). assets/scenes/README.md says how they are encoded.
import fs from 'node:fs';
import path from 'node:path';
import { INK, R, rr, f, P, openMaster, img, fir, tent, tuft, shot, browser, reseed, MASCOTS } from './scene-kit.mjs';

const out = path.resolve(process.argv[2] || 'scene-out');
fs.mkdirSync(out, { recursive: true });

// One stop per boss, first to last, at the walkers' feet.
const SCENES = {
  wide: { w: 2400, h: 1300, ground: 1120,
    stops: [[330, 1128], [560, 1092], [790, 1112], [1020, 1050], [1250, 984], [1470, 1020], [1690, 938], [1880, 838], [1710, 752], [1530, 672], [1655, 572], [1790, 470], [1712, 318]],
    peak: [1712, 262], left: [[1640, 350], [1588, 404], [1540, 500], [1462, 560], [1400, 660], [1300, 722], [1196, 850], [1040, 930], [880, 1040], [560, 1120]], right: [[1790, 372], [1846, 410], [1930, 540], [2010, 600], [2100, 730], [2240, 800], [2440, 930]],
    far: [[420, 760, 520, 250], [980, 800, 420, 170], [2300, 700, 420, 300]], size: 1 },
  tall: { w: 1000, h: 1300, ground: 1150,
    stops: [[130, 1176], [350, 1150], [590, 1164], [830, 1098], [640, 1010], [420, 956], [215, 884], [400, 800], [610, 742], [770, 660], [610, 574], [486, 476], [560, 340]],
    peak: [560, 286], left: [[500, 370], [452, 404], [400, 500], [330, 560], [262, 680], [160, 760], [60, 900], [-40, 960]], right: [[620, 380], [690, 430], [752, 540], [850, 610], [920, 740], [1040, 840]],
    far: [[60, 640, 300, 200], [980, 600, 320, 240]], size: .92 },
};

const mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// The trail through the stops as one smooth line (the same curve climb.js draws).
export function segment(s, i) { const p0 = s[i - 1] || s[i], p1 = s[i], p2 = s[i + 1], p3 = s[i + 2] || p2, k = .16;
  return `C${f(p1[0] + (p2[0] - p0[0]) * k)} ${f(p1[1] + (p2[1] - p0[1]) * k)} ${f(p2[0] - (p3[0] - p1[0]) * k)} ${f(p2[1] - (p3[1] - p1[1]) * k)} ${p2[0]} ${p2[1]}`; }

function draw(o) {
  const { w, h, stops, peak, left, right, ground } = o; let s = '';
  s += `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090908"/><stop offset=".1" stop-color="#0B131F"/><stop offset=".3" stop-color="#143049"/><stop offset=".52" stop-color="#1F5272"/><stop offset=".72" stop-color="#3B7D96"/><stop offset=".84" stop-color="#83AEA8"/><stop offset="1" stop-color="#E3B67E"/></linearGradient>
<linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FB3BC" stop-opacity="0"/><stop offset=".55" stop-color="#8FB3BC" stop-opacity=".3"/><stop offset="1" stop-color="#8FB3BC" stop-opacity="0"/></linearGradient>
<linearGradient id="foot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090908" stop-opacity="0"/><stop offset="1" stop-color="#090908"/></linearGradient>
<radialGradient id="side" cx="0" cy=".42" r=".6"><stop offset="0" stop-color="#090908" stop-opacity=".74"/><stop offset=".6" stop-color="#090908" stop-opacity=".34"/><stop offset="1" stop-color="#090908" stop-opacity="0"/></radialGradient></defs>
<rect width="${w}" height="${h}" fill="url(#sky)"/>`;
  for (let i = 0; i < w / 34; i++) { const y = rr(40, h * .46); s += `<circle cx="${f(rr(0, w))}" cy="${f(y)}" r="${f(rr(1.1, 2.7))}" fill="#DCE9EC" opacity="${f(rr(.25, .85) * (1 - y / (h * .62)))}"/>`; }
  // a low moon behind the shoulder, flat
  const mx = peak[0] + (w > 1200 ? 400 : 250), my = peak[1] + 60; s += `<circle cx="${mx}" cy="${my}" r="${w > 1200 ? 74 : 54}" fill="#DCE6DE"/><circle cx="${mx - 20}" cy="${my - 12}" r="${w > 1200 ? 13 : 9}" fill="#C3D2CC"/><circle cx="${mx + 24}" cy="${my + 20}" r="${w > 1200 ? 18 : 12}" fill="#C3D2CC"/>`;
  // far peaks
  for (const [cx, y, hw, ph] of o.far) { const pts = [[cx - hw, y + ph]]; for (let t = -1; t <= 1.001; t += .125) pts.push([cx + t * hw, y + ph - ph * Math.pow(1 - Math.abs(t), 1.05) - rr(0, 24)]); pts.push([cx + hw, y + ph], [cx + hw, h], [cx - hw, h]); s += `<path d="${P(pts)}" fill="#27566B"/>`; }
  s += `<rect y="${f(h * .5)}" width="${w}" height="${f(h * .34)}" fill="url(#mist)"/>`;
  // the mountain: a lit side, a shadow side, ribs, snow
  const rough = (pts, a) => pts.flatMap((p, i) => i ? [[...mid(pts[i - 1], p, .5)].map((v, k) => v + rr(-a, a) * (k ? .7 : 1)), p] : [p]);
  const L = rough([peak, ...left], 12), Rt = rough([peak, ...right], 12), base = h + 20;
  s += `<path d="${P([...L.slice().reverse(), ...Rt.slice(1), [Rt.at(-1)[0], base], [L.at(-1)[0] - 420, base]])}" fill="#1F4A5D" stroke="#12303F" stroke-width="7" stroke-linejoin="round"/>`;
  const spine = [[peak[0], peak[1]], [peak[0] + 26, peak[1] + 120], [peak[0] - 34, peak[1] + 250], [peak[0] + 48, peak[1] + 400], [peak[0] - 20, peak[1] + 560], [peak[0] + 90, peak[1] + 740], [peak[0] + 40, base]];
  s += `<path d="${P([...rough(spine, 14), [Rt.at(-1)[0], base], ...Rt.slice().reverse()])}" fill="#2F6479"/>`;
  for (let i = 0; i < w / 60; i++) { const t = rr(.16, .95), y = peak[1] + (base - peak[1]) * t, span = (w > 1200 ? 900 : 520) * t * .72, x = peak[0] + rr(-1, 1) * span, k = rr(.5, 1.2) * (0.5 + t), dark = x > peak[0] + 30;
    const edge = (side, yy) => { const q = side < 0 ? left : right; for (let j = 1; j < q.length; j++) if (yy < q[j][1]) { const a = q[j - 1], b = q[j]; return a[0] + (b[0] - a[0]) * Math.max(0, Math.min(1, (yy - a[1]) / (b[1] - a[1]))); } return q.at(-1)[0]; };
    if (x - 70 * k < edge(-1, y - 40 * k) || x + 70 * k > edge(1, y - 40 * k)) continue;
    s += `<path d="M${f(x)} ${f(y - 46 * k)}L${f(x + 34 * k)} ${f(y - 8 * k)}L${f(x + 12 * k)} ${f(y - 14 * k)}L${f(x + 20 * k)} ${f(y + 26 * k)}L${f(x - 10 * k)} ${f(y + 2 * k)}L${f(x - 40 * k)} ${f(y + 12 * k)}Z" fill="${dark ? '#3F7A8C' : '#17394A'}"/>`; }
  const sn = w > 1200 ? 1 : .86, [px, py] = peak;
  const sx = a => a.map(([x, y]) => [px + x * sn, py + y * sn]);
  s += `<path d="${P(sx([[0, -2], [-36, 44], [-70, 86], [-120, 140], [-150, 196], [-112, 178], [-92, 226], [-60, 168], [-34, 252], [-2, 176], [26, 120]]))}" fill="#93B2B6"/><path d="${P(sx([[0, -2], [26, 120], [-2, 176], [34, 214], [52, 160], [84, 236], [104, 170], [150, 206], [134, 148], [78, 110], [40, 54]]))}" fill="#D6E5E0"/>`;
  // the trail: a worn ledge, wider near the bottom
  const tw = y => 7 + 17 * Math.pow((y - peak[1]) / (ground - peak[1]), 1.2) * o.size; let a = '', b = '', c = '';
  for (let i = 0; i < stops.length - 1; i++) { const p = stops[i], q = stops[i + 1], d = `M${p[0]} ${p[1]}${segment(stops, i)}`, t = tw((p[1] + q[1]) / 2);
    a += `<path d="${d}" transform="translate(0 ${f(t * .55)})" stroke="#10303E" stroke-width="${f(t + 4)}"/>`; b += `<path d="${d}" stroke="#6E98A0" stroke-width="${f(t)}"/>`; c += `<path d="${d}" stroke="#4C7886" stroke-width="${f(t * .42)}" stroke-dasharray="${f(t * .1)} ${f(t * 1.5)}"/>`; }
  s += `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${a}${b}${c}</g>`;
  // trees on the lower slopes, kept off the trail
  const near = (x, y, r) => stops.some((p, i) => { if (!i) return false; for (let t = 0; t <= 1; t += .1) { const m = mid(stops[i - 1], p, t); if (Math.abs(m[0] - x) < r && m[1] > y - r * 3.4 && m[1] < y + r * .5) return true; } return false; });
  const spots = []; for (let i = 0; i < w / 14; i++) { const x = rr(-30, w + 30), y = rr(ground - 270, ground - 10), th = rr(70, 120) * (.5 + .5 * (y - ground + 270) / 260); if (!near(x, y, th * .34)) spots.push([x, y, th]); }
  spots.sort((m, n) => m[1] - n[1]); for (const [x, y, th] of spots) { const t = (y - ground + 270) / 260; s += fir(x, y, th * 1.5, th * .62, t > .66 ? '#12303F' : t > .33 ? '#174053' : '#1D4C60', 7); }
  s += `<rect y="${ground - 190}" width="${w}" height="170" fill="url(#mist)" opacity=".5"/>`;
  // near ground
  const g = [[-20, h + 20]]; for (let x = -20; x <= w + 40; x += 60) g.push([x, ground + 52 - rr(0, 12)]); g.push([w + 20, h + 20]); s += `<path d="${P(g)}" fill="#0F2228"/>`;
  s += tent(w > 1200 ? 118 : 886, ground + (w > 1200 ? 60 : 92), w > 1200 ? .9 : .8, true) + tent(w > 1200 ? 8 : 985, ground + (w > 1200 ? 72 : 100), w > 1200 ? .7 : .6, false);
  for (let i = 0; i < w / 26; i++) s += tuft(rr(-20, w + 20), rr(ground + 62, ground + 130), rr(.6, 1.2), i % 3 ? '#132A2E' : '#0B1B1F');
  for (const [x, th] of w > 1200 ? [[-10, 330], [2296, 300], [2388, 380]] : [[-6, 260], [1004, 300]]) s += fir(x, ground + 150, th, th * .44, '#0A171B', 9);
  s += `<rect y="${ground + 20}" width="${w}" height="${h - ground - 20}" fill="url(#foot)"/>`;
  if (w > 1200) s += `<rect width="${w}" height="${h}" fill="url(#side)"/>`;
  return s;
}

for (const [name, o] of Object.entries(SCENES)) { reseed(name === 'wide' ? 41 : 11); await shot(out, 'climb-' + name, [[draw(o), o.h]], [0, 0, o.w, o.h], false, 1, o.w); }
fs.writeFileSync(path.join(out, 'climb-points.json'), JSON.stringify(Object.fromEntries(Object.entries(SCENES).map(([k, o]) => [k, { w: o.w, h: o.h, stops: o.stops }]))));

// --- the walkers: whole figures from the master, with a pack and staff, and a flag --------------
const { part, done } = await openMaster(MASCOTS);
const BING = await part('141-273'), BETI = await part('1-138', 1);
await done();
const O = `stroke="${INK}" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"`;
const pole = (d, c = '#A9682F') => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round"/>`;
const pack = `<g ${O}><path d="M430 392C470 372 560 380 590 420C622 470 628 610 604 668C580 700 470 704 436 676Z" fill="#5A4A2A"/><path d="M452 470C500 456 560 460 604 478L610 566C560 552 500 552 452 566Z" fill="#7C6838"/><path d="M420 372C420 340 450 326 480 326H566C604 326 622 344 622 370C622 398 604 414 566 414H480C450 414 420 402 420 372Z" fill="#3B7D96"/><path d="M590 326C612 326 624 346 624 370C624 396 612 414 590 414C570 414 560 394 560 370C560 346 570 326 590 326Z" fill="#83AEA8"/><path d="M506 566V606" stroke="#FDCD00" stroke-width="10"/></g>`;
const bing = pack + pole('M96 250L166 930') + img(BING);
const flag = `<path d="M918 20L1072 62L1030 100L1076 148L918 176Z" fill="#FDCD00" ${O}/><path d="M918 128L1050 134L1076 148L918 176Z" fill="#E8A51E"/>`;
const beti = flag + pole('M910 10L902 930') + img(BETI);
await shot(out, 'climb-bing', [[`<g transform="translate(40 0)">${bing}</g>`, 1080]], [0, 80, 700, 880], true, 1, 1180);
await shot(out, 'climb-beti', [[beti, 1080]], [330, 0, 770, 960], true, 1, 1180);
await browser.close();
