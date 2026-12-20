// Cuts Bing and Beti into the layers the site's moving puppets are made of (assets/js/puppet.js bends and draws them).
// Everything comes from the approved master: the heads are the master's with the face lifted off, and the brows and noses go
// back on as layers of their own. New here, in the master's ink and tones: arms and hands (limbs.mjs)
// and things to hold. The eyes and the mouths are painted live in mascots.js, apart from the master's own mouths, which are cut out whole. Nothing is made by an image generator.
//
//   node tools/puppets.mjs <outdir>
//   python tools/puppet-pack.py <outdir> assets/puppets
//
// Each layer is one PNG of the same box (BOX, in the master's units), so the packer can trim it and note where it goes. Names after <outdir>, with commas, cut only those.
import fs from 'node:fs';
import path from 'node:path';
import { INK, openMaster, img, ink, wood, browser, MASCOTS } from './scene-kit.mjs';
import { BFUR, EFUR, ESKIN, rot, CLIPS, FE, FB, stick, SIDE, shank, sole, pack, strap, lantern, staff, flag, pole, oar } from './pair.mjs';
import { limbs, legs, OFF } from './limbs.mjs';

const out = path.resolve(process.argv[2] || 'puppet-out'), only = (process.argv[3] || '').split(',').filter(Boolean);
fs.mkdirSync(out, { recursive: true });
const O = ink(13);
const { part, done } = await openMaster(MASCOTS);

// --- Bing -------------------------------------------------------------------------------------------------------------------
// A head is a stack of solid pieces that slide over each other when it turns and never bend: the skull with the fur and the beard, the
// near ear, the face, then the hair over the forehead. Each piece gets its own ink all the way round. The master only shows him turned
// to our left, so there are two of each: 'l' as drawn, and 'r', which mascots.js mirrors to turn him the other way. The light still has
// to come from our left there, so on those the lit edges go dark and the dark ones are lit.
const FURS = { dark: '#4B2E18', mid: '#C08247', lit: '#FFB833', deep: '#8A5A30' };
const inked = (ids, w = 26) => part(ids, undefined, [[ids, { style: `fill:${INK};stroke:${INK};stroke-width:${w};stroke-linejoin:round` }]]);
const paint = (ids, c, w = 0) => [ids, { style: `fill:${c}` + (w ? `;stroke:${c};stroke-width:${w};stroke-linejoin:round` : '') }];
const under = await part('158', undefined, [paint('158', FURS.dark, 30)]), shape = await part('157', undefined, [paint('157', '#fff')]);   // fur behind the face, for what a turn uncovers. It stays inside the skull's own outline
const B = {
  body: await part('141-145,245-269'), browL: await part('172,183,185'), browR: await part('184,186'), mouth: await part('187-192,212-215'),
  skull: [await part('157'), under, await part('195-202,208-210')], ear: [await inked('193', 22), await part('193,194,211')],
  face: [await inked('158'), await part('158-166,174,175')], hair: [await inked('203', 24), await part('203-207')], nose: [await part('171,173,177-179')],
  skullR: [await part('157'), under, await part('195-202,208-210', undefined, [paint('197-199,201,209', FURS.mid), paint('210,196', FURS.lit)])],
  earR: [await inked('193', 22), await part('193,194,211', undefined, [paint('211', FURS.lit)])],
  faceR: [await inked('158'), await part('158-166,174,175', undefined, [paint('161-166', FURS.deep), paint('175', FURS.lit)])],
  hairR: [await inked('203', 24), await part('203-207', undefined, [paint('205-207', FURS.mid)])], noseR: [await part('171,173,177-179', undefined, [paint('171,173', FURS.deep)])],
};
// --- Beti: the sticker edge (1) is trimmed off and the face lifted out. 19-25 and 64-72 are the feet.
const E = {
  body: await part('1-16,19-26,38-49,54-74,123-132', 1), armL: await part('76-94'), armR: await part('95-112,114'),
  browL: await part('133-135'), browR: await part('136-138'), nose: await part('115-117'), mouth: await part('27-31,50,118-122'),
  mane: await part('1-16,40-49', 1), face: await part('26,38,39'), hornL: await part('123-125,129,130'), hornR: await part('126-128,131,132'),
};
await done();


