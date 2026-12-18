// Draws the Big Yikes scenes: the home camp and the Yikesheim lake. Original vector art, flat shapes, no gradients on objects.
// Bing and Beti are posed here with Zev's OK (Dec 16, 2026): heads, hands, fur and feet come straight from the approved master,
// and only the pose, the legs and soles they sit with, Bing's upper arm, the seat and the firelight are new. The master itself is never changed. It is private, so it is read from
// the brand repo, not kept here. The logo, the icons and the wordmark still use the approved files as they are.
//
//   node tools/camp-scene.mjs <outdir>
//
// Needs Playwright (borrowed from ../raid/node_modules). Writes PNGs. assets/scenes/README.md has the crops and how they were encoded.
import fs from 'node:fs';
import path from 'node:path';
import { W, H, INK, R, rr, f, P, openMaster, img, pine, forest, ridge, tent, tuft, wood, stone, lump, cloud, stars, mountain, ink, shot, browser, reseed, MASCOTS } from './scene-kit.mjs';

const out = path.resolve(process.argv[2] || 'scene-out');
fs.mkdirSync(out, { recursive: true });
// Name shots after the folder to draw only those: node tools/camp-scene.mjs out camp-wide,lake-wide
const want = (process.argv[3] || '').split(',').filter(Boolean);
const snap = (o, name, ...rest) => (!want.length || want.includes(name)) ? shot(o, name, ...rest) : null;
const { part, done } = await openMaster(MASCOTS);
const EDGE = { stroke: INK, 'stroke-width': 13, 'stroke-linejoin': 'round', 'paint-order': 'stroke' };
const BETI = await part('1-75,113-138', 1), ARM_L = await part('76-94'), ARM_R = await part('95-112,114');
// Bing in pieces: the body and legs, the head and the pointing hand, the forearm, its fist, and the fist's fingers on their own.
// The fingers are drawn again over whatever he holds, which is what puts it in his hand.
const BING_BODY = await part('141-145,151-156,245-269'), BING_TOP = await part('157-220,234-244,271-273');
const BING_ARM = await part('146-150', null, [['146', EDGE]]), BING_FIST = await part('221-233,270'), BING_GRIP = await part('224-232', null, [['224', EDGE]]);
const BING_ALL = await part('141-273');
await done();
const O = ink(13);

// --- back layer ---------------------------------------------------------
const DEFS = `<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090908"/><stop offset=".07" stop-color="#0B131F"/><stop offset=".24" stop-color="#143049"/><stop offset=".4" stop-color="#1F5272"/><stop offset=".52" stop-color="#3B7D96"/><stop offset=".6" stop-color="#83AEA8"/><stop offset=".67" stop-color="#E3B67E"/><stop offset="1" stop-color="#E3B67E"/></linearGradient>
<radialGradient id="left" cx="0" cy=".46" r=".62" gradientTransform="scale(1 1)"><stop offset="0" stop-color="#090908" stop-opacity=".8"/><stop offset=".55" stop-color="#090908" stop-opacity=".46"/><stop offset="1" stop-color="#090908" stop-opacity="0"/></radialGradient>
<linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FB3BC" stop-opacity="0"/><stop offset=".55" stop-color="#8FB3BC" stop-opacity=".34"/><stop offset="1" stop-color="#8FB3BC" stop-opacity="0"/></linearGradient>
</defs>`;
const peak = (c, w, h, p = 1.1) => x => { const d = Math.abs(x - c) / w; return d < 1 ? h * Math.pow(1 - d, p) : 0; };
const ROCK = ['#3D7185', '#5690A1', '#2F6074', '#DCE9E4', '#9DBFC4'];   // far rock: shade, lit, rib, snow, snow in shade
// The sky and the far range, shared by the camp and the lake. The moon goes wherever the scene has room for it.
function sky(mx, my) {
  let s = DEFS + `<rect width="${W}" height="${H}" fill="url(#sky)"/>` + stars(120, W, 20, 480, 620);
  s += `<circle cx="${mx}" cy="${my}" r="190" fill="#8FB3BC" opacity=".03"/><circle cx="${mx}" cy="${my}" r="112" fill="#8FB3BC" opacity=".07"/>
<mask id="moon"><rect width="${W}" height="${H}" fill="#fff"/><circle cx="${mx + 30}" cy="${my - 16}" r="52" fill="#000"/></mask><circle cx="${mx}" cy="${my}" r="60" fill="#EEF4EE" mask="url(#moon)"/>`;
  s += cloud(430, 566, 520, '#9CC3C6', .16) + cloud(1210, 520, 380, '#9CC3C6', .2) + cloud(2060, 548, 560, '#9CC3C6', .18) + cloud(1700, 470, 300, '#5E97A8', .3) + cloud(760, 470, 260, '#5E97A8', .26);
  s += ridge(712, 20, 46, ROCK[0], 940, x => Math.max(peak(1560, 620, 200)(x), peak(2180, 420, 120)(x), peak(820, 520, 110)(x), peak(260, 420, 70)(x)));
  s += mountain([820, 506], [[720, 580], [600, 650], [470, 716]], [[930, 590], [1040, 660], [1130, 716]], 760, ROCK, .55, 1);
  s += mountain([2196, 486], [[2090, 570], [1990, 640], [1900, 712]], [[2290, 560], [2380, 620], [2440, 660]], 760, ROCK, .6, 1);
  s += mountain([260, 574], [[170, 640], [70, 700], [-20, 730]], [[350, 640], [450, 700], [520, 730]], 760, ROCK, .4, 1);
  s += mountain([1560, 348], [[1452, 440], [1330, 520], [1210, 610], [1060, 716]], [[1650, 430], [1760, 500], [1900, 590], [2060, 716]], 760, ROCK, 1, 1);
  return s;
}
reseed(7);
let back = sky(1880, 176);
back += ridge(770, 22, 34, '#27566B', 960, x => Math.max(peak(1980, 520, 120)(x), peak(1120, 560, 110)(x), peak(300, 560, 130)(x)));
back += `<rect y="640" width="${W}" height="230" fill="url(#mist)"/>`;
back += forest(64, -40, W + 40, 900, 14, 120, 230, '#1A4153');
back += `<rect y="740" width="${W}" height="190" fill="url(#mist)" opacity=".8"/>`;
back += forest(40, -60, W + 60, 935, 14, 220, 390, '#12303F', x => x > 1330 && x < 2010 && R() < .72);
back += `<rect width="${W}" height="${H}" fill="url(#left)"/>`;

// --- front layer --------------------------------------------------------
reseed(11);
let fr = `<defs>
<radialGradient id="pool"><stop offset="0" stop-color="#FFB347" stop-opacity=".95"/><stop offset=".28" stop-color="#E8792B" stop-opacity=".62"/><stop offset=".62" stop-color="#8A3F1C" stop-opacity=".3"/><stop offset="1" stop-color="#3A1E12" stop-opacity="0"/></radialGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#FFB347" stop-opacity=".5"/><stop offset=".45" stop-color="#F27B2C" stop-opacity=".16"/><stop offset="1" stop-color="#F27B2C" stop-opacity="0"/></radialGradient>
<radialGradient id="lamp"><stop offset="0" stop-color="#FFC15E" stop-opacity=".55"/><stop offset=".5" stop-color="#F27B2C" stop-opacity=".14"/><stop offset="1" stop-color="#F27B2C" stop-opacity="0"/></radialGradient>
<linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#173038"/><stop offset=".4" stop-color="#10201F"/><stop offset="1" stop-color="#0B0D0C"/></linearGradient>
<linearGradient id="foot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090908" stop-opacity="0"/><stop offset="1" stop-color="#090908"/></linearGradient>
</defs>`;
const FX = 1205, FY = 1092; // fire
// ground
{ const pts = [[-20, H + 20]]; for (let x = -20; x <= W + 40; x += 40) pts.push([x, 918 - 22 * Math.sin((x - 300) / 420) + rr(-4, 4)]); pts.push([W + 40, H + 20]); fr += `<path d="${P(pts)}" fill="url(#ground)"/>`; }
const blob = (cx, cy, rx, ry, c) => { const n = 44, pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = rr(.965, 1.035); pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } return `<path d="${P(pts)}" fill="${c}"/>`; };
let POOL = blob(FX + 130, FY + 34, 900, 186, '#1D2A24') + blob(FX + 110, FY + 34, 690, 146, '#3A2A1A') + blob(FX + 80, FY + 34, 480, 106, '#653A1B') + blob(FX + 40, FY + 34, 290, 68, '#A35A23') + blob(FX + 14, FY + 34, 178, 42, '#E39139');
// pebbles in the firelight, so the ground is not one flat pool
for (let i = 0; i < 26; i++) { const a = rr(0, Math.PI * 2), d = rr(.34, .96), x = FX + 110 + Math.cos(a) * 690 * d, y = FY + 40 + Math.sin(a) * 140 * d, w = rr(7, 15); if (y < 1010) continue; POOL += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w)}" ry="${f(w * .5)}" fill="${d < .6 ? '#3A2413' : '#16150F'}"/><path d="M${f(x - w * .7)} ${f(y - w * .12)}q${f(w * .7)} ${f(-w * .5)} ${f(w * 1.3)} ${f(-w * .06)}" fill="none" stroke="${d < .6 ? '#D08A45' : '#5A4630'}" stroke-width="3" stroke-linecap="round"/>`; }
fr += '@@POOL@@';
// tents, small and far; each one lit from inside
fr += tent(596, 948, .5, false) + tent(706, 940, .58, true) + tent(1330, 920, .62, true);
// mid trees that frame the clearing
fr += pine(1010, 962, 600, 236, ['#0B1E28', '#06121A', '#0A1410'], 9, { dir: 1, c: '#1F4450' });
fr += pine(2130, 985, 760, 300, ['#0A1920', '#050F14', '#0A1410'], 10, { dir: -1, c: '#1D363B' });
fr += pine(2300, 1010, 900, 360, ['#071318', '#040B0E', '#0A1410'], 10, { dir: -1, c: '#15292D' });
fr += pine(60, 990, 760, 320, ['#071217', '#040A0D', '#060C0E'], 10) + pine(300, 975, 520, 210, ['#091820', '#050E13', '#060C0E'], 9) + pine(-60, 1040, 980, 400, ['#060E12', '#03080A', '#060C0E'], 10) + pine(520, 960, 330, 140, ['#0A1B23', '#06121A', '#060C0E'], 8);
// big tent, far right, behind the table: seams, a rolled door, a guy rope, a light inside
fr += `<g stroke="${INK}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">
<path d="M2148 880L2040 1040M2052 1022l-18 30" fill="none" stroke-width="5"/>
<path d="M2084 1030L2262 640L2520 1040Z" fill="#23454C"/><path d="M2084 1030L2262 640L2322 1034Z" fill="#4A7873"/>
<path d="M2262 640L2400 1038M2262 640L2470 1039" fill="none" stroke-width="4" opacity=".5"/>
<path d="M2176 1032L2260 708L2286 1034Z" fill="#0B1417"/><path d="M2204 1033L2258 860L2282 1034Z" fill="#7A3F1C" stroke="none"/><path d="M2226 1033L2260 940L2280 1034Z" fill="#E88D35" stroke="none"/>
<path d="M2176 1032L2260 708L2214 1032Z" fill="#3A615E"/><path d="M2222 870l-30 10" fill="none" stroke="#E9D7AE" stroke-width="5"/>
<path d="M2084 1030L2262 640L2120 1030Z" fill="#E0A055" stroke="none" opacity=".75"/><path d="M2084 1030L2262 640L2520 1040" fill="none"/><path d="M2262 640L2250 486" fill="none" stroke-width="13"/><path d="M2262 640L2250 486" fill="none" stroke="#8A5528" stroke-width="5"/>
<path d="M2250 490c44 -28 70 22 124 -8l-20 44 30 28c-50 28 -84 -18 -130 8Z" fill="#FDCD00"/></g>
<path d="M2258 548c42 -22 74 18 118 -4l7 8c-50 26 -82 -18 -126 6Z" fill="#B88F00"/><circle cx="2250" cy="484" r="9" fill="#FDCD00" stroke="${INK}" stroke-width="5"/>`;

