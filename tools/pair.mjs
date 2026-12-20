// Bing and Beti's own parts and props: how they sit, their legs and soles, and everything they hold. Drawn in the master's units
// (1080 square) and shared by the scene drawings (camp-scene.mjs, climb-scene.mjs) and the moving puppets (puppets.mjs).
import { INK, f, ink, wood, along } from './scene-kit.mjs';

const O = ink(13);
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
// the stick runs across his palm, out past the little finger, with the marshmallow near the far end
const S0 = [89, 592], S1 = [136, 208], MW = [132, 248];
const MALLOW = `<path d="M-25 -27C-25 -37 25 -37 25 -27V27C25 37 -25 37 -25 27Z" fill="#F6EEDF" ${ink(11)}/>`;
const stick = `<g transform="${rot}">${wood(S0, S1, 11, ['#A9682F', '#D9944A', '#6E411E'], 12)}<path d="M134 226L136 208" fill="none" stroke="#2A1A12" stroke-width="11" stroke-linecap="round"/>
<g transform="translate(${MW[0]} ${MW[1]}) rotate(7)">${MALLOW}<path d="M-25 -27C-25 -37 25 -37 25 -27V-6L15 -14 6 -2 -5 -13 -14 0 -25 -10Z" fill="#2A1A12"/><path d="M-25 -10L-14 0 -5 -13 6 -2 15 -14 25 -6V4L15 -5 6 8 -5 -3 -14 10 -25 0Z" fill="#D9944A"/><path d="M-13 14v12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M-25 -27C-25 -37 25 -37 25 -27V27C25 37 -25 37 -25 27Z" fill="none" ${ink(11)}/></g></g>`;
// His roasting arm: the master's forearm and fist turn about the elbow, and a drawn upper arm joins the elbow to the shoulder under his
// mane. SIDE is the edge of his body where the master's arm used to cover it.
const SIDE = 'M193 470L192 520L189 590L177 622L151 648L140 662', UP = 'M197 494C178 489 154 506 145 540C139 562 141 602 150 646H197Z';
const upper = `<clipPath id="b-ua"><path d="${UP}"/></clipPath><path d="${UP}" fill="${BFUR[0]}"/><g clip-path="url(#b-ua)"><path d="${UP}" fill="${BFUR[2]}"/><path d="${UP}" fill="${BFUR[1]}" transform="translate(7 3)"/><path d="${UP}" fill="${BFUR[0]}" transform="translate(19 9)"/></g><path d="${UP}" fill="none" ${O}/>`;
const TIP = (([x, y]) => [BX + K * x, OYB + K * y])(armPt([134, 222]));   // where the marshmallow burns, in scene units
const MFLAME = `<g transform="translate(${f(TIP[0])} ${f(TIP[1])}) scale(${K})"><path d="M-36 8C-56 -22 -38 -48 -38 -78C-26 -66 -20 -56 -18 -44C-14 -74 6 -90 0 -128C28 -104 36 -80 30 -54C38 -62 42 -72 42 -84C60 -56 58 -18 34 8C14 -4 -16 -4 -36 8Z" fill="#E4561B" ${O}/><path d="M-24 0C-36 -18 -26 -36 -26 -52C-16 -42 -12 -34 -10 -24C-8 -46 6 -56 4 -80C20 -60 22 -42 16 -26C24 -30 28 -38 30 -46C38 -26 36 -10 24 0C10 -8 -10 -8 -24 0Z" fill="#FFC24A"/></g>`;