// Neither body has arms: those are drawn in limbs.mjs and can go anywhere. Where the master's arms covered the body, its side is closed
// here in the same ink and fur. Beti's head goes over her shoulders, so it is cut out again along the ink under her mane.
const BSIDE = 'M404 462C436 476 452 520 456 566C458 596 458 622 462 650';
const BFILL = `<path d="M362 440H404C436 476 452 520 456 566C458 596 458 622 462 652L430 676L388 650L369 602L362 590Z" fill="${BFUR[0]}"/><path d="${BSIDE}" fill="none" ${O}/>`;
const ESIDES = `<path d="M490 496C488 524 487 552 488 576M870 496C871 524 868 550 863 572" fill="none" ${O}/>`;
const EHEAD = 'M440 160H930V330L854 365L838 420L819 456L814 452L782 490L776 487L729 520L722 520L686 540L663 540L640 520L630 501L608 491L575 459L561 431L546 427L535 427L518 390L440 340Z';
// What her head hides: fur in its own shadow, so a turned head never shows a hole.
const ENECK = `<path d="M552 432C580 400 792 400 822 432L819 470L782 504L729 534L686 553H660L634 530L604 504L574 474L556 444Z" fill="${EFUR[0]}" stroke="${EFUR[0]}" stroke-width="44" stroke-linejoin="round"/>`;
const BODIES = `<defs><clipPath id="b-torso"><path d="M193 0H400V600L470 648H1080V1080H0V662H140L151 648L177 622L189 590L192 520L193 470Z"/></clipPath><clipPath id="b-torso-up"><path d="M193 0H400V600L470 648V683H458L452 694L420 709L400 724V1080H0V662H140L151 648L177 622L189 590L192 520L193 470Z" clip-path="url(#b-up)"/></clipPath>
<clipPath id="e-torso"><path d="M440 0H1080V418H866C872 460 872 530 862 576H1080V1080H0V576H488C487 512 494 450 506 418L500 400H440V0Z"/></clipPath>
<clipPath id="e-head"><path d="${EHEAD}"/></clipPath><clipPath id="b-paw-l"><path d="M20 828L96 800L116 818L188 818L230 850V920H20Z"/></clipPath><clipPath id="b-paw-r"><path d="M370 841H415L420 818H478L510 850V920H370Z"/></clipPath><clipPath id="e-paw-l"><path d="M440 824H493L497 812H566L568 836L600 836V910H440Z"/></clipPath><clipPath id="e-paw-r"><path d="M706 824H738L742 818H778L783 836L812 838L830 826H890V910H706Z"/></clipPath>
<mask id="e-bare"><path d="M0 0H1080V1080H0Z" fill="#fff"/><path d="${EHEAD}" fill="#000" stroke="#000" stroke-width="26"/></mask><clipPath id="e-claw"><path d="M0 0H1200V398H0Z"/></clipPath></defs>`;

const DEFS = CLIPS + BODIES;

