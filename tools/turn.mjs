// Bing's head turning, drawn. The master only shows him turned to our left. Here he is drawn once more from the front, and the drawings on the
// way there and on to the other side are worked out from the two (puppets.mjs calls turned()). mascots.js shows whichever is nearest.
//
// How an in-between is made: every flat colour in a drawing is kept as how far each point is from its edge. Both drawings are carried to where
// the step's points are (MARKS), those distances are mixed, and the nearest colour wins. So an edge moves, grows or shrinks, and every step is as
// hard-edged as the master. Nothing ever fades into anything else.
import fs from 'node:fs';

export const AX = 294, STEPS = 3;   // the middle line of his head, and how many steps it takes to face us
const C = { ink: '#050505', dark: '#4B2E18', mid: '#C08247', lit: '#FFB833', tan: '#ECB179', shade: '#4B2E1A', hole: '#FF00FF' };   // shade: the side of his face away from the light, dark on one side of the turn and half lit on the other
const DEEP = '#8A5A30', BOX = [100, 100, 390, 510];

// ---- him from the front, about his middle line (x 0). Points are across from it, and down as in the master.
const flip = d => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${-x},${y}`);
const p = (d, c, w = 0) => `<path d="${d}" fill="${c}"${w ? ` stroke="${c}" stroke-width="${w}" stroke-linejoin="round"` : ''}/>`, two = (d, c, w) => p(d, c, w) + p(flip(d), c, w);
// A shape that is the same on both sides: down his right, then back up the left.
function both(start, segs) {
  const m = q => `${-q[0]},${q[1]}`; let d = `M${start}` + segs.map(s => (s.length === 3 ? 'C' : 'L') + s.map(q => q.join(',')).join(' ')).join('');
  for (let i = segs.length - 1; i >= 0; i--) { const s = segs[i], from = i ? segs[i - 1].at(-1) : start; d += s.length === 3 ? `C${m(s[1])} ${m(s[0])} ${m(from)}` : `L${m(from)}`; }
  return d + 'Z';
}
const TOP = [[[8, 146], [17, 158], [29, 167]], [[40, 158], [53, 155], [69, 160]], [[66, 170]], [[84, 173], [99, 181], [112, 192]], [[107, 215]], [[121, 226], [131, 240], [138, 257]], [[128, 298]]];   // the hair's outline
const SIL = both([0, 130], [...TOP, [[133, 328], [133, 372], [127, 402]], [[136, 424], [139, 452], [132, 482]], [[117, 475]], [[119, 492], [117, 506], [111, 518]], [[98, 509]], [[84, 542], [56, 568], [32, 581]], [[22, 570]], [[14, 580], [7, 586], [0, 591]]]);
const RING = both([0, 262], [[[14, 262], [32, 253], [48, 240]], [[60, 250]], [[72, 246]], [[90, 262], [100, 280], [104, 296]], [[97, 298]], [[111, 314]], [[102, 336]], [[117, 350]], [[102, 362]], [[118, 376]], [[106, 410]], [[90, 414]], [[104, 434]], [[89, 436]], [[93, 451]], [[0, 490]]]);
const HOLE = both([0, 238], [[[20, 238], [44, 232], [70, 228]], [[80, 248], [82, 268], [79, 284]], [[78, 297], [72, 308], [62, 317]], [[72, 316], [79, 314], [85, 310]], [[87, 326], [82, 343], [70, 355]], [[80, 356], [86, 354], [91, 350]], [[92, 368], [87, 386], [74, 397]], [[81, 398], [86, 397], [90, 395]], [[88, 414], [80, 430], [66, 439]], [[71, 441], [75, 441], [79, 440]], [[70, 458], [40, 476], [0, 478]]]);
const HAIR = both([0, 151], [[[8, 165], [17, 176], [30, 184]], [[39, 174], [47, 170], [54, 171]], [[52, 182]], [[72, 184], [87, 191], [98, 201]], [[93, 221]], [[109, 233], [118, 246], [124, 260]], [[114, 292]], [[106, 270], [92, 246], [72, 228]], [[60, 233]], [[48, 222]], [[32, 238], [14, 247], [0, 247]]]);
const LOCKS = both([0, 151], [[[8, 165], [17, 176], [30, 184]], [[39, 174], [47, 170], [54, 171]], [[52, 182]], [[72, 184], [87, 191], [98, 201]], [[93, 221]], [[109, 233], [118, 246], [124, 260]], [[114, 290]], [[112, 262], [98, 238], [78, 222]], [[80, 208]], [[62, 198], [44, 198], [24, 206]], [[17, 216], [8, 224], [0, 229]]]);   // the lighter tops of the locks
const HAIRLIT = ['M0,151 C-8,165 -17,176 -30,184 C-22,189 -12,188 -4,182 C-2,172 0,162 0,151Z', 'M-30,184 C-39,174 -47,170 -54,171 L-52,182 C-44,181 -36,184 -30,192Z', 'M-52,182 C-72,184 -87,191 -98,201 L-93,221 C-91,210 -78,197 -48,192Z', 'M-93,221 C-109,233 -118,246 -124,260 L-114,290 C-115,264 -107,244 -89,232Z'];
const BEARD = 'M127,414 C130,436 128,454 124,466 C116,460 108,456 98,456 C106,466 110,484 104,498 C100,492 95,489 89,488 L90,498 C76,534 54,556 28,565 L23,556 C15,564 7,571 0,575 L0,503 L106,456 L108,446 L118,448 L110,424Z';
const TUFTS = 'M106,456 L10,500 C18,518 24,540 26,564 L30,564 C36,546 36,522 30,504 C38,512 46,526 48,544 C54,528 52,510 46,496 L84,476 C88,506 70,540 34,562 C70,550 96,520 98,490 C97,478 100,466 106,456Z', SIDE = 'M121,420 C130,440 128,458 124,466 C119,452 119,436 121,420Z', CHIN = 'M0,575 C-10,556 -14,530 -12,504 L0,503 L12,504 C14,530 10,556 0,575Z';
const BEARDLIT = ['M-106,456 L-98,460 C-94,494 -78,530 -30,563 C-64,554 -92,520 -98,490 C-97,478 -100,466 -106,456Z', 'M-12,504 C-14,530 -10,556 0,575 C-5,552 -7,528 -4,503Z', flip(SIDE)];
const EAR = 'M112,316 C134,298 154,316 154,344 C154,368 138,388 112,384Z', EARIN = 'M112,332 C132,322 140,334 137,346 C141,354 137,370 112,374Z', EARRIM = 'M112,316 C134,298 154,316 154,344 C154,350 153,356 151,361 C149,336 140,314 112,326Z';
const SKINLIT = 'M-130,200 H-70 C-78,244 -82,262 -80,282 C-78,268 -62,262 -48,270 C-34,280 -38,300 -52,304 C-46,307 -38,306 -32,302 C-36,318 -58,322 -80,318 C-84,326 -82,334 -76,338 C-56,334 -36,336 -34,352 C-50,344 -66,348 -76,358 C-70,364 -62,368 -52,371 L-66,376 C-60,388 -68,398 -88,398 C-88,412 -80,424 -72,430 L-62,520 H-130Z';
const SKINDARK = 'M130,200 H64 C80,240 86,262 84,280 C80,304 58,306 40,292 C42,312 62,322 80,314 C88,326 88,340 82,348 C96,354 102,364 98,376 C92,390 82,392 72,390 C84,402 82,424 72,440 C58,458 30,470 0,470 C-22,470 -44,464 -64,452 L-60,520 H130Z';
const CHEEK = 'M44,398 C50,410 50,424 40,432 C32,438 24,438 20,436 C34,430 44,416 44,398Z';
const NOSE = both([0, 356], [[[5, 351], [10, 349], [14, 350]], [[20, 352], [27, 362], [27, 367]], [[27, 370], [22, 374], [16, 376]], [[20, 368]], [[17, 363], [14, 359], [11, 358]], [[8, 358], [3, 361], [0, 364]]]), NOSTRIL = 'M8,364 L13,367.5 L9,373 L4,369.5Z';
const BROW = 'M20,295 C26,300 38,304 50,304 C44,311 24,312 20,295Z', CREASE = 'M18,340 C15,334 16,327 21,326 C26,325 27,329 24,331 C21,334 19,336 18,340Z';
const at = b => `<g transform="translate(${AX} 0)">${b}</g>`, left = b => `<clipPath id="lh"><path d="M-200,200H-36V474L-60,500H-200Z"/></clipPath><g clip-path="url(#lh)">${b}</g>`;
const ear = c => p(EAR, C.ink, 26) + p(EAR, C.mid) + p(EARIN, C.dark) + p(EARRIM, c);
const seen = b => `<clipPath id="under"><path d="M120,200H131V600H120Z"/></clipPath><clipPath id="out"><path d="M129,200H300V600H129Z"/></clipPath><path clip-path="url(#under)" d="${EAR}" fill="${C.ink}" stroke="${C.ink}" stroke-width="26"/><g clip-path="url(#out)">${b}</g>`;   // as much of an ear as shows past the fur
const FACE = `${p('M-160,180H160V560H-160Z', C.mid)}${p(SKINLIT, C.lit)}${p(SKINDARK, C.shade)}${two(CHEEK, C.tan)}${p('M-18,440 C-14,428 -4,424 4,425 C16,427 22,434 26,441 C16,434 4,434 -4,436Z', C.tan)}${p('M-4,436 C-18,434 -26,444 -22,450 C-16,456 0,454 4,448 C6,442 2,438 -4,436Z', C.lit)}`;
const within = (d, b) => `<mask id="near" maskUnits="userSpaceOnUse" x="-600" y="0" width="1600" height="1000"><path d="${d}" fill="#fff" stroke="#fff" stroke-width="40"/></mask><g mask="url(#near)">${b}</g>`;
// the same stack as his own head (heads(), below). away: the ear on the far side of the turn. s: which way he is turning, so which ear is which
const FRONT = {
  away: s => at(s === 'l' ? `<g transform="scale(-1 1)">${ear(C.lit)}</g>` : ear(C.tan)),
  skull: () => at(p(SIL, C.ink) + two(BEARD, C.dark) + p(CHIN, C.mid) + two(TUFTS, C.mid) + two(SIDE, C.mid) + BEARDLIT.map(d => p(d, C.lit)).join('') + p(RING, C.ink, 26) + p(RING, C.shade) + left(p(RING, C.lit)) + p(HOLE, C.hole)),
  near: s => at(s === 'l' ? seen(ear(C.tan)) : `<g transform="scale(-1 1)">${seen(ear(C.lit))}</g>`),
  hair: () => at(p(HAIR, C.ink, 26) + p(HAIR, C.dark) + p(LOCKS, C.mid) + HAIRLIT.map(d => p(d, C.lit)).join('')),
  skin: () => at(within(HOLE, FACE)), nose: () => at(p(NOSE, C.ink) + two(NOSTRIL, C.ink)),
  // the brow on our left as he is drawn (0) and the one on our right (1). Turning to our right they are the other way about
  brow0: s => at(s === 'l' ? p(flip(BROW), C.ink) + p(flip(CREASE), C.ink) : p(BROW, C.ink) + p(CREASE, C.ink)), brow1: s => at(s === 'l' ? p(BROW, C.ink) + p(CREASE, C.ink) : p(flip(BROW), C.ink) + p(flip(CREASE), C.ink)),
};

// ---- where each corner of the master's head goes on the front view (across from the middle line, down).
const list = s => s.trim().split(/\s*[|\n]\s*/).map(r => { const [a, b] = r.split(' ').map(q => q.split(',').map(Number)); return [a[0], a[1], AX + b[0], b[1]]; });
const OUTLINE = `306,139 0,130|295,176 29,167|355,177 69,160|351,185 66,170|402,204 112,192|393,238 107,215|427,266 138,257|417,306 128,298|166,275 -131,292|168,250 -138,257|178,215 -107,215|186,196 -112,192|228,160 -66,170|236,157 -69,160|278,143 -29,167`;
const MARKS = {
  hair: list(OUTLINE + `|287,154 0,151|280,191 30,184|339,183 54,171|333,192 52,182|385,208 98,201|378,245 93,221|413,270 124,260|200,234 -75,226|259,217 0,229|312,195 24,206|369,217 80,208|361,272 110,286|181,295 -114,290|245,246 0,247|292,223 48,222|308,235 60,233|318,230 72,228|222,243 -48,222`),
  skull: list(OUTLINE + `|412,393 127,402|424,433 137,445|419,479 132,482|407,473 117,475|400,513 111,518|389,506 98,509|352,555 62,562|303,577 32,581|296,569 22,570|283,588 0,591|262,567 -22,570|252,578 -32,581|214,553 -66,560|188,524 -98,509|181,530 -111,518|160,500 -119,497|153,459 -135,470|158,430 -137,440|166,408 -129,410
    240,258 0,262|292,237 48,240|306,248 60,250|312,244 72,246|334,284 104,296|326,287 97,298|349,304 111,314|338,331 102,336|358,344 117,350|340,356 102,362|364,367 118,376|353,404 106,410|331,407 90,414|352,429 104,434|336,429 89,436|345,446 93,451|279,488 0,490|202,249 -72,246|191,304 -97,298|182,313 -111,314|189,340 -102,336|169,355 -117,350|186,368 -102,362|174,388 -118,376|192,421 -106,410|204,418 -90,414|203,449 -104,434|211,440 -89,436|220,470 -80,455
    277,501 0,503|358,454 106,456|365,443 118,448|396,394 127,412|410,458 124,466|397,495 104,498|378,483 89,488|308,561 28,565|282,572 0,575|248,566 -28,565|195,469 -106,456|177,422 -121,420|323,491 46,496|326,536 48,544|210,498 -84,476|235,538 -48,544|245,493 -30,500
    194,290 -79,284|195,350 -88,350|222,440 -66,439|252,474 -20,476|313,456 66,439|347,393 90,395|347,350 91,350|333,276 79,284`),
  near: list(`397,312 134,306|420,346 154,344|397,384 134,384|376,330 118,318|437,346 167,344|397,299 134,294|397,397 134,397|390,352 126,350|402,364 134,366`),
  away: list(`170,292 -134,306|161,310 -154,336|168,322 -148,366|175,330 -130,384|149,308 -167,340|166,275 -134,292|166,339 -130,398|176,305 -122,340`),
  skin: list(`194,290 -79,284|195,350 -88,350|195,398 -86,398|231,462 -52,462|272,474 0,478|322,437 66,439|347,393 90,395|347,350 91,350|333,276 79,284|322,228 70,228|198,232 -70,228|213,290 -50,284|290,303 48,304|292,293 40,292|235,300 -32,302|246,346 -34,352|224,368 -52,371|210,394 -72,394|336,372 98,370|318,343 84,344|313,312 80,314|316,384 74,390|304,398 44,398|290,435 20,436|236,440 -18,440|273,440 26,441|254,440 0,436`),
  nose: list(`252,355 0,356|263,350 14,350|277,366 27,367|267,373 16,376|271,367 20,368|262,357 11,358|252,363 0,364|243,359 -11,358|237,368 -20,368|242,376 -16,376|230,369 -27,367|240,352 -14,350|247,369 -8.5,368.5|261,367 8.5,368.5`),
  brow0: list(`211,311 -50,304|226,314 -36,309|235,299 -20,295|233,308 -24,304|232,336 -22,330|239,339 -18,340|233,332 -23,326`), brow1: list(`276,292 20,295|288,305 32,309|303,297 50,304|286,299 32,302|269,334 18,340|273,326 23,327|268,328 17,331`),
};

// ---- the master's own head, the same stack in flat shapes. s: 'l' as drawn; 'r' relit, because mascots.js mirrors it and the light still comes from our left.
function heads(file, hole, s) {
  const text = fs.readFileSync(file, 'utf8'), css = Object.fromEntries([...text.matchAll(/\.(cls-\d+) \{\s*fill: ([^;]+);/g)].map(m => [m[1], m[2]]));
  const all = [...text.matchAll(/<(?:path|polygon|polyline|line|ellipse|circle|rect)\b([^>]*)\/>/g)].map(m => { const a = Object.fromEntries([...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map(q => [q[1], q[2]])); return { d: a.d, c: css[a.class] || C.ink }; });
  const TONE = { '#fdcd00': C.lit, '#fccd02': C.lit, '#4b2e18': C.dark, '#c08247': C.mid, '#ecb179': C.tan }, r = s === 'r', P = (i, c, w) => p(all[i].d, c || TONE[all[i].c.toLowerCase()] || C.ink, w), run = (ids, f = {}) => ids.map(i => P(i, f[i])).join('');
  let clips = 0; const cut = (d, b) => { const id = 'k' + clips++; return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${b}</g>`; }, rim = r ? 'M100 200H216V520H100Z' : 'M100 200H216V438L204 452H100Z';
  return {
    away: cut('M100 262H182V345H100Z', P(157) + run([202, 208, 209], r ? { 209: C.mid } : {})),
    skull: cut('M100 90H500V306H417L412 393H500V620H100V339H166V275H100Z', P(157)) + run([195, 196, 197, 198, 199, 200, 201, 210], r ? { 197: C.mid, 198: C.mid, 199: C.mid, 201: C.mid, 210: C.lit, 196: C.lit } : {}) + P(158, C.ink, 26) + P(158, r ? C.lit : C.shade) + cut(rim, P(158, r ? C.shade : C.lit)) + p(hole, C.hole),
    near: P(193, C.ink, 26) + run([193, 194, 211], r ? { 211: C.lit } : {}),
    hair: P(203, C.ink, 24) + run([203, 204, 205, 206, 207], r ? { 205: C.mid } : {}),   // turned round, the tops of the locks at the back face the light
    skin: within(hole, `<path d="M0 0H600V700H0Z" fill="${r ? C.shade : C.lit}"/><path d="M290 0H600V700H232V474Z" fill="${r ? C.lit : C.shade}"/>` + run([158, 159, 160, 161, 162, 163, 164, 165, 166, 174, 175], r ? { ...Object.fromEntries([161, 162, 163, 164, 165, 166].map(i => [i, C.shade])), 175: C.lit } : { 175: C.shade })),
    nose: run([171, 173], { 171: C.shade, 173: C.shade }) + run([177, 178, 179]), brow0: run([172], { 172: C.dark }) + run([183, 185]), brow1: run([184, 186]),
  };
}

