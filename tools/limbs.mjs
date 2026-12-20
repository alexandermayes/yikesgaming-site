// Bing and Beti's arms, hands and legs, drawn for the moving puppets (puppets.mjs). An arm is drawn straight, shoulder at 0 and wrist at LEN,
// and assets/js/mascots.js bends it along a curve, so there is no joint to see. Each one is two pictures: the ink behind, then the fur.
// Where the arm folds over itself the fur hides the ink, which is what keeps the outline clean at any angle.
// A hand points along +x from its wrist at 0, 0 with the thumb up (-y). Everything comes lit from the thumb side (a) and from the other
// side (b), because the light stays where it is when an arm turns. All of it sits at OFF in the packer's box.
import { INK, f } from './scene-kit.mjs';

export const OFF = [0, 400], LEN = { bing: 200, beti: 250 };
const TONE = {
  bing: { fur: ['#4B2E18', '#C08247', '#FFB833'], skin: ['#4B2E18', '#C08247', '#FFB833'] },
  beti: { fur: ['#8DA3A3', '#FFFFFF', '#FFB833'], skin: ['#888968', '#CDC0AE', '#FFB833'] },
};
const W = 13, ARMW = 20;   // the ink, centred on the edge of a shape. An arm's is heavier than a finger's: it has to sit with the body's
let n = 0;
const path = p => 'M' + p.map(q => f(q[0]) + ' ' + f(q[1])).join('L') + 'Z';

// A finger: a round-ended tube through points [x, y, radius].
function tube(pts) {
  const P = [pts[0], ...pts, pts[pts.length - 1]], mid = [];
  for (let i = 1; i < P.length - 2; i++) for (let u = 0; u < 10; u++) mid.push([0, 1, 2].map(k => { const t = u / 10; const [a, b, c, d] = [P[i - 1][k], P[i][k], P[i + 1][k], P[i + 2][k]]; return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); }));
  mid.push(pts[pts.length - 1]);
  const dir = i => { const a = mid[Math.max(0, i - 1)], b = mid[Math.min(mid.length - 1, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); }, L = [], R = [];
  mid.forEach((m, i) => { const a = dir(i); L.push([m[0] + Math.sin(a) * m[2], m[1] - Math.cos(a) * m[2]]); R.unshift([m[0] - Math.sin(a) * m[2], m[1] + Math.cos(a) * m[2]]); });
  const cap = (m, from) => Array.from({ length: 11 }, (_, k) => [m[0] + Math.cos(from + Math.PI * (k + 1) / 12) * m[2], m[1] + Math.sin(from + Math.PI * (k + 1) / 12) * m[2]]);
  return path([...L, ...cap(mid[mid.length - 1], dir(mid.length - 1) - Math.PI / 2), ...R, ...cap(mid[0], dir(0) + Math.PI / 2)]);
}
// A soft closed shape through points.
function lump(p) { const m = p.length, at = i => p[(i + m) % m]; let d = `M${f(at(0)[0])} ${f(at(0)[1])}`; for (let i = 0; i < m; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2); d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`; } return d + 'Z'; }

// The master's three flat tones: the far side dark, the near side lit, a rim along the edge the light touches.
function tone(d, [dark, lit, rim], up, { r = 5, s = 10 } = {}) {
  const id = 'lm' + n++, lx = .22 * (up ? 1 : -1), ly = up ? -.97 : .97, far = 'M-900 -900H900V900H-900Z', move = k => `transform="translate(${f(lx * k)} ${f(ly * k)})"`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="${lit}"/><mask id="${id}d"><path d="${far}" fill="#fff"/><path d="${d}" fill="#000" ${move(s)}/></mask><g mask="url(#${id}d)"><path d="${d}" fill="${dark}"/></g>`
    + (r ? `<mask id="${id}r"><path d="${far}" fill="#fff"/><path d="${d}" fill="#000" ${move(-r)}/></mask><g mask="url(#${id}r)"><path d="${d}" fill="${rim}"/></g>` : '') + '</g>';
}
const inkOf = (d, w = W) => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
// Shapes that run into each other share one outline: all the ink first, then the colour.
const one = (list, pal, up, o) => list.map(d => inkOf(d)).join('') + list.map((d, i) => tone(d, pal, up, o?.[i] || o?.all)).join('');
const each = (list, pal, up, o) => list.map(d => one([d], pal, up, o ? { all: o } : undefined)).join('');
const crease = (d, w = 7) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

