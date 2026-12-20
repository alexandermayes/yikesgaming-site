// Draws the climb: the mountain behind the home page's raid progress, and Bing and Beti kitted out to walk up it.
// Original vector art, flat shapes. The trail has one stop per boss; the torches, the lit part of the trail and where the
// pair stand are not in the picture: assets/js/climb.js draws those from the boss list, so a new kill needs no redraw.
// Bing and Beti come whole from the approved master; only the pack, the staff and the flag are new. Zev approved the first version on Dec 17, 2026; assets/scenes/README.md says where this one stands.
//
//   node tools/climb-scene.mjs <outdir>
//
// Writes PNGs and climb-points.json (the stops, in scene units, for climb.js). assets/scenes/README.md says how they are encoded.
import fs from 'node:fs';
import path from 'node:path';
import { INK, R, rr, f, P, openMaster, img, pine, tent, tuft, stone, lump, cloud, stars, ink, wood, along, shot, layer, set, browser, reseed, MASCOTS } from './scene-kit.mjs';
import { flag, pole, GRIP_CLIPS } from './pair.mjs';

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
  const { w, h, stops, peak, left, right, ground } = o, wide = w > 1200; let s = '';
  s += `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090908"/><stop offset=".1" stop-color="#0B131F"/><stop offset=".3" stop-color="#143049"/><stop offset=".52" stop-color="#1F5272"/><stop offset=".72" stop-color="#3B7D96"/><stop offset=".84" stop-color="#83AEA8"/><stop offset="1" stop-color="#E3B67E"/></linearGradient>
<linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FB3BC" stop-opacity="0"/><stop offset=".55" stop-color="#8FB3BC" stop-opacity=".3"/><stop offset="1" stop-color="#8FB3BC" stop-opacity="0"/></linearGradient>
<linearGradient id="foot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090908" stop-opacity="0"/><stop offset="1" stop-color="#090908"/></linearGradient>
<radialGradient id="side" cx="0" cy=".42" r=".6"><stop offset="0" stop-color="#090908" stop-opacity=".74"/><stop offset=".6" stop-color="#090908" stop-opacity=".34"/><stop offset="1" stop-color="#090908" stop-opacity="0"/></radialGradient></defs>
${layer('sky')}<rect x="-40" width="${w + 80}" height="${h}" fill="url(#sky)"/>${layer('stars')}`;
  s += stars(Math.round(w / 20), w, 30, h * .47, h * .64);
  // a low moon behind the shoulder: a halo, seas, and a bar of cloud across its foot
  const mx = peak[0] + (wide ? 400 : 250), my = peak[1] + 60, mr = wide ? 74 : 54;
  s += layer('moon') + `<circle cx="${mx}" cy="${my}" r="${mr * 2.7}" fill="#8FB3BC" opacity=".05"/><circle cx="${mx}" cy="${my}" r="${mr * 1.7}" fill="#8FB3BC" opacity=".08"/><circle cx="${mx}" cy="${my}" r="${mr}" fill="#DCE6DE"/>`;
  for (const [dx, dy, r] of [[-.27, -.16, .18], [.32, .27, .24], [.1, -.44, .1], [-.42, .32, .12], [.46, -.2, .08]]) s += `<circle cx="${f(mx + dx * mr)}" cy="${f(my + dy * mr)}" r="${f(r * mr)}" fill="#C3D2CC"/>`;
  s += `<path d="M${f(mx - mr * .62)} ${f(my - mr * .62)}A${mr * .88} ${mr * .88} 0 0 1 ${f(mx + mr * .3)} ${f(my - mr * .83)}" fill="none" stroke="#F4F8F2" stroke-width="${f(mr * .07)}" stroke-linecap="round"/>`;
  s += layer('cloud1') + cloud(mx + mr * .5, my + mr * .86, mr * 4.6, '#2A5F7C', .95) + (wide ? '' : layer('cloud2') + cloud(peak[0] - 330, peak[1] + 250, 250, '#5E97A8', .22) + layer('cloud3') + cloud(peak[0] - 420, peak[1] + 390, 200, '#5E97A8', .2));
  // far peaks: a lit face toward the moon, a touch of snow
  s += layer('peaks');
  for (const [cx, y, hw, ph] of o.far) { const sky = []; let top = null; for (let t = -1; t <= 1.001; t += .125) { const p = [cx + t * hw, y + ph - ph * Math.pow(1 - Math.abs(t), 1.05) - rr(0, 24)]; sky.push(p); if (!top || p[1] < top[1]) top = p; }
    s += `<path d="${P([[cx - hw, y + ph], ...sky, [cx + hw, y + ph], [cx + hw, h], [cx - hw, h]])}" fill="#27566B"/>`;
    s += `<path d="${P([top, ...sky.filter(p => p[0] > top[0]), [cx + hw, y + ph], [top[0] + hw * .3, y + ph], [top[0] + hw * .08, top[1] + ph * .62], [top[0] + hw * .14, top[1] + ph * .4], [top[0] - hw * .03, top[1] + ph * .24]])}" fill="#316A80"/>`;
    s += `<path d="${P([top, [top[0] - hw * .1, top[1] + ph * .2], [top[0] - hw * .04, top[1] + ph * .15], [top[0] - hw * .01, top[1] + ph * .27], [top[0] + hw * .04, top[1] + ph * .16], [top[0] + hw * .09, top[1] + ph * .24], [top[0] + hw * .12, top[1] + ph * .13]])}" fill="#8FB3BC" opacity=".8"/>`; }
  s += layer('mist1') + `<rect x="-40" y="${f(h * .5)}" width="${w + 80}" height="${f(h * .34)}" fill="url(#mist)"/>` + layer('mountain');
  // the mountain: a moonlit side and a shadow side, then planes, ledges of snow, and the cap
  const rough = (pts, a) => pts.flatMap((p, i) => i ? [[...mid(pts[i - 1], p, .5)].map((v, k) => v + rr(-a, a) * (k ? .7 : 1)), p] : [p]);
  const L = rough([peak, ...left], 12), Rt = rough([peak, ...right], 12), base = h + 20, [px, py] = peak;
  s += `<path d="${P([...L.slice().reverse(), ...Rt.slice(1), [Rt.at(-1)[0], base], [L.at(-1)[0] - 420, base]])}" fill="#1F4A5D" stroke="#12303F" stroke-width="7" stroke-linejoin="round"/>`;
  const spine = rough([[px, py], [px + 26, py + 120], [px - 34, py + 250], [px + 48, py + 400], [px - 20, py + 560], [px + 90, py + 740], [px + 40, base]], 14);
  s += `<path d="${P([...spine, [Rt.at(-1)[0], base], ...Rt.slice().reverse()])}" fill="#2F6479"/>`;
  const edge = (side, yy) => { const q = side < 0 ? [peak, ...left] : [peak, ...right]; for (let j = 1; j < q.length; j++) if (yy < q[j][1]) { const a = q[j - 1], b = q[j]; return a[0] + (b[0] - a[0]) * Math.max(0, Math.min(1, (yy - a[1]) / (b[1] - a[1]))); } return q.at(-1)[0]; };
  const spineAt = yy => { for (let j = 1; j < spine.length; j++) if (yy < spine[j][1]) { const a = spine[j - 1], b = spine[j]; return a[0] + (b[0] - a[0]) * (yy - a[1]) / ((b[1] - a[1]) || 1); } return spine.at(-1)[0]; };
  // planes: long wedges that follow the fall line. On the moon side they are lighter or a little darker; in shadow, darker or a little lighter.
  for (let i = 0; i < (wide ? 84 : 56); i++) { const t = rr(.12, .96), y = py + (base - py) * t, xl = edge(-1, y), xr = edge(1, y), x = xl + (xr - xl) * rr(.05, .95), lit = x > spineAt(y), away = x < px ? -1 : 1, len = rr(70, 190) * (.4 + t), wd = rr(18, 46) * (.4 + t);
    if (x - wd < xl + 18 || x + wd > xr - 18) continue;
    s += `<path d="M${f(x)} ${f(y)}L${f(x + away * len * .46 + wd)} ${f(y + len)}L${f(x + away * len * .46 - wd * .3)} ${f(y + len * .74)}Z" fill="${lit ? (R() < .55 ? '#3F7A8C' : '#28586B') : (R() < .55 ? '#17394A' : '#27566A')}" opacity=".9"/>`; }
  // rock bands under the cap: short dark shelves
  for (let i = 0; i < (wide ? 12 : 9); i++) { const t = rr(.1, .44), y = py + (ground - py) * t, xl = edge(-1, y) + 26, xr = edge(1, y) - 26, ww = rr(50, 120) * (.5 + t); if (xr - xl < ww + 20) continue; const x = rr(xl, xr - ww), lit = x + ww / 2 > spineAt(y);
    s += `<path d="${P([[x, y], [x + ww * .3, y - ww * .08], [x + ww * .62, y - ww * .02], [x + ww, y - ww * .1], [x + ww * .9, y + ww * .1], [x + ww * .55, y + ww * .16], [x + ww * .34, y + ww * .08], [x + ww * .1, y + ww * .14]])}" fill="${lit ? '#1F4A5D' : '#12303F'}"/>`; }
  // snow lying on ledges below the cap, thinning out lower down
  for (let i = 0; i < (wide ? 15 : 13); i++) { const t = rr(.13, .52), y = py + (ground - py) * t, xl = edge(-1, y) + 22, xr = edge(1, y) - 22, ww = rr(60, 130) * (1.1 - t) * (wide ? 1.25 : 1); if (xr - xl < ww + 10) continue; const x = rr(xl, xr - ww), lit = x + ww / 2 > spineAt(y), tilt = (x + ww / 2 < px ? 1 : -1) * ww * .1;
    s += `<path d="${P([[x, y + tilt], [x + ww * .3, y + tilt * .4 - ww * .05], [x + ww * .7, y - tilt * .4 - ww * .05], [x + ww, y - tilt], [x + ww * .92, y - tilt + ww * .07], [x + ww * .78, y - tilt * .5 + ww * .03], [x + ww * .68, y + ww * .13], [x + ww * .54, y + ww * .04], [x + ww * .42, y + ww * .16], [x + ww * .28, y + tilt * .5 + ww * .05], [x + ww * .14, y + tilt + ww * .1]])}" fill="${lit ? '#D6E5E0' : '#93B2B6'}" opacity="${f(1.05 - t)}"/>`; }
  const sn = wide ? 1 : .86, sx = a => a.map(([x, y]) => [px + x * sn, py + y * sn]);
  s += `<path d="${P(sx([[0, -2], [-36, 44], [-70, 86], [-120, 140], [-150, 196], [-112, 178], [-92, 226], [-60, 168], [-34, 252], [-2, 176], [26, 120]]))}" fill="#93B2B6"/><path d="${P(sx([[0, -2], [26, 120], [-2, 176], [34, 214], [52, 160], [84, 236], [104, 170], [150, 206], [134, 148], [78, 110], [40, 54]]))}" fill="#D6E5E0"/>`;
  s += `<path d="${P(sx([[0, -2], [-36, 44], [-70, 86], [-58, 96], [-30, 62], [-8, 70], [6, 30]]))}" fill="#B4CCCC"/><path d="${P(sx([[40, 54], [78, 110], [134, 148], [112, 150], [84, 128], [70, 142], [48, 96]]))}" fill="#F1F7F2"/>`;
  // the trail: a worn ledge, wider near the bottom, with a lit lip and stones along it
  const tw = y => 7 + 17 * Math.pow((y - peak[1]) / (ground - peak[1]), 1.2) * o.size; let a = '', b = '', c = '', d2 = '';
  for (let i = 0; i < stops.length - 1; i++) { const p = stops[i], q = stops[i + 1], d = `M${p[0]} ${p[1]}${segment(stops, i)}`, t = tw((p[1] + q[1]) / 2);
    a += `<path d="${d}" transform="translate(0 ${f(t * .55)})" stroke="#10303E" stroke-width="${f(t + 4)}"/>`; b += `<path d="${d}" stroke="#6E98A0" stroke-width="${f(t)}"/>`; d2 += `<path d="${d}" transform="translate(0 ${f(-t * .3)})" stroke="#9CC3C6" stroke-width="${f(Math.max(1.6, t * .16))}"/>`; c += `<path d="${d}" stroke="#4C7886" stroke-width="${f(t * .42)}" stroke-dasharray="${f(t * .1)} ${f(t * 1.5)}"/>`; }
  s += `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${a}${b}${d2}${c}</g>`;
  // trees on the lower slopes, kept off the trail
  const near = (x, y, r) => stops.some((p, i) => { if (!i) return false; for (let t = 0; t <= 1; t += .1) { const m = mid(stops[i - 1], p, t); if (Math.abs(m[0] - x) < r && m[1] > y - r * 3.4 && m[1] < y + r * .5) return true; } return false; });
  const spots = []; for (let i = 0; i < w / 14; i++) { const x = rr(-30, w + 30), y = rr(ground - 270, ground - 10), th = rr(70, 120) * (.5 + .5 * (y - ground + 270) / 260); if (!near(x, y, th * .34)) spots.push([x, y, th]); }
  s += layer('trees');
  spots.sort((m, n) => m[1] - n[1]); for (const [x, y, th] of spots) { const t = (y - ground + 270) / 260; s += pine(x, y, th * 1.5, th * .62, t > .66 ? ['#12303F', '#0C2330', '#0A1A22'] : t > .33 ? ['#174053', '#103041', '#0C2330'] : ['#1D4C60', '#153A4C', '#103041'], 7); }
  // boulders where the trail turns
  s += layer('rocks');
  for (const i of wide ? [2, 5, 7, 9] : [3, 6, 9]) { const [x, y] = stops[i], k = tw(y) / 20, cx = x + 36 * k * (i % 2 ? 1 : -1), cy = y - 24 * k, r = 20 * k;
    s += `<path d="${lump([[cx - r, cy + r * .5], [cx - r * .9, cy - r * .2], [cx - r * .3, cy - r * .7], [cx + r * .5, cy - r * .6], [cx + r, cy], [cx + r * .8, cy + r * .5]], .7)}" fill="#17394A"/><path d="${lump([[cx - r * .2, cy - r * .6], [cx + r * .5, cy - r * .55], [cx + r * .9, cy - r * .05], [cx + r * .3, cy - r * .12]], .7)}" fill="#4C8596"/>`; }
  s += layer('mist2') + `<rect x="-40" y="${ground - 190}" width="${w + 80}" height="170" fill="url(#mist)" opacity=".5"/>` + layer('camp');
  // near ground
  const g = [[-20, h + 20]]; for (let x = -20; x <= w + 40; x += 60) g.push([x, ground + 52 - rr(0, 12)]); g.push([w + 20, h + 20]); s += `<path d="${P(g)}" fill="#0F2228"/>`;
  // base camp: tents, a stack of supplies, and a signpost where the trail starts
  s += tent(wide ? 118 : 886, ground + (wide ? 60 : 92), wide ? .9 : .8, true) + tent(wide ? 8 : 985, ground + (wide ? 72 : 100), wide ? .7 : .6, false);
  { const cx = wide ? 204 : 800, cy = ground + (wide ? 62 : 96); s += `<g ${ink(5)}><path d="M${cx} ${cy}v-30h34v30Z" fill="#7B4A24"/><path d="M${cx} ${cy - 30}l34 30M${cx + 34} ${cy - 30}l-34 30" fill="none" stroke-width="3"/><path d="M${cx + 40} ${cy}q-5 -16 0 -32h22q5 16 0 32Z" fill="#8A5528"/><path d="M${cx + 38} ${cy - 10}h26M${cx + 38} ${cy - 22}h26" fill="none" stroke="#3A4748" stroke-width="4"/></g>`; }
  { const [tx, ty] = stops[0], x = tx - (wide ? 24 : 62), y = ty + 34; s += `<g ${ink(6)}><path d="M${x - 5} ${y}l2 -92h8l2 92Z" fill="#6B3E1D"/><path d="M${x - 34} ${y - 86}h62l20 15l-20 15h-62Z" fill="#A9682F"/><path d="M${x - 26} ${y - 71}h50" fill="none" stroke="#6E411E" stroke-width="4"/><path d="M${x - 30} ${y - 48}h46l-8 -11l8 -11h-46l-14 11Z" fill="#8A5528" stroke-width="5"/></g>`; }
  s += stone(wide ? 700 : 300, ground + 96, 34, 18, ['#16292F', '#2A4650', '#0B1518'], 1, 5) + stone(wide ? 1500 : 620, ground + 110, 44, 22, ['#16292F', '#2A4650', '#0B1518'], 1, 5) + stone(wide ? 1560 : 664, ground + 118, 22, 12, ['#16292F', '#2A4650', '#0B1518'], 1, 4);
  s += layer('grass');
  for (let i = 0; i < w / 26; i++) s += tuft(rr(-20, w + 20), rr(ground + 62, ground + 130), rr(.6, 1.2), i % 3 ? '#132A2E' : '#0B1B1F');
  s += layer('pines');
  for (const [x, th] of wide ? [[-10, 330], [2296, 300], [2388, 380]] : [[-6, 260], [1004, 300]]) s += pine(x, ground + 150, th, th * .44, ['#0A171B', '#050D10', '#060C0E'], 9);
  s += layer('foot') + `<rect x="-40" y="${ground + 20}" width="${w + 80}" height="${h - ground - 20}" fill="url(#foot)"/>`;
  if (wide) s += layer('left') + `<rect width="${w}" height="${h}" fill="url(#side)"/>`;
  return s;
}