// ---- the in-betweens
function spline(from, to) {   // carries points from → to, and everything between them along (a thin plate spline)
  const n = from.length, N = n + 3, U = (ax, ay, b) => { const d = (ax - b[0]) ** 2 + (ay - b[1]) ** 2; return d ? d * Math.log(d) / 2e4 : 0; };
  const A = Array.from({ length: N }, (_, i) => Float64Array.from({ length: N + 2 }, (_, j) => j < N ? (i < n && j < n ? U(...from[i], from[j]) + (i === j ? 0.05 : 0) : i < n ? [1, from[i][0] / 100, from[i][1] / 100][j - n] : j < n ? [1, from[j][0] / 100, from[j][1] / 100][i - n] : 0) : i < n ? to[i][j - N] - from[i][j - N] : 0));
  for (let i = 0; i < N; i++) { let k = i; for (let j = i; j < N; j++) if (Math.abs(A[j][i]) > Math.abs(A[k][i])) k = j; [A[i], A[k]] = [A[k], A[i]]; for (let j = 0; j < N; j++) if (j !== i) { const f = A[j][i] / A[i][i]; if (f) for (k = i; k < N + 2; k++) A[j][k] -= f * A[i][k]; } }
  const w = [0, 1].map(c => A.map((r, i) => r[N + c] / r[i]));
  return (x, y) => w.map((v, c) => { let s = v[n] + v[n + 1] * x / 100 + v[n + 2] * y / 100; for (let i = 0; i < n; i++) s += v[i] * U(x, y, from[i]); return (c ? y : x) + s; });
}
function reachAll(f, n, m) {   // squared distance to the nearest 0 (Felzenszwalb and Huttenlocher)
  const L = Math.max(n, m), d = new Float32Array(L), g = new Float32Array(L), v = new Int32Array(L), z = new Float32Array(L + 1);
  const line = len => { let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20; for (let q = 1; q < len; q++) { let s; do { const r = v[k]; s = (g[q] + q * q - g[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; } k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + g[v[k]]; } };
  for (let x = 0; x < n; x++) { for (let y = 0; y < m; y++) g[y] = f[y * n + x]; line(m); for (let y = 0; y < m; y++) f[y * n + x] = d[y]; }
  for (let y = 0; y < m; y++) { for (let x = 0; x < n; x++) g[x] = f[y * n + x]; line(n); for (let x = 0; x < n; x++) f[y * n + x] = d[x]; }
}
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
// A drawing → for each tone, how far every point is from its edge (inside is below 0), in units. The last one is where there is nothing.
function edges({ data, w, h }, tones, scale) {
  const lab = new Uint8Array(w * h), T = tones.map(rgb);
  for (let i = 0; i < w * h; i++) { if (data[i * 4 + 3] < 128) { lab[i] = T.length; continue; } let b = 1e9; for (let c = 0; c < T.length; c++) { const e = (T[c][0] - data[i * 4]) ** 2 + (T[c][1] - data[i * 4 + 1]) ** 2 + (T[c][2] - data[i * 4 + 2]) ** 2; if (e < b) { b = e; lab[i] = c; } } }
  return [...T, 0].map((_, c) => {
    const a = new Float32Array(w * h), b = new Float32Array(w * h); let any = 0; for (let i = 0; i < w * h; i++) { const on = lab[i] === c; any += on; a[i] = on ? 0 : 1e12; b[i] = on ? 1e12 : 0; }
    if (!any) return null; if (any === w * h) return a.fill(-FAR); reachAll(a, w, h); reachAll(b, w, h); for (let i = 0; i < w * h; i++) a[i] = Math.max(-FAR, Math.min(FAR, (Math.sqrt(a[i]) - Math.sqrt(b[i])) / scale)); return a;
  });
}
const FAR = 40, EDGED = 3.4;   // how far a distance is kept, and how wide the line along the hole's edge is
// The drawing at t (0 to 1) between two. color (tone, distances, x) says what a tone looks like there; null leaves it clear.
// Where two drawings don't quite agree a crumb of colour can be left over, a few points across. Those go to whatever is round them.
function crumbs(L, W, H, small, not) {
  const done = new Uint8Array(L.length), q = new Int32Array(L.length);
  for (let i = 0; i < L.length; i++) {
    if (done[i]) continue; let a = 0, z = 1; q[0] = i; done[i] = 1; const c = L[i];
    while (a < z) { const p = q[a++], x = p % W; for (const m of [x ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) if (m >= 0 && m < L.length && !done[m] && L[m] === c) { done[m] = 1; q[z++] = m; } }
    if (z < small) for (a = 0; a < z; a++) { const x = q[a] % W, y = Math.floor(q[a] / W); for (let v = Math.max(0, y - 1); v <= Math.min(H - 1, y + 1); v++) for (let u = Math.max(0, x - 1); u <= Math.min(W - 1, x + 1); u++) not[v * W + u] = c + 1; }
  }
}
function between(keys, marks, t, n, { scale, out, color, crumb = 0 }) {
  const P = [marks.map(m => [m[0], m[1]]), marks.map(m => [m[2], m[3]])], now = P[0].map((a, i) => [a[0] + (P[1][i][0] - a[0]) * t, a[1] + (P[1][i][1] - a[1]) * t]), mix = [1 - t, t], SUB = 3, G = 6;
  const W = Math.round(BOX[2] * out), H = Math.round(BOX[3] * out), gw = Math.ceil(BOX[2] / G) + 2, gh = Math.ceil(BOX[3] / G) + 2, w = Math.round(BOX[2] * scale), h = Math.round(BOX[3] * scale);
  const back = P.map((q, k) => { if (!mix[k]) return null; const f = spline(now, q), g = new Float32Array(gw * gh * 2); for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) g.set(f(BOX[0] + i * G, BOX[1] + j * G), (j * gw + i) * 2); return g; });
  const px = new Uint8ClampedArray(W * H * 4), D = new Float32Array(n + 1), gone = new Uint8Array(W * H), near = 1.5 / out;   // gone: how much of the hole each point is
  const seen = new Uint8Array(W * H), not = new Uint8Array(W * H);
  for (const count of crumb && t && t < 1 ? [true, false] : [false]) { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {   // count: which colour is where, to find the crumbs
    let r = 0, g = 0, b = 0, a = 0, all = SUB * SUB, open = 0;
    for (let s = -1; s < SUB * SUB; s++) {   // the middle first. Nine looks at it only when an edge is near
      const ux = (x + (s < 0 ? .5 : (s % SUB + .5) / SUB)) / out, uy = (y + (s < 0 ? .5 : (Math.floor(s / SUB) + .5) / SUB)) / out, i = Math.floor(ux / G), j = Math.floor(uy / G), fx = ux / G - i, fy = uy / G - j, o = (j * gw + i) * 2; D.fill(0);
      for (let k = 0; k < 2; k++) { if (!mix[k]) continue; const B = back[k], e = c => (B[o + c] * (1 - fx) + B[o + 2 + c] * fx) * (1 - fy) + (B[o + gw * 2 + c] * (1 - fx) + B[o + gw * 2 + 2 + c] * fx) * fy;
        const sx = Math.max(0, Math.min(w - 1.01, (e(0) - BOX[0]) * scale - .5)), sy = Math.max(0, Math.min(h - 1.01, (e(1) - BOX[1]) * scale - .5)), ix = Math.floor(sx), iy = Math.floor(sy), ax = sx - ix, ay = sy - iy, m = iy * w + ix;
        for (let c = 0; c <= n; c++) { const F = keys[k][c]; D[c] += mix[k] * (F ? (F[m] * (1 - ax) + F[m + 1] * ax) * (1 - ay) + (F[m + w] * (1 - ax) + F[m + w + 1] * ax) * ay : FAR); } }
      const no = not[y * W + x]; if (no) D[no - 1] = 1e6;
      let c = n, next = 1e9; for (let k = 0; k < n; k++) if (D[k] < D[c]) c = k; for (let k = 0; k <= n; k++) if (k !== c && D[k] < next) next = D[k];
      if (count) { seen[y * W + x] = c; break; }
      if (s < 0) { if (next - D[c] < near * 2 || Math.abs(D[6] - EDGED) < near) continue; all = 1; }
      const q = c < n ? color(c, D) : null; if (q) { r += q[0]; g += q[1]; b += q[2]; a++; } else if (c === 6) open++;
      if (all === 1) break;
    }
    if (count) continue; gone[y * W + x] = 255 * open / all; if (a) px.set([r / a, g / a, b / a, 255 * a / all], (y * W + x) * 4);
  } if (count) crumbs(seen, W, H, crumb * out * out, not); }
  return { data: px, w: W, h: H, gone };
}
function over(under, top) { const a = under.data, b = top.data; for (let i = 0; i < a.length; i += 4) { const k = b[i + 3] / 255, u = a[i + 3] / 255 * (1 - k), s = k + u; if (!s) continue; for (let c = 0; c < 3; c++) a[i + c] = (b[i + c] * k + a[i + c] * u) / s; a[i + 3] = s * 255; } return under; }

// The names mascots.js asks for: fur, skin, nose, brow0 and brow1, each with l0 (as the master drew him) to l2, then f (from the front), then r2 to
// r0 (turned the other way, kept the way round he was drawn, for mascots.js to mirror). Returns [name, picture] for one kind and one way.
export const TURN = ['fur', 'skin', 'nose', 'brow0', 'brow1'], names = (n, s) => [0, 1, 2, 3].map(i => i < STEPS ? `${n}-${s}${i}` : n === 'fur' || n === 'skin' ? s === 'l' ? `${n}-f` : null : `${n}-${s}${i}`);
export async function turned(page, file, hole, n, s, out) {
  const scale = 3, own = heads(file, hole, s), tones = [C.ink, C.dark, C.mid, C.lit, C.tan, C.shade, C.hole], N = tones.length, INKS = tones.map(rgb), way = s === 'l' ? 1 : -1;
  const draw = async (svg, turn) => { const t = await page.evaluate(async ({ svg, B, S, turn }) => { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${B.join(' ')}" width="${B[2] * S}" height="${B[3] * S}" shape-rendering="crispEdges">${turn ? `<g transform="matrix(-1 0 0 1 ${turn} 0)">${svg}</g>` : svg}</svg>`); await i.decode(); const c = new OffscreenCanvas(B[2] * S, B[3] * S), x = c.getContext('2d'); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let t = ''; for (let k = 0; k < d.length; k += 32768) t += String.fromCharCode(...d.subarray(k, k + 32768)); return btoa(t); }, { svg, B: BOX, S: scale, turn }); return { data: Buffer.from(t, 'base64'), w: BOX[2] * scale, h: BOX[3] * scale }; };
  const keys = {}; for (const l of n === 'fur' ? ['away', 'skull', 'near', 'hair'] : [n]) keys[l] = [edges(await draw(own[l]), tones, scale), edges(await draw(FRONT[l](s), s === 'r' ? 2 * AX : 0), tones, scale)];
  return names(n, s).map((name, i) => {
    if (!name) return null; const t = i / STEPS, F = rgb(C.dark), R = rgb(s === 'r' ? DEEP : C.dark), shade = F.map((v, c) => v * t + R[c] * (1 - t)), EDGE = [rgb('#E09A2C'), rgb('#6E4522')];
    const color = (c, D) => c === 6 ? null : c === 5 ? (D[6] < EDGED ? EDGE[1] : shade) : c === 3 && D[6] < EDGED ? EDGE[0] : INKS[c], step = l => between(keys[l], MARKS[l], t, N, { scale, out, color, crumb: n === 'fur' || n === 'skin' ? 45 : 0 });
    if (n !== 'fur') return [name, step(n)];
    // the fur throws a shadow on the face, down and away from the light
    const skull = step('skull'), hair = step('hair'), near = step('near'), sh = Math.round(5 * out), whole = over(over(over(step('away'), skull), near), hair), A = whole.data, W = whole.w, cast = new Uint8Array(W * whole.h), dark = rgb(C.dark);
    for (let y = sh; y < whole.h; y++) for (let x = sh; x < W - sh; x++) { const q = y * W + x; if (skull.gone[q]) cast[q] = skull.gone[q] * A[((y - sh) * W + x - sh * way) * 4 + 3] / 255 * .5; }
    for (let q = 0; q < cast.length; q++) if (cast[q]) { const k = A[q * 4 + 3] / 255, u = cast[q] / 255 * (1 - k), sum = k + u; for (let c = 0; c < 3; c++) A[q * 4 + c] = (A[q * 4 + c] * k + dark[c] * u) / sum; A[q * 4 + 3] = sum * 255; }
    return [name, whole];
  }).filter(Boolean);
}
export async function save(page, { data, w, h }, file, [x0, y0, bw, bh], out) {   // on the same page as every other layer
  const u = await page.evaluate(async ({ t, w, h, X, Y, W, H }) => { const s = atob(t), d = new Uint8ClampedArray(s.length); for (let i = 0; i < s.length; i++) d[i] = s.charCodeAt(i); const c = new OffscreenCanvas(W, H); c.getContext('2d').putImageData(new ImageData(d, w, h), X, Y); const b = new Uint8Array(await (await c.convertToBlob()).arrayBuffer()); let o = ''; for (let i = 0; i < b.length; i += 32768) o += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(o); }, { t: Buffer.from(data.buffer).toString('base64'), w, h, X: Math.round((BOX[0] - x0) * out), Y: Math.round((BOX[1] - y0) * out), W: bw * out, H: bh * out });
  fs.writeFileSync(file, Buffer.from(u, 'base64'));
}
// The same points for mascots.js, which carries the nearest drawing the rest of the way: [x, y] on the master, then on the front view.
export const FLOW = { fur: [...MARKS.hair.filter((_, i) => i < 27), ...MARKS.skull.slice(15), ...MARKS.near.slice(0, 5)], skin: MARKS.skin };