// --- things to hold. Each is drawn about the grip (0, 0) with its handle upright, and mascots.js sets it across a fist, under the fingers.
const P9 = ink(10), up = (a, x, y, b) => `<g transform="rotate(${a}) translate(${-x} ${-y})">${b}</g>`;
const PROPS = {
  // what they carry, drawn in pair.mjs where the scenes hold it: moved to the grip and stood up straight
  stick: up(-7, 101, 495, stick.replace(/<g transform="translate\([^"]*rotate\(-58 125 612\)">/, '<g>')), staff: up(-8.5, 101, 495, lantern.split('\n<g transform')[0] + '</g>' + staff),
  oar: up(-8.1, 101, 495, oar), flag: up(0, 905, 345, flag), pole: up(0, 905, 345, pole),
  lamp: `<defs>${lantern.match(/<radialGradient[\s\S]*?<\/radialGradient>/)[0]}</defs><g ${ink(9)}>` + lantern.split('\n')[1].replace(/<g transform="translate\([^)]*\)">/, '<g>'),
  mug: `<g ${P9}><path d="M-12 -26C-2 -30 10 -24 10 0S-2 30 -12 26" fill="none" stroke-width="26"/><path d="M-12 -26C-2 -30 10 -24 10 0S-2 30 -12 26" fill="none" stroke="#9AA5A6" stroke-width="10"/><path d="M-92 -44H-16V42C-30 52 -78 52 -92 42Z" fill="#9AA5A6"/><path d="M-92 -44H-66V48C-78 47 -88 45 -92 42Z" fill="#DCE4E4" stroke="none"/><path d="M-32 -44H-16V42C-20 45 -26 47 -32 48Z" fill="#6F8384" stroke="none"/><path d="M-92 -44H-16V42C-30 52 -78 52 -92 42Z" fill="none"/><ellipse cx="-54" cy="-44" rx="38" ry="11" fill="#4B2E18"/></g>`,
  sword: `<g ${P9}><path d="M-8 -20H8V52H-8Z" fill="#8A5528"/><circle cy="62" r="13" fill="#D9A93A"/><path d="M-18 -50L-20 -218L0 -256L20 -218L18 -50Z" fill="#C0C9CB"/><path d="M0 -256L20 -218L18 -50H0Z" fill="#8C979A" stroke="none"/><path d="M-18 -50L-20 -218L0 -256L20 -218L18 -50Z" fill="none"/><path d="M0 -226V-58" fill="none" stroke-width="5"/><path d="M-46 -56C-30 -62 30 -62 46 -56L42 -36C28 -42 -28 -42 -42 -36Z" fill="#FDCD00"/></g>`,
  torch: wood([0, 110], [0, -84], 15) + `<g ${P9}><path d="M-40 -108C-58 -140 -42 -166 -40 -196C-28 -184 -22 -174 -20 -162C-16 -192 6 -208 0 -246C30 -222 38 -198 32 -172C40 -180 44 -190 44 -202C62 -174 60 -136 36 -108Z" fill="#E4561B"/><path d="M-24 -108C-36 -128 -28 -146 -26 -160C-16 -150 -12 -142 -10 -134C-8 -156 6 -166 4 -190C22 -168 22 -152 18 -138C26 -142 28 -148 30 -156C38 -136 36 -120 24 -108Z" fill="#FFC24A" stroke="none"/><path d="M-30 -118H30L24 -74H-24Z" fill="#6E411E"/><path d="M-28 -104L26 -92M-26 -90L22 -80" fill="none" stroke-width="6"/></g>`,
  // the sign says what a raid leader types when there are spots: looking for more
  sign: wood([0, 190], [0, -120], 15) + `<g transform="translate(0 -34)"><g ${P9}><path d="M-104 -206L98 -214L106 -104L-98 -96Z" fill="#C98A4A"/><path d="M-104 -206L98 -214L99 -192L-103 -184Z" fill="#E3AC69" stroke="none"/><path d="M-99 -116L105 -124L106 -104L-98 -96Z" fill="#A9682F" stroke="none"/><path d="M-104 -206L98 -214L106 -104L-98 -96Z" fill="none"/><path d="M-72 -180L-70 -130L-36 -131M-12 -182V-132M-12 -182L20 -183M-12 -158L14 -159M40 -134L38 -184L58 -150L76 -186L80 -136" fill="none" stroke-width="13"/></g><circle cx="-84" cy="-188" r="5" fill="${INK}"/><circle cx="84" cy="-196" r="5" fill="${INK}"/></g>`,
};
const PROP_AT = [300, 390], hold = b => `<g transform="translate(${PROP_AT})">${b}</g>`;
// A drop of sweat or a tear, and a flush for the cheeks.
const drop = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -22C9 -8 15 0 15 9A15 15 0 0 1 -15 9C-15 0 -9 -8 0 -22Z" fill="#8FD0EA" ${ink(7)}/><path transform="translate(${x} ${y}) scale(${s})" d="M-6 8A7 7 0 0 0 0 16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;

const layers = {
  ...Object.fromEntries(['skull', 'ear', 'face', 'hair', 'nose'].flatMap(n => [['l', B[n]], ['r', B[n + 'R']]].map(([s, all]) => ['bing-' + n + '-' + s, (n === 'skull' ? `<filter id="thin" x="0" y="0" width="1" height="1"><feMorphology operator="erode" radius="11"/></filter><mask id="in" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1080">${img(shape, '', 'filter="url(#thin)"')}</mask>` : '') + all.map(i => i === under ? `<g mask="url(#in)">${img(i)}</g>` : img(i)).join('')]))),
  'bing-brow-l': img(B.browL), 'bing-brow-r': img(B.browR), 'bing-own': img(B.mouth),
  // his own brows can only worry. These two are for when he has had enough.
  'bing-cross-l': `<path d="M196 318C212 313 230 318 246 333C247 338 243 342 238 340C224 330 210 327 197 328C192 326 192 320 196 318Z" fill="${INK}"/>`, 'bing-cross-r': `<path d="M316 303C300 301 283 309 270 326C270 331 274 335 279 332C291 321 303 315 316 313C321 310 320 304 316 303Z" fill="${INK}"/>`,
  // on the log
  'bing-sit-legs': FB.map(v => shank(...v, BFUR)).join(''),
  'bing-sit-body': `<g clip-path="url(#b-torso-up)">${img(B.body)}</g>${BFILL}<path d="${SIDE}" fill="none" ${O}/>`,
  'bing-foot-l': sole(...FB[0], BFUR), 'bing-foot-r': sole(...FB[1], BFUR),
  'bing-sweat': drop(186, 300), 'bing-tear-l': drop(216, 372, .62), 'bing-tear-r': drop(296, 362, .62),
  // on his feet: the same body, with legs that bend (limbs.mjs) and the master's own feet
  'bing-pack': pack, 'bing-strap': strap, 'bing-paw-l': img(B.body, 'b-paw-l'), 'bing-paw-r': img(B.body, 'b-paw-r'), ...legs('bing'),
  ...Object.fromEntries(['stick', 'mug', 'sword', 'torch', 'sign', 'staff', 'lamp', 'oar'].map(n => ['bing-' + n, hold(PROPS[n])])),
  // Beti
  'beti-sit-legs': FE.map(v => shank(...v, EFUR)).join(''),
  'beti-sit-body': ENECK + `<g mask="url(#e-bare)"><g clip-path="url(#e-torso)">${img(E.body, 'e-up')}</g></g>${ESIDES}` + `<path d="M724 714C722 722 720 728 717 732C712 737 698 747 683 754C672 757 664 758 656 755C642 750 630 742 618 732C612 728 606 720 600 715" fill="none" ${O}/>`,
  'beti-foot-l': sole(...FE[0], ESKIN), 'beti-foot-r': sole(...FE[1], ESKIN),
  'beti-paw-l': img(E.body, 'e-paw-l'), 'beti-paw-r': img(E.body, 'e-paw-r'), ...legs('beti'), 'beti-mane': img(E.mane, 'e-head'), 'beti-face': img(E.face), 'beti-horn-l': img(E.hornL), 'beti-horn-r': img(E.hornR), 'beti-own': img(E.mouth),
  ...Object.fromEntries(['sword', 'torch', 'sign', 'flag', 'pole'].map(n => ['beti-' + n, hold(PROPS[n])])), 'beti-mug': hold(`<g transform="scale(-1 1)">${PROPS.mug}</g>`),
  // her claws are the master's own hands, laid along +x like the rest
  'beti-claw-a': `<g transform="translate(${OFF}) rotate(90) translate(-929 -411)">${img(E.armR, 'e-claw')}</g>`, 'beti-claw-b': `<g transform="translate(${OFF}) scale(1 -1) rotate(90) translate(-440 -411)">${img(E.armL, 'e-claw')}</g>`,
  ...limbs('bing'), ...limbs('beti'),
  'beti-sweat': drop(596, 318), 'beti-tear-l': drop(632, 376, .62), 'beti-tear-r': drop(756, 374, .62),
  'beti-brow-l': img(E.browL), 'beti-brow-r': img(E.browR), 'beti-nose': img(E.nose),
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