// --- hands. Four fingers and a thumb, short and fat. Sizes are for Bing; Beti's are a size up.
const SIZE = { bing: 1.2, beti: 1.45 };
const PALM = [[-8, -19], [14, -31], [44, -35], [60, -22], [63, 2], [57, 25], [40, 35], [14, 29], [-8, 20], [-16, 0]];
const folded = (x, r = 12.5) => [[27, 27.5, r - 1], [30, 10, r], [31, -8.5, r], [29, -27, r]].map(([a, y, q], i) => tube([[x - 17, y * .96, q], [x + 13 - Math.abs(i - 1.6) * 2.6, y, q]]));
// The back of a hand: a short crease across each finger where it meets the hand, at [x, y, the finger's angle].
const knuckles = list => list.map(([x, y, a]) => { const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return `<path d="M${f(x + 6 * s)} ${f(y - 6 * c)}q${f(4 * c)} ${f(6 * c - 4 * s)} 0 ${f(12 * c)}" transform="rotate(0)" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`; }).join('');
// the knuckle end of a fist from the back: four bumps across the front of the hand
const RIDGE = [[40, -36], [62, -36], [76, -30], [82, -18], [80, -6], [84, 6], [82, 18], [84, 28], [76, 37], [56, 38], [40, 32]];
const gaps = ys => ys.map(y => `<path d="M64 ${y}L80 ${y}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`).join('');
const HANDS = {
  // at ease, seen from the back: the fingers hang together and curl a little
  rest: (p, up) => one([lump(PALM)], p, up, { all: { s: 26 } }) + each([tube([[50, 25, 11], [70, 27, 11], [86, 21, 10]]), tube([[54, 10, 12], [78, 11, 12], [95, 3, 11]]), tube([[55, -7, 12.5], [80, -8, 12.5], [98, -15, 11.5]]), tube([[50, -23, 12], [72, -27, 12], [88, -34, 11]])], p, up, { r: 4, s: 9 })
    + tone(lump([[2, -18], [20, -27], [46, -29], [54, -10], [53, 12], [44, 28], [18, 24], [0, 14]]), p, up, { r: 0, s: 26 }) + each([tube([[12, -24, 14], [34, -42, 13], [54, -44, 12]])], p, up, { r: 4, s: 10 }) + tone(lump([[-6, -16], [12, -27], [26, -24], [24, -8], [4, -2]]), p, up, { r: 0, s: 14 }),
  // wide open, the palm to you
  open: (p, up, who) => one([tube([[42, 22, 14], [62, 35, 14], [76, 47, 13]]), tube([[48, 9, 14.5], [76, 17, 14.5], [95, 25, 13]]), tube([[48, -8, 14.5], [80, -10, 14.5], [101, -13, 13]]), tube([[44, -23, 14.5], [70, -37, 14.5], [88, -49, 13]]), tube([[10, -18, 17], [28, -44, 16], [38, -62, 14]]), lump(PALM)], p, up, { all: { r: 4, s: 9 }, 5: { r: 0, s: 22 } })
    + (who === 'beti' ? `<path d="M14 -20C32 -14 42 2 40 24C32 8 24 -6 6 -8Z" fill="${INK}"/>` : crease('M22 -14C36 -8 42 6 38 22')) + crease('M46 -22C52 -14 54 -8 53 0', 6),
  // fingers straight and together: a shrug, a stop, a hand over a mouth
  flat: (p, up) => each([tube([[46, 27, 11.5], [72, 27, 11.5], [90, 23, 10.5]]), tube([[50, 11, 12.5], [84, 11, 12.5], [106, 8, 11.5]]), tube([[50, -7, 12.5], [88, -8, 12.5], [112, -9, 11.5]]), tube([[48, -24, 12.5], [80, -26, 12.5], [102, -26, 11.5]])], p, up, { r: 4, s: 9 }) + one([tube([[10, -18, 15], [34, -46, 14], [52, -60, 12.5]]), lump(PALM)], p, up, { 0: { r: 4, s: 10 }, 1: { r: 0, s: 24 } })
    + tone(lump([[30, -26], [58, -27], [64, -10], [64, 12], [56, 27], [30, 24]]), p, up, { r: 0, s: 24 }) + crease('M20 -14C34 -8 40 6 36 22'),
  // a fist, in two pictures: the palm goes behind a handle, the fingers and thumb over it. The handle crosses at x 46.
  grip: (p, up) => one([lump(PALM)], p, up, { all: { r: 4, s: 24 } }),
  over: (p, up) => each(folded(52), p, up, { r: 4, s: 9 }) + each([tube([[10, -27, 14], [32, -40, 13.5], [53, -33, 12.5]])], p, up, { r: 4, s: 10 }) + tone(lump([[-4, -20], [14, -33], [26, -30], [22, -12], [2, -6]]), p, up, { r: 0, s: 16 }),
  point: (p, up) => one([lump(PALM)], p, up, { all: { s: 24 } }) + each([tube([[46, -24, 12.5], [80, -27, 12.5], [110, -27, 11.5]])], p, up, { r: 4, s: 9 }) + each(folded(50, 12).slice(0, 3), p, up, { r: 4, s: 9 }) + each([tube([[10, -23, 14], [32, -22, 13], [50, -8, 12]])], p, up, { r: 4, s: 10 }) + tone(lump([[-4, -18], [12, -32], [24, -28], [20, -12], [2, -6]]), p, up, { r: 0, s: 16 }),
  thumb: (p, up) => one([tube([[16, -22, 15], [22, -52, 14], [18, -78, 13]]), lump(PALM)], p, up, { 0: { r: 4, s: 10 }, 1: { r: 0, s: 24 } }) + each(folded(52), p, up, { r: 4, s: 9 }),
  // The same hands from the back (-k, for knuckles). Drawn as the right hand, so the thumb is still on top: mascots.js mirrors a picture
  // by which side of the hand it shows, never by where the arm points. No crease on the back: knuckles, and a thumb that lies alongside.
  'open-k': (p, up) => each([tube([[2, -14, 15], [22, -40, 14], [33, -58, 12.5]])], p, up, { r: 4, s: 10 }) + one([tube([[42, 22, 14], [62, 35, 14], [76, 47, 13]]), tube([[48, 9, 14.5], [76, 17, 14.5], [95, 25, 13]]), tube([[48, -8, 14.5], [80, -10, 14.5], [101, -13, 13]]), tube([[44, -23, 14.5], [70, -37, 14.5], [88, -49, 13]]), lump(PALM)], p, up, { all: { r: 4, s: 9 }, 4: { r: 0, s: 26 } })
    + knuckles([[52, 26, 34], [58, 12, 17], [60, -9, -4], [55, -27, -30]]),
  'flat-k': (p, up) => each([tube([[4, -20, 14], [28, -34, 13], [50, -37, 11.5]])], p, up, { r: 4, s: 10 }) + one([tube([[46, 27, 11.5], [72, 27, 11.5], [90, 23, 10.5]]), tube([[50, 11, 12.5], [84, 11, 12.5], [106, 8, 11.5]]), tube([[50, -7, 12.5], [88, -8, 12.5], [112, -9, 11.5]]), tube([[48, -24, 12.5], [80, -26, 12.5], [102, -26, 11.5]]), lump(PALM)], p, up, { all: { r: 4, s: 9 }, 4: { r: 0, s: 26 } })
    + knuckles([[56, 27, 0], [62, 11, 0], [64, -8, 0], [60, -25, 0]]),
  // A fist from the back: the back of the hand runs on to a ridge of knuckles, and the thumb lies along the top, wrapped round in front.
  'point-k': (p, up) => one([lump(PALM), lump([[40, -18], [64, -18], [78, -12], [82, 0], [80, 8], [84, 16], [82, 26], [76, 37], [56, 38], [40, 32]])], p, up, { 0: { r: 0, s: 26 }, 1: { r: 4, s: 12 } }) + gaps([4, 20]) + each([tube([[42, -22, 12.5], [80, -27, 12.5], [110, -27, 11.5]])], p, up, { r: 4, s: 9 }) + knuckles([[58, -23, 0]]),
  'fist-k': (p, up) => one([lump(PALM), lump(RIDGE)], p, up, { 0: { r: 0, s: 26 }, 1: { r: 4, s: 12 } }) + gaps([-12, 4, 20]) + each([tube([[2, -22, 13.5], [26, -34, 12.5], [52, -34, 11]])], p, up, { r: 4, s: 10 }),
  'thumb-k': (p, up) => each([tube([[16, -18, 15], [20, -52, 14], [16, -78, 13]])], p, up, { r: 4, s: 10 }) + one([lump(PALM), lump(RIDGE)], p, up, { 0: { r: 0, s: 26 }, 1: { r: 4, s: 12 } }) + gaps([-12, 4, 20]),
};
export const SHAPES = Object.keys(HANDS);