// tally sign: one scratch per pull. Three planks nailed to a post, lit from the fire side.
{
  const X = 884, Y = 880; let t = `<g transform="rotate(-4 ${X + 120} ${Y + 80})">`;
  t += `<g ${ink(8)}><path d="M${X + 100} ${Y + 120}l4 124 36 0 2 -126Z" fill="#4A2F1B"/><path d="M${X + 126} ${Y + 122}l-2 121 16 1 2 -124Z" fill="#8A5528" stroke="none"/><path d="M${X + 100} ${Y + 120}l4 124 36 0 2 -126Z" fill="none"/></g>`;
  const plank = (y0, y1, xl, xr, tone) => { const m = (y0 + y1) / 2, d = `M${X + xl} ${Y + y0 + 3}L${X + xr} ${Y + y0 - 5}L${X + xr + 12} ${Y + m - 6}L${X + xr + 2} ${Y + y1 - 6}L${X + xl + 4} ${Y + y1}L${X + xl - 9} ${Y + m}Z`;
    return `<path d="${d}" fill="${tone}" ${ink(8)}/><path d="M${X + xl + 2} ${Y + y1 - 13}L${X + xr + 4} ${Y + y1 - 20}L${X + xr + 2} ${Y + y1 - 6}L${X + xl + 4} ${Y + y1}Z" fill="#A9682F"/><path d="M${X + xr - 22} ${Y + y0 - 3}L${X + xr} ${Y + y0 - 5}L${X + xr + 12} ${Y + m - 6}L${X + xr + 2} ${Y + y1 - 6}L${X + xr - 30} ${Y + y1 - 4}Z" fill="#C0803F"/>
<path d="M${X + xl + 22} ${Y + y0 + 12}q60 -8 120 -3M${X + xl + 70} ${Y + m + 4}q50 4 108 -6" fill="none" stroke="#573218" stroke-width="3" stroke-linecap="round"/><path d="${d}" fill="none" ${ink(8)}/><circle cx="${X + xl + 12}" cy="${Y + m}" r="4" fill="${INK}"/><circle cx="${X + xr - 10}" cy="${Y + m - 5}" r="4" fill="${INK}"/>`; };
  t += plank(-14, 36, -6, 240, '#7B4A24') + plank(42, 90, 2, 250, '#6E4120') + plank(96, 142, -4, 236, '#7B4A24');
  t += `<g stroke="#F3E3C2" stroke-width="6" stroke-linecap="round" fill="none">`;
  const grp = (x, y, n) => { let s = ''; for (let i = 0; i < Math.min(n, 4); i++) s += `<path d="M${f(x + i * 11 + rr(-1.5, 1.5))} ${f(y + rr(-2, 2))}l${f(rr(-3, 2))} 30"/>`; if (n === 5) s += `<path d="M${x - 8} ${y + 24}l52 -18"/>`; return s; };
  t += grp(X + 24, Y - 4, 5) + grp(X + 84, Y - 6, 5) + grp(X + 144, Y - 8, 5) + grp(X + 198, Y - 10, 4) + grp(X + 30, Y + 52, 5) + grp(X + 90, Y + 50, 5) + grp(X + 150, Y + 48, 5) + grp(X + 26, Y + 104, 5) + grp(X + 86, Y + 102, 2);
  fr += t + '</g></g>';
}
// fire: a ring of stones, crossed logs on a bed of coals, the flame, and the stones nearest us in front of it
reseed(31);
fr += `<ellipse cx="${FX}" cy="${FY - 60}" rx="420" ry="330" fill="url(#glow)"/>`;
fr += `<path d="M${FX - 8} ${FY - 250}c-34 -52 30 -84 2 -150c-22 -52 26 -78 10 -128" fill="none" stroke="#DCE9EC" stroke-width="16" stroke-linecap="round" opacity=".08"/><path d="M${FX + 30} ${FY - 270}c-22 -40 26 -70 6 -118c-14 -36 14 -56 6 -92" fill="none" stroke="#DCE9EC" stroke-width="10" stroke-linecap="round" opacity=".07"/>`;
const HOT = ['#7A5A3A', '#E8A45A', '#3A2A1E'], COLD = ['#2F3A3C', '#B9763A', '#1B2223'];
{
  let s = stone(FX - 118, FY - 12, 30, 20, HOT, 1, 7) + stone(FX - 62, FY - 24, 32, 21, HOT, 1, 7) + stone(FX + 2, FY - 30, 34, 22, HOT, -1, 7) + stone(FX + 66, FY - 24, 32, 21, HOT, -1, 7) + stone(FX + 120, FY - 10, 30, 20, HOT, -1, 7);
  // logs: one lying across the back, two crossed over it, their ends burnt
  const LOG = ['#5A331A', '#C9732B', '#2E1A0E'], end = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r * .62}" ry="${r}" fill="#D79A5B" ${ink(6)}/><ellipse cx="${x}" cy="${y}" rx="${r * .28}" ry="${r * .5}" fill="none" stroke="#8A5528" stroke-width="3"/>`;
  s += wood([FX - 98, FY + 4], [FX + 100, FY - 2], 26, LOG, 14);
  s += `<path d="${lump([[FX - 86, FY + 22], [FX - 60, FY - 6], [FX - 14, FY - 14], [FX + 34, FY - 12], [FX + 78, FY - 2], [FX + 92, FY + 22], [FX + 30, FY + 34], [FX - 40, FY + 34]], .8)}" fill="#E4561B" ${ink(7)}/><path d="${lump([[FX - 54, FY + 16], [FX - 22, FY - 2], [FX + 24, FY - 4], [FX + 58, FY + 12], [FX + 6, FY + 24]], .8)}" fill="#FFB02E"/>`;
  const FLAME = `<g transform="translate(${FX} ${FY - 4}) scale(.9)"><path class="f1" d="M-78 12C-128 -44 -104 -104 -112 -172C-84 -150 -66 -128 -62 -98C-58 -168 -16 -206 -34 -300C30 -262 60 -208 46 -140C66 -158 76 -186 70 -224C118 -172 130 -82 84 12C40 34 -40 34 -78 12Z" fill="#D9481A" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
  <path class="f2" d="M-58 14C-92 -26 -82 -66 -84 -100C-66 -86 -54 -70 -48 -44C-44 -110 -8 -138 -14 -212C28 -172 40 -128 28 -78C44 -90 54 -108 56 -134C86 -92 88 -30 60 14C28 28 -32 28 -58 14Z" fill="#FB8E1E"/>
  <path class="f3" d="M-34 16C-54 -10 -46 -34 -46 -52C-34 -44 -28 -36 -24 -22C-20 -66 4 -84 2 -124C26 -96 32 -66 20 -32C30 -38 36 -46 40 -60C54 -30 50 -6 34 16C16 24 -20 24 -34 16Z" fill="#FFDF7E"/>
</g>`;
  s += '@@FLAME@@'; globalThis.FLAME = FLAME;
  // what stands in front of the flame: the two crossed logs, a few coals, and the near stones
  let F = wood([FX - 104, FY + 30], [FX + 58, FY - 40], 24, LOG, 14) + end(FX - 106, FY + 31, 15) + wood([FX + 106, FY + 30], [FX - 30, FY - 28], 24, ['#6B3E1D', '#E08A35', '#2E1A0E'], 14) + end(FX + 108, FY + 31, 15);
  F += `<path d="${lump([[FX - 30, FY + 30], [FX - 8, FY + 14], [FX + 22, FY + 18], [FX + 30, FY + 34], [FX, FY + 42]], .8)}" fill="#FF8A1F" ${ink(6)}/><path d="${lump([[FX - 12, FY + 30], [FX + 2, FY + 22], [FX + 16, FY + 30], [FX + 2, FY + 36]], .8)}" fill="#FFE08A"/>`;
  F += stone(FX - 150, FY + 22, 34, 24, COLD, 1) + stone(FX - 92, FY + 48, 40, 27, COLD, 1) + stone(FX - 18, FY + 62, 44, 28, COLD, 1) + stone(FX + 60, FY + 58, 42, 27, COLD, -1) + stone(FX + 128, FY + 40, 38, 26, COLD, -1) + stone(FX + 168, FY + 12, 28, 20, COLD, -1);
  globalThis.FRONT = F; fr += s + F;
  // sparks caught in the still
  for (const [dx, dy, r] of [[-46, -330, 5], [22, -372, 4], [64, -318, 3.5], [-12, -430, 3.5], [92, -404, 3], [-74, -396, 3], [38, -470, 2.6]]) fr += `<circle cx="${FX + dx}" cy="${FY + dy}" r="${r}" fill="#FFC24A" opacity="${f(.5 + r / 10)}"/>`;
}

