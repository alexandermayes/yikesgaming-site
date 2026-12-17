// Draws the Big Yikes scenes: the home camp and the Yikesheim lake. Original vector art, flat shapes, no gradients on objects.
// Bing and Beti are posed here with Zev's OK (Dec 16, 2026): heads, hands, fur and feet come straight from the approved master,
// and only the pose, the seat and the firelight are new. The master itself is never changed. It is private, so it is read from
// the brand repo, not kept here. The logo, the icons and the wordmark still use the approved files as they are.
//
//   node tools/camp-scene.mjs <outdir>
//
// Needs Playwright (borrowed from ../raid/node_modules). Writes PNGs. assets/scenes/README.md has the crops and how they were encoded.
import fs from 'node:fs';
import path from 'node:path';
import { W, H, INK, R, rr, f, P, openMaster, img, fir, forest, ridge, tent, tuft, wrap, shot as snap, browser, reseed, MASCOTS } from './scene-kit.mjs';

const out = path.resolve(process.argv[2] || 'scene-out');
fs.mkdirSync(out, { recursive: true });
const { part, done } = await openMaster(MASCOTS);
const BETI = await part('1-75,113-138', 1), ARM_L = await part('76-94'), ARM_R = await part('95-112,114');
const BING = await part('141-145,151-218,219,220,234-246'), BING_ALL = await part('141-273'), FIST = await part('221-233,270');
await done();

// --- back layer ---------------------------------------------------------
let back = `<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090908"/><stop offset=".07" stop-color="#0B131F"/><stop offset=".24" stop-color="#143049"/><stop offset=".4" stop-color="#1F5272"/><stop offset=".52" stop-color="#3B7D96"/><stop offset=".6" stop-color="#83AEA8"/><stop offset=".67" stop-color="#E3B67E"/><stop offset="1" stop-color="#E3B67E"/></linearGradient>
<radialGradient id="left" cx="0" cy=".46" r=".62" gradientTransform="scale(1 1)"><stop offset="0" stop-color="#090908" stop-opacity=".8"/><stop offset=".55" stop-color="#090908" stop-opacity=".46"/><stop offset="1" stop-color="#090908" stop-opacity="0"/></radialGradient>
<linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FB3BC" stop-opacity="0"/><stop offset=".55" stop-color="#8FB3BC" stop-opacity=".34"/><stop offset="1" stop-color="#8FB3BC" stop-opacity="0"/></linearGradient>
</defs><rect width="${W}" height="${H}" fill="url(#sky)"/>`;
// stars, few, only high up
for (let i = 0; i < 46; i++) { const y = rr(60, 430), s = rr(1.1, 2.6); back += `<circle cx="${f(rr(0, W))}" cy="${f(y)}" r="${f(s)}" fill="#DCE9EC" opacity="${f(rr(.25, .8) * (1 - y / 560))}"/>`; }
// mountains: one big broken peak behind the pair
const peak = (c, w, h, p = 1.1) => x => { const d = Math.abs(x - c) / w; return d < 1 ? h * Math.pow(1 - d, p) : 0; };
back += ridge(700, 26, 46, '#3D7185', 940, x => Math.max(peak(1560, 560, 330)(x), peak(2180, 420, 210)(x), peak(820, 520, 190)(x), peak(260, 420, 130)(x)));
back += `<path d="M1562 352L1500 432L1522 428L1508 470L1546 446L1556 500L1584 452L1612 486L1616 440L1652 462L1634 428L1660 430Z" fill="#B7CFCB"/>`;
back += ridge(770, 22, 34, '#27566B', 960, x => Math.max(peak(1980, 520, 120)(x), peak(1120, 560, 110)(x), peak(300, 560, 130)(x)));
back += `<rect y="640" width="${W}" height="230" fill="url(#mist)"/>`;
back += forest(64, -40, W + 40, 900, 14, 120, 230, '#1A4153');
back += `<rect y="740" width="${W}" height="190" fill="url(#mist)" opacity=".8"/>`;
back += forest(40, -60, W + 60, 935, 14, 220, 390, '#12303F', x => x > 1330 && x < 2010 && R() < .72);
back += `<rect width="${W}" height="${H}" fill="url(#left)"/>`;

