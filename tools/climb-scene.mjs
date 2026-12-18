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
import { INK, R, rr, f, P, openMaster, img, pine, tent, tuft, stone, lump, cloud, stars, ink, wood, along, shot, browser, reseed, MASCOTS } from './scene-kit.mjs';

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
<rect width="${w}" height="${h}" fill="url(#sky)"/>`;
  s += stars(Math.round(w / 20), w, 30, h * .47, h * .64);
  // a low moon behind the shoulder: a halo, seas, and a bar of cloud across its foot
  const mx = peak[0] + (wide ? 400 : 250), my = peak[1] + 60, mr = wide ? 74 : 54;
  s += `<circle cx="${mx}" cy="${my}" r="${mr * 2.7}" fill="#8FB3BC" opacity=".05"/><circle cx="${mx}" cy="${my}" r="${mr * 1.7}" fill="#8FB3BC" opacity=".08"/><circle cx="${mx}" cy="${my}" r="${mr}" fill="#DCE6DE"/>`;
  for (const [dx, dy, r] of [[-.27, -.16, .18], [.32, .27, .24], [.1, -.44, .1], [-.42, .32, .12], [.46, -.2, .08]]) s += `<circle cx="${f(mx + dx * mr)}" cy="${f(my + dy * mr)}" r="${f(r * mr)}" fill="#C3D2CC"/>`;
  s += `<path d="M${f(mx - mr * .62)} ${f(my - mr * .62)}A${mr * .88} ${mr * .88} 0 0 1 ${f(mx + mr * .3)} ${f(my - mr * .83)}" fill="none" stroke="#F4F8F2" stroke-width="${f(mr * .07)}" stroke-linecap="round"/>`;
  s += cloud(mx + mr * .5, my + mr * .86, mr * 4.6, '#2A5F7C', .95) + (wide ? '' : cloud(peak[0] - 330, peak[1] + 250, 250, '#5E97A8', .22) + cloud(peak[0] - 420, peak[1] + 390, 200, '#5E97A8', .2));
  // far peaks: a lit face toward the moon, a touch of snow
  for (const [cx, y, hw, ph] of o.far) { const sky = []; let top = null; for (let t = -1; t <= 1.001; t += .125) { const p = [cx + t * hw, y + ph - ph * Math.pow(1 - Math.abs(t), 1.05) - rr(0, 24)]; sky.push(p); if (!top || p[1] < top[1]) top = p; }
    s += `<path d="${P([[cx - hw, y + ph], ...sky, [cx + hw, y + ph], [cx + hw, h], [cx - hw, h]])}" fill="#27566B"/>`;
    s += `<path d="${P([top, ...sky.filter(p => p[0] > top[0]), [cx + hw, y + ph], [top[0] + hw * .3, y + ph], [top[0] + hw * .08, top[1] + ph * .62], [top[0] + hw * .14, top[1] + ph * .4], [top[0] - hw * .03, top[1] + ph * .24]])}" fill="#316A80"/>`;
    s += `<path d="${P([top, [top[0] - hw * .1, top[1] + ph * .2], [top[0] - hw * .04, top[1] + ph * .15], [top[0] - hw * .01, top[1] + ph * .27], [top[0] + hw * .04, top[1] + ph * .16], [top[0] + hw * .09, top[1] + ph * .24], [top[0] + hw * .12, top[1] + ph * .13]])}" fill="#8FB3BC" opacity=".8"/>`; }
  s += `<rect y="${f(h * .5)}" width="${w}" height="${f(h * .34)}" fill="url(#mist)"/>`;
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
  spots.sort((m, n) => m[1] - n[1]); for (const [x, y, th] of spots) { const t = (y - ground + 270) / 260; s += pine(x, y, th * 1.5, th * .62, t > .66 ? ['#12303F', '#0C2330', '#0A1A22'] : t > .33 ? ['#174053', '#103041', '#0C2330'] : ['#1D4C60', '#153A4C', '#103041'], 7); }
  // boulders where the trail turns
  for (const i of wide ? [2, 5, 7, 9] : [3, 6, 9]) { const [x, y] = stops[i], k = tw(y) / 20, cx = x + 36 * k * (i % 2 ? 1 : -1), cy = y - 24 * k, r = 20 * k;
    s += `<path d="${lump([[cx - r, cy + r * .5], [cx - r * .9, cy - r * .2], [cx - r * .3, cy - r * .7], [cx + r * .5, cy - r * .6], [cx + r, cy], [cx + r * .8, cy + r * .5]], .7)}" fill="#17394A"/><path d="${lump([[cx - r * .2, cy - r * .6], [cx + r * .5, cy - r * .55], [cx + r * .9, cy - r * .05], [cx + r * .3, cy - r * .12]], .7)}" fill="#4C8596"/>`; }
  s += `<rect y="${ground - 190}" width="${w}" height="170" fill="url(#mist)" opacity=".5"/>`;
  // near ground
  const g = [[-20, h + 20]]; for (let x = -20; x <= w + 40; x += 60) g.push([x, ground + 52 - rr(0, 12)]); g.push([w + 20, h + 20]); s += `<path d="${P(g)}" fill="#0F2228"/>`;
  // base camp: tents, a stack of supplies, and a signpost where the trail starts
  s += tent(wide ? 118 : 886, ground + (wide ? 60 : 92), wide ? .9 : .8, true) + tent(wide ? 8 : 985, ground + (wide ? 72 : 100), wide ? .7 : .6, false);
  { const cx = wide ? 204 : 800, cy = ground + (wide ? 62 : 96); s += `<g ${ink(5)}><path d="M${cx} ${cy}v-30h34v30Z" fill="#7B4A24"/><path d="M${cx} ${cy - 30}l34 30M${cx + 34} ${cy - 30}l-34 30" fill="none" stroke-width="3"/><path d="M${cx + 40} ${cy}q-5 -16 0 -32h22q5 16 0 32Z" fill="#8A5528"/><path d="M${cx + 38} ${cy - 10}h26M${cx + 38} ${cy - 22}h26" fill="none" stroke="#3A4748" stroke-width="4"/></g>`; }
  { const [tx, ty] = stops[0], x = tx - (wide ? 24 : 62), y = ty + 34; s += `<g ${ink(6)}><path d="M${x - 5} ${y}l2 -92h8l2 92Z" fill="#6B3E1D"/><path d="M${x - 34} ${y - 86}h62l20 15l-20 15h-62Z" fill="#A9682F"/><path d="M${x - 26} ${y - 71}h50" fill="none" stroke="#6E411E" stroke-width="4"/><path d="M${x - 30} ${y - 48}h46l-8 -11l8 -11h-46l-14 11Z" fill="#8A5528" stroke-width="5"/></g>`; }
  s += stone(wide ? 700 : 300, ground + 96, 34, 18, ['#16292F', '#2A4650', '#0B1518'], 1, 5) + stone(wide ? 1500 : 620, ground + 110, 44, 22, ['#16292F', '#2A4650', '#0B1518'], 1, 5) + stone(wide ? 1560 : 664, ground + 118, 22, 12, ['#16292F', '#2A4650', '#0B1518'], 1, 4);
  for (let i = 0; i < w / 26; i++) s += tuft(rr(-20, w + 20), rr(ground + 62, ground + 130), rr(.6, 1.2), i % 3 ? '#132A2E' : '#0B1B1F');
  for (const [x, th] of wide ? [[-10, 330], [2296, 300], [2388, 380]] : [[-6, 260], [1004, 300]]) s += pine(x, ground + 150, th, th * .44, ['#0A171B', '#050D10', '#060C0E'], 9);
  s += `<rect y="${ground + 20}" width="${w}" height="${h - ground - 20}" fill="url(#foot)"/>`;
  if (wide) s += `<rect width="${w}" height="${h}" fill="url(#side)"/>`;
  return s;
}

const only = process.argv[3];   // "wide", "tall" or "walkers" draws just that part while you work on it
for (const [name, o] of Object.entries(SCENES)) { if (only && only !== name) continue; reseed(name === 'wide' ? 41 : 11); await shot(out, 'climb-' + name, [[draw(o), o.h]], [0, 0, o.w, o.h], false, 1, o.w); }
fs.writeFileSync(path.join(out, 'climb-points.json'), JSON.stringify(Object.fromEntries(Object.entries(SCENES).map(([k, o]) => [k, { w: o.w, h: o.h, stops: o.stops }]))));

// --- the walkers: whole figures from the master, kitted out ---------------------------------------------------------------
// Each prop is drawn in the master's own units and goes between layers of the figure, so a hand closes round what it holds:
// the figure, then the staff or pole across the palm, then the same hand's fingers again on top.
if (!only || only === 'walkers') {
const { part, done } = await openMaster(MASCOTS);
const EDGE = { stroke: INK, 'stroke-width': 13, 'stroke-linejoin': 'round', 'paint-order': 'stroke' };
const BING = await part('141-273'), BING_HEAD = await part('157-220'), BING_POINT = await part('234-244,271-273');
const BING_GRIP = await part('224-232', null, [['224', EDGE]]);          // the four fingers of his raised fist, with their own ink edge
const BETI = await part('1-138', 1);
await done();
const O = `stroke="${INK}" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"`, o = w => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
// Bing: a pack with a bedroll, a strap over his shoulder, and a staff with a lantern that he holds in his raised fist.
const pack = `<g ${O}>
<path d="M440 404C470 384 592 386 612 406C640 446 646 612 624 674C612 702 470 708 440 686Z" fill="#6A5A33"/>
<path d="M598 400C640 446 646 612 624 674C618 690 604 698 584 703C606 640 612 484 598 400Z" fill="#4E4226" stroke="none"/>
<path d="M516 548C556 536 598 538 618 548L614 644C582 656 540 656 520 646Z" fill="#7C6A3C"/><path d="M516 548C556 536 598 538 618 548L616 580C584 592 546 590 518 580Z" fill="#94804A" stroke-width="9"/>
<path d="M436 402C470 378 594 380 616 404C624 432 622 456 614 474C572 456 482 456 440 472Z" fill="#7C6A3C"/>
<path d="M440 420C480 400 580 400 612 416" fill="none" stroke="#A8935A" stroke-width="7"/>
<path d="M548 432L568 434L566 524L546 522Z" fill="#3B2A18" stroke-width="9"/><path d="M542 498H572V520H542Z" fill="#D9A93A" stroke-width="8"/>
<path d="M444 330H588C614 330 626 346 626 364C626 382 614 398 588 398H444Z" fill="#3B7D96"/>
<path d="M452 344H580" fill="none" stroke="#63A4B8" stroke-width="8"/>
<path d="M486 330V398M534 330V398" fill="none" stroke="${INK}" stroke-width="20"/><path d="M486 334V394M534 334V394" fill="none" stroke="#8A5528" stroke-width="8"/>
<ellipse cx="596" cy="364" rx="27" ry="34" fill="#83AEA8"/><path d="M596 346C608 348 612 362 606 374C600 384 586 382 584 370C583 362 590 356 597 360" fill="none" stroke-width="7"/>
<g transform="translate(-20 0)"><path d="M628 568C640 566 648 574 648 586" fill="none" stroke-width="7"/><path d="M620 586H654L650 636C642 644 630 644 624 636Z" fill="#9AA5A6" stroke-width="9"/><path d="M620 586H632L634 640C630 640 626 638 624 636Z" fill="#DCE4E4" stroke="none"/><path d="M654 598C668 598 668 622 652 622" fill="none" stroke-width="8"/></g>
</g>`;
const strap = `<path d="M500 398C478 404 452 430 414 470L436 484C462 446 486 424 512 412Z" fill="#8A7440" ${o(10)}/><path d="M480 414C462 428 444 446 428 466" fill="none" stroke="#B9A468" stroke-width="5" stroke-linecap="round"/>`;
const S1 = [130, 292], S2 = [40, 896];     // the staff: its top beside his head, its foot by his toes. It runs through the fist at about 101, 495.
const lantern = `<defs><radialGradient id="w-glow"><stop offset="0" stop-color="#FFB347" stop-opacity=".5"/><stop offset=".45" stop-color="#FFB347" stop-opacity=".2"/><stop offset="1" stop-color="#FFB347" stop-opacity="0"/></radialGradient></defs><g ${o(9)}><path d="M${S1[0] - 2} ${S1[1] + 14}C${S1[0] - 30} ${S1[1] - 10} ${S1[0] - 52} ${S1[1] + 4} ${S1[0] - 50} ${S1[1] + 30}" fill="none" stroke-width="16"/><path d="M${S1[0] - 2} ${S1[1] + 14}C${S1[0] - 30} ${S1[1] - 10} ${S1[0] - 52} ${S1[1] + 4} ${S1[0] - 50} ${S1[1] + 30}" fill="none" stroke="#4A5557" stroke-width="6"/>
<g transform="translate(${S1[0] - 50} ${S1[1] + 30})"><circle cy="46" r="92" fill="url(#w-glow)" stroke="none"/><path d="M-6 0h12v10h-12Z" fill="#4A5557"/><path d="M-22 12L0 2L22 12L18 22H-18Z" fill="#3A4748"/><path d="M-18 22H18L21 66H-21Z" fill="#FFD27A"/><path d="M-6 30C-10 44 0 46 0 58C8 50 8 40 4 32C2 38 -2 38 -6 30Z" fill="#F27B2C" stroke="none"/><path d="M-21 66H21L16 78H-16Z" fill="#3A4748"/><path d="M-18 22L-21 66M18 22L21 66M0 22V30" fill="none" stroke-width="6"/></g></g>`;
const staff = wood(S1, S2) + `<path d="M${S1[0] - 9} ${S1[1] + 22}l20 3" fill="none" ${o(6)}/>`
  + [0.5, 0.53, 0.56].map(t => { const [x, y] = along(S1, S2, t); return `<path d="M${f(x - 10)} ${f(y - 2)}l20 3" fill="none" stroke="#3B2A18" stroke-width="6" stroke-linecap="round"/>`; }).join('')
  + (() => { const [x, y] = along(S1, S2, .965); return `<path d="M${f(x)} ${f(y)}L${S2[0]} ${S2[1]}" fill="none" stroke="${INK}" stroke-width="31" stroke-linecap="round"/><path d="M${f(x)} ${f(y)}L${S2[0]} ${S2[1]}" fill="none" stroke="#8C979A" stroke-width="17" stroke-linecap="round"/>`; })();