// --- the pair, sitting on the log ---------------------------------------
// Heads, hands and fur are the master's. They sit with their short legs straight out over the front of the log, so what shows of each
// leg is a stub of fur from under the belly and the sole of the foot, toes up. Those legs and soles are drawn here, in the master's
// three tones and ink. The body is cut along the hem of its own fur. K scale; BX, EX where each one's art starts; OYB, OYE how high
// each sits.
const K = .86, BX = 1346, EX = 1430, OYB = 380, OYE = 400;
let kn = 0;
const BFUR = ['#4B2E18', '#C08247', '#FFB833'], EFUR = ['#8DA3A3', '#FFFFFF', '#FFB833'], ESKIN = ['#888968', '#CDC0AE', '#FFB833'];
// One shape in the master's three tones: rim on the left, shade on the right and underneath. el draws the shape, c is its middle,
// hw half its width, w the ink.
const toned = (el, [cx, cy], hw, [dark, lit, rim], w) => { const id = 'tn' + kn++, off = 6.5 + Math.min(8.5, hw * .2), s = (hw - off) / hw;
  return `<clipPath id="${id}">${el('')}</clipPath>${el(`fill="${dark}" ${ink(w)}`)}<g clip-path="url(#${id})">${el(`fill="${rim}"`)}${el(`fill="${dark}" transform="translate(${f(off)} ${f(off * .25)})"`)}${el(`fill="${lit}" transform="translate(${f(cx * (1 - s))} ${f(cy * .12 - 3)}) scale(${f(s)} .88)"`)}</g>${el(`fill="none" ${ink(w)}`)}`; };
// A foot seen from underneath, toes up, big toe on the inside: x, y its middle, s its size, a its turn, m 1 for the foot on our left
// and -1 for the one on our right. shank is the leg behind it, running back and up to the hip under the belly; it is drawn before the
// body so the belly fur hangs over it, and what shows is its underside between the feet. sole is drawn after the body.
const TOES = [[31, -51, 20, 22], [-6, -53, 16, 18], [-35, -44, 14, 16]];
const solePath = m => `M${-2 * m} 68C${-24 * m} 68 ${-38 * m} 52 ${-40 * m} 30C${-42 * m} 14 ${-50 * m} 4 ${-50 * m} -12C${-50 * m} -26 ${-40 * m} -34 ${-26 * m} -34L${28 * m} -34C${42 * m} -34 ${50 * m} -24 ${49 * m} -10C${48 * m} 4 ${34 * m} 12 ${32 * m} 28C${30 * m} 50 ${20 * m} 68 ${-2 * m} 68Z`;
const shankPath = (m, w = 54, len = 85) => { const d = [.54 * m, -.84], n = [.84 * m, .54], p0 = [17.6 * m, 4.2], q = (t, o) => `${f(p0[0] + d[0] * t + n[0] * o)} ${f(p0[1] + d[1] * t + n[1] * o)}`;
  let s = `M${q(len, -w)}L${q(0, -w)}A${w} ${w} 0 0 ${m > 0 ? 0 : 1} ${q(0, w)}`;
  for (const t of [8, 36]) s += `L${q(t + 2, w)}L${q(t, w + 16)}L${q(t + 24, w + 2)}`;   // fur along its underside, lying toward the foot
  return s + `L${q(len, w)}Z`; };
const place = (x, y, s, a, b) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${b}</g>`;
const shank = (x, y, s, a, m, [dark, lit, rim]) => { const id = 'sh' + kn++, d = shankPath(m), w = ink(13 / s);   // lit from the left: the leg on our right shows its lit side, the other its underside
  return place(x, y, s, a, `<path d="${solePath(m)}" fill="#14100C" opacity=".45" transform="translate(13 9)"/><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${dark}" ${w}/><g clip-path="url(#${id})">`
    + (m > 0 ? `<path d="${d}" fill="${lit}" transform="translate(-15 -10)"/>` : `<path d="${d}" fill="${rim}"/><path d="${d}" fill="${lit}" transform="translate(15 4)"/>`) + `</g><path d="${d}" fill="none" ${w}/>`); };
const sole = (x, y, s, a, m, skin) => place(x, y, s, a, TOES.map(([cx, cy, rx, ry]) => toned(e => `<ellipse cx="${cx * m}" cy="${cy}" rx="${rx}" ry="${ry}" ${e}/>`, [cx * m, cy], rx, skin, 13 / s)).join('')
  + toned(e => `<path d="${solePath(m)}" ${e}/>`, [0, 17], 50, skin, 13 / s) + `<path d="${m > 0 ? 'M42 8L14 3L37 21Z' : 'M50 4L22 1L45 19Z'}" fill="${skin[0]}"/>`);
const TH = -58, EL = [125, 612], SX = 40, SY = 15;   // the roasting arm: turned about the elbow, which rests by his side
const rot = `translate(${SX} ${SY}) rotate(${TH} ${EL[0]} ${EL[1]})`;
const armPt = ([x, y]) => { const a = TH * Math.PI / 180, dx = x - EL[0], dy = y - EL[1]; return [EL[0] + dx * Math.cos(a) - dy * Math.sin(a) + SX, EL[1] + dx * Math.sin(a) + dy * Math.cos(a) + SY]; };
const CLIPS = `<defs>
<clipPath id="e-up"><path d="M300 100H1080V690H850L849 700.5L833 713L805 723L782 725L780 716.5L756 719.5L728 717L724 714C722 722 720 728 717 732C712 737 698 747 683 754C672 757 664 758 656 755C642 750 630 742 618 732C612 728 606 720 600 715L568 713L527 702L498 688L470 686H300Z"/></clipPath>
<clipPath id="b-up"><path d="M0 100H560V712H450L431 714L412.8 716.5L384.6 729.5L364 719.5L325.6 729L331 738L305 736.5L291 732.5L291 745L254 735.5L231 730L205 738.5L182 740.5L181 735.5L179.5 723.5L160 725.5L141 721L100 715H0Z"/></clipPath>
<clipPath id="b-noarm"><path d="M193 0H1080V1080H0V662H140L151 648L177 622L189 590L192 520L193 470Z"/></clipPath>
<clipPath id="c-up"><path d="M0 0H1080V706H0Z"/></clipPath></defs>`;
const at = (x, y, b) => `<g transform="translate(${f(x)} ${f(y)}) scale(${K})">${b}</g>`;
const FE = [[524, 772, 1.15, -8, 1], [792, 774, 1.15, 8, -1]], FB = [[138, 770, 1.2, -8, 1], [446, 772, 1.2, 8, -1]];   // their feet
// Under each raised arm the master's body just stops. The arms swing at the camp, so the ink, the rim light and the shaded fur carry on
// a little way under them. At rest the arms cover all of it.
const SHOULDERS = `<path d="M488 423L470 413V432L488 438.8Z" fill="${EFUR[2]}"/><path d="M883 420L913 421V458L937.5 522.7L914 536L905 532L899 524Z" fill="${EFUR[0]}"/>
<path d="M497 407.2L494 405.7L470 394.5V414.5L494 427.2L497 428.8ZM876 407.2L879 405.7L903 394.5V414.5L879 427.2L876 428.8Z"/>`;
const beti = at(EX, OYE, FE.map(v => shank(...v, EFUR)).join('') + img(BETI, 'e-up') + SHOULDERS
  + `<path d="M724 714C722 722 720 728 717 732C712 737 698 747 683 754C672 757 664 758 656 755C642 750 630 742 618 732C612 728 606 720 600 715" fill="none" ${O}/>`
  + FE.map(v => sole(...v, ESKIN)).join(''));