// --- arms. Half widths along the arm, then tufts of fur: [where it starts, where its point is, how far out, where it ends].
const ARM = {
  bing: { half: [[0, 46], [40, 49], [78, 50], [106, 60], [132, 61], [164, 50], [200, 39], [212, 37]], top: [[142, 92, 74, 106], [106, 64, 64, 78]], low: [[152, 98, 78, 112], [112, 74, 70, 86]], cuff: 9 },
  beti: { half: [[0, 58], [44, 59], [94, 59], [130, 71], [164, 70], [204, 57], [250, 45], [262, 43]], top: [[176, 112, 88, 132], [132, 84, 76, 98]], low: [[188, 122, 92, 140], [140, 92, 80, 106]], cuff: 18 },
};
const width = (half, x) => { for (let i = 1; i < half.length; i++) if (x <= half[i][0]) { const [a, p] = half[i - 1], [b, q] = half[i], t = Math.max(0, (x - a) / (b - a)), k = t * t * (3 - 2 * t); return p + (q - p) * k; } return half[half.length - 1][1]; };
// One side of the arm from shoulder to wrist; the tufts lie back toward the shoulder, like the master's.
function side(who, list, sign) {
  const { half } = ARM[who], end = LEN[who], out = [], cut = [...list].sort((a, b) => a[2] - b[2]).map(t => ({ lo: t[1], hi: t[0], tip: t[1], far: t[2], back: t[3] })).sort((a, b) => a.hi - b.hi); let x = 0;
  for (const t of cut) { while (x < t.back) { out.push([x, sign * width(half, x)]); x += 6; } out.push([t.back, sign * width(half, t.back) * .97], [t.tip, sign * t.far]); for (let k = 1; k <= 5; k++) { const u = k / 5, X = t.tip + (t.hi - t.tip) * u; out.push([X, sign * (t.far + (width(half, t.hi) - t.far) * u + Math.sin(Math.PI * u) * 5)]); } x = t.hi + 6; }
  for (; x <= end; x += 6) out.push([x, sign * width(half, x)]);
  return out;
}
function outline(who) {
  const T = side(who, ARM[who].top, -1), L = side(who, ARM[who].low, 1), w = width(ARM[who].half, LEN[who]), e = LEN[who], c = ARM[who].cuff, cuff = [];
  for (let i = 0; i < 4; i++) { const y = -w + 2 * w * (i + .5) / 4, b = -w + 2 * w * (i + 1) / 4; cuff.push([e + c + (i % 2 ? 6 : 0), y], ...(i < 3 ? [[e - 3, b]] : [])); }
  const cap = Array.from({ length: 13 }, (_, k) => { const a = Math.PI / 2 + Math.PI * k / 12, h = ARM[who].half[0][1]; return [Math.cos(a) * h, Math.sin(a) * h]; });
  return { all: path([...T, ...cuff, ...L.reverse(), ...cap]), top: T, low: L };
}
// The ink runs from nothing at the shoulder, so the arm grows out of the body instead of being stuck on it.
function inkArm(who) {
  const { all } = outline(who), h = ARM[who].half[0][1], id = 'ia' + n++, taper = s => `M2 ${s * h}L54 ${f(s * (width(ARM[who].half, 54) + ARMW / 2))}L54 ${s * 30}L2 ${s * 30}Z`;
  return `<clipPath id="${id}"><path d="M50 -300H500V300H50Z"/></clipPath><g clip-path="url(#${id})">${inkOf(all, ARMW)}</g><path d="${taper(-1)}${taper(1)}" fill="${INK}"/>`;
}
// The shoulder's own ink. It goes behind the body, so it only shows where the shoulder sticks out past it.
function inkCap(who) { const id = 'ic' + n++; return `<clipPath id="${id}"><path d="M-200 -300H${LEN[who] * .5}V300H-200Z"/></clipPath><g clip-path="url(#${id})">${inkOf(outline(who).all, ARMW)}</g>`; }
function furArm(who, up) {
  const { all } = outline(who), p = TONE[who].fur, e = LEN[who], mir = up ? '' : 'transform="scale(1 -1)"', id = 'fa' + n++;
  // three tones in locks of fur: dark on the far side, a rim where the light lands, and a few loose locks between
  const shade = who === 'bing'
    ? `<path d="M-60 -60L10 -40L52 -27L44 -18L96 -26L84 -10L138 -24L126 -8L170 -18L162 -6L${e + 20} -14V90H-60Z" fill="${p[0]}"/><path d="M62 12L116 20L94 24L140 33L84 30Z" fill="${p[1]}"/>`
    : `<path d="M-60 6L26 8L58 -4L50 14L98 2L90 22L142 4L132 24L186 6L176 20L${e + 24} 8V100H-60Z" fill="${p[0]}"/><path d="M34 26L84 30L64 36L112 48L52 44Z" fill="${p[1]}"/>`;
  const rim = who === 'bing' ? `<path d="M10 -90H${e + 20}V-37L${e - 20} -41L142 -52L150 -45L110 -52L114 -43L80 -46L54 -41Z" fill="${p[2]}"/>` : `<path d="M20 -100H${e - 16}V-50L178 -60L188 -54L142 -66L148 -54L104 -56L112 -48L70 -50Z" fill="${p[2]}"/>`;
  return `<clipPath id="${id}"><path d="${all}"/></clipPath><g clip-path="url(#${id})"><path d="${all}" fill="${p[1]}"/><g ${mir}>${shade}${rim}</g></g>`;
}
const set = b => `<g transform="translate(${OFF[0]} ${OFF[1]})">${b}</g>`;