// --- front layer --------------------------------------------------------
let fr = `<defs>
<radialGradient id="pool"><stop offset="0" stop-color="#FFB347" stop-opacity=".95"/><stop offset=".28" stop-color="#E8792B" stop-opacity=".62"/><stop offset=".62" stop-color="#8A3F1C" stop-opacity=".3"/><stop offset="1" stop-color="#3A1E12" stop-opacity="0"/></radialGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#FFB347" stop-opacity=".5"/><stop offset=".45" stop-color="#F27B2C" stop-opacity=".16"/><stop offset="1" stop-color="#F27B2C" stop-opacity="0"/></radialGradient>
<linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#173038"/><stop offset=".4" stop-color="#10201F"/><stop offset="1" stop-color="#0B0D0C"/></linearGradient>
<linearGradient id="foot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090908" stop-opacity="0"/><stop offset="1" stop-color="#090908"/></linearGradient>
</defs>`;
const FX = 1205, FY = 1092; // fire
// ground
{ const pts = [[-20, H + 20]]; for (let x = -20; x <= W + 40; x += 40) pts.push([x, 918 - 22 * Math.sin((x - 300) / 420) + rr(-4, 4)]); pts.push([W + 40, H + 20]); fr += `<path d="${P(pts)}" fill="url(#ground)"/>`; }
const blob = (cx, cy, rx, ry, c) => { const n = 44, pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = rr(.965, 1.035); pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } return `<path d="${P(pts)}" fill="${c}"/>`; };
const POOL = blob(FX + 130, FY + 34, 900, 186, '#1D2A24') + blob(FX + 110, FY + 34, 690, 146, '#3A2A1A') + blob(FX + 80, FY + 34, 480, 106, '#653A1B') + blob(FX + 40, FY + 34, 290, 68, '#A35A23') + blob(FX + 14, FY + 34, 178, 42, '#E39139');
fr += '@@POOL@@';
// tents, small and far; each one lit from inside
fr += tent(860, 936, .58, true) + tent(1110, 926, .6, true) + tent(1330, 920, .62, true) + tent(1440, 936, .8, false);
// mid trees that frame the clearing
fr += fir(1010, 962, 600, 236, '#0A1C25', 11, { dir: 1, c: '#1C3C46' });
fr += fir(2130, 985, 760, 300, '#0A1920', 12, { dir: -1, c: '#1B3136' });
fr += fir(2300, 1010, 900, 360, '#071318', 12, { dir: -1, c: '#142629' });
fr += fir(60, 990, 760, 320, '#071217', 12) + fir(300, 975, 520, 210, '#091820', 10) + fir(-60, 1040, 980, 400, '#060E12', 12) + fir(520, 960, 330, 140, '#0A1B23', 9);
// big tent, far right, behind the table
fr += `<g stroke="${INK}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">
<path d="M2084 1030L2262 640L2520 1040Z" fill="#23454C"/><path d="M2084 1030L2262 640L2322 1034Z" fill="#4A7873"/><path d="M2176 1032L2260 708L2286 1034Z" fill="#0B1417"/>
<path d="M2084 1030L2262 640L2120 1030Z" fill="#E0A055" stroke="none" opacity=".75"/><path d="M2084 1030L2262 640L2520 1040" fill="none"/><path d="M2262 640L2250 486" fill="none" stroke-width="13"/>
<path d="M2250 490c44 -28 70 22 124 -8l-20 44 30 28c-50 28 -84 -18 -130 8Z" fill="#FDCD00"/></g>
<path d="M2258 548c42 -22 74 18 118 -4l7 8c-50 26 -82 -18 -126 6Z" fill="#B88F00"/>`;