const betiArms = { l: at(EX, OYE, img(ARM_L)), r: at(EX, OYE, img(ARM_R)) };
// the stick runs across his palm, out past the little finger, with the marshmallow near the far end
const S0 = [89, 592], S1 = [136, 208], MW = [132, 248];
const MALLOW = `<path d="M-25 -27C-25 -37 25 -37 25 -27V27C25 37 -25 37 -25 27Z" fill="#F6EEDF" ${ink(11)}/>`;
const stick = `<g transform="${rot}">${wood(S0, S1, 11, ['#A9682F', '#D9944A', '#6E411E'], 12)}<path d="M134 226L136 208" fill="none" stroke="#2A1A12" stroke-width="11" stroke-linecap="round"/>
<g transform="translate(${MW[0]} ${MW[1]}) rotate(7)">${MALLOW}<path d="M-25 -27C-25 -37 25 -37 25 -27V-6L15 -14 6 -2 -5 -13 -14 0 -25 -10Z" fill="#2A1A12"/><path d="M-25 -10L-14 0 -5 -13 6 -2 15 -14 25 -6V4L15 -5 6 8 -5 -3 -14 10 -25 0Z" fill="#D9944A"/><path d="M-13 14v12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M-25 -27C-25 -37 25 -37 25 -27V27C25 37 -25 37 -25 27Z" fill="none" ${ink(11)}/></g></g>`;
// His roasting arm: the master's forearm and fist turn about the elbow, and a drawn upper arm joins the elbow to the shoulder under his
// mane. SIDE is the edge of his body where the master's arm used to cover it.
const SIDE = 'M193 470L192 520L189 590L177 622L151 648L140 662', UP = 'M197 494C178 489 154 506 145 540C139 562 141 602 150 646H197Z';
const upper = `<clipPath id="b-ua"><path d="${UP}"/></clipPath><path d="${UP}" fill="${BFUR[0]}"/><g clip-path="url(#b-ua)"><path d="${UP}" fill="${BFUR[2]}"/><path d="${UP}" fill="${BFUR[1]}" transform="translate(7 3)"/><path d="${UP}" fill="${BFUR[0]}" transform="translate(19 9)"/></g><path d="${UP}" fill="none" ${O}/>`;
const bing = at(BX, OYB, `${FB.map(v => shank(...v, BFUR)).join('')}
${upper}<g clip-path="url(#b-up)">${img(BING_BODY, 'b-noarm')}</g><path d="${SIDE}" fill="none" ${O}/><g clip-path="url(#b-up)">${img(BING_TOP)}</g>
${FB.map(v => sole(...v, BFUR)).join('')}
<g transform="${rot}">${img(BING_ARM)}${img(BING_FIST)}</g>
${stick}<g transform="${rot}">${img(BING_GRIP)}</g>`);
const TIP = (([x, y]) => [BX + K * x, OYB + K * y])(armPt([134, 222]));   // where the marshmallow burns, in scene units
const MFLAME = `<g transform="translate(${f(TIP[0])} ${f(TIP[1])}) scale(${K})"><path d="M-36 8C-56 -22 -38 -48 -38 -78C-26 -66 -20 -56 -18 -44C-14 -74 6 -90 0 -128C28 -104 36 -80 30 -54C38 -62 42 -72 42 -84C60 -56 58 -18 34 8C14 -4 -16 -4 -36 8Z" fill="#E4561B" ${O}/><path d="M-24 0C-36 -18 -26 -36 -26 -52C-16 -42 -12 -34 -10 -24C-8 -46 6 -56 4 -80C20 -60 22 -42 16 -26C24 -30 28 -38 30 -46C38 -26 36 -10 24 0C10 -8 -10 -8 -24 0Z" fill="#FFC24A"/></g>`;
console.log('marshmallow flame turns about', f(TIP[0]), f(TIP[1]));
// the log: bark, a lit top, the sawn end toward the fire, knots, a stub, moss
reseed(43);
const LX0 = 1366, LX1 = 2300;
let log = `<path d="M${LX0 + 20} 1112C1560 1084 1960 1086 2240 1098L2420 1118C2300 1164 1640 1172 ${LX0 + 20} 1112Z" fill="#14100C"/>`;
log += `<path d="M${LX0} 1024L${LX1} 1014Q${LX1 + 30} 1074 ${LX1} 1134L${LX0} 1142Z" fill="#432816" ${O}/><path d="M${LX0 + 6} 1028L${LX1 + 4} 1018Q${LX1 + 10} 1036 ${LX1 + 13} 1056L${LX1 - 60} 1062L${LX1 - 130} 1058L${LX1 - 260} 1066L${LX1 - 420} 1061L${LX1 - 560} 1070L${LX1 - 700} 1064L${LX1 - 820} 1072L${LX0 + 8} 1068Z" fill="#7B4A24"/>`;
for (let i = 0; i < 16; i++) { const x = rr(LX0 + 40, LX1 - 160), w = rr(50, 150); log += `<path d="M${f(x)} ${f(rr(1032, 1052))}q${f(w / 2)} ${f(rr(-5, 3))} ${f(w)} ${f(rr(-3, 3))}" fill="none" stroke="${R() < .5 ? '#A9682F' : '#5F3719'}" stroke-width="${f(rr(3, 5))}" stroke-linecap="round"/>`; }
for (let i = 0; i < 26; i++) { const x = rr(LX0 + 36, LX1 - 180), w = rr(40, 170); log += `<path d="M${f(x)} ${f(rr(1084, 1128))}q${f(w / 2)} ${f(rr(-6, 4))} ${f(w)} ${f(rr(-3, 3))}" fill="none" stroke="${R() < .7 ? '#2B190D' : '#5F3719'}" stroke-width="${f(rr(3, 6))}" stroke-linecap="round"/>`; }
log += `<g ${ink(7)}><ellipse cx="1772" cy="1104" rx="19" ry="13" fill="#2B190D"/><ellipse cx="1772" cy="1104" rx="7" ry="5" fill="#5F3719" stroke-width="4"/><ellipse cx="1584" cy="1102" rx="12" ry="8" fill="#2B190D"/></g>`;
log += `<path d="${lump([[1930, 1036], [1962, 1024], [2010, 1026], [2030, 1040], [1990, 1050], [1946, 1048]], .9)}" fill="#3E5B3A"/><path d="${lump([[1950, 1034], [1976, 1028], [2000, 1032], [1978, 1040]], .9)}" fill="#5C7F4C"/><path d="${lump([[2150, 1030], [2186, 1020], [2230, 1024], [2238, 1038], [2190, 1046]], .9)}" fill="#3E5B3A"/>`;
log += `<path d="M${LX0} 1024L${LX1} 1014Q${LX1 + 30} 1074 ${LX1} 1134L${LX0} 1142Z" fill="none" ${O}/>`;
const SAWN = `<g ${ink(11)}><ellipse cx="${LX0}" cy="1083" rx="27" ry="60" fill="#D79A5B"/><ellipse cx="${LX0 + 2}" cy="1084" rx="17" ry="40" fill="none" stroke="#8A5528" stroke-width="5"/><ellipse cx="${LX0 + 3}" cy="1085" rx="8" ry="20" fill="none" stroke="#8A5528" stroke-width="4"/><path d="M${LX0 + 4} 1085l14 -30" fill="none" stroke="#5F3719" stroke-width="4"/></g><path d="M${LX0 - 17} 1050a27 60 0 0 0 0 66" fill="none" stroke="#FFD58C" stroke-width="5" stroke-linecap="round"/>`;
log += SAWN;
const sx = (o, x) => f(o + K * x), sy = (o, y) => f(o + K * y);
// the shade on the ground under each foot is drawn with its owner, so the free seat has none where Beti would be
const under = (o, oy, feet) => feet.map(([x, y, w]) => `<ellipse cx="${sx(o, x)}" cy="${sy(oy, y)}" rx="${f(K * w)}" ry="${f(K * w * .2)}" fill="#14100C" opacity=".55"/>`).join('');
const SHADE_B = under(BX, OYB, [[150, 874, 70], [464, 876, 70]]), SHADE_E = under(EX, OYE, [[530, 872, 66], [804, 874, 66]]);
const LUP = -14;   // the log sits this much higher than its numbers say, so its top meets the hem of their fur
// The fire ring lies behind the near end of the log. camp.js lays the moving fire over the whole picture, so that end goes with it.
const LOG_END = `<g transform="translate(0 ${LUP})"><path d="M${LX0} 1090H${LX0 + 45}V1141.6L${LX0} 1142Z" fill="#432816"/><path d="M${LX0} 1142L${LX0 + 45} 1141.6" fill="none" stroke="${INK}" stroke-width="13"/>${SAWN}</g>`;
fr += CLIPS + `<g transform="translate(0 ${LUP})">${log}</g>` + '@@SHADE@@';
// the free half of the log: a mug left for whoever sits down, and a second stick ready
const WAITING = `<g ${ink(9)}><path d="M1996 1000c30 -6 38 34 4 40" fill="none" stroke-width="20"/><path d="M1996 1000c30 -6 38 34 4 40" fill="none" stroke="#8C979A" stroke-width="7"/><path d="M1934 982l7 68c10 11 46 11 56 -2l6 -68Z" fill="#7F8A8D"/><path d="M1934 982l7 68c6 5 12 7 20 8l-7 -76Z" fill="#E8EEEE" stroke="none"/><ellipse cx="1968" cy="982" rx="35" ry="11" fill="#3A2415"/></g>
<path d="M1958 960c-12 -18 12 -28 0 -50M1980 956c-10 -14 10 -24 2 -40" fill="none" stroke="#DCE9EC" stroke-width="6" stroke-linecap="round" opacity=".5"/>
${wood([2136, 1140], [2186, 868], 10, ['#A9682F', '#D9944A', '#6E411E'], 11)}<g transform="translate(2182 892) rotate(10) scale(.86)">${MALLOW}<path d="M-13 -12v26" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>`;
fr += '@@BETI@@' + '@@ARMS@@' + '@@BING@@';

