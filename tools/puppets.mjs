// Cuts Bing and Beti into the layers the site's moving puppets are made of (assets/js/puppet.js bends and draws them).
// Everything comes from the approved master: the heads are the master's with the face lifted off, and the brows, noses, grimace and
// roar go back on as layers of their own. New here, in the master's ink and tones: eyes that can close and look about, and a few more
// mouths, after the guild's own emotes. Nothing is made by an image generator.
//
//   node tools/puppets.mjs <outdir>
//   python tools/puppet-pack.py <outdir> assets/puppets
//
// Each layer is one PNG of the same box (BOX, in the master's units), so the packer can trim it and note where it goes. Names after <outdir>, with commas, cut only those.
import fs from 'node:fs';
import path from 'node:path';
import { INK, openMaster, img, ink, wood, browser, MASCOTS } from './scene-kit.mjs';
import { BFUR, EFUR, ESKIN, rot, CLIPS, FE, FB, SHOULDERS, stick, SIDE, upper, shank, sole, pack, strap, lantern, staff, flag, pole, GRIP_CLIPS, oar } from './pair.mjs';

const out = path.resolve(process.argv[2] || 'puppet-out'), only = (process.argv[3] || '').split(',').filter(Boolean);
fs.mkdirSync(out, { recursive: true });
const O = ink(13), EDGE = { stroke: INK, 'stroke-width': 13, 'stroke-linejoin': 'round', 'paint-order': 'stroke' };
const { part, done } = await openMaster(MASCOTS);

// --- Bing -------------------------------------------------------------------------------------------------------------------
const B = {
  head: await part('157-166,174,175,193-211'), body: await part('141-145,151-156,245-269'), hand: await part('234-244,271-273'),
  all: await part('141-156,245-269'), fist: await part('221-233,270'), grip: await part('224-232', null, [['224', EDGE]]), fore: await part('146-150', null, [['146', EDGE]]),
  browL: await part('172,183,185'), browR: await part('184,186'), nose: await part('171,173,177-179'), grimace: await part('187,189-192,212-220'), chin: await part('188'),
};
// --- Beti: the sticker edge (1) is trimmed off and the face lifted out. 19-25 and 64-72 are the feet.
const E = {
  body: await part('1-18,19-26,38-49,54-74,113,123-132', 1), armL: await part('76-94'), armR: await part('95-112,114'),
  browL: await part('133-135'), browR: await part('136-138'), nose: await part('115-117'), eyeL: await part('32'), eyeR: await part('33'),
  lashL: await part('51,52,75'), lashR: await part('34,35,53'), roar: await part('27-31,50,118-122'), pupL: await part('36'), pupR: await part('37'),
};
await done();