// tally post: one scratch per pull
{
  const X = 884, Y = 880; let t = '';
  t += `<g transform="rotate(-4 ${X + 120} ${Y + 80})" stroke="${INK}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"><path d="M${X + 98} ${Y + 120}l6 118 34 2 2-122Z" fill="#4A2F1B"/><path d="M${X + 122} ${Y + 120}l-2 119 18 1 2-122Z" fill="#8A5528" stroke="none"/>
  <path d="M${X - 6} ${Y - 10}L${X + 238} ${Y - 22}L${X + 252} ${Y + 4}L${X + 240} ${Y + 62}L${X + 246} ${Y + 70}L${X + 236} ${Y + 138}L${X - 2} ${Y + 144}L${X - 14} ${Y + 112}L${X - 2} ${Y + 66}Z" fill="#7B4A24"/>
  <path d="M${X + 4} ${Y + 128}L${X + 70} ${Y + 70}L${X + 232} ${Y + 66}L${X + 244} ${Y + 72}L${X + 236} ${Y + 138}L${X - 2} ${Y + 144}Z" fill="#A9682F" stroke="none"/><path d="M${X + 168} ${Y + 58}L${X + 234} ${Y - 18}L${X + 250} ${Y + 4}L${X + 238} ${Y + 56}Z" fill="#A9682F" stroke="none"/><path d="M${X - 6} ${Y - 10}L${X + 238} ${Y - 22}L${X + 252} ${Y + 4}L${X + 240} ${Y + 62}L${X + 246} ${Y + 70}L${X + 236} ${Y + 138}L${X - 2} ${Y + 144}L${X - 14} ${Y + 112}L${X - 2} ${Y + 66}Z" fill="none"/>
  <path d="M${X} ${Y + 64}l238 -4" fill="none" stroke-width="5"/></g>`;
  let g = `<g transform="rotate(-4 ${X + 120} ${Y + 80})" stroke="#F3E3C2" stroke-width="6" stroke-linecap="round" fill="none">`;
  const grp = (x, y, n) => { let s = ''; for (let i = 0; i < Math.min(n, 4); i++) s += `<path d="M${f(x + i * 11 + rr(-1.5, 1.5))} ${f(y + rr(-2, 2))}l${f(rr(-3, 2))} 36"/>`; if (n === 5) s += `<path d="M${x - 8} ${y + 28}l52 -20"/>`; return s; };
  g += grp(X + 16, Y + 10, 5) + grp(X + 78, Y + 8, 5) + grp(X + 140, Y + 5, 5) + grp(X + 198, Y + 3, 4) + grp(X + 14, Y + 84, 5) + grp(X + 76, Y + 82, 5) + grp(X + 138, Y + 80, 2);
  fr += t + g + '</g>';
}
// fire: ring, logs, flame
fr += `<ellipse cx="${FX}" cy="${FY - 60}" rx="420" ry="330" fill="url(#glow)"/>`;
{ let s = `<g stroke="${INK}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round">`;
  const st = (x, y, w, h, a, b) => `<path d="M${x - w} ${y + h * .3}q${-w * .02} ${-h * 1.1} ${w * .7} ${-h * 1.2}q${w} ${-h * .1} ${w * 1.25} ${h * .9}q${w * .1} ${h * .9} ${-w * .5} ${h}l${-w * 1.1} 0q${-w * .4} ${-h * .1} ${-w * .35} ${-h * .7}Z" fill="${a}"/><path d="M${x - w * .5} ${y - h * .5}q${w * .5} ${-h * .4} ${w} 0" fill="none" stroke="${b}" stroke-width="6"/>`;
  s += st(FX - 70, FY - 8, 34, 22, '#2F3A3C', '#F2A24A') + st(FX + 62, FY - 10, 34, 22, '#2F3A3C', '#F2A24A') + st(FX, FY - 20, 32, 20, '#2A3335', '#F2A24A');
  s += `<path d="M${FX - 96} ${FY + 18}l150 -62 16 24 -150 66Z" fill="#5A331A"/><path d="M${FX + 96} ${FY + 18}l-150 -62 -16 24 150 66Z" fill="#7A4622"/></g>`;
  const FLAME = `<g transform="translate(${FX} ${FY - 4}) scale(.9)"><path class="f1" d="M-78 12C-128 -44 -104 -104 -112 -172C-84 -150 -66 -128 -62 -98C-58 -168 -16 -206 -34 -300C30 -262 60 -208 46 -140C66 -158 76 -186 70 -224C118 -172 130 -82 84 12C40 34 -40 34 -78 12Z" fill="#D9481A" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
  <path class="f2" d="M-58 14C-92 -26 -82 -66 -84 -100C-66 -86 -54 -70 -48 -44C-44 -110 -8 -138 -14 -212C28 -172 40 -128 28 -78C44 -90 54 -108 56 -134C86 -92 88 -30 60 14C28 28 -32 28 -58 14Z" fill="#FB8E1E"/>
  <path class="f3" d="M-34 16C-54 -10 -46 -34 -46 -52C-34 -44 -28 -36 -24 -22C-20 -66 4 -84 2 -124C26 -96 32 -66 20 -32C30 -38 36 -46 40 -60C54 -30 50 -6 34 16C16 24 -20 24 -34 16Z" fill="#FFDF7E"/>
</g>`;
  s += '@@FLAME@@'; globalThis.FLAME = FLAME;
  const FRONT = `<g stroke="${INK}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round">` + st(FX - 112, FY + 26, 38, 26, '#3A4748', '#FFC36B') + st(FX - 44, FY + 46, 42, 27, '#465455', '#FFD58C') + st(FX + 40, FY + 48, 40, 26, '#465455', '#FFD58C') + st(FX + 114, FY + 28, 38, 26, '#3A4748', '#FFC36B') + '</g>';
  globalThis.FRONT = FRONT; fr += s + FRONT; }