// table, right foreground: a lantern, a mug, the map
fr += '<g transform="translate(150 62)">';
fr += `<circle cx="2156" cy="962" r="230" fill="url(#lamp)"/><g stroke="${INK}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">
<path d="M2058 1116l22 150 34 0 -10 -150Z" fill="#6B3E1D"/><path d="M2330 1110l14 160 34 0 -4 -164Z" fill="#3B2414"/><path d="M2092 1180l250 -6 2 26 -248 4Z" fill="#4A2C17"/>
<path d="M2030 1094l96 -98 330 -8 0 118 -420 12Z" fill="#9A6130"/><path d="M2030 1094l-2 26 428 -10 0 -26Z" fill="#5B3519"/>
<path d="M2062 1062l394 -10M2094 1028l362 -10" fill="none" stroke-width="5"/></g>
<path d="M2070 1076q60 -8 130 -4M2110 1046q70 -8 150 -6" fill="none" stroke="#6E411E" stroke-width="4" stroke-linecap="round"/>`;
// map: paper, drawn over the edge. Abstract marks only.
fr += `<g stroke="${INK}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"><path d="M2162 1082l70 -76 190 -6 26 72 -12 8 6 70 -60 -8 -54 12 -60 -10 -48 8 -2 -66Z" fill="#E9D7AE"/><path d="M2178 1086l258 -6 6 70 -60 -8 -54 12 -60 -10 -86 14Z" fill="#BFA06A"/></g>
<g fill="none" stroke="#5B3A1C" stroke-width="5" stroke-linecap="round"><ellipse cx="2310" cy="1040" rx="66" ry="24"/><path d="M2220 1064c20 -26 44 -32 62 -28" stroke-dasharray="10 10"/><path d="M2388 1062l22 -14M2390 1048l20 14" stroke="#B3261E" stroke-width="7"/></g>
<g stroke="${INK}" stroke-width="4"><ellipse cx="2292" cy="1034" rx="11" ry="7" fill="#FDCD00"/><ellipse cx="2328" cy="1048" rx="11" ry="7" fill="#3E8FB0"/><ellipse cx="2310" cy="1026" rx="9" ry="6" fill="#C9372C"/></g>`;
// lantern
fr += `<g ${ink(8)}><path d="M2132 912c0 -38 48 -38 48 0" fill="none"/><path d="M2124 914h64l-10 -16h-44Z" fill="#3A4748"/><path d="M2130 914h52v74h-52Z" fill="#FFC15E"/><path d="M2156 978c-16 -16 -4 -30 0 -46c10 16 16 30 0 46Z" fill="#FFF1C2" stroke="none"/><path d="M2147 914v74M2165 914v74" fill="none" stroke-width="4"/><path d="M2122 988h68v16h-68Z" fill="#3A4748"/><path d="M2128 992h20" fill="none" stroke="#8C979A" stroke-width="4"/></g>`;
// mug
fr += `<g stroke="${INK}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"><path d="M2072 1032c-30 -6 -40 40 -2 44" fill="none" stroke-width="20"/><path d="M2072 1032c-30 -6 -40 40 -2 44" fill="none" stroke="#8C979A" stroke-width="7"/><path d="M2064 1008l8 78c10 12 46 12 58 -2l6 -78Z" fill="#7F8A8D"/><path d="M2064 1008l8 78c6 6 14 8 22 8l-8 -86Z" fill="#E8EEEE" stroke="none"/><ellipse cx="2100" cy="1008" rx="36" ry="11" fill="#3A2415"/></g>
<path d="M2092 986c-14 -20 14 -30 0 -54M2112 982c-12 -16 12 -26 2 -44" fill="none" stroke="#DCE9EC" stroke-width="6" stroke-linecap="round" opacity=".5"/>`;
fr += '</g>';

// grass and stones: dark tufts over feet and along the front edge, so things sit in the ground
reseed(57);
for (const [x, y, s] of [[1566, 1172, .7], [1752, 1168, .7], [1800, 1180, .7], [1968, 1184, .8], [2014, 1176, .7], [2208, 1186, .8]]) fr += tuft(x, y, s, '#2B1D12') + tuft(x + 14, y + 10, s * .9, '#17110C');
let GRASS = '';   // the tufts in front of the fire ring; they go with the moving fire as well
for (const [x, y, s] of [[1010, 1146, 1], [1052, 1160, .8], [1336, 1180, .9], [956, 1108, .8]]) { const t = tuft(x, y, s, '#5A3A1C') + tuft(x + 12, y + 8, s * .8, '#2B1D12'); fr += t; if (y > 1140) GRASS += t; }
fr += stone(1010, 1188, 40, 22, ['#2A3032', '#6B4A2C', '#15191A'], 1) + stone(520, 1212, 54, 28, ['#141B1E', '#22323A', '#0B0F11'], 1) + stone(1700, 1236, 46, 22, ['#1B2022', '#3A3024', '#0E1112'], -1);
for (let i = 0; i < 120; i++) { const x = rr(-20, W + 20), y = rr(1215, 1330); if (y < 1250 && x > 820 && x < 1160) continue; fr += tuft(x, y, rr(.9, 1.7), y > 1270 ? '#0B0E0D' : '#131C19'); }
for (let i = 0; i < 40; i++) { const x = rr(-20, 1000), y = rr(960, 1100); if (x > 830) continue; fr += tuft(x, y, rr(.5, .9), '#132226'); }
fr += `<rect y="1210" width="${W}" height="${H - 1210}" fill="url(#foot)"/>`;

fr = fr.replace('@@POOL@@', POOL);
const FLAME = globalThis.FLAME, FRONT = globalThis.FRONT;
// The closing scene: the same camp with the other half of the log free.
const spot = fr.replace('@@SHADE@@', SHADE_B).replace('@@FLAME@@', FLAME).replace('@@BETI@@', WAITING).replace('@@ARMS@@', '').replace('@@BING@@', bing + MFLAME);
// ...and the same scene with no flames and no Bing, so camp.js can lay the moving fire and Bing over it.
const spotBase = fr.replace('@@SHADE@@', SHADE_B).replace('@@FLAME@@', '').replace(FRONT, '').replace('@@BETI@@', WAITING).replace('@@ARMS@@', '').replace('@@BING@@', '');
fr = fr.replace('@@SHADE@@', SHADE_B + SHADE_E).replace('@@BETI@@', beti);
const full = fr.replace('@@FLAME@@', FLAME).replace('@@ARMS@@', betiArms.l + betiArms.r).replace('@@BING@@', bing + MFLAME);
const base = fr.replace('@@FLAME@@', '').replace(FRONT, '').replace('@@ARMS@@', '').replace('@@BING@@', '');