const DEFS = CLIPS + GRIP_CLIPS + `<defs><clipPath id="p-arm"><path d="M196 440L195 520L191 590L179 624L153 650L140 662H0V400H196Z"/></clipPath><clipPath id="p-armr"><path d="M0 0H1200V1080H920V549L902 535H800V1080H0Z"/></clipPath></defs>`;
const RED = '#7E2320', TONGUE = '#D4574B', GUM = '#353E4B';
const inked = (d, fill, inner = '', w = 7) => { const id = 'm' + (inked.n = (inked.n || 0) + 1); return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="none" ${ink(w * 2)}/><path d="${d}" fill="${fill}"/><g clip-path="url(#${id})">${inner}</g>`; };
const line = (d, w = 9) => `<path d="${d}" fill="none" ${ink(w)}/>`;
// An eye: an arch on top, a shallower one below, about its own middle. puppet.js knows the same numbers and closes it with them.
export const EYES = { bing: [{ x: 222.5, y: 351, a: -3, w: 22, t: 13, b: 6.5 }, { x: 290.5, y: 341, a: -18, w: 22, t: 13, b: 7 }], beti: [{ x: 644.5, y: 353, a: 0, w: 25, t: 15, b: 15.5 }, { x: 742.5, y: 350, a: 0, w: 25, t: 15, b: 15.5 }] };
const lens = e => { const k = 4 / 3; return `M${-e.w} 0C${-e.w * .55} ${-e.t * k} ${e.w * .55} ${-e.t * k} ${e.w} 0C${e.w * .55} ${e.b * k} ${-e.w * .55} ${e.b * k} ${-e.w} 0Z`; };
const at = (e, b) => `<g transform="translate(${e.x} ${e.y}) rotate(${e.a})">${b}</g>`;
const eye = e => at(e, `<path d="${lens(e)}" fill="#fff"/><path d="M${-e.w} 0C${-e.w * .55} ${e.b * 4 / 3} ${e.w * .55} ${e.b * 4 / 3} ${e.w} 0C${e.w * .5} ${e.b * .5} ${-e.w * .5} ${e.b * .5} ${-e.w} 0Z" fill="#C0C1C4"/>`);
const lash = e => at(e, `<path d="M${-e.w - 2} 1.5C${-e.w * .55} ${-e.t * 4 / 3} ${e.w * .55} ${-e.t * 4 / 3} ${e.w + 1} 0" fill="none" ${ink(6.5)}/>`);
const pupil = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="9.2" ry="8.8" fill="${INK}"/><ellipse cx="${x + 2}" cy="${y - 1}" rx="4.6" ry="3.8" fill="#fff"/>`;

// The mouths. Each sits about the same middle so one can turn into another: Bing 257, 402, Beti 694, 400.
const tilt = (cx, cy, a, b) => `<g transform="rotate(${a} ${cx} ${cy})">${b}</g>`;
const M = {
  // a big lopsided grin, teeth in one row
  'bing-smile': tilt(257, 404, -6, inked('M220 394C238 402 280 402 296 391C297 414 281 429 258 429C235 429 222 414 220 394Z', '#fff', `<path d="M210 414C236 428 284 426 306 406V440H210Z" fill="#C0C1C4"/>` + line('M222 411C242 419 276 418 294 407', 3.5) + line('M239 396V426M257 398V430M275 396V426', 3.5)) + line('M210 389C213 393 217 396 222 397M305 384C303 389 299 393 294 394', 7)),
  // caught out: a tall round O
  'bing-gasp': tilt(257, 402, -6, inked('M257 380C273 380 279 393 278 407C277 423 269 433 257 433C245 433 237 423 236 407C235 393 241 380 257 380Z', RED, `<path d="M238 436C238 414 276 414 276 436Z" fill="${TONGUE}"/><path d="M236 378H278V389C266 393 248 393 236 389Z" fill="#fff"/>`)),
  // blowing: lips pushed out
  'bing-blow': tilt(257, 402, -6, `<ellipse cx="257" cy="403" rx="15" ry="14" fill="#AB6C39" ${ink(8)}/><ellipse cx="257" cy="403" rx="5.5" ry="6" fill="${INK}"/>` + line('M231 396C227 401 227 407 231 411M283 396C287 401 287 407 283 411', 5)),
  // keeping it together
  'bing-flat': tilt(257, 402, -5, line('M224 407C233 396 243 396 251 403S270 411 278 402 291 397 293 399', 9)),
  // let down: the corners drop and the lower lip pushes up
  'bing-frown': tilt(257, 402, -6, line('M226 412C236 397 248 392 258 392S281 397 291 411', 9) + line('M246 415C253 419 262 419 269 415', 5)),
  // the full scream
  'bing-yell': tilt(257, 402, -6, inked('M257 376C284 376 299 385 298 400C297 428 281 448 257 448C233 448 217 428 216 400C215 385 230 376 257 376Z', RED, `<path d="M222 452C224 420 290 420 292 452Z" fill="${TONGUE}"/><path d="M212 372H302V391C282 399 232 399 212 391Z" fill="#fff"/><path d="M226 436C238 445 276 445 288 436V456H226Z" fill="#fff"/>` + line('M238 378V396M257 378V398M276 378V396', 3.5))),
  // half a smile, up on one side
  'bing-smirk': tilt(257, 402, -6, line('M228 406C246 413 272 411 290 392', 9) + line('M287 385C292 388 296 392 297 397', 6)),
  // talking: open, relaxed
  'bing-ah': tilt(257, 402, -6, inked('M228 392C244 387 271 387 286 392C288 411 275 424 257 424C239 424 226 411 228 392Z', RED, `<path d="M238 428C241 410 273 410 276 428Z" fill="${TONGUE}"/><path d="M222 384H292V397C276 402 238 402 222 397Z" fill="#fff"/>`)),
  // talking: F and V, top teeth on the lip
  'bing-fv': tilt(257, 402, -6, inked('M232 394C248 390 267 390 282 394C281 405 272 410 257 410C242 410 233 405 232 394Z', '#fff', line('M248 390V410M266 390V410', 3.5)) + line('M241 420C251 424 263 424 273 420', 5)),
  // a proper laugh: wide open, all teeth and tongue
  'bing-ha': tilt(257, 402, -6, inked('M213 387C240 396 276 396 301 385C303 418 284 441 257 441C230 441 213 419 213 387Z', RED, `<path d="M226 446C230 415 286 415 290 446Z" fill="${TONGUE}"/><path d="M206 376H308V396C282 407 234 407 206 398Z" fill="#fff"/>` + line('M236 388V404M257 390V406M279 388V403', 3.5)) + line('M204 382C207 387 211 390 216 391M309 377C307 383 303 387 298 388', 7)),
  // sulking: lips shut and pushed up
  'bing-pout': tilt(257, 402, -6, line('M238 406C246 397 268 397 276 406', 9) + line('M236 396C232 400 231 405 233 410M278 396C282 400 283 405 281 410M248 416C254 419 261 419 267 416', 5)),
  // pleased with themself: shut, with both fangs out
  'beti-grin': inked('M660 386C680 395 709 395 728 386C727 409 713 420 694 420C675 420 661 409 660 386Z', '#fff', `<path d="M655 408C680 420 710 420 733 408V430H655Z" fill="#C0C1C4"/>` + line('M662 404C682 411 706 411 726 404', 3.5) + line('M674 390L676 417M687 393V420M701 393V420M714 390L712 417', 3.5), 6) + line('M652 382C654 385 657 388 661 389M736 382C734 385 731 388 727 389', 6),
  'beti-o': inked('M694 381C706 381 712 390 712 401C712 413 705 421 694 421C683 421 676 413 676 401C676 390 682 381 694 381Z', GUM, `<path d="M676 379H712V388C704 391 684 391 676 388Z" fill="#fff"/>`),
  // a crooked smirk with one tooth over the lip
  'beti-frown': line('M664 412C674 397 684 393 695 393S716 397 725 411', 8) + line('M684 416C691 420 699 420 706 416', 5),
  'beti-flat': line('M666 402C682 398 706 398 722 402', 8) + `<path d="M706 400L711 415L718 401Z" fill="#fff" ${ink(4)}/>`,
  'beti-ah': inked('M670 390C684 386 706 386 719 390C721 408 710 420 694 420C678 420 668 408 670 390Z', GUM, `<path d="M680 424C683 408 706 408 709 424Z" fill="${TONGUE}"/><path d="M664 382H726V394C708 399 682 399 664 394Z" fill="#fff"/><path d="M676 393L681 404L687 394ZM702 394L708 404L713 393Z" fill="#fff"/>`, 6),
  'beti-fv': inked('M672 393C686 389 703 389 717 393C716 403 708 408 694 408C680 408 673 403 672 393Z', '#fff', line('M686 389V408M702 389V408', 3.5), 6) + line('M682 417C690 420 699 420 706 417', 5),
  // the big laugh
  'beti-ha': inked('M652 383C678 392 711 392 736 383C738 415 719 435 694 435C669 435 650 415 652 383Z', GUM, `<path d="M666 440C670 412 718 412 722 440Z" fill="${TONGUE}"/><path d="M646 374H742V391C716 400 672 400 646 391Z" fill="#fff"/><path d="M664 394L671 410L679 396ZM709 396L717 410L724 394Z" fill="#fff"/>`, 6) + line('M644 379C647 383 650 386 655 387M744 379C741 383 738 386 733 387', 6),
  // tongue out
  'beti-tongue': `<path d="M678 402C676 424 682 438 695 438C708 438 714 424 711 400Z" fill="${TONGUE}" ${ink(8)}/>` + line('M695 408V424', 4) + line('M660 392C676 408 712 408 730 388', 8) + line('M653 387C655 391 658 394 662 395M737 382C735 387 732 390 728 391', 6),
  'beti-pout': line('M678 405C685 397 703 397 711 405', 8) + line('M676 396C672 400 671 404 673 409M713 396C717 400 718 404 716 409M686 414C691 417 698 417 703 414', 5),
  'beti-smirk': line('M664 401C682 410 710 405 728 389', 8) + `<path d="M703 406L708 424L718 400Z" fill="#fff" ${ink(4)}/>` + line('M664 401C682 410 710 405 728 389', 8),
};

// Beti can let the arms down, so each shoulder is closed off with ink and a few tufts of fur. With the claws up the arms hide all of it.
const CAP = 'M494 417L471 405C452 409 437 424 433 446L423 455L431 468C426 486 427 504 433 518L424 531L440 537C452 549 470 557 486 557';
const cap = fur => `<path d="${CAP}L505 530L505 430Z" fill="${fur}"/><path d="${CAP}" fill="none" ${ink(20)}/>`;
const CAPS = cap(EFUR[1]) + `<path d="M470 416C455 421 446 433 443 448L452 446C456 434 464 427 474 425Z" fill="${EFUR[2]}"/><g transform="matrix(-1 0 0 1 1373 0)">${cap(EFUR[0])}</g><path d="M888 557C877 563 864 568 850 571" fill="none" ${ink(20)}/>`;   // the master draws that last line as part of her arm (clipped off it below)

// --- things to hold. Each is drawn about the grip (0, 0) with its handle upright, then set in a fist: Bing's and Beti's are below.
const P9 = ink(10);
const PROPS = {
  stick,   // already drawn in his fist
  mug: `<g ${P9}><path d="M-12 -26C-2 -30 10 -24 10 0S-2 30 -12 26" fill="none" stroke-width="26"/><path d="M-12 -26C-2 -30 10 -24 10 0S-2 30 -12 26" fill="none" stroke="#9AA5A6" stroke-width="10"/><path d="M-92 -44H-16V42C-30 52 -78 52 -92 42Z" fill="#9AA5A6"/><path d="M-92 -44H-66V48C-78 47 -88 45 -92 42Z" fill="#DCE4E4" stroke="none"/><path d="M-32 -44H-16V42C-20 45 -26 47 -32 48Z" fill="#6F8384" stroke="none"/><path d="M-92 -44H-16V42C-30 52 -78 52 -92 42Z" fill="none"/><ellipse cx="-54" cy="-44" rx="38" ry="11" fill="#4B2E18"/></g>`,
  sword: `<g ${P9}><path d="M-8 -20H8V52H-8Z" fill="#8A5528"/><circle cy="62" r="13" fill="#D9A93A"/><path d="M-18 -50L-20 -218L0 -256L20 -218L18 -50Z" fill="#C0C9CB"/><path d="M0 -256L20 -218L18 -50H0Z" fill="#8C979A" stroke="none"/><path d="M-18 -50L-20 -218L0 -256L20 -218L18 -50Z" fill="none"/><path d="M0 -226V-58" fill="none" stroke-width="5"/><path d="M-46 -56C-30 -62 30 -62 46 -56L42 -36C28 -42 -28 -42 -42 -36Z" fill="#FDCD00"/></g>`,
  torch: wood([0, 110], [0, -84], 15) + `<g ${P9}><path d="M-40 -108C-58 -140 -42 -166 -40 -196C-28 -184 -22 -174 -20 -162C-16 -192 6 -208 0 -246C30 -222 38 -198 32 -172C40 -180 44 -190 44 -202C62 -174 60 -136 36 -108Z" fill="#E4561B"/><path d="M-24 -108C-36 -128 -28 -146 -26 -160C-16 -150 -12 -142 -10 -134C-8 -156 6 -166 4 -190C22 -168 22 -152 18 -138C26 -142 28 -148 30 -156C38 -136 36 -120 24 -108Z" fill="#FFC24A" stroke="none"/><path d="M-30 -118H30L24 -74H-24Z" fill="#6E411E"/><path d="M-28 -104L26 -92M-26 -90L22 -80" fill="none" stroke-width="6"/></g>`,
  // the sign says what a raid leader types when there are spots: looking for more
  sign: wood([0, 190], [0, -120], 15) + `<g transform="translate(0 -34)"><g ${P9}><path d="M-104 -206L98 -214L106 -104L-98 -96Z" fill="#C98A4A"/><path d="M-104 -206L98 -214L99 -192L-103 -184Z" fill="#E3AC69" stroke="none"/><path d="M-99 -116L105 -124L106 -104L-98 -96Z" fill="#A9682F" stroke="none"/><path d="M-104 -206L98 -214L106 -104L-98 -96Z" fill="none"/><path d="M-72 -180L-70 -130L-36 -131M-12 -182V-132M-12 -182L20 -183M-12 -158L14 -159M40 -134L38 -184L58 -150L76 -186L80 -136" fill="none" stroke-width="13"/></g><circle cx="-84" cy="-188" r="5" fill="${INK}"/><circle cx="84" cy="-196" r="5" fill="${INK}"/></g>`,
};
const FIST = { bing: b => `<g transform="${rot}"><g transform="translate(101 495) rotate(7)">${b}</g></g>`, beti: b => `<g transform="translate(905 345)">${b}</g>` };
const held = who => Object.fromEntries(Object.entries(PROPS).filter(([n]) => who === 'bing' || n !== 'stick').map(([n, b]) => [`${who}-${n}`, n === 'stick' ? b : FIST[who](n === 'mug' && who === 'beti' ? `<g transform="translate(-50 -8) scale(-1 1)">${b}</g>` : b)]));
// A drop of sweat or a tear, and a flush for the cheeks.
const drop = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -22C9 -8 15 0 15 9A15 15 0 0 1 -15 9C-15 0 -9 -8 0 -22Z" fill="#8FD0EA" ${ink(7)}/><path transform="translate(${x} ${y}) scale(${s})" d="M-6 8A7 7 0 0 0 0 16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;

const layers = {
  'bing-head': img(B.head),
  'bing-eye-l': eye(EYES.bing[0]), 'bing-eye-r': eye(EYES.bing[1]), 'bing-lash-l': lash(EYES.bing[0]), 'bing-lash-r': lash(EYES.bing[1]),
  'bing-pupil-l': pupil(233, 349.5), 'bing-pupil-r': pupil(300.5, 337.5),
  'bing-brow-l': img(B.browL), 'bing-brow-r': img(B.browR), 'bing-nose': img(B.nose), 'bing-grimace': img(B.grimace) + img(B.chin),
  ...M,
  // his own brows can only worry. These two are for when he has had enough.
  'bing-cross-l': `<path d="M196 318C212 313 230 318 246 333C247 338 243 342 238 340C224 330 210 327 197 328C192 326 192 320 196 318Z" fill="${INK}"/>`, 'bing-cross-r': `<path d="M316 303C300 301 283 309 270 326C270 331 274 335 279 332C291 321 303 315 316 313C321 310 320 304 316 303Z" fill="${INK}"/>`,
  'bing-hand': img(B.hand),
  // on the log
  'bing-sit-legs': FB.map(v => shank(...v, BFUR)).join(''),
  'bing-sit-body': `<g clip-path="url(#b-up)">${img(B.body, 'b-noarm')}</g><path d="${SIDE}" fill="none" ${O}/>`,
  'bing-foot-l': sole(...FB[0], BFUR), 'bing-foot-r': sole(...FB[1], BFUR),
  'bing-upper': upper, 'bing-fist': `<g transform="${rot}">${img(B.fore)}${img(B.fist)}</g>`, 'bing-fingers': `<g transform="${rot}">${img(B.grip)}</g>`, ...held('bing'),
  'bing-sweat': drop(186, 300), 'bing-tear-l': drop(216, 372, .62), 'bing-tear-r': drop(296, 362, .62),
  // on his feet
  'bing-pack': pack, 'bing-body': img(B.body, 'b-noarm') + `<path d="${SIDE}" fill="none" ${O}/>`, 'bing-strap': strap,
  'bing-staff': img(B.all, 'p-arm') + img(B.fist) + lantern.split('\n<g transform')[0] + '</g>' + staff + img(B.grip),
  'bing-lamp': `<defs>${lantern.match(/<radialGradient[\s\S]*?<\/radialGradient>/)[0]}</defs><g ${ink(9)}><g transform` + lantern.split('\n<g transform')[1],
  'bing-oar': img(B.all, 'p-arm') + img(B.fist) + oar, 'bing-grip': img(B.grip),
  // Beti
  'beti-sit-legs': FE.map(v => shank(...v, EFUR)).join(''),
  'beti-sit-body': img(E.body, 'e-up') + SHOULDERS + CAPS + `<path d="M724 714C722 722 720 728 717 732C712 737 698 747 683 754C672 757 664 758 656 755C642 750 630 742 618 732C612 728 606 720 600 715" fill="none" ${O}/>`,
  'beti-foot-l': sole(...FE[0], ESKIN), 'beti-foot-r': sole(...FE[1], ESKIN),
  'beti-body': img(E.body) + SHOULDERS + CAPS, 'beti-arm-l': img(E.armL), 'beti-arm-r': img(E.armR, 'p-armr'),
  'beti-pole': img(E.armR) + pole + img(E.armR, 'w-fingers') + img(E.armR, 'w-thumb') + `<path d="M876 374C888 382 902 388 918 387" fill="none" ${ink(8)}/>`, 'beti-flag': flag,
  'beti-fingers': img(E.armR, 'w-fingers') + img(E.armR, 'w-thumb') + `<path d="M876 374C888 382 902 388 918 387" fill="none" ${ink(8)}/>`, ...held('beti'), 'beti-sweat': drop(596, 318), 'beti-tear-l': drop(632, 376, .62), 'beti-tear-r': drop(756, 374, .62),
  'beti-eye-l': img(E.eyeL), 'beti-eye-r': img(E.eyeR), 'beti-lash-l': img(E.lashL), 'beti-lash-r': img(E.lashR), 'beti-pupil-l': img(E.pupL), 'beti-pupil-r': img(E.pupR),
  'beti-brow-l': img(E.browL), 'beti-brow-r': img(E.browR), 'beti-nose': img(E.nose), 'beti-roar': img(E.roar),
};
const BOX = [-320, -20, 1480, 960], SCALE = 1.5;
for (const [name, s] of Object.entries(layers)) if (!only.length || only.includes(name)) {
  const page = await browser.newPage({ viewport: { width: BOX[2], height: BOX[3] }, deviceScaleFactor: SCALE });
  await page.setContent(`<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" viewBox="${BOX.join(' ')}" width="${BOX[2]}" height="${BOX[3]}" style="display:block">${DEFS}${s}</svg>`);
  await page.evaluate(() => Promise.all([...document.querySelectorAll('image')].map(i => { const p = new Image(); p.src = i.getAttribute('href'); return p.decode(); })));
  await page.screenshot({ path: path.join(out, name + '.png'), omitBackground: true });
  await page.close();
}
fs.writeFileSync(path.join(out, 'layers.json'), JSON.stringify({ box: BOX, scale: SCALE, names: Object.keys(layers) }));
await browser.close();