// the pair, on the log
const K = .86, BX = 1326, EX = 1418, OY = 350, SIT = 74;  // scale, Bing x, Beti x, ground, how far sitting drops them
const O = `stroke="${INK}" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"`;
const CLIPS = `<defs>
<clipPath id="c-beti"><path d="M300 100H1080V690L860 712 838 742 800 726 770 748 700 724 640 744 585 716 540 728 500 700 300 690Z"/></clipPath>
<clipPath id="c-beti-fl"><path d="M440 778H600V930H440Z"/></clipPath><clipPath id="c-beti-fr"><path d="M690 786H900V930H690Z"/></clipPath>
<clipPath id="c-bing"><path d="M100 100H560V700L470 712 452 740 400 722 362 742 300 716 240 738 205 712 168 720 176 600 190 560 186 486 160 452 150 420 100 410Z"/></clipPath>
<clipPath id="c-bing-fl"><path d="M30 792H222V930H30Z"/></clipPath><clipPath id="c-bing-fr"><path d="M378 786H540V930H378Z"/></clipPath>
<linearGradient id="dusk" x1="0" y1="0" x2="1" y2="0"><stop offset=".2" stop-color="#0E2A3C" stop-opacity="0"/><stop offset="1" stop-color="#0E2A3C" stop-opacity=".5"/></linearGradient></defs>`;
// sitting legs: a thigh coming forward over a foot from the master
const thigh = (x, y, w, base, lit, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -w : w} ${w})"><path d="M-64 -30C-30 -62 38 -62 66 -26C84 0 82 38 62 58L50 46 38 72 20 54 2 78 -16 56 -36 70 -46 46 -64 50C-84 26 -84 -8 -64 -30Z" fill="${base}" ${O}/><path d="${flip ? 'M60 -20C76 2 74 30 60 46L50 34 42 50C50 24 50 -4 34 -34C44 -32 54 -28 60 -20Z' : 'M-58 -24C-30 -50 14 -52 40 -34C6 -32 -22 -14 -30 16L-40 8 -46 34 -60 38C-74 18 -74 -6 -58 -24Z'}" fill="${lit}"/></g>`;
const log = `<g ${O}><path d="M1400 1012C1382 1014 1372 1034 1374 1056C1376 1078 1390 1092 1406 1090L2196 1072C2216 1070 2228 1052 2226 1030C2224 1008 2210 996 2194 996Z" fill="#4A2E18"/><path d="M1402 1012C1420 1010 1432 1030 1433 1050C1434 1072 1424 1090 1406 1090C1388 1090 1375 1074 1374 1054C1373 1032 1384 1014 1402 1012Z" fill="#D79A5B"/><path d="M1402 1032C1411 1032 1415 1042 1415 1052" fill="none" stroke-width="5"/></g><path d="M1440 1022L2180 1005L2180 1014L1442 1034Z" fill="#7B4A24"/>`;
const at = (x, y, b, clip = '') => `<g transform="translate(${x} ${y}) scale(${K})">${b}</g>`;
const beti = at(EX, OY, `<g transform="translate(-46 40)">${img(BETI, 'c-beti-fl')}</g><g transform="translate(30 36)">${img(BETI, 'c-beti-fr')}</g><g transform="translate(0 ${SIT})">${img(BETI, 'c-beti')}<path d="M520 716L540 728 585 716 640 744 700 724 770 748 800 726 838 742 856 716" fill="none" ${O}/></g>` + thigh(508, 800, 1.06, '#FFFFFF', '#FFB833') + thigh(836, 800, 1.1, '#8DA3A3', '#B9C8C8', true));
const betiArms = { l: at(EX, OY, `<g transform="translate(0 ${SIT})">${img(ARM_L)}</g>`), r: at(EX, OY, `<g transform="translate(0 ${SIT})">${img(ARM_R)}</g>`) };
const bingLow = at(BX, OY, `<g transform="translate(-4 34)">${img(BING_ALL, 'c-bing-fl')}</g><g transform="translate(26 34)">${img(BING_ALL, 'c-bing-fr')}</g>`);
const bingUp = at(BX, OY, `<g transform="translate(0 ${SIT})">${img(BING, 'c-bing')}</g>` + thigh(176, 806, 1.0, '#4B2E18', '#C08247') + thigh(424, 806, 1.0, '#4B2E18', '#8A5A30', true));
// the arm that holds the stick, with the master's fist on the end
const stick = at(BX, OY, `<path d="M112 676L-14 470" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M112 676L-14 470" fill="none" stroke="#A9682F" stroke-width="8" stroke-linecap="round"/>`);
const arm = at(BX, OY, `<path d="M232 566C196 540 158 552 138 588C120 618 108 640 78 652L58 668 72 682 56 704 84 708 92 728 122 722C176 712 214 684 240 640Z" fill="#4B2E18" ${O}/><path d="M204 566C176 562 158 576 146 598C130 628 112 648 84 660L74 669 86 678 76 692 94 696C100 670 130 654 152 632C172 612 190 596 204 566Z" fill="#C08247"/><path d="M150 594C134 624 116 644 88 656" fill="none" stroke="#FFB833" stroke-width="8" stroke-linecap="round"/><g transform="translate(86 664) rotate(-64) scale(1.02) translate(-128 -512)">${img(FIST)}</g>`);
const mallow = at(BX, OY, `<g transform="translate(-20 456) rotate(-30)"><path d="M-27 -22C-27 -32 27 -32 27 -22V22C27 32 -27 32 -27 22Z" fill="#F4EBDD" ${O}/><path d="M-21 -20C-21 -27 21 -27 21 -20V4L12 -6 4 10 -6 -4 -14 12 -21 2Z" fill="#2A1A12"/><path d="M8 24l6 -10 7 6v2c0 4 -6 5 -13 5Z" fill="#8A5528"/></g>`);
const MFLAME = at(BX, OY, `<g transform="translate(-22 440)"><path d="M-36 8C-56 -22 -38 -48 -38 -78C-26 -66 -20 -56 -18 -44C-14 -74 6 -90 0 -128C28 -104 36 -80 30 -54C38 -62 42 -72 42 -84C60 -56 58 -18 34 8C14 -4 -16 -4 -36 8Z" fill="#E4561B" ${O}/><path d="M-24 0C-36 -18 -26 -36 -26 -52C-16 -42 -12 -34 -10 -24C-8 -46 6 -56 4 -80C20 -60 22 -42 16 -26C24 -30 28 -38 30 -46C38 -26 36 -10 24 0C10 -8 -10 -8 -24 0Z" fill="#FFC24A"/></g>`);
fr += CLIPS + `<path d="M1400 1100C1560 1064 1960 1060 2230 1074L2420 1104C2300 1142 1640 1154 1400 1100Z" fill="#14100C"/>` + log;
fr += '@@BETI@@' + '@@ARMS@@' + '@@BING@@';
const bing = bingLow + bingUp + stick + mallow, bingCut = bing + arm;