const bing = pack + img(BING) + strap + img(BING_HEAD) + img(BING_POINT) + lantern + staff + img(BING_GRIP);

// Beti: the guild flag on a pole that lies across her right palm, under her fingers and her thumb.
const P1 = [909, 26], P2 = [901, 900];
const flag = `<g ${O}><path d="M${P1[0] + 6} 38C968 20 1010 62 1082 40L1050 96L1088 146C1016 172 970 126 ${P1[0] + 6} 152Z" fill="#FDCD00"/>
<path d="M${P1[0] + 6} 112C970 92 1012 132 1062 112L1088 146C1016 172 970 126 ${P1[0] + 6} 152Z" fill="#E8A51E" stroke="none"/><path d="M${P1[0] + 12} 52C964 38 1000 66 1050 58" fill="none" stroke="#FFE680" stroke-width="7"/>
<path d="M${P1[0] + 6} 38C968 20 1010 62 1082 40L1050 96L1088 146C1016 172 970 126 ${P1[0] + 6} 152Z" fill="none"/>
<path d="M${P1[0] - 10} 50l24 -4M${P1[0] - 10} 142l24 -4" fill="none" stroke-width="9"/></g>`;
const pole = wood(P1, P2, 15) + `<circle cx="${P1[0]}" cy="${P1[1] - 6}" r="13" fill="#D9A93A" ${o(9)}/>`;
const CLIPS = `<defs><clipPath id="w-fingers"><path d="M876 200H938V286L920 292L900 297L876 300Z"/></clipPath><clipPath id="w-thumb"><path d="M820 300L850 318L884 334L904 350L922 374L926 392L906 391L892 386L878 378L820 360Z"/></clipPath></defs>`;
const beti = CLIPS + img(BETI) + flag + pole + img(BETI, 'w-fingers') + img(BETI, 'w-thumb') + `<path d="M876 374C888 382 902 388 918 387" fill="none" ${o(8)}/>`;
await shot(out, 'climb-bing', [[`<g transform="translate(40 0)">${bing}</g>`, 1080]], [0, 80, 700, 880], true, 1, 1180);
await shot(out, 'climb-beti', [[beti, 1080]], [330, 0, 770, 960], true, 1, 1180);
}
await browser.close();