// --- legs. Drawn straight like the arms: hip at 0, ankle at LEG.len, and mascots.js bends them at the knee: a thigh that swings from the hip, over a shin that curves down into the foot. +y is the side the light is on.
// A wide thigh ends in a ragged cuff of fur over a narrower shin, like the master's. The foot is the master's own (puppets.mjs).
export const LEG = {
  bing: { len: 178, thigh: [[0, 66], [44, 66], [84, 52], [106, 42]], shin: [[84, 14], [96, 25], [116, 31], [150, 29], [190, 31]], cuff: [[110, 46], [128, 24], [110, 12], [126, -14], [106, -42]], end: [[190, 31], [186, 10], [190, -10], [188, -31]] },
  beti: { len: 138, thigh: [[0, 62], [34, 62], [66, 52], [84, 44]], shin: [[62, 14], [76, 28], [94, 36], [116, 35], [140, 36]], cuff: [[84, 46], [102, 22], [92, 12], [106, -10], [84, -46]], end: [[142, 40], [134, 24], [148, 12], [138, -2], [150, -14], [136, -24], [146, -40]] },
};
function legParts(who) {
  const g = LEG[who], run = (h, a, b, sign) => { const o = []; for (let x = a; x < b; x += 5) o.push([x, sign * width(h, x)]); return o; }, cap = Array.from({ length: 13 }, (_, k) => { const a = Math.PI * 1.5 - Math.PI * k / 12, h = g.thigh[0][1]; return [Math.cos(a) * h * .5, Math.sin(a) * h]; });
  return { thigh: path([...cap, ...run(g.thigh, 0, g.cuff[0][0] - 2, 1), ...g.cuff, ...run(g.thigh, 0, g.cuff[g.cuff.length - 1][0] - 2, -1).reverse()]), shin: path([...run(g.shin, g.shin[0][0], g.end[0][0] - 2, 1), ...g.end, ...run(g.shin, g.shin[0][0], g.end[g.end.length - 1][0] - 2, -1).reverse()]) };
}
function leg(who) {
  const { thigh, shin } = legParts(who), p = TONE[who].fur, id = 'lg' + n++;
  const on = (d, i, b) => `<clipPath id="${id + i}"><path d="${d}"/></clipPath><g clip-path="url(#${id + i})">${b}</g>`, fill = c => `<path d="M-200 -200H400V200H-200Z" fill="${c}"/>`;
  const art = who === 'bing' ? {
    shin: fill(p[0]) + `<path d="M60 90H220V4L176 10L150 4L128 12L100 8L60 12Z" fill="${p[1]}"/><path d="M60 90H220V20L170 19L120 23L60 24Z" fill="${p[2]}"/>`,
    thigh: fill(p[0]) + `<path d="M-80 100H140V22L104 14L84 24L72 4L56 22L28 12L36 28L-4 22L-80 34Z" fill="${p[1]}"/><path d="M-20 110H120V36L92 40L60 54L20 58L-20 58Z" fill="${p[2]}"/>`
  } : {
    shin: fill(p[1]) + `<path d="M50 -90H170V-16L140 -10L112 2L92 -4L50 2Z" fill="${p[0]}"/><path d="M50 90H170V27L120 24L50 30Z" fill="${p[2]}"/>`,
    thigh: fill(p[1]) + `<path d="M-80 -100H120V4L92 2L76 14L58 6L44 20L20 12L-80 16Z" fill="${p[0]}"/><path d="M-20 100H120V32L78 36L50 46L10 52L-20 52Z" fill="${p[2]}"/>`
  };
  return { shin: on(shin, 's', art.shin), thigh: on(thigh, 't', art.thigh) };
}
const thick = d => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="25" stroke-linejoin="round"/>`;   // as heavy as the ink round the body
export const legs = who => { const d = legParts(who), a = leg(who); return { [who + '-shin-ink']: set(thick(d.shin)), [who + '-shin']: set(a.shin), [who + '-thigh-ink']: set(thick(d.thigh)), [who + '-thigh']: set(a.thigh) }; };
export function limbs(who) {
  const out = { [who + '-arm-cap']: set(inkCap(who)), [who + '-arm-ink']: set(inkArm(who)), [who + '-arm-a']: set(furArm(who, true)), [who + '-arm-b']: set(furArm(who, false)) };
  for (const s of SHAPES) for (const [k, up] of [['a', true], ['b', false]]) out[`${who}-${s}-${k}`] = set(`<g transform="scale(${SIZE[who]})">${HANDS[s](TONE[who].skin, up, who)}</g>`);
  return out;
}