// table, right foreground
fr += '<g transform="translate(150 62)">';
fr += `<g stroke="${INK}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">
<path d="M2058 1116l22 150 34 0 -10 -150Z" fill="#6B3E1D"/><path d="M2330 1110l14 160 34 0 -4 -164Z" fill="#3B2414"/><path d="M2092 1180l250 -6 2 26 -248 4Z" fill="#4A2C17"/>
<path d="M2030 1094l96 -98 330 -8 0 118 -420 12Z" fill="#9A6130"/><path d="M2030 1094l-2 26 428 -10 0 -26Z" fill="#5B3519"/>
<path d="M2062 1062l394 -10M2094 1028l362 -10" fill="none" stroke-width="5"/></g>`;
// map: paper, drawn over the edge. Abstract marks only.
fr += `<g stroke="${INK}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"><path d="M2092 1082l70 -76 190 -6 26 72 -12 8 6 70 -60 -8 -54 12 -60 -10 -48 8 -2 -66Z" fill="#E9D7AE"/><path d="M2054 1084l310 -8 8 70 -60 -8 -54 12 -60 -10 -62 10 -2 -58Z" fill="#C9AE7C" stroke="none" opacity="0"/><path d="M2108 1086l258 -6 6 70 -60 -8 -54 12 -60 -10 -86 14Z" fill="#BFA06A"/></g>
<g fill="none" stroke="#5B3A1C" stroke-width="5" stroke-linecap="round"><ellipse cx="2240" cy="1040" rx="66" ry="24"/><path d="M2150 1064c20 -26 44 -32 62 -28" stroke-dasharray="10 10"/><path d="M2318 1062l22 -14M2320 1048l20 14" stroke="#B3261E" stroke-width="7"/></g>
<g stroke="${INK}" stroke-width="4"><ellipse cx="2222" cy="1034" rx="11" ry="7" fill="#FDCD00"/><ellipse cx="2258" cy="1048" rx="11" ry="7" fill="#3E8FB0"/><ellipse cx="2240" cy="1026" rx="9" ry="6" fill="#C9372C"/></g>`;
// mug
fr += `<g stroke="${INK}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"><path d="M2150 962c-34 -6 -44 44 -2 48" fill="none" stroke-width="20"/><path d="M2150 962c-34 -6 -44 44 -2 48" fill="none" stroke="#8C979A" stroke-width="7"/><path d="M2142 936l8 84c10 12 50 12 62 -2l6 -84Z" fill="#7F8A8D"/><path d="M2142 936l8 84c6 6 14 8 22 8l-8 -92Z" fill="#E8EEEE" stroke="none"/><ellipse cx="2180" cy="936" rx="38" ry="12" fill="#3A2415"/></g>
<path d="M2172 912c-14 -20 14 -30 0 -54M2194 908c-12 -16 12 -26 2 -44" fill="none" stroke="#DCE9EC" stroke-width="6" stroke-linecap="round" opacity=".5"/>`;

fr += '</g>';