// --- the lake: Yikesheim ------------------------------------------------
reseed(23);
const LH = 1000, WY = 640; // water line
let lake = sky(1496, 150);
lake += ridge(770, 22, 34, '#27566B', 960, x => Math.max(peak(1980, 520, 120)(x), peak(1120, 560, 110)(x), peak(300, 560, 130)(x)));
lake += `<rect y="470" width="${W}" height="${WY - 470}" fill="url(#mist)"/>`;
lake += forest(90, -40, W + 40, WY + 4, 5, 60, 130, '#1D4557') + forest(30, -60, 900, WY + 8, 6, 130, 250, '#12303F') + forest(26, 1500, W + 60, WY + 8, 6, 120, 240, '#12303F');
lake += `<defs><linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B7588"/><stop offset=".3" stop-color="#1D4A60"/><stop offset="1" stop-color="#090908"/></linearGradient>
<radialGradient id="torch"><stop offset="0" stop-color="#FFC15E" stop-opacity=".6"/><stop offset=".5" stop-color="#F27B2C" stop-opacity=".16"/><stop offset="1" stop-color="#F27B2C" stop-opacity="0"/></radialGradient></defs><rect y="${WY}" width="${W}" height="${LH - WY}" fill="url(#water)"/>`;
// the far shore in the water: a dark band under the trees that breaks up into ripples
lake += `<rect y="${WY}" width="${W}" height="22" fill="#12303F" opacity=".62"/>`;
for (let i = 0; i < 60; i++) { const y = rr(WY + 20, WY + 64), w = rr(40, 150); lake += `<path d="M${f(rr(-40, W))} ${f(y)}h${f(w)}" stroke="#12303F" stroke-width="${f(rr(3, 7))}" opacity="${f(.6 - (y - WY) / 130)}" stroke-linecap="round"/>`; }
for (let i = 0; i < 90; i++) { const y = rr(WY + 10, 900), w = rr(30, 190) * (1 + (y - WY) / 260); lake += `<path d="M${f(rr(-40, W))} ${f(y)}h${f(w)}" stroke="${R() < .3 ? '#7FB0B8' : '#12303F'}" stroke-width="${f(1.5 + (y - WY) / 90)}" opacity="${f(rr(.25, .6))}" stroke-linecap="round"/>`; }
// light from the hall on the water: the door, and a torch either side of it
for (let i = 0; i < 13; i++) { const y = WY + 34 + i * 15, w = 150 - i * 6 + rr(-26, 26); lake += `<path d="M${f(1420 - w / 2 + rr(-12, 12))} ${f(y)}h${f(w)}" stroke="${i < 5 ? '#F0A04B' : '#B8662B'}" stroke-width="7" stroke-linecap="round" opacity="${f(.95 - i * .06)}"/>`; }
for (const tx of [1020, 1396]) for (let i = 0; i < 7; i++) { const y = WY + 40 + i * 15, w = 46 - i * 3 + rr(-10, 10); lake += `<path d="M${f(tx - w / 2 + rr(-8, 8))} ${f(y)}h${f(w)}" stroke="#D9823A" stroke-width="5" stroke-linecap="round" opacity="${f(.7 - i * .08)}"/>`; }
// point of land, hall, pier
lake += '<g transform="translate(-210 0)">';
lake += `<path d="M1020 ${WY + 22}C1130 ${WY - 34} 1260 ${WY - 46} 1420 ${WY - 46}C1620 ${WY - 46} 1830 ${WY - 30} 1960 ${WY + 24}C1760 ${WY + 40} 1240 ${WY + 42} 1020 ${WY + 22}Z" fill="#0F2226"/>`;
lake += `<path d="M1210 ${WY - 30}C1330 ${WY - 40} 1560 ${WY - 40} 1690 ${WY - 28}C1640 ${WY + 6} 1280 ${WY + 8} 1210 ${WY - 30}Z" fill="#3A2A1A"/><path d="M1330 ${WY - 30}C1400 ${WY - 36} 1470 ${WY - 36} 1530 ${WY - 30}C1500 ${WY - 8} 1370 ${WY - 8} 1330 ${WY - 30}Z" fill="#7A4A20"/>`;
lake += pine(1130, WY - 10, 300, 124, ['#0B1E28', '#06121A', '#0A1410'], 9, { dir: 1, c: '#1F4450' }) + pine(1062, WY + 2, 190, 80, ['#0B1E28', '#06121A', '#0A1410'], 7) + pine(1735, WY - 14, 330, 136, ['#0B1E28', '#06121A', '#0A1410'], 9, { dir: -1, c: '#1F4450' }) + pine(1830, WY - 2, 210, 90, ['#0B1E28', '#06121A', '#0A1410'], 7);
{
  const B = WY - 34, T = WY - 112, RY = WY - 222;   // wall foot, wall top, eave ends of the ridge
  let h = `<g ${ink(7)}>`;
  // smoke from the roof
  h += `<path d="M1450 ${RY - 26}c-26 -40 22 -64 2 -112c-16 -40 20 -60 8 -100" fill="none" stroke="#DCE9EC" stroke-width="13" opacity=".1"/>`;
  // wall: planks, posts, a strip of stone under it
  h += `<path d="M1250 ${B}V${T}H1640V${B}Z" fill="#6B3E1D"/>`;
  for (let x = 1276; x < 1640; x += 26) h += `<path d="M${x} ${T + 4}V${B - 4}" fill="none" stroke="#4A2C17" stroke-width="3"/>`;
  h += `<path d="M1250 ${T}h390v20h-390Z" fill="#3B2414" stroke="none"/><path d="M1250 ${B}V${T}H1640V${B}Z" fill="none"/><path d="M1240 ${B - 12}h410v14h-410Z" fill="#465455" stroke-width="5"/>`;
  for (let x = 1262; x < 1640; x += 34) h += `<path d="M${x} ${B - 12}v14" fill="none" stroke-width="3"/>`;
  // door and windows, lit from inside
  h += `<path d="M1380 ${B}V${B - 60}Q1420 ${B - 100} 1460 ${B - 60}V${B}Z" fill="#4A2C17"/><path d="M1390 ${B}V${B - 56}Q1420 ${B - 86} 1450 ${B - 56}V${B}Z" fill="#FFC15E"/><path d="M1402 ${B}V${B - 44}Q1420 ${B - 62} 1438 ${B - 44}V${B}Z" fill="#FFE8B0" stroke="none"/>`;
  for (const x of [1284, 1510, 1574]) h += `<path d="M${x} ${B - 56}h40v28h-40Z" fill="#E88D35" stroke-width="5"/><path d="M${x + 20} ${B - 56}v28M${x} ${B - 42}h40" fill="none" stroke-width="3"/>`;
  h += `<circle cx="1352" cy="${B - 42}" r="13" fill="#A8372A" stroke-width="5"/><circle cx="1352" cy="${B - 42}" r="4" fill="#C9CFCE" stroke-width="3"/><circle cx="1486" cy="${B - 42}" r="13" fill="#2F6C7A" stroke-width="5"/><circle cx="1486" cy="${B - 42}" r="4" fill="#C9CFCE" stroke-width="3"/>`;
  // roof: shingles in rows, a lit ridge, a shaded eave
  const roof = `M1212 ${WY - 104}L1290 ${RY}Q1450 ${RY - 24} 1610 ${RY}L1682 ${WY - 104}Q1450 ${WY - 122} 1212 ${WY - 104}Z`;
  h += `<path d="${roof}" fill="#2F4A4C"/><path d="M1290 ${RY}Q1450 ${RY - 24} 1610 ${RY}L1624 ${RY + 22}Q1450 ${RY - 2} 1276 ${RY + 22}Z" fill="#456A6B" stroke="none"/><path d="M1224 ${WY - 122}Q1450 ${WY - 140} 1670 ${WY - 122}L1682 ${WY - 104}Q1450 ${WY - 122} 1212 ${WY - 104}Z" fill="#1E3335" stroke="none"/>`;
  for (let r = 0; r < 4; r++) { const y = RY + 26 + r * 24, half = 174 + r * 16, sag = 18 - r;
    h += `<path d="M${1450 - half} ${y}Q1450 ${y - sag - 4} ${1450 + half} ${y}" fill="none" stroke-width="4"/>`;
    for (let x = 1450 - half + 14 + (r % 2) * 15; x < 1450 + half - 6; x += 30) { const u = (x - 1450) / half, yy = y - (sag + 4) * (1 - u * u) * .5; h += `<path d="M${f(x)} ${f(yy - 20)}v18" fill="none" stroke-width="3"/>`; } }
  h += `<path d="${roof}" fill="none"/>`;
  // the crossed gable beams, carved at the tips
  for (const [x, s] of [[1290, 1], [1610, -1]]) h += `<path d="M${x + s * 8} ${RY + 8}l${-s * 34} -58M${x - s * 8} ${RY + 8}l${s * 26} -60" fill="none" stroke-width="19"/><path d="M${x + s * 8} ${RY + 8}l${-s * 34} -58M${x - s * 8} ${RY + 8}l${s * 26} -60" fill="none" stroke="#8A5528" stroke-width="8"/><circle cx="${x - s * 28}" cy="${RY - 54}" r="7" fill="#C0803F" stroke-width="5"/><circle cx="${x + s * 20}" cy="${RY - 56}" r="7" fill="#C0803F" stroke-width="5"/>`;
  // a torch either side of the door
  for (const x of [1340, 1500]) h += `<path d="M${x} ${B + 8}V${B - 46}" fill="none" stroke-width="11"/><path d="M${x} ${B + 8}V${B - 46}" fill="none" stroke="#8A5528" stroke-width="4"/><path d="M${x - 9} ${B - 44}h18l-4 12h-10Z" fill="#3A4748" stroke-width="4"/><path d="M${x - 9} ${B - 46}c-8 -14 2 -22 2 -34c8 6 10 12 10 18c4 -4 4 -10 4 -14c10 12 8 24 2 30Z" fill="#FFC24A" stroke-width="5"/>`;
  h += '</g>';
  h += `<circle cx="1340" cy="${B - 60}" r="70" fill="url(#torch)"/><circle cx="1500" cy="${B - 60}" r="70" fill="url(#torch)"/>`;
  // pier: planks out over the water, posts, a rope, a lantern on the last post
  h += `<g ${ink(7)}><path d="M1396 ${WY - 26}L1372 ${WY + 92}H1468L1444 ${WY - 26}Z" fill="#7B4A24"/><path d="M1432 ${WY - 26}L1444 ${WY - 26}L1468 ${WY + 92}H1444Z" fill="#A9682F" stroke="none"/><path d="M1392 ${WY - 6}h56M1387 ${WY + 16}h66M1382 ${WY + 40}h76M1377 ${WY + 66}h86" fill="none" stroke-width="4"/><path d="M1396 ${WY - 26}L1372 ${WY + 92}H1468L1444 ${WY - 26}Z" fill="none"/>`;
  for (const [x, y, t] of [[1392, WY + 6, 30], [1448, WY + 6, 30], [1380, WY + 52, 40], [1460, WY + 52, 40], [1370, WY + 96, 54], [1470, WY + 96, 54]]) h += `<path d="M${x} ${y + 30}V${y - t + 20}" fill="none" stroke-width="13"/><path d="M${x} ${y + 30}V${y - t + 20}" fill="none" stroke="#8A5528" stroke-width="5"/>`;
  h += `<path d="M1392 ${WY - 2}Q1384 ${WY + 26} 1380 ${WY + 34}Q1372 ${WY + 64} 1370 ${WY + 64}M1448 ${WY - 2}Q1456 ${WY + 26} 1460 ${WY + 34}Q1468 ${WY + 64} 1470 ${WY + 64}" fill="none" stroke="#C9AE7C" stroke-width="3"/>`;
  h += `<path d="M1460 ${WY + 26}h22v-26h-22Z" fill="#FFC15E" stroke-width="5"/><path d="M1456 ${WY}h30l-6 -9h-18Z" fill="#3A4748" stroke-width="4"/></g><circle cx="1471" cy="${WY + 12}" r="46" fill="url(#torch)"/>`;
  // a barrel and a crate by the door
  h += `<g ${ink(5)}><path d="M1540 ${B + 4}q-6 -18 0 -36h26q6 18 0 36Z" fill="#7B4A24"/><path d="M1538 ${B - 8}h30M1538 ${B - 22}h30" fill="none" stroke="#3A4748" stroke-width="4"/><path d="M1578 ${B + 4}v-26h30v26Z" fill="#8A5528"/><path d="M1578 ${B - 22}l30 26M1608 ${B - 22}l-30 26" fill="none" stroke-width="3"/></g>`;
  lake += h;
}
lake += stone(1060, WY + 24, 22, 13, ['#22323A', '#3E5A62', '#101B20'], 1, 5) + stone(1100, WY + 30, 15, 9, ['#22323A', '#3E5A62', '#101B20'], 1, 5) + stone(1880, WY + 28, 24, 13, ['#22323A', '#3E5A62', '#101B20'], -1, 5) + stone(1650, WY + 36, 16, 9, ['#3A3024', '#8A5A30', '#1B1712'], -1, 5);
lake += '</g>';
// the longship, with the pair in it: Bing has an oar up, Beti has the stern
const bx = 1912, by = WY + 74, GW = by - 40, HL = 380; // middle of the hull, its rail, half its length
const LK = .66, seat = (cx, unit) => cx - unit * LK, LY = GW + 22 - 700 * LK;
const put = (x, b) => `<g transform="translate(${x} ${LY}) scale(${LK})">${b}</g>`;
const boatFrom = lake.length;   // lake.js rocks the longship: the water behind it, the ship, and what stands in front of it are cut apart below
lake += CLIPS + `<defs><radialGradient id="blamp"><stop offset="0" stop-color="#FFC15E" stop-opacity=".6"/><stop offset=".5" stop-color="#F27B2C" stop-opacity=".16"/><stop offset="1" stop-color="#F27B2C" stop-opacity="0"/></radialGradient></defs>`;
const SHIP = ['#6B3E1D', '#8A5528', '#4A2C17'];
// its shadow on the water
lake += `<path d="M${bx - HL - 40} ${GW + 124}Q${bx} ${GW + 196} ${bx + HL + 40} ${GW + 124}Z" fill="#071318" opacity=".5"/>`;
// rigging, mast, yard and sail
lake += `<g ${ink(4)} fill="none"><path d="M${bx} 80L${bx - HL - 24} ${GW - 190}M${bx} 80L${bx + HL + 4} ${GW - 176}"/><path d="M${bx - 238} 392L${bx - HL + 60} ${GW - 6}M${bx + 238} 392L${bx + HL - 60} ${GW - 6}"/></g>`;
lake += wood([bx, by], [bx, 66], 12, ['#7B4A24', '#A9682F', '#4A2C17'], 11);
lake += `<path d="M${bx} 66l-84 -8 24 18 -26 16 86 0Z" fill="#FDCD00" ${ink(7)}/><path d="M${bx - 60} 80l-26 12 86 0v-8Z" fill="#B88F00"/><circle cx="${bx}" cy="62" r="8" fill="#FDCD00" ${ink(5)}/>`;
{
  const sail = `M${bx - 250} 138Q${bx} 112 ${bx + 250} 138Q${bx + 292} 270 ${bx + 238} 392Q${bx} 352 ${bx - 238} 392Q${bx - 292} 270 ${bx - 250} 138Z`;
  lake += `<clipPath id="sail"><path d="${sail}"/></clipPath><path d="${sail}" fill="#D8C9A2" ${ink(11)}/><g clip-path="url(#sail)">
<path d="M${bx - 168} 100Q${bx - 196} 260 ${bx - 160} 400L${bx - 92} 400Q${bx - 116} 256 ${bx - 98} 100ZM${bx + 168} 100Q${bx + 196} 260 ${bx + 160} 400L${bx + 92} 400Q${bx + 116} 256 ${bx + 98} 100ZM${bx - 30} 100Q${bx - 36} 250 ${bx - 30} 400H${bx + 30}Q${bx + 36} 250 ${bx + 30} 100Z" fill="#A8372A"/>
<path d="M${bx + 250} 138Q${bx + 292} 270 ${bx + 238} 392Q${bx} 352 ${bx - 238} 392L${bx - 244} 366Q${bx} 322 ${bx + 214} 360Q${bx + 258} 262 ${bx + 222} 134Z" fill="#3A2415" opacity=".22"/>
<path d="M${bx - 270} 300Q${bx} 266 ${bx + 270} 300" fill="none" stroke="#5B3A1C" stroke-width="3" opacity=".55"/>${[-216, -130, -64, 0, 64, 130, 216].map(d => `<path d="M${bx + d} ${286 + Math.abs(d) * .05}v26" fill="none" stroke="#5B3A1C" stroke-width="4" stroke-linecap="round" opacity=".7"/>`).join('')}
<path d="M${bx - 232} 150Q${bx - 262} 262 ${bx - 222} 380" fill="none" stroke="#F3EAD0" stroke-width="10" opacity=".6"/></g><path d="${sail}" fill="none" ${ink(11)}/>`;
  lake += `<g stroke-linecap="round" fill="none"><path d="M${bx - 262} 134Q${bx} 108 ${bx + 262} 134" stroke="${INK}" stroke-width="22"/><path d="M${bx - 262} 134Q${bx} 108 ${bx + 262} 134" stroke="#8A5528" stroke-width="9"/>${[-200, -100, 0, 100, 200].map(d => `<path d="M${bx + d - 3} ${121 + d * d / 3100 - 9}l6 19" stroke="#E9D7AE" stroke-width="5"/>`).join('')}</g>`;
}
// the pair. Bing's oar runs up through his fist: the shaft goes behind his head, his fingers go over it.
{
  const oar = wood([70, 730], [136, 200], 15, ['#8A5528', '#C98A4A', '#5A3519'], 13) + `<g transform="translate(141 160) rotate(7)"><path d="M-9 104C-28 74 -30 -18 -20 -52Q0 -76 20 -52C30 -18 28 74 9 104Z" fill="#A9682F" ${O}/><path d="M0 -62C12 -58 22 -44 24 -20C26 20 22 70 9 104H0Z" fill="#C98A4A"/><path d="M0 -50V96" fill="none" stroke="#5A3519" stroke-width="5" stroke-linecap="round"/><path d="M-9 104C-28 74 -30 -18 -20 -52Q0 -76 20 -52C30 -18 28 74 9 104Z" fill="none" ${O}/></g>`;
  lake += put(seat(bx + 118, 690), img(BETI, 'c-up') + img(ARM_L) + img(ARM_R));
  lake += put(seat(bx - 128, 300), `<g clip-path="url(#c-up)">${img(BING_ALL)}${oar}${img(BING_TOP)}${img(BING_GRIP)}</g>`);
}
// hull: stem and stern posts, planks, rivets, shields on the rail
{
  const hull = `M${bx - HL} ${GW - 96}C${bx - HL - 14} ${GW - 30} ${bx - HL + 40} ${GW + 70} ${bx - HL + 140} ${GW + 122}H${bx + HL - 140}C${bx + HL - 40} ${GW + 70} ${bx + HL + 14} ${GW - 30} ${bx + HL} ${GW - 96}L${bx + HL - 32} ${GW - 96}C${bx + HL - 24} ${GW - 44} ${bx + HL - 50} ${GW} ${bx + HL - 130} ${GW + 8}H${bx - HL + 130}C${bx - HL + 50} ${GW} ${bx - HL + 24} ${GW - 44} ${bx - HL + 32} ${GW - 96}Z`;
  const strake = (a, b, c) => `M${bx - HL + a} ${GW - 96 + b}C${bx - HL + a + 26} ${GW + c - 38} ${bx - HL + a + 70} ${GW + c - 6} ${bx - HL + a + 134} ${GW + c}H${bx + HL - a - 134}C${bx + HL - a - 70} ${GW + c - 6} ${bx + HL - a - 26} ${GW + c - 38} ${bx + HL - a} ${GW - 96 + b}`;
  let s = `<clipPath id="hull"><path d="${hull}"/></clipPath><path d="${hull}" fill="${SHIP[0]}" ${ink(11)}/><g clip-path="url(#hull)"><path d="${strake(0, 0, 8)}V${GW + 36}H${bx - HL}Z" fill="${SHIP[1]}" opacity="0"/>
<path d="M${bx - HL - 20} ${GW + 96}H${bx + HL + 20}V${GW + 140}H${bx - HL - 20}Z" fill="${SHIP[2]}"/><path d="${strake(14, 30, 34)}" fill="none" stroke="${SHIP[1]}" stroke-width="16" opacity=".55"/>
<path d="${strake(10, 44, 46)}M${strake(26, 86, 80).slice(1)}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  for (let x = bx - HL + 150; x <= bx + HL - 150; x += 46) s += `<circle cx="${x}" cy="${GW + 60}" r="3.4" fill="#2B190D"/><circle cx="${x + 23}" cy="${GW + 94}" r="3.4" fill="#2B190D"/>`;
  s += `</g><path d="${hull}" fill="none" ${ink(11)}/><path d="M${bx - HL + 130} ${GW + 8}H${bx + HL - 130}" fill="none" stroke="#B5733A" stroke-width="8" stroke-linecap="round"/>`;
  // the dragon at the bow, the curl at the stern
  s += `<g transform="translate(${bx - HL + 16} ${GW - 88}) scale(1.16)"><path d="M16 0L20 -30L36 -42L24 -56L40 -76L22 -90C16 -104 4 -112 8 -124C10 -136 16 -146 34 -160L-4 -148C-24 -162 -52 -160 -72 -146L-118 -130C-130 -126 -130 -112 -118 -110L-70 -106L-52 -100L-98 -70C-106 -62 -96 -54 -88 -58L-40 -78C-24 -68 -18 -40 -16 0Z" fill="${SHIP[0]}" ${ink(10)}/><path d="M8 -124C10 -136 16 -146 34 -160L-4 -148C-24 -162 -52 -160 -72 -146L-118 -130C-126 -127 -128 -120 -124 -114L-76 -128C-50 -138 -20 -134 -4 -120Z" fill="${SHIP[1]}"/><path d="M-108 -109l5 13 6 -12M-88 -107l5 12 6 -11M-88 -64l2 -13 8 9" fill="#F3E3C2" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="-66" cy="-130" r="7" fill="#FDCD00" stroke="${INK}" stroke-width="4"/><path d="M-84 -141L-58 -138" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="-116" cy="-121" r="2.6" fill="${INK}"/><path d="M-8 -84c10 12 10 30 6 50M-28 -76c10 12 8 26 4 40" fill="none" stroke="${SHIP[2]}" stroke-width="5" stroke-linecap="round"/><path d="M16 0L20 -30L36 -42L24 -56L40 -76L22 -90C16 -104 4 -112 8 -124C10 -136 16 -146 34 -160L-4 -148C-24 -162 -52 -160 -72 -146L-118 -130C-130 -126 -130 -112 -118 -110L-70 -106L-52 -100L-98 -70C-106 -62 -96 -54 -88 -58L-40 -78C-24 -68 -18 -40 -16 0Z" fill="none" ${ink(10)}/><path d="M-10 -11H10V1H-10Z" fill="${SHIP[0]}"/></g>`;
  const curl = 'M0 8C2 -30 18 -52 12 -78C6 -104 -30 -100 -28 -74C-27 -60 -10 -58 -8 -70';
  s += `<g transform="translate(${bx + HL - 16} ${GW - 96})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${curl}" stroke="${INK}" stroke-width="38"/><path d="${curl}" stroke="${SHIP[0]}" stroke-width="18"/><path d="M6 2C8 -30 24 -52 18 -76" stroke="${SHIP[1]}" stroke-width="5"/><path d="M0 -6V10" stroke="${SHIP[0]}" stroke-width="18" stroke-linecap="butt"/></g>`;
  // a lantern hung from the stern
  s += `<g ${ink(6)}><path d="M${bx + HL + 2} ${GW - 150}q26 -2 28 22" fill="none"/><path d="M${bx + HL + 16} ${GW - 126}h28v36h-28Z" fill="#FFC15E"/><path d="M${bx + HL + 12} ${GW - 126}h36l-7 -10h-22ZM${bx + HL + 12} ${GW - 90}h36v8h-36Z" fill="#3A4748" stroke-width="4"/><path d="M${bx + HL + 30} ${GW - 126}v36" fill="none" stroke-width="3"/></g><circle cx="${bx + HL + 30}" cy="${GW - 108}" r="74" fill="url(#blamp)"/>`;
  // shields
  const SH = [['#A8372A', '#D8C9A2'], ['#2F4A4C', '#9CC3C6'], ['#D8C9A2', '#A8372A'], ['#2F6C7A', '#FDCD00'], ['#A8372A', '#1B1B1B']];
  [-248, -124, 0, 124, 248].forEach((d, i) => { const cx = bx + d, cy = GW + 36, r = 35, [a, b] = SH[i];
    s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${a}" ${ink(9)}/><path d="M${cx} ${cy}V${cy - r}A${r} ${r} 0 0 1 ${cx + r} ${cy}ZM${cx} ${cy}V${cy + r}A${r} ${r} 0 0 1 ${cx - r} ${cy}Z" fill="${b}" ${i % 2 ? 'opacity=".9"' : ''}/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" ${ink(9)}/><circle cx="${cx}" cy="${cy}" r="${r - 9}" fill="none" stroke="${INK}" stroke-width="3" opacity=".5"/><circle cx="${cx}" cy="${cy}" r="11" fill="#C9CFCE" ${ink(6)}/><circle cx="${cx - 3}" cy="${cy - 3}" r="3" fill="#fff"/>`; });
  lake += s;
}
lake += `<path d="M${bx - HL - 70} ${GW + 128}C${bx - 330} ${GW + 96} ${bx - 250} ${GW + 138} ${bx - 120} ${GW + 116}C${bx} ${GW + 98} ${bx + 90} ${GW + 140} ${bx + 220} ${GW + 116}C${bx + 330} ${GW + 100} ${bx + 390} ${GW + 124} ${bx + HL + 70} ${GW + 126}C${bx + 340} ${GW + 162} ${bx - 320} ${GW + 164} ${bx - HL - 70} ${GW + 128}Z" fill="#1D4A60"/>
<path d="M${bx - HL - 60} ${GW + 127}C${bx - 330} ${GW + 98} ${bx - 250} ${GW + 138} ${bx - 120} ${GW + 116}C${bx} ${GW + 98} ${bx + 90} ${GW + 140} ${bx + 220} ${GW + 116}C${bx + 330} ${GW + 100} ${bx + 390} ${GW + 122} ${bx + HL + 60} ${GW + 125}" fill="none" stroke="#9CC3C6" stroke-width="5" stroke-linecap="round"/>
<path d="M${bx - HL - 20} ${GW + 150}h90M${bx - 150} ${GW + 158}h130M${bx + 120} ${GW + 154}h110M${bx - HL - 96} ${GW + 136}h40" fill="none" stroke="#7FB0B8" stroke-width="4" stroke-linecap="round" opacity=".5"/>`;
const boatTo = lake.length;
lake += `<path d="M-20 ${WY + 96}C160 ${WY + 92} 330 ${WY + 112} 470 ${WY + 152}C560 ${WY + 180} 600 ${WY + 214} 560 ${WY + 262}L420 ${LH}H-20ZM${W + 20} ${WY + 150}C2360 ${WY + 152} 2290 ${WY + 176} 2270 ${WY + 214}C2260 ${WY + 250} 2300 ${WY + 290} 2340 ${LH}H${W + 20}Z" fill="#0A1012"/>`;
lake += pine(80, 800, 760, 320, ['#071217', '#040A0D', '#060C0E'], 10) + pine(330, 760, 480, 200, ['#091820', '#050E13', '#060C0E'], 9) + pine(-70, 900, 900, 380, ['#060E12', '#03080A', '#060C0E'], 10) + pine(2420, 850, 780, 320, ['#071217', '#040A0D', '#060C0E'], 10, { dir: -1, c: '#11262B' });
// reeds at the water's edge
for (const [x, y, n] of [[520, WY + 236, 7], [590, WY + 270, 5], [2262, WY + 226, 6], [2300, WY + 268, 5]]) for (let i = 0; i < n; i++) { const rx = x + i * 13 + rr(-4, 4), hh = rr(70, 130), lean = rr(-14, 14); lake += `<path d="M${f(rx)} ${f(y + 20)}Q${f(rx + lean * .3)} ${f(y - hh * .5)} ${f(rx + lean)} ${f(y - hh)}" fill="none" stroke="#0A1012" stroke-width="5" stroke-linecap="round"/>` + (i % 2 ? `<path d="M${f(rx + lean * .8)} ${f(y - hh * .82)}L${f(rx + lean)} ${f(y - hh - 4)}" fill="none" stroke="#1F1710" stroke-width="12" stroke-linecap="round"/>` : ''); }
lake += stone(610, WY + 300, 40, 20, ['#10191C', '#22323A', '#090D0F'], 1, 6) + stone(2236, WY + 290, 34, 18, ['#10191C', '#22323A', '#090D0F'], -1, 6);
for (let i = 0; i < 46; i++) { const L = R() < .5, x = L ? rr(-20, 500) : rr(2300, W + 20); lake += tuft(x, L ? rr(WY + 130 + x * .1, 900) : rr(WY + 180, 920), rr(.9, 1.6), '#101B1C'); }
lake += `<defs><linearGradient id="lf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090908" stop-opacity="0"/><stop offset="1" stop-color="#090908"/></linearGradient></defs><rect y="760" width="${W}" height="${LH - 760}" fill="url(#lf)"/>`;
lake += `<rect width="${W}" height="${LH}" fill="url(#left)"/>`;