const only = process.argv[3];   // "wide", "tall" or "walkers" draws just that part while you work on it
for (const [name, o] of Object.entries(SCENES)) { if (only && only !== name) continue; reseed(name === 'wide' ? 41 : 11); const art = draw(o); await shot(out, 'climb-' + name, [[art, o.h]], [0, 0, o.w, o.h], false, 1, o.w); await set(out, 'climb-' + name, art, o.w, o.h); }   // the layers: assets/js/world.js
fs.writeFileSync(path.join(out, 'climb-points.json'), JSON.stringify(Object.fromEntries(Object.entries(SCENES).map(([k, o]) => [k, { w: o.w, h: o.h, stops: o.stops }]))));

// --- the walker: Beti, whole from the master, with her flag ----------------------------------------------------------------
// The pole is drawn in the master's own units and goes between layers of the figure, so her hand closes round it: the figure, then the
// pole across the palm, then the same hand's fingers again on top. Bing's still comes from his puppet (tools/walker-still.mjs), so it
// shows him with his staff in one hand and his lantern in the other, the way he walks.
if (!only || only === 'walkers') {
const { part, done } = await openMaster(MASCOTS);
const BETI = await part('1-138', 1);
await done();
const O = `stroke="${INK}" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"`, o = w => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

const beti = GRIP_CLIPS + img(BETI) + flag + pole + img(BETI, 'w-fingers') + img(BETI, 'w-thumb') + `<path d="M876 374C888 382 902 388 918 387" fill="none" ${o(8)}/>`;
await shot(out, 'climb-beti', [[beti, 1080]], [330, 0, 770, 960], true, 1, 1180);
}
await browser.close();