// grass: dark tufts over feet and along the front edge, so things sit in the ground
for (const [x, y, s] of [[1540, 1150, .9], [1600, 1156, .8], [1690, 1138, 1], [1790, 1146, 1], [1960, 1142, 1], [2110, 1140, 1.1]]) fr += tuft(x, y, s, '#2B1D12') + tuft(x + 14, y + 10, s * .9, '#17110C');
for (let i = 0; i < 120; i++) { const x = rr(-20, W + 20), y = rr(1215, 1330); if (y < 1250 && x > 820 && x < 1160) continue; fr += tuft(x, y, rr(.9, 1.7), y > 1270 ? '#0B0E0D' : '#131C19'); }
for (let i = 0; i < 40; i++) { const x = rr(-20, 1000), y = rr(960, 1100); if (x > 830) continue; fr += tuft(x, y, rr(.5, .9), '#132226'); }
fr += `<rect y="1210" width="${W}" height="${H - 1210}" fill="url(#foot)"/>`;

fr = fr.replace('@@POOL@@', POOL);
// The closing scene: the same camp with the other half of the log free.
const spot = fr.replace('@@FLAME@@', FLAME).replace('@@BETI@@', '').replace('@@ARMS@@', '').replace('@@BING@@', bing + MFLAME + arm);
// ...and the same scene with no flames and no Bing, so camp.js can lay the moving fire and Bing over it.
const spotBase = fr.replace('@@FLAME@@', '').replace('@@BETI@@', '').replace('@@ARMS@@', '').replace('@@BING@@', '');
fr = fr.replace('@@BETI@@', beti);
const full = fr.replace('@@FLAME@@', FLAME).replace('@@ARMS@@', betiArms.l + betiArms.r).replace('@@BING@@', bing + MFLAME + arm);
const base = fr.replace('@@FLAME@@', '').replace('@@ARMS@@', '').replace('@@BING@@', '');