// --- render -------------------------------------------------------------
// The boxes the home page moves (assets/js/camp.js has the same numbers): the patch, Beti's two arms, Bing with his stick.
const PATCH = [1080, 430, 1300, 790], BOX_L = [1690, 572, 240, 340], BOX_R = [2110, 572, 240, 340], BOX_BING = [1170, 486, 660, 730];
const camp = [[back, H], [full, H]];
await snap(out, 'camp-wide', camp, [0, 0, 2400, 1350]);
await snap(out, 'spot-wide', [[back, H], [spot, H]], [0, 0, 2400, 1350]);
await snap(out, 'spot-phone', [[back, H], [spot, H]], [1085, 0, 1250, 1350]);
await snap(out, 'camp-phone', camp, [1085, 0, 1250, 1350]);
// What the home page moves: a patch of the same picture without the pieces, then the pieces on their own.
// At rest they line up with the still, so nothing jumps when they replace it. Positions are in scene units in camp.js.
await snap(out, 'camp-patch', [[back, H], [base, H]], PATCH);   // starts above Bing's head, so the still never shows behind him when he leans
await snap(out, 'camp-beti-l', [[betiArms.l, H]], BOX_L, true);
await snap(out, 'camp-beti-r', [[betiArms.r, H]], BOX_R, true);
await snap(out, 'camp-bing', [[CLIPS + bing, H]], BOX_BING, true);
if (!want.length || want.includes('camp-flames')) fs.writeFileSync(path.join(out, 'camp-flames.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2400 1350"><g class="fire">${FLAME}${FRONT}${LOG_END}${GRASS}</g><g class="mallow">${MFLAME}</g></svg>`);
await snap(out, 'lake-wide', [[lake, LH]], [0, 0, 2400, 1000]);
await snap(out, 'lake-phone', [[lake, LH]], [1400, 0, 1000, 1000]);
// The free seat moves like the camp: a patch without the flames or Bing, then camp-bing and camp-flames on top (they line up here too).
await snap(out, 'spot-patch', [[back, H], [spotBase, H]], PATCH);
// The longship (assets/js/lake.js): the water and the hall with no ship, the ship alone, and the shore, trees and shade that
// sit in front of it. Stacked at rest they are the still. The box leaves room on the left for the ship to sail toward the hall.
const LAKE_BOX = [1240, 30, 1160, 840];
await snap(out, 'lake-patch', [[lake.slice(0, boatFrom), LH]], LAKE_BOX);
await snap(out, 'lake-boat', [[lake.slice(boatFrom, boatTo), LH]], LAKE_BOX, true);
await snap(out, 'lake-fore', [[DEFS + lake.slice(boatTo), LH]], LAKE_BOX, true);
await browser.close();