// --- standing: what they carry up the mountain -----------------------------------------------
const o = ink;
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
const G1 = [130, 292], G2 = [40, 896];     // the staff: its top beside his head, its foot by his toes. It runs through the fist at about 101, 495.
const lantern = `<defs><radialGradient id="w-glow"><stop offset="0" stop-color="#FFB347" stop-opacity=".5"/><stop offset=".45" stop-color="#FFB347" stop-opacity=".2"/><stop offset="1" stop-color="#FFB347" stop-opacity="0"/></radialGradient></defs><g ${o(9)}><path d="M${G1[0] - 2} ${G1[1] + 14}C${G1[0] - 30} ${G1[1] - 10} ${G1[0] - 52} ${G1[1] + 4} ${G1[0] - 50} ${G1[1] + 30}" fill="none" stroke-width="16"/><path d="M${G1[0] - 2} ${G1[1] + 14}C${G1[0] - 30} ${G1[1] - 10} ${G1[0] - 52} ${G1[1] + 4} ${G1[0] - 50} ${G1[1] + 30}" fill="none" stroke="#4A5557" stroke-width="6"/>
<g transform="translate(${G1[0] - 50} ${G1[1] + 30})"><circle cy="46" r="92" fill="url(#w-glow)" stroke="none"/><path d="M-6 0h12v10h-12Z" fill="#4A5557"/><path d="M-22 12L0 2L22 12L18 22H-18Z" fill="#3A4748"/><path d="M-18 22H18L21 66H-21Z" fill="#FFD27A"/><path d="M-6 30C-10 44 0 46 0 58C8 50 8 40 4 32C2 38 -2 38 -6 30Z" fill="#F27B2C" stroke="none"/><path d="M-21 66H21L16 78H-16Z" fill="#3A4748"/><path d="M-18 22L-21 66M18 22L21 66M0 22V30" fill="none" stroke-width="6"/></g></g>`;
const staff = wood(G1, G2) + `<path d="M${G1[0] - 9} ${G1[1] + 22}l20 3" fill="none" ${o(6)}/>`
  + [0.5, 0.53, 0.56].map(t => { const [x, y] = along(G1, G2, t); return `<path d="M${f(x - 10)} ${f(y - 2)}l20 3" fill="none" stroke="#3B2A18" stroke-width="6" stroke-linecap="round"/>`; }).join('')
  + (() => { const [x, y] = along(G1, G2, .965); return `<path d="M${f(x)} ${f(y)}L${G2[0]} ${G2[1]}" fill="none" stroke="${INK}" stroke-width="31" stroke-linecap="round"/><path d="M${f(x)} ${f(y)}L${G2[0]} ${G2[1]}" fill="none" stroke="#8C979A" stroke-width="17" stroke-linecap="round"/>`; })();
// Beti: the guild flag on a pole that lies across her right palm, under her fingers and her thumb.
const P1 = [909, 26], P2 = [901, 900];
const flag = `<g ${O}><path d="M${P1[0] + 6} 38C968 20 1010 62 1082 40L1050 96L1088 146C1016 172 970 126 ${P1[0] + 6} 152Z" fill="#FDCD00"/>
<path d="M${P1[0] + 6} 112C970 92 1012 132 1062 112L1088 146C1016 172 970 126 ${P1[0] + 6} 152Z" fill="#E8A51E" stroke="none"/><path d="M${P1[0] + 12} 52C964 38 1000 66 1050 58" fill="none" stroke="#FFE680" stroke-width="7"/>
<path d="M${P1[0] + 6} 38C968 20 1010 62 1082 40L1050 96L1088 146C1016 172 970 126 ${P1[0] + 6} 152Z" fill="none"/>
<path d="M${P1[0] - 10} 50l24 -4M${P1[0] - 10} 142l24 -4" fill="none" stroke-width="9"/></g>`;
const pole = wood(P1, P2, 15) + `<circle cx="${P1[0]}" cy="${P1[1] - 6}" r="13" fill="#D9A93A" ${o(9)}/>`;
const GRIP_CLIPS = `<defs><clipPath id="w-fingers"><path d="M876 200H938V286L920 292L900 297L876 300Z"/></clipPath><clipPath id="w-thumb"><path d="M820 300L850 318L884 334L904 350L922 374L926 392L906 391L892 386L878 378L820 360Z"/></clipPath></defs>`;

// Bing rows the longship with this.
const oar = wood([70, 730], [136, 200], 15, ['#8A5528', '#C98A4A', '#5A3519'], 13) + `<g transform="translate(141 160) rotate(7)"><path d="M-9 104C-28 74 -30 -18 -20 -52Q0 -76 20 -52C30 -18 28 74 9 104Z" fill="#A9682F" ${O}/><path d="M0 -62C12 -58 22 -44 24 -20C26 20 22 70 9 104H0Z" fill="#C98A4A"/><path d="M0 -50V96" fill="none" stroke="#5A3519" stroke-width="5" stroke-linecap="round"/><path d="M-9 104C-28 74 -30 -18 -20 -52Q0 -76 20 -52C30 -18 28 74 9 104Z" fill="none" ${O}/></g>`;

export { K, BX, EX, OYB, OYE, BFUR, EFUR, ESKIN, TH, EL, SX, SY, rot, CLIPS, at, FE, FB, SHOULDERS, MALLOW, stick, SIDE, UP, upper, TIP, MFLAME, shank, sole, pack, strap, lantern, staff, flag, pole, GRIP_CLIPS, oar, G1, G2, P1, P2, wood };