// --- the lake: Yikesheim ------------------------------------------------
reseed(23);
const LH = 1000, WY = 640; // water line
let lake = back.slice(0, back.indexOf('<rect y="640"'));
lake += `<rect y="470" width="${W}" height="${WY - 470}" fill="url(#mist)"/>`;
{ let far = forest(90, -40, W + 40, WY + 4, 5, 60, 130, '#1D4557') + forest(30, -60, 900, WY + 8, 6, 130, 250, '#12303F') + forest(26, 1500, W + 60, WY + 8, 6, 120, 240, '#12303F'); lake += far; }
lake += `<defs><linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B7588"/><stop offset=".3" stop-color="#1D4A60"/><stop offset="1" stop-color="#090908"/></linearGradient></defs><rect y="${WY}" width="${W}" height="${LH - WY}" fill="url(#water)"/>`;
for (let i = 0; i < 70; i++) { const y = rr(WY + 10, 900), w = rr(30, 190) * (1 + (y - WY) / 260); lake += `<path d="M${f(rr(-40, W))} ${f(y)}h${f(w)}" stroke="${R() < .3 ? '#7FB0B8' : '#12303F'}" stroke-width="${f(1.5 + (y - WY) / 90)}" opacity="${f(rr(.25, .6))}" stroke-linecap="round"/>`; }
// light from the hall on the water
for (let i = 0; i < 13; i++) { const y = WY + 34 + i * 15, w = 150 - i * 6 + rr(-26, 26); lake += `<path d="M${f(1420 - w / 2 + rr(-12, 12))} ${f(y)}h${f(w)}" stroke="${i < 5 ? '#F0A04B' : '#B8662B'}" stroke-width="7" stroke-linecap="round" opacity="${f(.95 - i * .06)}"/>`; }
// point of land, hall, pier, boat
lake += '<g transform="translate(-210 0)">';
lake += `<path d="M1020 ${WY + 22}C1130 ${WY - 34} 1260 ${WY - 46} 1420 ${WY - 46}C1620 ${WY - 46} 1830 ${WY - 30} 1960 ${WY + 24}C1760 ${WY + 40} 1240 ${WY + 42} 1020 ${WY + 22}Z" fill="#0F2226"/>`;
lake += fir(1130, WY - 10, 300, 124, '#0A1C25', 10) + fir(1735, WY - 14, 330, 136, '#0A1C25', 10);
lake += `<g stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">
<path d="M1250 ${WY - 34}V${WY - 112}H1640V${WY - 34}Z" fill="#5B3519"/>
<path d="M1212 ${WY - 104}L1290 ${WY - 222}Q1450 ${WY - 246} 1610 ${WY - 222}L1682 ${WY - 104}Q1450 ${WY - 122} 1212 ${WY - 104}Z" fill="#2F4A4C"/>
<path d="M1240 ${WY - 146}Q1450 ${WY - 166} 1656 ${WY - 146}M1264 ${WY - 186}Q1450 ${WY - 206} 1634 ${WY - 186}" fill="none" stroke-width="4"/>
<path d="M1290 ${WY - 222}l-26 -44M1290 ${WY - 222}l16 -46M1610 ${WY - 222}l-16 -46M1610 ${WY - 222}l28 -44" fill="none" stroke="#8A5528" stroke-width="10"/>
<path d="M1386 ${WY - 34}V${WY - 94}Q1420 ${WY - 122} 1454 ${WY - 94}V${WY - 34}Z" fill="#FFC15E"/>
<path d="M1290 ${WY - 88}h44v28h-44ZM1516 ${WY - 88}h44v28h-44ZM1584 ${WY - 88}h36v28h-36Z" fill="#E88D35" stroke-width="5"/>
<path d="M1396 ${WY - 26}L1372 ${WY + 92}H1468L1444 ${WY - 26}Z" fill="#7B4A24"/><path d="M1390 ${WY + 4}h60M1384 ${WY + 32}h72M1378 ${WY + 60}h84M1374 ${WY + 92}v34M1466 ${WY + 92}v34" fill="none" stroke-width="5"/>
</g>`;
lake += '</g>';
// the longship, with the pair in it
const bx = 1912, by = WY + 74, GW = by - 40; // middle of the hull, and its rail
const LK = .66, seat = (cx, unit) => cx - unit * LK, LY = GW + 22 - 700 * LK;
const put = (x, b) => `<g transform="translate(${x} ${LY}) scale(${LK})">${b}</g>`;
const boatFrom = lake.length;   // lake.js rocks the longship: the water behind it, the ship, and what stands in front of it are cut apart below
lake += CLIPS.replace('</defs>', '<clipPath id="c-up"><path d="M0 0H1080V706H0Z"/></clipPath></defs>');
lake += `<g stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"><path d="M${bx} ${by}V96" fill="none" stroke-width="22"/><path d="M${bx} ${by}V96" fill="none" stroke="#7B4A24" stroke-width="10"/>
<path d="M${bx - 250} 138Q${bx} 112 ${bx + 250} 138Q${bx + 292} 270 ${bx + 238} 392Q${bx} 352 ${bx - 238} 392Q${bx - 292} 270 ${bx - 250} 138Z" fill="#D8C9A2" stroke-width="11"/>
<path d="M${bx - 168} 128Q${bx - 196} 260 ${bx - 160} 376L${bx - 92} 367Q${bx - 116} 256 ${bx - 98} 122ZM${bx + 168} 128Q${bx + 196} 260 ${bx + 160} 376L${bx + 92} 367Q${bx + 116} 256 ${bx + 98} 122Z" fill="#A8372A" stroke="none"/>
<path d="M${bx - 262} 134Q${bx} 108 ${bx + 262} 134" fill="none" stroke-width="20"/><path d="M${bx - 262} 134Q${bx} 108 ${bx + 262} 134" fill="none" stroke="#8A5528" stroke-width="8"/></g>`;
lake += put(seat(bx + 118, 690), img(BETI, 'c-up') + img(ARM_L) + img(ARM_R)) + put(seat(bx - 128, 300), img(BING_ALL, 'c-up'));
lake += `<g stroke="${INK}" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"><path d="M${bx - 318} ${GW - 86}C${bx - 346} ${GW - 118} ${bx - 388} ${GW - 96} ${bx - 376} ${GW - 58}C${bx - 366} ${GW + 34} ${bx - 300} ${GW + 118} ${bx - 196} ${GW + 122}H${bx + 196}C${bx + 300} ${GW + 118} ${bx + 366} ${GW + 34} ${bx + 376} ${GW - 58}C${bx + 388} ${GW - 96} ${bx + 346} ${GW - 118} ${bx + 318} ${GW - 86}C${bx + 330} ${GW - 44} ${bx + 296} ${GW} ${bx + 206} ${GW + 8}H${bx - 206}C${bx - 296} ${GW} ${bx - 330} ${GW - 44} ${bx - 318} ${GW - 86}Z" fill="#6B3E1D"/>
<path d="M${bx - 322} ${GW + 40}Q${bx} ${GW + 62} ${bx + 322} ${GW + 40}M${bx - 276} ${GW + 82}Q${bx} ${GW + 98} ${bx + 276} ${GW + 82}" fill="none" stroke-width="5"/>
<path d="M${bx - 206} ${GW + 8}H${bx + 206}" fill="none" stroke="#B5733A" stroke-width="8"/>
${[-190, -64, 62, 188].map((d, i) => `<circle cx="${bx + d}" cy="${GW + 34}" r="35" fill="${i % 2 ? '#2F4A4C' : '#A8372A'}" stroke-width="9"/><circle cx="${bx + d}" cy="${GW + 34}" r="10" fill="#C9CFCE" stroke-width="6"/>`).join('')}</g>
<path d="M${bx - 420} ${GW + 128}C${bx - 300} ${GW + 96} ${bx - 250} ${GW + 138} ${bx - 120} ${GW + 116}C${bx} ${GW + 98} ${bx + 90} ${GW + 140} ${bx + 220} ${GW + 116}C${bx + 310} ${GW + 100} ${bx + 360} ${GW + 124} ${bx + 430} ${GW + 126}C${bx + 330} ${GW + 160} ${bx - 300} ${GW + 162} ${bx - 420} ${GW + 128}Z" fill="#1D4A60"/>
<path d="M${bx - 410} ${GW + 127}C${bx - 300} ${GW + 98} ${bx - 250} ${GW + 138} ${bx - 120} ${GW + 116}C${bx} ${GW + 98} ${bx + 90} ${GW + 140} ${bx + 220} ${GW + 116}C${bx + 310} ${GW + 100} ${bx + 360} ${GW + 122} ${bx + 420} ${GW + 125}" fill="none" stroke="#9CC3C6" stroke-width="5" stroke-linecap="round"/>`;
const boatTo = lake.length;
lake += `<path d="M-20 ${WY + 96}C160 ${WY + 92} 330 ${WY + 112} 470 ${WY + 152}C560 ${WY + 180} 600 ${WY + 214} 560 ${WY + 262}L420 ${LH}H-20ZM${W + 20} ${WY + 150}C2360 ${WY + 152} 2290 ${WY + 176} 2270 ${WY + 214}C2260 ${WY + 250} 2300 ${WY + 290} 2340 ${LH}H${W + 20}Z" fill="#0A1012"/>`;
lake += fir(80, 800, 760, 320, '#071217', 12) + fir(330, 760, 480, 200, '#091820', 10) + fir(-70, 900, 900, 380, '#060E12', 12) + fir(2420, 850, 780, 320, '#071217', 12, { dir: -1, c: '#11262B' });
for (let i = 0; i < 46; i++) { const L = R() < .5, x = L ? rr(-20, 500) : rr(2300, W + 20); lake += tuft(x, L ? rr(WY + 130 + x * .1, 900) : rr(WY + 180, 920), rr(.9, 1.6), '#101B1C'); }
lake += `<defs><linearGradient id="lf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090908" stop-opacity="0"/><stop offset="1" stop-color="#090908"/></linearGradient></defs><rect y="760" width="${W}" height="${LH - 760}" fill="url(#lf)"/>`;
lake += `<rect width="${W}" height="${LH}" fill="url(#left)"/>`;

// --- render -------------------------------------------------------------
const camp = [[back, H], [full, H]];
await snap(out, 'camp-wide', camp, [0, 0, 2400, 1350]);
await snap(out, 'spot-wide', [[back, H], [spot, H]], [0, 0, 2400, 1350]);
await snap(out, 'spot-phone', [[back, H], [spot, H]], [1085, 0, 1250, 1350]);
await snap(out, 'camp-phone', camp, [1085, 0, 1250, 1350]);
// What the home page moves (assets/js/camp.js): a patch of the same picture without the pieces, then the pieces on their own.
// At rest they line up with the still, so nothing jumps when they replace it. Positions are in scene units in camp.js.
await snap(out, 'camp-patch', [[back, H], [base, H]], [1080, 440, 1300, 710]);   // starts above Bing's head, so the still never shows behind him when he leans
await snap(out, 'camp-beti-l', [[betiArms.l, H]], [1680, 590, 240, 340], true);
await snap(out, 'camp-beti-r', [[betiArms.r, H]], [2110, 590, 240, 340], true);
await snap(out, 'camp-bing', [[CLIPS + bingCut, H]], [1250, 520, 560, 620], true);
fs.writeFileSync(path.join(out, 'camp-flames.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2400 1350"><g class="fire">${FLAME}${FRONT}</g><g class="mallow">${MFLAME}</g></svg>`);
await snap(out, 'lake-wide', [[lake, LH]], [0, 0, 2400, 1000]);
await snap(out, 'lake-phone', [[lake, LH]], [1400, 0, 1000, 1000]);
// The free seat moves like the camp: a patch without the flames or Bing, then camp-bing and camp-flames on top (they line up here too).
await snap(out, 'spot-patch', [[back, H], [spotBase, H]], [1080, 440, 1300, 710]);
// The longship (assets/js/lake.js): the water and the hall with no ship, the ship alone, and the shore, trees and shade that
// sit in front of it. Stacked at rest they are the still. The box leaves room on the left for the ship to sail toward the hall.
const DEFS = back.slice(0, back.indexOf('</defs>') + 7), LAKE_BOX = [1240, 80, 1160, 790];
await snap(out, 'lake-patch', [[lake.slice(0, boatFrom), LH]], LAKE_BOX);
await snap(out, 'lake-boat', [[lake.slice(boatFrom, boatTo), LH]], LAKE_BOX, true);
await snap(out, 'lake-fore', [[DEFS + lake.slice(boatTo), LH]], LAKE_BOX, true);
await browser.close();
