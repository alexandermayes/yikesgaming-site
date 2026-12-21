// Bing and Beti, alive. What each is made of, how they bend, the faces they pull, the poses they strike. puppet.js does the drawing.
// Bing is the worrier: small quick breaths, eyes that dart, a face that expects the worst. Beti is the loud one: big slow breaths, big
// arms, and she likes winding him up. Both blink, shift their weight, look where you point and settle back by themselves, so a scene
// only has to say what happens: BYMascots.make('bing', 'sit', box).then(function (bing) { bing.face('shock'); bing.recoil(); })
//
// How a move is built (the long version is in design/ANIMATION.md):
//   strike() goes from pose to pose. It winds up the other way, then the hips go, then the shoulder, the forearm, the hand and the
//   fingers, each a beat after the last and each a little past its mark. Nothing on a body starts or stops all at once.
//   An arm is one bent shape with no joint in it. Two angles place it, so hands travel on arcs: u the upper arm, g the forearm, in
//   degrees from hanging straight down, out from the body above 0 and across it below. w turns the hand on from the forearm.
//   A face changes brows first, then lids, then mouth, then the head.
// Positions are in the master drawing's units (1080 square), the same as tools/puppets.mjs and tools/limbs.mjs.
(function () {
  var puppet = window.BYPuppet, gsap = window.gsap;
  if (!puppet) return;
  function sm(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function near(x, y, cx, cy, rx, ry) { var a = (x - cx) / rx, b = (y - cy) / ry; return Math.exp(-a * a - b * b); }
  function turn(q, cx, cy, deg) { if (!deg) return; var a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), x = q[0] - cx, y = q[1] - cy; q[0] = cx + x * c - y * s; q[1] = cy + x * s + y * c; }
  function soft(v, most) { var a = Math.abs(v), k = most * 0.7; return a < k ? v : (v < 0 ? -1 : 1) * (k + (most - k) * (1 - Math.exp(-(a - k) / (most - k)))); }   // never past most, and never with a bump
  function any(a, b) { return a + Math.random() * (b - a); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  // A new move takes over from the old one part by part. When that happens GSAP can run the old one's next call a second time, so each runs once.
  function moves() {
    var l = gsap.timeline({ defaults: { overwrite: 'auto' } }), call = l.call;
    l.call = function (f, a, at) { var done = false; return call.call(l, function () { if (!done) { done = true; f.apply(null, a || []); } }, null, at); };
    return l;
  }

  // Where each body bends. hip: the point the trunk leans about. neck: the point the head turns about. face: the middle of the ball the
  // features sit on, across and down. out: how far out on it each piece sits (see place). chin: where a dropping jaw starts and ends. eyes: middle, tilt, half width, arch above and below.
  // leg: each hip and ankle. shin: how long a leg is, how far down it the knee is, half a step. knee: how far the knees point out (1) or at us (0): Beti's bowed out into an M. over: the foot goes over the leg's ink (fur runs into it).
  // brow: what brow: 1 does to the two brows, in degrees. home: where the eyes rest. arm: the two shoulders, how long an arm is, how far down it the elbow is, and how big a hand.
  var BODY = {
    bing: { hip: [300, 700], neck: [300, 505], belly: [300, 610], face: [284, 352], out: { skull: 0, ear: -24, face: 112, hair: 52, eye: 126, brow: 128, mouth: 138, nose: 158 }, axis: 294, chin: [372, 474], seat: 742, pace: 2.5, deep: 0.8,
      eyes: [[222.5, 351, -3, 22, 13, 6.5], [290.5, 341, -18, 22, 13, 7]], gaze: [[0.5, -1], [0, -2.5]], reach: [11, 4], home: [0.75, 0],
      brows: [[226, 306], [290, 298]], brow: [-15, 15], mouth: [257, 402, -6], lift: 11, arm: [[204, 496], [430, 498], 200, 0.47, 1.2],
      leg: [[[226, 706], [150, 816]], [[388, 708], [438, 824]]], shin: [178, 0.55, 84], over: true, knee: 1 },
    beti: { hip: [682, 705], neck: [686, 560], belly: [680, 660], face: [692, 372], out: { skull: 0, face: 112, horn: 92, eye: 126, brow: 128, mouth: 112, nose: 150 }, axis: 692, chin: [392, 458], seat: 756, pace: 3.5, deep: 1.35,
      eyes: [[644.5, 353, 3, 25, 16, 15.5], [742.5, 350, -3, 25, 16, 15.5]], gaze: [[1, 1.5], [-1, 2]], reach: [9, 6], home: [0, 0],
      brows: [[652, 334], [738, 333]], brow: [-24, 24], mouth: [694, 400, 0], lift: 9, arm: [[514, 478], [858, 478], 250, 0.47, 1.45],
      leg: [[[540, 704], [526, 818]], [[806, 704], [766, 822]]], shin: [138, 0.56, 58], over: false, knee: 0.35 }
  };
  // Hair and fur that move by themselves: [layers, root x, y, tip x, y, half width, how stiff]. Each lock is a weight on a spring at its tip, so
  // it is late when the head goes, swings past when it stops, and the wind gets into it. Near the root it stays put. Stiffness differs
  // from lock to lock, or the whole head of hair would swing like one board.
  var LOCKS = {
    bing: [['fur', 236, 226, 306, 139, 50, 250], ['fur', 292, 222, 356, 176, 34, 330], ['fur', 334, 232, 403, 203, 36, 290], ['fur', 372, 262, 428, 266, 36, 270], ['fur', 388, 432, 426, 470, 26, 380],
      ['fur', 196, 462, 181, 531, 24, 230], ['fur', 222, 490, 250, 579, 32, 190], ['fur', 284, 498, 283, 590, 30, 165], ['fur', 330, 494, 320, 580, 34, 205], ['fur', 372, 470, 402, 515, 30, 260], ['fur', 186, 356, 151, 361, 24, 420], ['fur', 188, 398, 154, 392, 24, 400],
      ['sit-body', 440, 530, 480, 562, 22, 240], ['sit-body', 446, 604, 492, 640, 24, 210], ['sit-body', 440, 676, 478, 704, 22, 250], ['sit-body', 186, 690, 182, 742, 30, 260], ['sit-body', 300, 700, 310, 742, 34, 240]],
    beti: [['mane', 652, 246, 609, 206, 34, 300], ['mane', 690, 242, 712, 200, 26, 360], ['mane', 742, 244, 716, 202, 30, 320], ['mane', 572, 296, 536, 268, 28, 280], ['mane', 552, 384, 532, 426, 28, 230], ['mane', 590, 420, 581, 458, 24, 260],
      ['mane', 644, 470, 630, 512, 26, 210], ['mane', 682, 466, 672, 544, 36, 160], ['mane', 730, 476, 728, 522, 28, 200], ['mane', 778, 448, 783, 492, 26, 220], ['mane', 806, 404, 816, 458, 26, 240],
      ['sit-body', 494, 512, 452, 542, 24, 220], ['sit-body', 498, 612, 468, 640, 24, 240], ['sit-body', 846, 430, 874, 478, 30, 220], ['sit-body', 846, 610, 858, 660, 26, 200],
      ['sit-body', 600, 580, 600, 628, 30, 190], ['sit-body', 676, 606, 702, 652, 40, 170], ['sit-body', 742, 580, 738, 634, 28, 200], ['sit-body', 522, 548, 518, 580, 22, 220], ['sit-body', 660, 706, 666, 764, 46, 180]]
  };
  // Bing's head turns through drawings, the way it is done by hand: as the master drew him, turned to our left (0), two on the way round, one
  // from the front (3), and the same again to our right, relit and mirrored here. tools/turn.mjs makes them. Only one is ever on screen, the
  // nearest, and its points are carried the last bit of the way (flow), so the next one takes over where this one has got to.
  var MIDDLE = 1.35, STEPS = 3;   // how far he has turned when he faces us square on, and how many drawings it takes to get there
  // What sits on his face: where it is as he was drawn, x, y and how it is tilted, then the same when he faces us. Last, how far out on the ball it is, for a nod.
  var FEATURES = {
    face: [268, 352, 0, 305.5, 352, 0, 112], mouth: [257, 402, -6, 294, 404, 0, 138], nose: [253.5, 364, 0, 294, 363.5, 0, 158],
    eye0: [222.5, 351, -3, 256.5, 347, 7.5, 126], eye1: [290.5, 341, -18, 331.5, 347, -7.5, 126], brow0: [222, 308, 0, 258, 304, 0, 128], brow1: [288, 300, 0, 330, 304, 0, 128],
    cross0: [221, 329, 0, 256, 324, 6, 128], cross1: [296, 318, 0, 332, 324, 6, 128]
  };
  // How each point of a drawing moves as he turns, from the points that answer each other on the master and the front view (a thin plate spline).
  // The same for every Bing on the page, and worked out the first time a drawing is needed.
  var flows = {};
  function flow(marks, kind, k) {
    var key = kind + k; if (flows[key]) return flows[key];
    var rows = marks[kind], n = rows.length, at = rows.map(function (r) { return [r[0] + (r[2] - r[0]) * k / STEPS, r[1] + (r[3] - r[1]) * k / STEPS]; }), A = [], i, j, m, w = [[], []];
    function U(x, y, b) { var d = (x - b[0]) * (x - b[0]) + (y - b[1]) * (y - b[1]); return d ? d * Math.log(d) / 2e4 : 0; }
    for (i = 0; i < n + 3; i++) { A.push([]); for (j = 0; j < n + 3; j++) A[i].push(i < n && j < n ? U(at[i][0], at[i][1], at[j]) + (i === j ? 0.15 : 0) : i < n ? [1, at[i][0] / 100, at[i][1] / 100][j - n] : j < n ? [1, at[j][0] / 100, at[j][1] / 100][i - n] : 0); A[i].push(i < n ? rows[i][2] - rows[i][0] : 0, i < n ? rows[i][3] - rows[i][1] : 0); }
    for (i = 0; i < n + 3; i++) { m = i; for (j = i; j < n + 3; j++) if (Math.abs(A[j][i]) > Math.abs(A[m][i])) m = j; var s = A[i]; A[i] = A[m]; A[m] = s; for (j = i + 1; j < n + 3; j++) { var f = A[j][i] / A[i][i]; if (f) for (m = i; m < n + 5; m++) A[j][m] -= f * A[i][m]; } }
    for (i = n + 2; i >= 0; i--) for (m = 0; m < 2; m++) { var v = A[i][n + 3 + m]; for (j = i + 1; j < n + 3; j++) v -= A[i][j] * w[m][j]; w[m][i] = v / A[i][i]; }
    return (flows[key] = function (x, y) { return w.map(function (v) { var s = v[n] + v[n + 1] * x / 100 + v[n + 2] * y / 100; for (var i = 0; i < n; i++) s += v[i] * U(x, y, at[i]); return s; }); });
  }

  // The faces. A face is the whole attitude, so most carry a turn of the head as well; look: where the eyes go.
  // lid: 1 shut, below 0 wide. happy: shut eyes curve up, not down. low: the lower lid pushed up by a cheek. pup: pupil size. brow: turns both
  // brows, raise lifts them, pinch draws them together. Ending in L or R: that side only, as we see it. mouth: which drawing, then curl bends
  // its corners up, skew lifts our right side, wide and jaw stretch it. long: the neck stretches up (above 0) or sinks in. tight: shut eyes are screwed up.
  var FACES = {
    bing: {
      neutral: { mouth: 'rest', brow: -0.2, raise: 0.3, lid: 0.08 },   // at rest: nothing is happening, so nothing shows
      worry: { mouth: 'grimace', brow: 0.1, lid: 0.06 },
      uneasy: { mouth: 'flat', brow: 0.6, raise: 0.4, raiseR: 0.5, lid: 0.12, tilt: 3 },
      sideeye: { mouth: 'flat', brow: -0.3, raiseR: 0.9, lid: 0.3, look: [1, 0.1], hx: -0.5, tilt: -3, skew: -0.5 },
      deadpan: { mouth: 'flat', brow: -0.5, raise: -0.3, lid: 0.5, look: [0.1, 0], open: 0.6 },
      shock: { mouth: 'gasp', brow: 1, raise: 1.5, lid: -1, pup: 0.72, long: 0.7, hy: -0.3 },
      panic: { mouth: 'yell', brow: 1.2, raise: 1.3, lid: -1.1, pup: 0.6, long: 0.9, jaw: 0.3, tilt: 5, look: [0.2, 0], sweat: 1 },
      wince: { mouth: 'grimace', brow: -0.9, raise: -0.2, pinch: 0.8, lid: 1, tight: 1, long: -0.9, tilt: 6, hx: 0.6, wide: 0.12 },
      blow: { mouth: 'blow', brow: -0.3, raise: 0.3, lid: 0.45 },
      relieved: { mouth: 'ah', brow: 0.9, raise: 0.9, lid: 0.85, hy: -0.5, tilt: 4, sweat: 1, curl: 0.5, open: 0.8 },
      happy: { mouth: 'smile', brow: 0.3, raise: 0.9, lid: 0.12, happy: 0.5, low: 0.5, tilt: 3 },
      laugh: { mouth: 'ha', brow: 0.6, raise: 1, lid: 1, happy: 1, jaw: 0.1, hy: -0.5, tilt: 5, long: 0.3 },
      proud: { mouth: 'smirk', brow: -0.6, raise: 0.7, raiseR: 0.5, lid: 0.55, hy: -0.9, tilt: 5, look: [0, 0.2], curl: 0.3 },
      bored: { mouth: 'flat', brow: 0.7, raise: -0.2, lid: 0.5, look: [-0.6, 0.5], hy: 0.5, tilt: 6, curl: -0.4 },
      surprised: { mouth: 'ah', brow: 0.9, raise: 1.2, lid: -0.5, pup: 0.85, look: [0, 0], hy: -0.3, long: 0.4 },
      sad: { mouth: 'frown', brow: 1.3, raise: 0.5, pinch: 0.5, lid: 0.3, look: [0, 0.8], hy: 0.7, tilt: -5, tear: 1 },
      annoyed: { mouth: 'frown', cross: 1, raise: -0.3, lid: 0.3, look: [0.8, 0], hy: 0.3, skew: 0.4 },
      sulk: { mouth: 'pout', cross: 1, raise: 0.3, lid: 0.35, look: [-1, 0.4], hx: -0.8, tilt: -4, long: -0.3 },
      sleepy: { mouth: 'ah', brow: 0.5, raise: -0.5, lid: 0.8, lidR: 0.2, look: [0, 0.6], hy: 0.6, tilt: -8, open: 0.7, wide: -0.15 }
    },
    beti: {
      neutral: { mouth: 'rest', brow: 0.85, raise: 0.25, lid: 0.12, low: 0.15 },
      fierce: { mouth: 'roar' },
      warcry: { mouth: 'ha', brow: -0.3, raise: -0.2, pinch: 0.7, lid: -0.4, pup: 0.8, jaw: 0.3, hy: -0.4, long: 0.6, curl: -0.2, wide: -0.1 },
      grin: { mouth: 'grin', brow: 0.6, raise: 0.5, low: 0.35, tilt: -3 },
      smirk: { mouth: 'smirk', brow: 0.15, raise: 0.1, raiseR: 0.9, lid: 0.28, tilt: 4 },
      wink: { mouth: 'grin', brow: 0.5, raiseL: 0.1, raiseR: 1.1, lidL: 1, happy: 1, low: 0.3, tilt: -7, hx: 0.3, skew: 0.5 },
      scheming: { mouth: 'grin', brow: -0.25, pinch: 0.4, lid: 0.42, low: 0.4, look: [-1, 0], hx: 0.5, hy: 0.6, tilt: 4, open: 0.75 },
      wow: { mouth: 'o', brow: 1.1, raise: 1.4, lid: -0.8, pup: 0.85, long: 0.6 },
      laugh: { mouth: 'ha', brow: 1.1, raise: 0.9, lid: 1, happy: 1, low: 0.3, jaw: 0.16, hy: -0.6, tilt: -4, wide: -0.07 },
      soft: { mouth: 'smirk', brow: 0.9, raise: 0.5, lid: 0.12, low: 0.2, tilt: 3 },
      cheeky: { mouth: 'tongue', brow: 0.7, raiseL: 1.2, raiseR: -0.2, lidR: 0.45, low: 0.3, tilt: 6, hx: -0.4 },
      angry: { mouth: 'frown', brow: -0.35, raise: -0.6, pinch: 1, lid: 0.24, low: 0.35, pup: 0.85, hy: 0.6, long: -0.5 },
      bored: { mouth: 'flat', brow: 0.75, raise: -0.2, raiseR: 0.5, lid: 0.55, look: [0.7, -0.6], tilt: 6, hx: 0.3, skew: -0.4 },
      caught: { mouth: 'grin', brow: 1.3, raise: 1, lid: -0.5, pup: 0.8, look: [0.9, 0], hx: -0.3, open: 0.8, sweat: 1 },
      sad: { mouth: 'frown', brow: 1.7, raise: 0.6, pinch: 0.4, lid: 0.25, look: [0, 0.7], hy: 0.6, tilt: 5, tear: 1 },
      sulk: { mouth: 'pout', brow: -0.1, raise: -0.3, lid: 0.35, look: [1, 0.3], hx: 0.9, tilt: 4, long: -0.3 },
      sleepy: { mouth: 'ah', brow: 1.2, raise: -0.3, lid: 0.85, hy: 0.5, tilt: -8, open: 0.75 }
    }
  };
  // The mouths. Not pictures: a few numbers each, painted fresh, so any mouth can turn into any other and every shape between is a real one.
  // w half the width. u, l: how far the upper and lower lip are from the line between the corners (l = -u is a shut mouth). cl, cr: each
  // corner up. e, r: how square, how round at the corners. bn: the whole thing arched. wv: a wobble. t, b: upper and lower teeth, as a part
  // of the opening; c: teeth shut. ln: the lines between teeth. g: tongue, o: tongue out. f: fangs, th: one tooth over the lip.
  // d: creases at the corners, n: the crease under it, k: lips pushed out. own: the master's own drawing of it, once it gets there.
  var SHUT = { w: 30, u: 0, l: 0, cl: 0, cr: 0, e: 2.2, r: 1, bn: 0, wv: 0, t: 0, b: 0, c: 0, ln: 0, g: 0, o: 0, f: 0, th: 0, d: 0, n: 0, k: 0, own: 0 };
  var MOUTHS = {
    bing: {
      grimace: { w: 36, u: 15, l: 13, e: 3.4, r: 0.5, bn: 14, t: 1, c: 1, ln: 1, f: 1, n: 1, own: 1 }, smile: { w: 37, cl: 10, cr: 13, u: -6, l: 33, e: 2.6, r: 0.75, t: 1, c: 1, ln: 1, f: 1, d: 1 },
      gasp: { w: 20, u: 16, l: 32, e: 2.2, r: 0.5, t: 0.22, g: 0.34 }, blow: { w: 12, u: 11, l: 12, e: 2, r: 0.5, k: 1 }, flat: { w: 34, wv: 5, cr: 3 },
      frown: { w: 33, cl: -11, cr: -10, u: 17, l: -17, n: 1 }, yell: { w: 37, u: 17, l: 46, e: 3, r: 0.5, t: 0.2, b: 0.14, g: 0.36, ln: 1, f: 0.9 }, smirk: { w: 32, cl: -5, cr: 13, u: -8, l: 8, d: 0.6 },
      ah: { w: 29, cl: 9, cr: 10, u: 5, l: 32, e: 3, r: 0.55, t: 0.26, g: 0.42, f: 0.7 }, fv: { w: 26, cl: 8, cr: 8, u: 3, l: 17, e: 3, r: 0.55, t: 1, ln: 1, f: 0.8, n: 1 },
      ha: { w: 40, cl: 14, cr: 17, u: -8, l: 50, e: 2.4, r: 0.72, t: 0.26, ln: 1, g: 0.46, f: 0.9, d: 1 }, pout: { w: 19, cl: -4, cr: -4, u: 8, l: -8, n: 1, d: 0.5 }, rest: { w: 25, cl: 4, cr: 6, u: 2, l: -2, wv: 1 }, chew: { w: 33, u: 4, l: 10, cl: 2, cr: -2, e: 3, r: 0.5, t: 1, c: 1, ln: 1, wv: 2 }
    },
    beti: {
      roar: { w: 26, cl: 9, cr: 9, u: 4, l: 37, e: 2.5, r: 0.6, t: 0.24, b: 0.18, f: 1, ln: 0.8, own: 1 }, grin: { w: 33, cl: 13, cr: 15, u: -7, l: 31, e: 2.5, r: 0.72, t: 1, c: 1, ln: 1, f: 1, d: 1 },
      o: { w: 18, u: 19, l: 21, e: 2.2, r: 0.5, t: 0.22 }, smirk: { w: 32, cl: -2, cr: 12, u: -7, l: 7, th: 1 }, frown: { w: 31, cl: -12, cr: -11, u: 18, l: -18, n: 1 }, flat: { w: 28, u: 3, l: -3, th: 0.8 },
      ah: { w: 25, cl: 10, cr: 10, u: 4, l: 30, e: 3, r: 0.55, t: 0.26, f: 0.6, g: 0.42 }, fv: { w: 23, cl: 7, cr: 7, u: 3, l: 16, e: 3, r: 0.55, t: 1, ln: 1, f: 0.8, n: 1 },
      ha: { w: 35, cl: 14, cr: 15, u: -8, l: 47, e: 2.4, r: 0.7, t: 0.22, ln: 1, f: 1, g: 0.46, d: 1 }, tongue: { w: 32, cl: 8, cr: 12, u: -10, l: 10, o: 1, d: 1 }, rest: { w: 25, cl: 4, cr: 6, u: 2, l: -2, th: 0.75 }, pout: { w: 17, cl: -4, cr: -4, u: 8, l: -8, n: 1, d: 0.5 }
    }
  };
  // An eye, painted fresh like the mouths, so a lid is a lid: it comes down over the eye, it doesn't squash it. e: half width, arch above, arch
  // below. s.shut: 0 open, 1 closed. wide: opened past how it's drawn. low: the cheek pushing up from below. happy: shut, it curves up.
  // tight: screwed shut. px, py, pup: where the pupil is and how big. out: which end has the lashes.
  function paintEye(x, big, e, s, out) {
    var INK = '#050505', n = 18, i, w = e[0] * (1 + 0.05 * s.wide), T = e[1] * (1 + 0.42 * s.wide), D = e[2] * (1 + 0.3 * s.wide) * (1 - 0.7 * s.low), top = [], lid = [], bot = [], L = s.shut, closed = L > 0.78;
    for (i = 0; i <= n; i++) { var u = -Math.cos(Math.PI * i / n), m = Math.pow(1 - u * u, 0.85), end = D * m * 0.8; end += (-T * 0.62 * m - end) * s.happy; top.push([u * w, -T * m]); bot.push([u * w, D * m]); lid.push([u * w, -T * m + (end + T * m) * L]); }
    function go(p, back) { for (var i = 0; i < p.length; i++) { var q = p[back ? p.length - 1 - i : i]; x.lineTo(q[0], q[1]); } }
    function stroke(p, a, b, thick, lean) {   // a line that swells in the middle and comes to a point at both ends, like a pen's
      var up = [], down = [], k; for (k = 0; k <= n; k++) { var f = k / n, j = a + (b - a) * f, g = Math.floor(Math.min(n - 1, j)), r = j - g, q = [p[g][0] + (p[g + 1][0] - p[g][0]) * r, p[g][1] + (p[g + 1][1] - p[g][1]) * r], h = thick * (0.3 + 0.7 * Math.pow(Math.sin(Math.PI * Math.pow(f, lean)), 0.7)); up.push([q[0], q[1] - h * 0.62]); down.push([q[0], q[1] + h * 0.38]); }
      x.beginPath(); go(up); go(down, true); x.closePath(); x.fillStyle = INK; x.fill();
    }
    x.lineJoin = x.lineCap = 'round';
    var skin = big ? '#A66B36' : '#B5A492', line = closed ? 8 : big ? 7.5 : 8;
    if (L > 0.04 && !closed) { x.beginPath(); go(top); go(bot, true); x.closePath(); x.fillStyle = skin; x.fill(); }
    if (!closed) {
      x.save(); x.beginPath(); go(lid); go(bot, true); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.clip();
      if (big) { x.beginPath(); go(bot.map(function (q) { return [q[0], q[1] * 0.35]; })); x.lineTo(w, 40); x.lineTo(-w, 40); x.fillStyle = '#C0C1C4'; x.fill(); }
      var r = (big ? 9.2 : 10) * s.pup; x.beginPath(); x.ellipse(s.px, s.py, r, r * 0.96, 0, 0, 7); x.fillStyle = INK; x.fill();
      x.beginPath(); if (big) x.ellipse(s.px + 2 * s.pup, s.py - 1, 4.6 * Math.max(0.75, s.pup), 3.8 * Math.max(0.75, s.pup), 0, 0, 7); else x.ellipse(s.px + 4.4 * s.pup, s.py - 4.6 * s.pup, 4.4, 4.4, 0, 0, 7); x.fillStyle = '#fff'; x.fill();
      if (s.spark) { x.beginPath(); x.ellipse(s.px - s.spin * r * 0.46, s.py + r * 0.34, 2.7 * s.pup, 2.2 * s.pup + 0.8 * s.spark, 0, 0, 7); x.globalAlpha = 0.45 + 0.55 * s.spark; x.fillStyle = '#FFA033'; x.fill(); x.globalAlpha = 1; }   // the fire, in each eye
      x.beginPath(); go(lid); go(lid.map(function (q, i) { return [q[0], q[1] + (big ? 3 : 4.6) * Math.sin(Math.PI * i / n)]; }), true); x.closePath(); x.globalAlpha = 0.3; x.fillStyle = INK; x.fill(); x.globalAlpha = 1;   // the lid's shadow on the eye
      x.restore();
      if (L > 0.28) { x.globalAlpha = Math.min(1, (L - 0.28) * 5); stroke(top, 2, n - 2, 3, 1); x.globalAlpha = 1; }   // the fold above a lowered lid
      if (s.low > 0.3) stroke(bot, 3, n - 3, 3.4 * Math.min(1, s.low * 1.6), 1);
    }
    if (closed && s.tight > 0.5) {   // > <
      x.beginPath(); x.moveTo(out * w * 0.8, -9); x.lineTo(-out * w * 0.62, 1); x.lineTo(out * w * 0.8, 10); x.lineWidth = 7.5; x.strokeStyle = INK; x.stroke(); return;
    }
    var a = big && out < 0 ? 0 : 0, b = big && closed && out < 0 ? n - 4 : n;   // Bing's eyes run in under his nose, so a shut one stops short of it
    stroke(lid, a, b, line, out > 0 ? 0.8 : 1.25);
    if (!big) [[0.5, 9, -52], [0.76, 13, -34], [0.97, 15, -14]].forEach(function (f) {   // lashes, at the outer end: they go where the lid goes
      var j = out > 0 ? Math.acos(-f[0]) / Math.PI * n : n - Math.acos(-f[0]) / Math.PI * n, g = Math.max(0, Math.min(n - 1, Math.floor(j))), q = lid[g], z = lid[g + 1], X = q[0] + (z[0] - q[0]) * (j - g), Y = q[1] + (z[1] - q[1]) * (j - g), an = (f[2] + (closed && !s.happy ? 62 : L * 26)) * Math.PI / 180, c = Math.cos(an) * out, d = Math.sin(an);
      x.beginPath(); x.moveTo(X - d * 2.8 * out, Y + Math.abs(c) * 2.8); x.quadraticCurveTo(X + c * f[1] * 0.6, Y + d * f[1] * 0.35 + 1, X + c * f[1], Y + d * f[1]); x.quadraticCurveTo(X + c * f[1] * 0.35, Y + d * f[1] * 0.55 - 2, X + d * 2.8 * out, Y - Math.abs(c) * 2.8); x.closePath(); x.fillStyle = INK; x.fill();
    });
  }
  // The skin itself: the furrow between the brows, the creases on a forehead when a brow goes up, and a cheek pushed up by a smile. In a darker
  // skin tone, not ink, so they say something about the face without shouting. They grow and fade with what the face is doing.
  function paintLines(x, big, f, up, cheek) {
    x.lineCap = 'round'; x.strokeStyle = big ? '#8A5A30' : '#A3927D';
    function line(a, w, k) { if (k < 0.05) return; k = Math.min(1, k); x.lineWidth = w * (0.45 + 0.55 * k); x.globalAlpha = Math.min(1, k * 2); x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo(a[0] + (a[2] - a[0]) * k, a[1] + (a[3] - a[1]) * k, a[0] + (a[4] - a[0]) * k, a[1] + (a[5] - a[1]) * k); x.stroke(); }
    (big ? [[249, 303, 252, 310, 249, 320], [264, 300, 262, 308, 265, 317]] : [[685, 314, 689, 321, 686, 331], [702, 314, 698, 321, 701, 331]]).forEach(function (a) { line(a, 5, f); });
    (big ? [[212, 284, 224, 272, 242, 276], [274, 272, 290, 262, 304, 270]] : [[628, 317, 646, 304, 668, 313], [722, 313, 744, 304, 762, 317]]).forEach(function (a, i) { line(a, 4.5, (up[i] - 0.7) * 1.8); });
    (big ? [[194, 378, 208, 390, 226, 382], [316, 366, 302, 380, 284, 373]] : [[612, 380, 630, 393, 652, 384], [776, 380, 758, 393, 736, 384]]).forEach(function (a) { line(a, 5, cheek); });
    x.globalAlpha = 1;
  }
  function paintMouth(x, who, m) {
    var big = who === 'bing', INK = '#050505', inside = big ? '#7E2320' : '#353E4B', W = big ? 7 : 6.2, n = 22, up = [], low = [], i, open = Math.max(0, m.u + m.l);
    function lip(s, d) { var f = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), m.e)), m.r); return -(m.cl + (m.cr - m.cl) * (s + 1) / 2) + d * f - m.bn * (1 - s * s) * 0.5 + m.bn * 0.2 + m.wv * Math.sin(s * 4.4 - 0.5); }
    for (i = 0; i <= n; i++) { var s = -Math.cos(Math.PI * i / n); up.push([s * m.w, lip(s, -m.u), s]); low.push([s * m.w, lip(s, m.l), s]); }
    function run(p, back) { for (var i = 0; i < p.length; i++) { var q = p[back ? p.length - 1 - i : i]; x.lineTo(q[0], q[1]); } }
    function shape() { x.beginPath(); run(up); run(low, true); x.closePath(); }
    function at(p, s) { var k = Math.acos(-Math.max(-1, Math.min(1, s))) / Math.PI * n, i = Math.min(n - 1, Math.floor(k)), f = k - i; return p[i][1] + (p[i + 1][1] - p[i][1]) * f; }
    function line(w, c) { x.lineWidth = w; x.strokeStyle = c || INK; x.stroke(); }
    function tooth(s, wide, long, from) { var X = s * m.w, y = at(from, s); x.beginPath(); x.moveTo(X - wide, y - 3); x.lineTo(X + wide * 0.25, y + long); x.lineTo(X + wide, y - 3); }
    x.lineJoin = x.lineCap = 'round';
    if (m.o > 0.02) { var ty = at(low, 0.05), tw = 15 * Math.min(1, m.o * 1.5); x.beginPath(); x.moveTo(-tw, ty + 2); x.lineTo(-tw, ty + 20 * m.o); x.bezierCurveTo(-tw, ty + 40 * m.o, tw + 4, ty + 40 * m.o, tw + 4, ty + 18 * m.o); x.lineTo(tw + 4, ty + 2); line(W * 2 + 1); x.fillStyle = '#D4574B'; x.fill(); x.beginPath(); x.moveTo(2, ty + 3); x.lineTo(2, ty + 19 * m.o); line(4); }
    if (m.k > 0.5) {   // pushed out to blow: two lips round a small hole
      var K = (m.k - 0.5) * 2; x.save(); x.scale(0.75 + K * 0.25, 0.75 + K * 0.25);
      x.beginPath(); x.moveTo(-17, 1); x.bezierCurveTo(-17, -12, -7, -17, 0, -11); x.bezierCurveTo(7, -17, 17, -12, 17, 1); x.bezierCurveTo(16, 13, 8, 18, 0, 17); x.bezierCurveTo(-8, 18, -16, 13, -17, 1); x.closePath(); line(12); x.fillStyle = '#D99A5B'; x.fill();
      x.beginPath(); x.moveTo(-17, 1); x.quadraticCurveTo(0, 6, 17, 1); x.bezierCurveTo(16, 13, 8, 18, 0, 17); x.bezierCurveTo(-8, 18, -16, 13, -17, 1); x.fillStyle = '#A9682F'; x.fill();
      x.beginPath(); x.ellipse(0, 2, 8.5, 8, 0, 0, 7); x.fillStyle = INK; x.fill(); x.restore(); return;
    }
    shape(); line(open < 4 ? 9.5 : W * 2);
    if (open > 2) {
      shape(); x.fillStyle = inside; x.fill(); x.save(); shape(); x.clip();
      if (m.g > 0.02) { var gy = at(low, 0); x.beginPath(); x.ellipse(0, gy + open * 0.1, m.w * 0.5, open * m.g, 0, 0, 7); x.fillStyle = '#D4574B'; x.fill(); }
      var T = open * m.t, B = open * m.b;
      if (m.b > 0.02) { x.beginPath(); for (i = 0; i <= n; i++) x.lineTo(low[i][0], low[i][1] - B * (1 - 0.3 * low[i][2] * low[i][2])); x.lineTo(m.w + 9, 90); x.lineTo(-m.w - 9, 90); x.fillStyle = '#fff'; x.fill(); }
      if (m.t > 0.02) { x.beginPath(); x.moveTo(m.w + 9, -90); x.lineTo(-m.w - 9, -90); for (i = 0; i <= n; i++) x.lineTo(up[i][0], m.t > 0.97 ? 90 : up[i][1] + T * (1 - 0.15 * up[i][2] * up[i][2]) + 1); x.fillStyle = '#fff'; x.fill(); }
      if (m.c > 0.02) { x.save(); x.globalAlpha = Math.min(1, m.c); x.beginPath(); for (i = 0; i <= n; i++) x.lineTo(low[i][0], low[i][1] - open * 0.3 * Math.max(0.35, 1 - low[i][2] * low[i][2])); x.lineTo(m.w + 9, 90); x.lineTo(-m.w - 9, 90); x.fillStyle = '#C0C1C4'; x.fill(); x.restore(); x.beginPath(); for (i = 0; i <= n; i++) x.lineTo(up[i][0], (up[i][1] + low[i][1]) / 2 + 1); line(3.6 * Math.min(1, m.c)); }
      // Their teeth are never a neat row: a couple of plain ones in front, then a fang each side, and the lines lean.
      if (m.ln > 0.02) {
        var lw = 3.4 * Math.min(1, m.ln), shutT = m.c > 0.5, fangs = m.f > 0.5;
        (m.t > 0.02 ? shutT && fangs ? [-0.76, 0.02, 0.78] : [-0.74, -0.17, 0.2, 0.72] : []).forEach(function (s) { var tip = s * 0.94, y = at(up, s); x.beginPath(); x.moveTo(s * m.w, y - 4); x.lineTo(tip * m.w, shutT ? (at(up, tip) + at(low, tip)) / 2 + 1 : m.t > 0.97 ? at(low, tip) + 4 : y + T - 1); line(lw); });
        (shutT || m.b > 0.02 ? shutT && fangs ? [-0.24, 0.27] : [-0.64, -0.08, 0.1, 0.6] : []).forEach(function (s) { var z = at(low, s); x.beginPath(); x.moveTo(s * m.w, z + 4); x.lineTo(s * m.w * 0.97, shutT ? (at(up, s) + z) / 2 + (fangs ? 5 : 1) : z - B + 1); line(lw); });
      }
      if (m.f > 0.02) [-0.47, 0.5].forEach(function (s) { var long = m.c > 0.5 ? open * 0.74 : T + (7 + open * 0.15) * m.f; tooth(s, Math.min(8.5, m.w * 0.2), long * Math.min(1, m.f + 0.2), up); x.closePath(); x.fillStyle = '#fff'; line(3.4 * 2); x.fill(); });
      x.restore();
    }
    if (m.th > 0.02) { var tx = 0.42 * m.w, ty = at(low, 0.42), tl = 4 + 13 * m.th; x.beginPath(); x.moveTo(tx - 6.5, ty + 1); x.lineTo(tx + 1, ty + tl); x.lineTo(tx + 6.5, ty + 1); x.closePath(); line(7); x.fillStyle = '#fff'; x.fill(); shape(); line(9.5); }   // one tooth over the lip
    if (m.d > 0.02) [[up[0], -1], [up[n], 1]].forEach(function (c) { var X = c[0][0] + c[1] * 4, y = c[0][1], k = Math.min(1, m.d); x.beginPath(); x.moveTo(X - c[1] * 3, y + 1); x.quadraticCurveTo(X + c[1] * 4, y, X + c[1] * 5, y - 7 * k); line(6.5 * Math.min(1, m.d * 1.6)); });
    if (m.n > 0.02) { var cy = at(low, 0) + 15; x.beginPath(); x.moveTo(-12 * m.n, cy + 2); x.quadraticCurveTo(0, cy - 7, 12 * m.n, cy + 2); line(5.5 * Math.min(1, m.n * 1.5)); }
  }

  // The hands (tools/limbs.mjs). 'fist' is the two halves of a grip with nothing between them.
  // Each hand picture shows one side of the hand. The plain ones show the palm (rest only comes from the back), the -k ones the back.
  var HANDS = { bing: ['rest', 'open', 'flat', 'point', 'thumb', 'open-k', 'flat-k', 'point-k', 'fist-k', 'thumb-k'], beti: ['rest', 'open', 'flat', 'point', 'thumb', 'open-k', 'flat-k', 'point-k', 'fist-k', 'thumb-k', 'claw'] };
  // The poses. L and R are the arms as we see them: [u, g, w, hand, z, side]. z: 0 behind the body, 1 in front of it, 2 in front of the face too.
  // side: 'palm' or 'back', which side of that hand faces us. Left out, the hand turns the way a wrist does (handSide in Mascot).
  // The two sides are never quite the same: a pose with twin arms looks like a doll.
  var POSES = {
    bing: {
      hang: { L: [25, -6, -10, 'rest', 1], R: [21, -4, -8, 'rest', 1] },
      fret: { L: [17, 5, -8, 'rest', 1], R: [24, -136, -16, 'rest', 2] },                // knuckles at his chin
      knee: { L: [17, 5, -8, 'rest', 1], R: [22, -24, -14, 'rest', 1] },
      stop: { L: [38, 158, 12, 'open', 1], R: [46, 168, -8, 'open', 1], lean: 9, tilt: 3, sR: 42, hip: 16 },   // a step back
      duck: { L: [38, 158, 12, 'open', 1], R: [16, 163, -14, 'open', 1], lean: 9, tilt: 3 },   // the same sitting down: the hand stays on his own side
      me: { R: [50, -100, 6, 'point', 2, 'back'], L: [24, 18, 6, 'rest', 1], hy: -0.3, tip: 6, sR: 14 },
      palm: { R: [-78, -178, 58, 'flat', 2, 'back'], hy: 0.8, tilt: -4, lean: -3, hip: 8, squash: 0.04 },               // over his eyes: he can't look
      phew: { R: [166, -150, 50, 'rest', 2], tilt: 5, hy: -0.4, hip: -8 },
      hips: { L: [90, 0, -34, 'fist', 1, 'back'], R: [88, -18, -16, 'fist', 1, 'back'], lean: 2, hy: -0.6, sL: -14, sR: 14 },
      yay: { L: [98, 158, 4, 'fist', 1], R: [112, 168, -4, 'fist', 1], hy: -0.5, squash: -0.03, sL: -22, sR: 24 },
      cheek: { R: [72, -142, -20, 'rest', 2], lean: 7, tilt: 9, hy: 0.5, hip: 6 },   // chin in his hand
      offer: { R: [36, 48, 22, 'flat', 1], lean: 6, tilt: 5, hip: 8, sR: 22 },   // this one's yours
      thumb: { R: [30, 128, 8, 'thumb', 1], tilt: 4, tip: -5, hip: -8 },
      shrug: { L: [32, 106, 24, 'flat', 1], R: [36, 112, 18, 'flat', 1], up1: 12, tilt: 6 },
      point: { R: [72, 92, 0, 'point', 1], hx: 2, lean: 5, sR: 26, hip: 8 }, hug: { L: [24, -78, -8, 'rest', 1], R: [26, -88, -4, 'rest', 1], squash: 0.06, hy: 0.6, lean: -4 }
    },
    beti: {
      hang: { L: [34, -8, -12, 'rest', 1], R: [30, -5, -8, 'rest', 1] },
      knees: { L: [68, -38, -4, 'rest', 1], R: [60, -30, -12, 'rest', 1] },
      claws: { L: [66, 171, 4, 'claw', 1], R: [62, 174, -2, 'claw', 1], sL: -26, sR: 28, squash: 0.06 },                 // the master's pose
      high: { L: [104, 176, 10, 'claw', 1], R: [112, 182, 0, 'claw', 1], hy: -0.5, squash: -0.04, sL: -20, sR: 22 },
      hips: { L: [95, -24, -12, 'fist', 1, 'back'], R: [93, -27, -9, 'fist', 1, 'back'], hy: -0.5, tip: 5, sL: -16, sR: 18, hip: 12 },
      wave: { L: [36, -12, -12, 'rest', 1], R: [92, 158, 4, 'open', 1], tilt: 5, tip: -8, lean: -2, hip: -10 },
      shrug: { L: [14, 162, -48, 'flat', 3], R: [22, 152, -36, 'flat', 1], up1: 14, tilt: 7, hip: -8 },
      point: { L: [78, 92, 0, 'point', 3], R: [28, -84, -10, 'rest', 1], lean: -7, tilt: 3, sL: -34, hip: -14 },   // at him, holding her belly
      belly: { L: [30, -74, -8, 'rest', 1], R: [28, -86, -6, 'rest', 1], hy: -0.5, lean: 4, sR: 16 },
      fists: { L: [58, 158, -6, 'fist', 1], R: [40, 128, 10, 'fist', 1], sL: -16, sR: 18 }, pump: { L: [28, -52, -10, 'fist', 1], R: [112, 184, 0, 'fist', 1], hy: -0.4, tip: -8, sL: -18, sR: 20, hip: 8 },
      plot: { L: [36, -104, 4, 'rest', 1], R: [38, -96, 8, 'rest', 1], hy: 0.5, squash: 0.07 },   // rubbing her hands together
      thumb: { R: [34, 122, 10, 'thumb', 1], L: [36, -12, -12, 'rest', 1], tilt: -4, tip: -5, hip: 10 }, shout: { L: [52, 212, -20, 'flat', 3], R: [56, -48, -24, 'fist', 1], lean: -8, hx: -0.5, sL: -32, hip: -12 },
      reach: { L: [74, 84, -8, 'flat', 3], lean: -9, tilt: -5, hx: -0.5, sL: -28, hip: -16 }
    }
  };
  // Talking: which mouth goes with which letters. The sounds that look the same share one.
  var SOUNDS = {
    bing: { a: 'ah', e: 'smile', o: 'gasp', u: 'blow', m: 'flat', f: 'fv', l: 'ah', s: 'fv' },
    beti: { a: 'ah', e: 'grin', o: 'o', u: 'pout', m: 'flat', f: 'fv', l: 'ah', s: 'fv' }
  };
  function sound(c) { return /[ai]/.test(c) ? 'a' : /[ey]/.test(c) ? 'e' : c === 'o' ? 'o' : /[uwq]/.test(c) ? 'u' : /[mbp]/.test(c) ? 'm' : /[fv]/.test(c) ? 'f' : /[lrthn]/.test(c) ? 'l' : /[sczxdgkj]/.test(c) ? 's' : ''; }
  // How each face breathes: how long a breath takes, how deep it is, and how much the hands shake.
  var MOODS = { shock: [0.34, 1.5, 0.7], panic: [0.24, 1.7, 1], wow: [0.6, 1.2, 0], uneasy: [0.7, 1, 0.2], worry: [0.8, 1, 0.12], wince: [0.6, 1.2, 0.4], laugh: [0.5, 1.5, 0], warcry: [0.5, 1.5, 0], angry: [0.6, 1.6, 0], annoyed: [0.8, 1.5, 0], relieved: [1.2, 2.2, 0], proud: [1.25, 1.8, 0], sad: [1.5, 1.6, 0], sleepy: [1.9, 1.9, 0], bored: [1.5, 1.5, 0], deadpan: [1.4, 1.2, 0] };
  var FLAT = { brow: 0, raise: 0, raiseL: 0, raiseR: 0, pinch: 0, lid: 0, lidL: 0, lidR: 0, low: 0, happy: 0, tight: 0, pup: 1, jaw: 0, curl: 0, skew: 0, wide: 0, long: 0, sweat: 0, tear: 0, cross: 0 };
  var FACE = {   // back to front. The skin and everything on it slide about underneath; the fur lies over their edge, with a hole to look out of
    bing: ['skin', 'lines', 'eye0', 'eye1', 'mouth', 'own', 'nose', 'brow0', 'brow1', 'cross-l', 'cross-r', 'fur', 'tear-l', 'tear-r', 'sweat'],
    beti: ['face', 'lines', 'eye0', 'eye1', 'mouth', 'own', 'nose', 'brow-l', 'brow-r', 'mane', 'horn-l', 'horn-r', 'tear-l', 'tear-r', 'sweat']
  };
  var PROPS = { bing: ['stick', 'mug', 'sword', 'torch', 'sign'], beti: ['mug', 'sword', 'torch', 'sign'] };   // what a hand can hold
  var CARRY = { bing: { stand: 'staff', row: 'oar', sit: 'stick' }, beti: { stand: 'pole' } };                      // what each pose starts with
  var LOOKS = {   // back to front. ARMS0 to ARMS2 are where an arm goes for each z; z 3 is in front of whoever is next to them, in a scene that has asked for over().
    bing: { sit: ['sit-legs', 'ARMS0', 'sit-body', 'foot-l', 'foot-r', 'ARMS1', 'FACE', 'ARMS2'], free: ['ARMS0', 'LEGS', 'sit-body', 'ARMS1', 'FACE', 'ARMS2'], stand: ['pack', 'ARMS0', 'LEGS', 'sit-body', 'strap', 'ARMS1', 'FACE', 'ARMS2'], row: ['ARMS0', 'sit-body', 'ARMS1', 'FACE', 'ARMS2'] },
    beti: { sit: ['sit-legs', 'ARMS0', 'sit-body', 'foot-l', 'foot-r', 'ARMS1', 'FACE', 'ARMS2'], stand: ['ARMS0', 'LEGS', 'sit-body', 'ARMS1', 'FACE', 'ARMS2'], wave: ['ARMS0', 'LEGS', 'sit-body', 'ARMS1', 'FACE', 'ARMS2'] }
  };
  var LIMB = [0, 400], HELD = [300, 390];   // where the packer put limbs and props (tools/limbs.mjs, tools/puppets.mjs)
  var BOX = { bing: { sit: [-300, 40, 1090, 910], stand: [-80, 50, 820, 870], free: [-260, 40, 1130, 890], row: [-50, 50, 630, 656] }, beti: { sit: [30, 30, 1230, 930], stand: [40, -60, 1290, 980], wave: [30, 60, 1230, 860] } };

  // The last place the visitor pointed, and when.
  var hand = { x: 0, y: 0, at: -1e9 };
  window.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { hand.x = e.clientX; hand.y = e.clientY; hand.at = performance.now(); } }, { passive: true });

  function Mascot(who, pose, sheet, box) {
    var self = this, B = BODY[who], bing = who === 'bing', seated = pose === 'sit', t = any(0, 9), tls = [], standing = !seated && pose !== 'row';
    // What a scene sets. Angles are degrees, the rest are units of the drawing or 0 to 1.
    var p = this.p = { lean: 0, tilt: 0, hx: 0, hy: 0, square: 0, lx: B.home[0], ly: B.home[1], up: 0, squash: 0, puff: 0, bow: 0, tip: 0, up1: 0, x: 0, ear: 0, warm: 0, footL: 0, footR: 0, toes: 0, step: 0, stride: 0, row: 0,
      foldL: 0, foldR: 0, uL: 16, gL: 4, wL: -8, uR: 14, gR: 2, wR: -6, armL: 0, armR: 0, prop: 0, open: 1, hip: 0, walk: 1, sL: 0, sR: 0 };   // sL, sR: where each foot has stepped to. hip: the hips to one side. walk: which way Beti is walking   // armL, armR: swings that whole arm from the shoulder
    Object.keys(FLAT).forEach(function (k) { p[k] = FLAT[k]; });
    var lip = {}, lipTween = null, turns = 0; Object.keys(SHUT).forEach(function (k) { lip[k] = SHUT[k]; });
    var held = CARRY[who][pose] || null, holder = bing ? 0 : 1;   // Bing holds things in the hand on our left, Beti in the one on our right
    var hands = [{ shape: 'rest', z: 1, lit: 0, pop: 1 }, { shape: 'rest', z: 1, lit: 0, pop: 1 }], arms = [{}, {}];
    var beats = any(0, 6), calmness = 1, heave = 1, nerves = 0, weight = 0, rests = 0, shiftAt = any(1, 3), breath = 0, sway = 0, row = 0, nodv = 0, blink = 0, blinkAt = any(1, 3), blinking = -1, again = false, eye = [p.lx, p.ly], head = [0, 0], spin = [0, 0], aim = [0, 0], goal = [0, 0], turnTo = 0, seen = false, neck = 0, turnedAt = -9, wayWas = 0, wayAt = 0, pace = 0, face = [0, 0], drift = [0, 0], wander = [0, 0], dart = [0, 0], dartAt = 0, mood = null, wind = any(0, 9), wide = 1, springs = {}, hair = LOCKS[who].map(function (k) { return { front: null, on: k[0], root: [k[1], k[2]], tip: [k[3], k[4]], wide: k[5], k: k[6], len: Math.hypot(k[3] - k[1], k[4] - k[2]), ox: 0, oy: 0, vx: 0, vy: 0, seed: any(0, 6) }; }), kick = any(0, 6), coals = 0;
    this.who = who; this.curious = true; this.paused = false; this.fire = 0; this.air = 1; this.across = 0.6; this.after = null;   // fire: how much a campfire lights it. air: how much wind gets to it, across: where in the picture it is. after: called once it is drawn
    // A spring that chases a target. What it returns is how far behind (or past) it is: that is what fur, fingers, a pack or a lamp swings by.
    function lag(name, target, k, c, dt, most) {
      var s = springs[name] || (springs[name] = { x: target, v: 0 });
      for (var i = 0; i < 2; i++) { s.v += ((target - s.x) * k - s.v * c) * dt / 2; s.x += s.v * dt / 2; }
      return (s.off = Math.max(-(most || 40), Math.min(most || 40, s.x - target)));
    }
    function off(name) { return springs[name] ? springs[name].off || 0 : 0; }

    // ---- how it bends. Each of these moves one point, q, in place.
    // The skeleton, worked out once a frame. The hips carry everything. The spine curves from them to the chest, and the body is laid along
    // that curve, so it bends and never slants. The head is one solid piece on top, and stays more level than the chest does. Going down
    // is the knees, not the picture: each leg is bent between a hip that moves and a foot that stays where it is.
    var H0 = B.hip, TALL = H0[1] - B.neck[1], SP = 10, bone = { x: [], y: [], a: [], turn: 0, hip: 0, chest: 0, head: 0, neck: [0, 0] }, shins = [{}, {}], RAD = Math.PI / 180;
    function step(i) {   // where a foot is in its step: 0 to 1 on the ground, sliding back under him, then lifted and brought forward
      var f = (((p.step + (i ? 1 : 0)) / 2) % 1 + 1) % 1, down = f < 0.5, k = down ? f * 2 : (f - 0.5) * 2, e = down ? k : sm(k);
      return { x: (down ? 1 - 2 * e : 2 * e - 1) * B.shin[2], up: down ? 0 : Math.sin(Math.PI * k), roll: down ? (k > 0.7 ? (k - 0.7) / 0.3 : 0) : 1 - k };
    }
    function frame() {
      var go = Math.min(1, p.stride), over = go * Math.sin(p.step * Math.PI), low = p.squash, turnd;
      way = bing ? 1 + soft(p.hx + head[0] - 1, 2.5) : soft(p.hx + head[0], 2.1);
      if (bing) {   // he lingers near the two ends of a turn and goes quickly through the front, as a head does
        way += (MIDDLE - way) * p.square; if (t > wayAt) { pace = (way - wayWas) / (t - wayAt); wayWas = way; wayAt = t; }   // square: 1 faces him front wherever he was looking. pace: how fast he is turning
        var was = side, w; side = side ? +(way > MIDDLE - 0.06) : +(way > MIDDLE + 0.06); w = (side ? 2 * MIDDLE - way : way) / MIDDLE; front = w < 0 ? w * 0.2 : w * (0.55 + 0.45 * w);
        // The next drawing takes over while he is turning. Nearly still, he keeps the one he has, so breathing and small looks never flick between two.
        // It comes in a little ahead of him, so the last one is up before he has settled.
        var turning = Math.abs(pace) > 1.2, to = (front + (turning ? Math.max(-0.12, Math.min(0.12, pace * (side ? -0.045 : 0.045))) : 0)) * STEPS;
        if (side !== was) { swap(); drawn = STEPS; } if (Math.abs(to - drawn) > (turning ? 0.55 : 0.95)) drawn = Math.max(0, Math.min(STEPS, Math.round(to)));
      }
      face[0] = way; face[1] = soft(p.hy + head[1], 1.5) + nodv; turnd = way * (bing ? 0.3 : 0.4); lay(); speak();
      var tall = TALL * (1 - low * (standing ? 0.3 : 1.1)) + 4.5 * breath + 9 * p.puff + 5 * Math.max(-1, p.long);
      var hipA = p.lean * (standing ? 0.12 : 0.3) - p.bow * 7 + over * 4 + weight * 2.4, chest = p.lean + sway + p.tip + p.bow * 7 - over * 5 - weight * 1.8 + off('chest') * 0.55;
      var x = H0[0] + p.x - (standing ? p.lean * 1.5 + p.tip * 1.6 : 0) + p.hip + weight * (standing ? 11 : 4) - over * (bing ? 5 : 12);
      var y = H0[1] - p.up + (standing ? low * (low > 0 ? (bing ? 360 : 290) : 260) : 0) + go * (5 - 11 * Math.abs(Math.sin(p.step * Math.PI)));
      bone.turn = turnd; bone.hip = hipA; bone.chest = chest;
      for (var j = 0; j <= SP; j++) { var a = hipA + (chest - hipA) * sm(j / SP); if (j) { var m = (a + bone.a[j - 1]) / 2 * RAD; x += Math.sin(m) * tall / SP; y -= Math.cos(m) * tall / SP; } bone.x[j] = x; bone.y[j] = y; bone.a[j] = a; }
      bone.neck = [B.neck[0], B.neck[1]]; trunk(bone.neck); bone.head = chest * 0.4 + p.tilt + off('head') * 0.6;
    }
    function along(q, j, k, dx, dy) {   // a point dx to the side of the spine and dy above a place on it
      var a = (j < SP ? bone.a[j] + (bone.a[j + 1] - bone.a[j]) * k : bone.a[SP]) * RAD, c = Math.cos(a), s = Math.sin(a), n = Math.min(SP, j + 1);
      q[0] = bone.x[j] + (bone.x[n] - bone.x[j]) * k + c * dx + s * dy; q[1] = bone.y[j] + (bone.y[n] - bone.y[j]) * k + s * dx - c * dy;
    }
    function trunk(q) {
      var belly = Math.exp(-Math.pow((q[1] - B.belly[1]) / 90, 2)), dx = q[0] - H0[0], side = Math.min(1, Math.abs(dx) / 150), up = H0[1] - q[1];
      dx += bone.turn * 22 * belly * (1 - side * side); dx *= 1 + (0.02 * breath + 0.07 * p.puff + 0.55 * Math.max(-0.1, p.squash)) * belly; up -= off('belly') * 0.7 * belly * (1 - side * 0.6);
      if (up <= 0) return along(q, 0, 0, dx, up);
      if (up >= TALL) return along(q, SP, 0, dx, up - TALL);
      var f = up / TALL * SP, j = Math.min(SP - 1, Math.floor(f)); along(q, j, f - j, dx, 0);
    }
    function chest(q) { along(q, SP, 0, q[0] - H0[0], H0[1] - q[1] - TALL); }   // stiff things on his back
    function skullcap(q) {   // the whole head: carried on the neck, turned about it, and slid a little the way it looks
      turn(q, B.neck[0], B.neck[1], bone.head); q[0] += bone.neck[0] - B.neck[0] + way * (bing ? 5 : 7); q[1] += bone.neck[1] - B.neck[1] + face[1] * 7;
    }
    // A leg: a thigh that swings from the hip, and over its end, a shin that curves down into the foot. side: 1 the knee points out, -1 in,
    // between: at us, so the thigh looks shorter.
    function setLeg(i, dt) {
      var o = shins[i], s = i ? 1 : -1, L = B.leg[i], go = Math.min(1, p.stride), at = step(i), S = L[0].slice(), A = L[1].slice(), len = B.shin[0], a = len * B.shin[1], b = len - a, face = bing ? -1 : p.walk;
      var sx = i ? p.sR : p.sL, quick = dt ? Math.abs(sx - (o.sx == null ? sx : o.sx)) / dt : 0; o.sx = sx; o.lift = (o.lift || 0) + (Math.min(26, quick * 0.09) - (o.lift || 0)) * (dt ? 1 - Math.exp(-dt * 26) : 1);   // a foot on the move comes off the ground
      trunk(S); var air = Math.max(0, p.up - 18);
      A[0] += sx + go * (face * at.x + (bing ? (i ? -50 : 60) : 0)) + (air ? p.x : 0) - s * air * 0.12; A[1] -= air + o.lift + go * at.up * (bing ? 40 : 34);
      o.deg = (i ? p.footR : p.footL) + go * -face * (at.up * -8 + at.roll * 16) * (bing ? 1 : 0.6) + Math.min(1, air / 30) * s * (bing ? 5 : 9);
      o.A = [A[0], A[1]]; turn(A, A[0], A[1] + 60, o.deg * 0.35); o.A = [A[0], A[1]];
      var dx = A[0] - S[0], dy = A[1] - S[1], d = Math.hypot(dx, dy) || 1, lim = Math.min(d, len * 0.995), t1 = (a * a + lim * lim - b * b) / (2 * lim), h = Math.sqrt(Math.max(0, a * a - t1 * t1)), side = s * (1 - go) * B.knee * (1 - Math.max(0, Math.min(0.45, p.squash * 4))) + (bing ? -1 : s * 0.5) * go, f = t1 / lim;
      var nx = -dy / d, ny = dx / d, out = nx < 0 ? -1 : 1, E = [S[0] + dx * f + nx * out * h * side, S[1] + dy * f + ny * out * h * side];
      var e = Math.hypot(E[0] - S[0], E[1] - S[1]) || 1; o.S = S; o.t = [(E[0] - S[0]) / e, (E[1] - S[1]) / e]; o.k = Math.max(0.62, e / a); o.knee = a;
      var r = o.deg * RAD, up = Math.min(34, Math.hypot(A[0] - E[0], A[1] - E[1]) * 0.45), C = [A[0] + Math.sin(r) * up, A[1] - Math.cos(r) * up], path = [], j, m;   // the ankle: the shin arrives square to the foot
      for (j = 0; j <= 12; j++) { m = j / 12; path.push(mix(mix(E, C, m), mix(C, A, m), m)); } ribbon(o, path, LN, 1); o.wide = Math.min(1.12, Math.pow(b / Math.max(40, o.total), 0.3));
    }
    var LN = 14;
    // Points at even steps along a path, the way across it at each, and how tight it bends there.
    function ribbon(o, path, n, s) {
      var sum = [0], j, at = 0; for (j = 1; j < path.length; j++) sum.push(sum[j - 1] + Math.hypot(path[j][0] - path[j - 1][0], path[j][1] - path[j - 1][1]));
      var total = o.total = sum[sum.length - 1]; o.p = []; o.n = []; o.r = [];
      for (j = 0; j <= n; j++) { var want = total * j / n; while (at < path.length - 2 && sum[at + 1] < want) at++; o.p.push(mix(path[at], path[at + 1], (want - sum[at]) / Math.max(0.001, sum[at + 1] - sum[at]))); }
      for (j = 0; j <= n; j++) { var q0 = o.p[Math.max(0, j - 1)], q1 = o.p[Math.min(n, j + 1)], l = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1; o.n.push([-(q1[1] - q0[1]) / l * s, (q1[0] - q0[0]) / l * s]); }
      for (j = 0; j <= n; j++) { var j0 = Math.max(0, j - 2), j1 = Math.min(n, j + 2), len = total / n * (j1 - j0); o.r.push(((o.n[j1][1] - o.n[j0][1]) * s * o.n[j][0] - (o.n[j1][0] - o.n[j0][0]) * s * o.n[j][1]) / len); }
    }
    function thigh(i) { return function (q) { var o = shins[i], x = (q[0] - LIMB[0]) * o.k, y = q[1] - LIMB[1]; q[0] = o.S[0] + o.t[0] * x - o.t[1] * y; q[1] = o.S[1] + o.t[1] * x + o.t[0] * y; }; }
    function shin(i, ink) {
      return function (q) {
        var o = shins[i], len = B.shin[0] - o.knee, f = (q[0] - LIMB[0] - o.knee) / len * LN, y = (q[1] - LIMB[1]) * o.wide, j = Math.max(0, Math.min(LN - 1, Math.floor(f))), k = Math.max(0, Math.min(1, f - j)), P = mix(o.p[j], o.p[j + 1], k), n = mix(o.n[j], o.n[j + 1], k), over = f < 0 ? f : f > LN ? f - LN : 0;
        var bend = (o.r[j] + (o.r[j + 1] - o.r[j]) * k) * y; if (bend > 0) { var squash = 1 + Math.pow(bend / 0.86, 3); y /= Math.pow(squash, 1 / 3); if (ink) y += (y > 0 ? 1 : -1) * 7 * (1 - Math.pow(squash, -4 / 3)); }
        q[0] = P[0] + n[0] * y + n[1] * over * len / LN; q[1] = P[1] + n[1] * y - n[0] * over * len / LN;
      };
    }
    function paw(i) { return function (q) { var A = B.leg[i][1], o = shins[i]; q[0] += o.A[0] - A[0]; q[1] += o.A[1] - A[1]; turn(q, o.A[0], o.A[1], o.deg); }; }   // a foot is stiff: it goes where the ankle goes
    // Beti's head is a stack of solid pieces: skull, face, eyes, nose, hair. None of them ever bends when it turns. Each sits on a ball, some
    // further out than others, and slides round it as one piece, a little narrower as it goes round the side: that is what makes it turn
    // and not slant. at: where a piece is, how far it has gone and how wide it is now. Bing's turns through drawings (FEATURES, flow).
    var at = {}, way = 0, drop = 0, say = {};   // way: which way the whole head faces
    var side = 0, front = 0, drawn = 0, marks = bing ? sheet.map.turn : null;   // Bing. side: 1 when he is past the front, turned to our right, where everything on him is mirrored. front: 0 as the master drew him, 1 when he faces us. drawn: which drawing is up
    function spot(name, x, y, out) {
      var F = B.face, o = at[name] || (at[name] = {}), a = bing ? 0 : face[0] * 0.15, b = face[1] * 0.1, r = Math.abs(out) || 1, fx = Math.asin(Math.max(-0.8, Math.min(0.8, (x - F[0]) / r))), fy = Math.asin(Math.max(-0.6, Math.min(0.6, (y - F[1]) / (r * 1.1))));
      o.x = x; o.y = y; o.dx = out * (Math.sin(fx + a) - Math.sin(fx)); o.dy = out * 1.1 * (Math.sin(fy + b) - Math.sin(fy));
      o.kx = out > 0 ? Math.max(0.74, Math.min(1.08, Math.cos(fx + a) / Math.cos(fx))) : 1; o.ky = out > 0 ? Math.max(0.86, Math.min(1.05, Math.cos(fy + b) / Math.cos(fy))) : 1;
    }
    function lay() {
      var F = B.face, O = B.out, i, E = B.eyes, W = B.brows, k; if (bing) { for (k in FEATURES) spot(k, FEATURES[k][0], FEATURES[k][1], FEATURES[k][6]); return; }
      spot('skull', F[0], F[1], 0); spot('face', F[0], F[1], O.face); spot('mouth', B.mouth[0], B.mouth[1], O.mouth); spot('nose', 694, 366, O.nose);
      for (i = 0; i < 2; i++) { spot('eye' + i, E[i][0], E[i][1], O.eye); spot('brow' + i, W[i][0], W[i][1], O.brow); } spot('horn0', 606, 252, O.horn); spot('horn1', 758, 252, O.horn);
    }
    function place(q, name, k) {   // k: which drawing of the turn this piece of Bing's was cut from, if it is drawn for each
      var o = at[name], f = FEATURES[name], j, x, y;
      if (!bing) { q[0] = o.x + (q[0] - o.x) * o.kx + o.dx; q[1] = o.y + (q[1] - o.y) * o.ky + o.dy; return seat(q); }
      j = (k || 0) / STEPS; x = f[0] + (f[3] - f[0]) * j; y = f[1] + (f[4] - f[1]) * j; j = front - j; turn(q, x, y, (f[5] - f[2]) * j);
      q[0] = x + (q[0] - x) * (1 + 0.4 * Math.min(0, front)) + (f[3] - f[0]) * j; q[1] = y + (q[1] - y) * o.ky + (f[4] - f[1]) * j + o.dy; seat(q);
    }
    function seat(q) { if (side) q[0] = 2 * B.axis - q[0]; skullcap(q); }
    // His fur, and the skin behind it. ways: what a point of a drawing does, worked out once: where it is, how it moves as he turns, which locks
    // it belongs to, how much of the near ear it is, and how near the edge of the hole he looks out of.
    var EARED = [398, 348, 428, 344];
    function drawing(kind, k) {
      var ways = [[], []], K = k / STEPS, locks = hair.filter(function (h) { return h.on === kind; });
      function know(x, y) {
        if (k === STEPS && side) x = 2 * B.axis - x;   // one front view does for both ways round
        var o = { x: x, y: y, locks: [] }, m = flow(marks, kind, k)(x, y); o.dx = m[0]; o.dy = m[1]; if (kind === 'skin') return o;
        locks.forEach(function (h, i) { var rx = h.root[0] + h.rootFlow[0] * K, ry = h.root[1] + h.rootFlow[1] * K, dx = h.tip[0] + h.tipFlow[0] * K - rx, dy = h.tip[1] + h.tipFlow[1] * K - ry, len = Math.hypot(dx, dy), s, d, a; dx /= len; dy /= len; s = ((x - rx) * dx + (y - ry) * dy) / len; d = ((x - rx) * dy - (y - ry) * dx) / h.wide; a = s > 0 ? Math.pow(Math.min(1.25, s), 1.7) * Math.exp(-1.2 * d * d) : 0; if (a > 0.02) o.locks.push(h, a); });
        var ex = EARED[0] + (EARED[2] - EARED[0]) * K, ey = EARED[1] + (EARED[3] - EARED[1]) * K; o.ear = 1 - sm((Math.hypot((x - ex) / 34, (y - ey) / 56) - 0.9) / 0.4); o.ex = ex - 26; o.ey = ey + 14;
        o.rim = 0.35 * (1 - sm((Math.hypot((x - 266 - 28 * K) / (78 + 8 * K), (y - 360) / 125) - 1) / 0.45)); return o;
      }
      return function (q, i) {
        var o = ways[k === STEPS ? side : 0][i] || (ways[k === STEPS ? side : 0][i] = know(q[0], q[1])), d = front - K, n; q[0] = o.x + o.dx * d; q[1] = o.y + o.dy * d;
        if (kind === 'skin') { chin(q); q[1] += at.face.dy; return seat(q); }
        if (o.ear > 0 && p.ear) turn(q, o.ex + o.dx * d, o.ey, p.ear * o.ear);
        chin(q); q[1] += at.face.dy * o.rim; q[0] += off('hair') * 0.3 * sm((q[1] - 490) / 95) * (side ? -1 : 1); seat(q);
        for (n = 0; n < o.locks.length; n += 2) { q[0] += o.locks[n].ox * o.locks[n + 1]; q[1] += o.locks[n].oy * o.locks[n + 1]; }
      };
    }
    if (bing) hair.forEach(function (h) { if (h.on === 'fur') { var f = flow(marks, 'fur', 0); h.rootFlow = f(h.root[0], h.root[1]); h.tipFlow = f(h.tip[0], h.tip[1]); } });
    // As he comes past the front he is mirrored, so every lock hands over what it is doing to the one that is now in its place.
    function swap() {
      var locks = hair.filter(function (h) { return h.on === 'fur'; }), now = locks.map(function (h) { return [h.ox, h.oy, h.vx, h.vy]; });
      locks.forEach(function (h) {
        if (h.twin == null) { var x = 2 * B.axis - h.tip[0] - h.tipFlow[0], y = h.tip[1] + h.tipFlow[1], best = 1e9; locks.forEach(function (o, i) { var d = Math.hypot(o.tip[0] + o.tipFlow[0] - x, o.tip[1] + o.tipFlow[1] - y); if (d < best) { best = d; h.twin = i; } }); }
        var n = now[h.twin]; h.ox = n[0]; h.oy = n[1]; h.vx = n[2]; h.vy = n[3]; h.moved = true;
      });
    }
    // What the mouth is doing this frame: the shape it is in, and what the face and the voice add to it. A wide one pushes the chin down.
    function speak() {
      var k, j = p.jaw, o = p.open, sk = p.skew * 5 * (side ? -1 : 1); for (k in lip) say[k] = lip[k];
      say.w = lip.w * (1 + (1 - o) * 0.28) * (1 + p.wide); say.u = lip.u * o; say.l = lip.l * o * (1 + j) + (lip.l + lip.u > 4 ? 8 * j : 0); say.cl = (side ? lip.cr : lip.cl) * o + p.curl * 8 - sk; say.cr = (side ? lip.cl : lip.cr) * o + p.curl * 8 + sk;
      drop = Math.max(0, say.l - (bing ? 30 : 33)) * (bing ? 0.55 : 0.75);
    }
    function chin(q) { var c = B.chin; q[1] += drop * sm((q[1] - c[0]) / (c[1] - c[0])); }
    // The loose locks (LOCKS). Once a frame each one's tip is let go after the place the head has carried it to. A point of fur then moves with
    // its lock, more the nearer it is to the tip.
    function loosen(dt) {
      var w = puppet.wind(self.across) * self.air;
      hair.forEach(function (h) {
        var T = [h.tip[0], h.tip[1]], c = 0.56 * Math.sqrt(h.k), most = h.len * 0.4, push = h.k * (w * (3.4 + 2.6 * Math.sin(t * 6.2 + h.seed)) * h.len / 70 + 0.7 * Math.sin(t * 1.7 + h.seed)), i;
        if (h.tipFlow) { T[0] += h.tipFlow[0] * front; T[1] += h.tipFlow[1] * front; chin(T); seat(T); } else BEND[h.on](T);
        if (h.x == null || h.moved || !dt) { h.x = T[0] + h.ox; h.y = T[1] + h.oy; h.moved = false; }
        for (i = 0; i < 3 && dt; i++) { h.vx += ((T[0] - h.x) * h.k - h.vx * c + push) * dt / 3; h.vy += ((T[1] - h.y) * h.k - h.vy * c - push * 0.18) * dt / 3; h.x += h.vx * dt / 3; h.y += h.vy * dt / 3; }
        var ox = h.x - T[0], oy = h.y - T[1], far = Math.hypot(ox, oy); if (far > most) { var k = most * (1 + 0.35 * (1 - most / far)) / far; ox *= k; oy *= k; h.x = T[0] + ox; h.y = T[1] + oy; }
        h.ox = ox; h.oy = oy;
      });
    }
    function furry(name, bend) {
      var locks = hair.filter(function (h) { return h.on === name; }), told = [];
      return function (q, i) {
        var w = told[i], n; if (!w) { w = told[i] = []; locks.forEach(function (h, at) { var dx = (h.tip[0] - h.root[0]) / h.len, dy = (h.tip[1] - h.root[1]) / h.len, x = q[0] - h.root[0], y = q[1] - h.root[1], s = (x * dx + y * dy) / h.len, d = (x * dy - y * dx) / h.wide, a = s > 0 ? Math.pow(Math.min(1.25, s), 1.7) * Math.exp(-1.2 * d * d) : 0; if (a > 0.02) w.push(at, a); }); }
        bend(q); for (n = 0; n < w.length; n += 2) { q[0] += locks[w[n]].ox * w[n + 1]; q[1] += locks[w[n]].oy * w[n + 1]; }
      };
    }
    // The fur goes with the skull, not with the face. Only its inner edge gives a little when the face goes past behind it.
    function brink(q) { var o = at.face, d = Math.hypot((q[0] - 690) / 102, (q[1] - 372) / 88), w = (0.35 + 0.35 * sm((q[1] - 380) / 40)) * (1 - sm((d - 1) / 0.45)); q[0] += o.dx * w; q[1] += o.dy * w; }
    function skull(q) { chin(q); brink(q); q[0] += off('hair') * 0.3 * sm((q[1] - 450) / 95); seat(q); }
    function eyed(i) { var k = side ? 1 - i : i; return Math.max(p.lid + (k ? p.lidR : p.lidL), blink); }
    var sees = [{}, {}];
    function peer(i) {   // what an eye looks like now
      var o = sees[i], l = eyed(i), R = B.reach, G = B.gaze[i], s = side ? -1 : 1; o.shut = l < 0.04 ? 0 : Math.min(1, l); o.wide = blink < 0.2 ? Math.max(0, -p.lid) : 0; o.low = Math.max(0, p.low); o.happy = p.happy * sm((l - 0.5) * 2); o.tight = p.tight; o.pup = p.pup; o.px = G[0] + eye[0] * R[0] * s + nerves * 0.7 * Math.sin(t * 47); o.py = G[1] + eye[1] * R[1] + nerves * 0.5 * Math.sin(t * 39); o.spark = self.fire ? 0.6 + 0.4 * coals : 0; o.spin = s; return o;
    }
    function furrow() { return Math.max(0, Math.min(1, Math.max(p.pinch * 1.3 - 0.15, p.cross, p.tight, bing ? p.brow * 0.9 - 0.35 : 0))); }   // how hard the brows are pulled together
    function cheek() { return Math.max(0, Math.min(1, p.low * 1.4 + p.happy * 0.6 + p.curl * 0.3)) * (1 - 0.3 * blink); }
    function raised(i) { return p.raise + ((side ? 1 - i : i) ? p.raiseR : p.raiseL); }
    function brow(i, k, name) { var e = B.brows[i], f = FEATURES['brow' + i], j = bing ? (f[3] - f[0]) * (k || 0) / STEPS : 0; name = name || 'brow' + i; return function (q) { turn(q, e[0] + j, e[1], B.brow[i] * p.brow); q[0] += (i ? -7 : 7) * p.pinch; q[1] += blink * 2.5 + p.pinch * 3.5 + p.low * -1.5 - raised(i) * B.lift; place(q, name, k); }; }
    function owned(q) { var m = B.mouth, o = p.open; q[0] = m[0] + (q[0] - m[0]) * (1 + (1 - o) * 0.28) * (1 + p.wide); q[1] = m[1] + (q[1] - m[1]) * o * (1 + p.jaw * 0.8); place(q, 'mouth'); }
    // Drops run down from where they start and come round again. Not there at all until a face asks for one.
    function bead(x, y, fall, key, shift) { return function (q) { var r = (t * 0.55 + shift) % 1, s = p[key] * sm(r / 0.2) * sm((1 - r) / 0.25); q[0] = x + (q[0] - x) * s; q[1] = y + (q[1] - y) * s + fall * r * r; if (key === 'sweat' && bing) { if (side) q[0] = 2 * B.axis - q[0]; seat(q); } else place(q, 'face'); }; }

    // ---- the arms. Once a frame each arm becomes a curve: shoulder, elbow, wrist, with both bends rounded right off. The fur, the hand and
    // whatever is in it are then laid along that curve.
    var A = B.arm, LEN = A[2], N = 22;
    function dir(i, a) { var r = a * Math.PI / 180; return [(i ? 1 : -1) * Math.sin(r), Math.cos(r)]; }
    function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
    function shoulder(i) {
      var u = (i ? p.uR : p.uL) + (i ? p.armR : p.armL), S = A[i].slice(), lift = sm((u - 35) / 80), s = i ? 1 : -1; frame();
      S[1] -= lift * (bing ? 12 : 16) + p.up1; S[0] -= s * lift * 8; trunk(S); return S;
    }
    // The two angles that put a wrist at a point. way 1 bends the elbow out and down, -1 the other way.
    function reach(i, x, y, way) {
      var S = shoulder(i), a = LEN * A[3], b = LEN - a, dx = (x - S[0]) * (i ? 1 : -1), dy = y - S[1], d = Math.max(Math.abs(a - b) + 1, Math.min(a + b - 0.5, Math.hypot(dx, dy))), to = Math.atan2(dx, dy) * 180 / Math.PI;
      var c = Math.acos((a * a + d * d - b * b) / (2 * a * d)) * 180 / Math.PI, e = Math.acos((b * b + d * d - a * a) / (2 * b * d)) * 180 / Math.PI;
      return way < 0 ? [to + c, to - e] : [to - c, to + e];
    }
    function setArm(i, dt) {
      var s = i ? 1 : -1, k = i ? 'R' : 'L', swing = i ? p.armR : p.armL, walk = p.stride * Math.sin(p.step * Math.PI + 0.4) * -s * (held && i === holder ? 3 : 15), lean = -s * (p.lean + sway) * 0.55, air = -off('bounce') * 0.45;
      var shake = nerves * 1.5 * (Math.sin(t * 52 + i * 2) + 0.6 * Math.sin(t * 37 + i));
      var u = p['u' + k] + swing + walk + lean + air + breath * 1.1 + drift[i] * 0.4 + shake * 0.5, g = p['g' + k] + swing + walk * 1.3 + lean + air * 1.5 + breath * 0.6 + drift[i] + shake, w = p['w' + k];
      if (held === 'oar') { u += row * 0.8; g += row * 1.1; w -= row * 0.6; }
      // each joint is late for the one before it: that is the whole difference between an arm and a lever
      var late = lag('f' + k, g, 620, 33, dt, 34) * 0.62, flick = lag('w' + k, g + w, 330, 22, dt, 40) * 0.62, curl = lag('c' + k, g + w + p.lean * -s, 190, 13, dt, 46) * 0.75;
      g += late; var h = g + w + flick - late * 0.5, fast = 1 + Math.min(0.16, Math.abs(late) / 150);   // and it stretches a little when it is quick
      var fold = p['fold' + k]; fast = 1 + (fast - 1) * (1 - fold);
      var S = shoulder(i), a = LEN * A[3] * (1 - fold * 0.35), b = (LEN - a) * fast * (1 - fold), E = [0, 0], W = [0, 0], du = dir(i, u), dg = dir(i, g), dh = dir(i, h), path = [], j;
      E = [S[0] + du[0] * a, S[1] + du[1] * a]; W = [E[0] + dg[0] * b, E[1] + dg[1] * b];
      var P1 = mix(E, S, 0.72), P2 = mix(E, W, 0.72), P3 = mix(W, E, 0.24), P4 = [W[0] + dh[0] * LEN * 0.07, W[1] + dh[1] * LEN * 0.07];
      path.push(S); for (j = 0; j <= 14; j++) { var m = j / 14; path.push(mix(mix(P1, E, m), mix(E, P2, m), m)); } for (j = 0; j <= 6; j++) { m = j / 6; path.push(mix(mix(P3, W, m), mix(W, P4, m), m)); }
      var sum = [0]; for (j = 1; j < path.length; j++) sum.push(sum[j - 1] + Math.hypot(path[j][0] - path[j - 1][0], path[j][1] - path[j - 1][1]));
      var total = sum[sum.length - 1], o = arms[i], at = 0; o.p = []; o.n = []; o.l = [];
      for (j = 0; j <= N; j++) { var want = total * j / N; while (at < path.length - 2 && sum[at + 1] < want) at++; o.p.push(mix(path[at], path[at + 1], (want - sum[at]) / Math.max(0.001, sum[at + 1] - sum[at]))); }
      for (j = 0; j <= N; j++) { var q0 = o.p[Math.max(0, j - 1)], q1 = o.p[Math.min(N, j + 1)], l = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1, tx = (q1[0] - q0[0]) / l, ty = (q1[1] - q0[1]) / l; o.n.push([-ty * s, tx * s]); o.l.push(0.5 - (-ty * s * 0.82 + tx * s * 0.57) * 2.6); }
      // how tight the bend is on each side: the inside of an elbow squashes up to a crease, it doesn't turn inside out
      o.r = []; for (j = 0; j <= N; j++) { var j0 = Math.max(0, j - 2), j1 = Math.min(N, j + 2), along = total / N * (j1 - j0); o.r.push(((o.n[j1][1] - o.n[j0][1]) * s * o.n[j][0] - (o.n[j1][0] - o.n[j0][0]) * s * o.n[j][1]) / along); }
      o.wide = 1 / Math.sqrt(Math.max(0.85, fast)); o.end = [o.n[N][1] * s, -o.n[N][0] * s]; o.start = du;
      var H = hands[i], turnd = handSide(i, H, h, g + w), hs = s * turnd;
      o.w = P4; o.h = h; o.hs = hs; o.side = [-dh[1] * hs, dh[0] * hs]; o.curl = Math.max(-38, Math.min(38, curl)) + off('bounce') * 0.4; o.way = dh; o.loose = Math.max(-9, Math.min(9, (curl + off('bounce')) * 0.3)); o.gust = puppet.wind(self.across) * self.air;
      var light = -(o.side[0] * 0.82 + o.side[1] * 0.57); H.lit = H.lit ? (light > -0.15 ? 1 : 0) : light > 0.15 ? 1 : 0;
      H.pop += (1 - H.pop) * Math.min(1, dt * 16);
    }
    // Which picture a hand gets and which way round. A picture shows the palm or the back, and a right hand's back looks like a left hand's
    // palm, so which way round it goes follows from the side it shows, never from where the arm points. A pose can say which side faces us;
    // if it doesn't, the hand turns the way a wrist does: the back to us when it hangs or points across the body, the palm when it points
    // out or up. Something held always sits in the palm, under the fingers.
    function holding(i) { return (!!held && i === holder) || (i === 1 - holder && held === 'staff'); }   // Bing's lantern is in his other hand
    function handSide(i, H, h, gw) {
      var r = h * Math.PI / 180, lean = Math.sin(r) - 0.35 * Math.cos(r), was = H.art;
      H.auto = H.auto === 'back' ? (lean > 0.15 ? 'palm' : 'back') : (lean < -0.15 ? 'back' : 'palm');
      if (H.shape === 'claw') { H.art = 'claw'; return Math.abs(((gw % 360) + 540) % 360 - 180) < 78 ? -1 : 1; }   // her own claws, as the master draws them
      var view = holding(i) ? 'palm' : H.shape === 'rest' ? 'back' : H.view || H.auto;
      H.art = holding(i) || (H.shape === 'fist' && view === 'palm') ? 'grip' : view === 'back' && H.shape !== 'rest' ? H.shape + '-k' : H.shape;
      if (was && was !== H.art) H.pop = Math.min(H.pop, 0.85);   // a new picture comes in with a small pop, the way a drawn hand changes
      return view === 'back' ? -1 : 1;
    }
    function limb(i, lit, ink) {   // the arm's own drawing runs along x: lay it on the curve. Ink keeps its thickness where the fur is squashed
      return function (q) {
        var o = arms[i], f = (q[0] - LIMB[0]) / LEN * N, y = (q[1] - LIMB[1]) * o.wide, j = Math.max(0, Math.min(N - 1, Math.floor(f))), k = Math.max(0, Math.min(1, f - j)), P = mix(o.p[j], o.p[j + 1], k), n = mix(o.n[j], o.n[j + 1], k), over = f < 0 ? f : f > N ? f - N : 0, tuft = Math.max(0, Math.abs(y) - (bing ? 52 : 64)) / 26, d = f < 0 ? o.start : o.end;
        var bend = (o.r[j] + (o.r[j + 1] - o.r[j]) * k) * y; if (bend > 0) { var squash = 1 + Math.pow(bend / 0.86, 3); y /= Math.pow(squash, 1 / 3); if (ink) y += (y > 0 ? 1 : -1) * 7 * (1 - Math.pow(squash, -4 / 3)); }
        if (tuft) { y += o.loose * tuft; over += (o.loose * (y > 0 ? 1 : -1) * 0.5 + Math.sin(t * 5.1 + f) * 1.6 * o.gust) * tuft * N / LEN; }   // the long tufts at the elbow drag
        q[0] = P[0] + n[0] * y + d[0] * over * LEN / N; q[1] = P[1] + n[1] * y + d[1] * over * LEN / N; if (lit) q[2] = sm((o.l[j] + (o.l[j + 1] - o.l[j]) * k - 0.5) * 1.5 + 0.5);
      };
    }
    function palm(i) {   // a hand sits on the end of the arm, and its fingers trail behind it
      return function (q) {
        var o = arms[i], H = hands[i], x = (q[0] - LIMB[0]) * (2 - H.pop), y = (q[1] - LIMB[1]) * H.pop, far = Math.max(0, x - 18), d = dir(i, o.h + o.curl * Math.max(0, x) / 150 + (held && i === holder ? 0 : 1) * far * 0.026 * Math.sin(t * 1.3 + y * 0.055 + i * 2)), s = o.hs;   // no finger ever quite stops
        q[0] = o.w[0] + d[0] * x - d[1] * s * y; q[1] = o.w[1] + d[1] * x + d[0] * s * y;
      };
    }
    // Something held crosses the palm, stiff, its top on the thumb's side. Where a point of it is now: the flame and the lamp need that.
    function grasp(i) { var o = arms[i], r = 46 * A[4] - 6; return [o.w[0] + o.way[0] * r, o.w[1] + o.way[1] * r]; }
    function angle(i) { var o = arms[i]; return Math.atan2(-o.side[0], o.side[1]) * 180 / Math.PI; }
    function carry(name) {
      return function (q) {
        var G = grasp(holder), x = q[0] - HELD[0], y = q[1] - HELD[1], foot = /staff|lamp|pole|flag/.test(name) ? 0.4 : 1, a = (name === 'mug' ? 0 : angle(holder) * foot) + p.prop + off('prop') * (name === 'mug' ? 0.3 : 0.5 * foot);   // what stands on the ground tips less
        if (/^lamp/.test(name)) { G = grasp(1 - holder); a = off('lamp') + Math.sin(t * 1.7) * 2; }   // it hangs from his other fist by the top of its bail
        if (name === 'stick') { var d = Math.max(0, -y - 30) / 250; x -= d * d * off('stick') * 1.6; }   // springy: the further from his fist, the more it gives
        if (name === 'flag') { var c = Math.max(0, x - 6), v = Math.sin(wind * 5.2 - c * 0.036), z = Math.cos(wind * 5.2 - c * 0.036); y += v * c * 0.075 + c * 0.02 * Math.abs(off('flag')); x += z * c * 0.02 - c * 0.03; }
        q[0] = x; q[1] = y; turn(q, 0, 0, a); q[0] += G[0]; q[1] += G[1];
      };
    }
    function foot(q, heel, deg) { var i = heel[0] > (bing ? 300 : 680) ? 1 : 0; deg += 2.4 * Math.sin(t * (0.8 + i * 0.23) + kick + i * 2) - off('bounce') * 0.35 * (i ? -1 : 1); var curl = sm((790 - q[1]) / 80); q[1] += curl * (p.toes * 9 + 2 * Math.max(0, Math.sin(t * 1.9 + kick + q[0] * 0.07))); turn(q, heel[0], heel[1], deg); perch(q); }
    function perch(q) { q[0] += p.x * 0.5; q[1] -= p.up * 0.7; }   // legs over the edge of a log go up with a bounce, a bit less than the rest
    function nosed(k) { return function (q) { var x = at.nose.x + (bing ? (FEATURES.nose[3] - FEATURES.nose[0]) * k / STEPS : 0), f = 1 + 0.16 * Math.max(0, p.pinch) + 0.16 * p.cross + 0.05 * Math.max(0, breath) * heave + 0.1 * p.puff; q[0] = x + (q[0] - x) * f; q[1] -= p.low * 2.5 + p.happy * 2 - blink; place(q, 'nose', k); }; }
    var BEND = {
      'sit-legs': perch, 'sit-body': trunk, mane: skull, strap: trunk, face: function (q) { chin(q); brink(q); seat(q); }, nose: nosed(0),
      'horn-l': function (q) { place(q, 'horn0'); }, 'horn-r': function (q) { place(q, 'horn1'); }, own: owned,
      'tear-l': bing ? bead(216, 372, 46, 'tear', 0) : bead(632, 376, 46, 'tear', 0), 'tear-r': bing ? bead(296, 362, 46, 'tear', 0.45) : bead(756, 374, 46, 'tear', 0.45), sweat: bing ? bead(186, 300, 40, 'sweat', 0.2) : bead(596, 318, 40, 'sweat', 0.2),
      'brow-l': brow(0), 'brow-r': brow(1), 'cross-l': brow(0, 0, bing && 'cross0'), 'cross-r': brow(1, 0, bing && 'cross1'),
      'foot-l': function (q) { foot(q, bing ? [138, 840] : [524, 842], p.footL); }, 'foot-r': function (q) { foot(q, bing ? [446, 842] : [792, 844], p.footR); },
      pack: function (q) { turn(q, 400, 470, off('pack') * 0.5); q[1] += off('belly') * 1.2; chest(q); }
    };

    var layers = [], slot = [0, 0, 0, 1000];
    LOOKS[who][pose].forEach(function (n) {
      if (n.indexOf('ARMS') === 0) { slot[+n[4]] = layers.length - 0.5; return; }
      if (n === 'LEGS') { [1, 0].forEach(function (i) { var parts = [{ name: 'shin-ink', step: 12, bend: shin(i, true) }, { name: 'shin', step: 12, bend: shin(i) }, { name: 'thigh-ink', step: 60, bend: thigh(i) }, { name: 'thigh', step: 60, bend: thigh(i) }]; parts.splice(B.over ? 1 : 0, 0, { name: 'paw-' + (i ? 'r' : 'l'), step: 60, bend: paw(i) }); layers = layers.concat(parts); }); return; }
      (n === 'FACE' ? FACE[who] : [n]).forEach(function (l) {
        function live(name, box, spotted, see, paint, when) { layers.push({ name: name, step: 400, bend: function (q) { place(q, spotted); }, when: when, live: { box: box, key: see, paint: paint } }); }
        if (l === 'mouth') { var M = B.mouth; live(l, [M[0] - 62, M[1] - 52, 124, 124], 'mouth', function () { var k = ''; for (var n in say) k += Math.round(say[n] * (n === 'ln' || n === 'own' ? 4 : 20)) + ','; return k; }, function (x) { x.translate(M[0], M[1]); x.rotate(M[2] * Math.PI / 180); paintMouth(x, who, say); }, function () { return lip.own < 0.8; }); }
        else if (l === 'lines') live(l, bing ? [170, 250, 170, 160] : [590, 292, 206, 120], 'face', function () { return [furrow(), p.raise + p.raiseL, p.raise + p.raiseR, cheek()].map(function (v) { return Math.round(v * 12); }).join(); }, function (x) { paintLines(x, bing, furrow(), [raised(0), raised(1)], cheek()); }, function () { return furrow() > 0.05 || cheek() > 0.05 || raised(0) > 0.7 || raised(1) > 0.7; });
        else if (l === 'own') layers.push({ name: l, step: 400, bend: owned, when: function () { return lip.own >= 0.8; } });
        else if (/^eye/.test(l)) { var n = +l[3], E = B.eyes[n]; live(l, [E[0] - 46, E[1] - 42, 92, 80], l, function () { var o = peer(n); return [o.shut * 40, o.wide * 20, o.low * 20, o.happy * 20, o.tight * 4, o.pup * 20, o.px * 4, o.py * 4, o.spark * 3].map(Math.round).join(); }, function (x) { x.translate(E[0], E[1]); x.rotate(E[2] * Math.PI / 180); paintEye(x, bing, [E[3], E[4], E[5]], sees[n], n ? 1 : -1); }); }
        else if (bing && /^(skin|fur|nose|brow\d)$/.test(l)) [0, 1].forEach(function (s) {   // one of each for every drawing of the turn, and only the one that is up shows
          for (var k = 0; k <= STEPS; k++) (function (k) {
            var whole = l === 'skin' || l === 'fur', both = whole && k === STEPS; if (both && s) return;
            layers.push({ name: l + (both ? '-f' : (s ? '-r' : '-l') + k), step: l === 'fur' ? 15 : l === 'skin' ? 20 : 400, bend: whole ? drawing(l, k) : l === 'nose' ? nosed(k) : brow(+l[4], k), when: function () { return drawn === k && (both || side === s) && (l[0] !== 'b' || p.cross <= 0.5); } });
          })(k);
        });
        else if (/^cross/.test(l) && bing) layers.push({ name: l, step: 400, bend: BEND[l], when: function () { return p.cross > 0.5; } });
        else if (/^cross/.test(l)) return;
        else if (l === 'sweat' || l.indexOf('tear') === 0) layers.push({ name: l, step: 400, bend: BEND[l], when: function () { return p[l.slice(0, 5).replace('-', '')] > 0.02; } });
        else layers.push({ name: l, step: /^(nose|brow|horn)/.test(l) ? 400 : /^(mane|sit-body)$/.test(l) ? 16 : l === 'face' ? 21 : 26, bend: furry(l, BEND[l]) });
      });
    });
    // Back to front within an arm: its ink, the palm, what it holds, the fingers, then the fur over the wrist.
    [0, 1].forEach(function (i) {
      function at(n) { return function () { return slot[hands[i].z] + i * 0.2 + n * 0.03; }; }
      function add(name, n, bend, step, when) { layers.push({ name: name, step: step, bend: bend, order: at(n), when: when }); }
      var H = hands[i];
      layers.push({ name: 'arm-cap', step: 15, bend: limb(i), order: function () { return slot[0] + i * 0.01; } });
      add('arm-ink', 0, limb(i, false, true), 15);
      ['a', 'b'].forEach(function (k, lit) {
        add('grip-' + k, 1, palm(i), 22, function () { return H.art === 'grip' && H.lit === lit; }); add('over-' + k, 3, palm(i), 22, function () { return H.art === 'grip' && H.lit === lit; });
        HANDS[who].forEach(function (h) { add(h + '-' + k, 1, palm(i), 20, function () { return H.art === h && H.lit === lit; }); });
      });
      add('arm-a', 4, limb(i), 15); add('arm-b', 5, limb(i, true), 15);
      if (i === holder) { var all = PROPS[who].concat(bing ? ['staff', 'oar'] : ['flag', 'pole']); all.forEach(function (m) { add(m, m === 'flag' ? 1.8 : 2, carry(m), m === 'stick' || m === 'flag' ? 24 : 60, function () { return held === m || (m === 'flag' && held === 'pole'); }); }); }
      else if (bing) { add('lamp-glow', -1, carry('lamp-glow'), 400, function () { return held === 'staff'; }); add('lamp', 2, carry('lamp'), 400, function () { return held === 'staff'; }); }
    });
    var fig = this.fig = new puppet.Figure(sheet, layers, box || BOX[who][pose]);
    this.canvas = fig.canvas; this.box = fig.box; this.over = function () { return fig.over(); };
    this.prop = function (x, y) { var q = [x + HELD[0], y + HELD[1]]; carry(held)(q); return q; };   // where a point of what it is holding is now
    this.size = function (w) { fig.size(w); fig.draw(); };

    // ---- what it does by itself, every frame
    this.tick = function (dt) {
      if (self.paused) return;
      dt = Math.min(dt, 0.05); t += dt; wind += dt * (1 + p.stride * 0.6);
      var M = MOODS[mood] || [1, 1, 0]; calmness += ((M[0]) - calmness) * Math.min(1, dt * 4); heave += (M[1] - heave) * Math.min(1, dt * 4); nerves += (M[2] - nerves) * Math.min(1, dt * 5);
      beats += dt * 2 * Math.PI / (B.pace * calmness); var f = beats; breath = (Math.sin(f) + 0.22 * Math.sin(2 * f + 0.6)) * B.deep * heave;
      for (var j = 0; j < 2; j++) drift[j] += (wander[j] - drift[j]) * (1 - Math.exp(-dt * 0.8));
      sway = (Math.sin(t * 0.9) + 0.6 * Math.sin(t * 0.53 + 2)) * 0.55; nodv = Math.sin(f + 0.9) * 0.1;
      if (p.row) { row = p.row * 11 * Math.sin(t * 2.5 - 0.7); sway = p.row * -5.5 * Math.sin(t * 2.5); nodv += p.row * 0.3 * Math.sin(t * 2.5 - 1); } else row = 0;
      // nobody stands still: the weight goes from one foot to the other and back
      if (t > shiftAt) { shiftAt = t + any(bing ? 1.8 : 3, bing ? 4 : 6); rests = rests > 0 ? any(-1, -0.4) : any(0.4, 1); }
      weight += (rests * (p.stride || tls.length ? 0.2 : 1) - weight) * (1 - Math.exp(-dt * 2.6));
      // blinks, sometimes two
      if (blinking >= 0) { blinking += dt; blink = blinking < 0.07 ? sm(blinking / 0.07) : blinking < 0.1 ? 1 : 1 - sm((blinking - 0.1) / 0.12); if (blinking > 0.22) { blinking = -1; blink = 0; blinkAt = t + (again ? 0.12 : any(1.6, bing ? 3.6 : 5)); again = !again && Math.random() < 0.22; } }
      else if (t > blinkAt) blinking = 0;
      // where it looks: at you if you are pointing at something near, otherwise where the scene says, with small darts
      var lx = p.lx, ly = p.ly, watching = false;
      if (self.curious && performance.now() - hand.at < 2600 && (self.poked || !(self.scene && self.scene.acting))) {
        var r = fig.canvas.getBoundingClientRect(), F = B.face, b = fig.box, fx = r.left + r.width * (F[0] - b[0]) / b[2], fy = r.top + r.height * (F[1] - b[1]) / b[3], room = self.scene ? self.scene.getBoundingClientRect() : null;
        // only a pointer near them, over their own scene, catches their eye
        if (room ? hand.x > room.left && hand.x < room.right && hand.y > room.top && hand.y < room.bottom : Math.abs(hand.x - fx) < r.width && Math.abs(hand.y - fy) < r.height) {
          lx = Math.max(-1, Math.min(1, (hand.x - fx) / 330)) * (self.flip || 1); ly = Math.max(-1, Math.min(1, (hand.y - fy) / 300)); watching = true;
        }
      }
      if (watching) { var want = facing(lx); if (!seen || Math.abs(want - turnTo) > 0.35) turnTo = want; seen = true; } else seen = false;   // the eyes follow every move; the head only goes for a real one
      if (!watching && t > dartAt) { dartAt = t + any(0.7, bing ? 1.8 : 3.4); dart = Math.random() < 0.45 ? [0, 0] : [any(-0.4, 0.4), any(-0.35, 0.35)]; }
      if (!watching) { lx += dart[0]; ly += dart[1]; }
      var quick = 1 - Math.exp(-dt * 22), ax = watching ? turnTo : aim[0] + dart[0] * (bing ? 0.2 : 0.4), ay = watching ? ly * 0.7 : aim[1] + dart[1] * 0.35;
      lx = Math.max(-1, Math.min(1, lx)); ly = Math.max(-1, Math.min(1, ly));
      // the eyes get there first, the head swings round after them with a small dip on the way, and the eyes ease back to the middle
      // Bing's eyes flick about as they like, but his head means it: a real turn gets there and stays a moment before it goes anywhere else.
      if (bing) { if (Math.abs(ax - neck) < 0.9) neck = ax; else if (t - turnedAt > (watching ? 0.7 : 1.15)) { neck = ax; turnedAt = t; if (blinking < 0) blinking = 0; } ax = neck; }
      // The head goes there on a smooth curve: it eases out, travels, and settles with hardly any bounce, never a snap.
      for (var n = 0; n < 2; n++) { goal[n] += ((n ? ay : ax) - goal[n]) * (1 - Math.exp(-dt * (bing ? 9 : 11))); spin[n] += ((goal[n] - head[n]) * (bing ? 54 : 58) - spin[n] * 14) * dt; head[n] += spin[n] * dt; }
      nodv += Math.min(0.85, Math.abs(spin[0]) * 0.09);
      eye[0] += (Math.max(-1.2, Math.min(1.2, lx - head[0] * (bing ? 0.2 : 0.22))) - eye[0]) * quick; eye[1] += (ly - eye[1]) * quick;
      // a poke knocks them about on springs of their own, on top of whatever else is going on
      for (var k in JOLT) { var o = JOLT[k]; o.v += (-o.x * 150 - o.v * 11) * dt; o.x += o.v * dt; p[k] += o.x; }
      // fur, pack, lamp and stick catch up late
      var ang = p.tilt + p.lean + (p.row ? sway : 0) + way * (bing ? 7 : 9), high = p.up + p.squash * (standing ? -250 : -150) + (p.stride ? Math.abs(Math.sin(p.step * Math.PI)) * 10 * p.stride : 0), swung = (holder ? p.gR + p.armR : -p.gL - p.armL);
      lag('hair', ang * 1.3 + p.x * 0.4, 190, 11, dt); lag('bounce', high, 260, 13, dt); lag('belly', -high, 230, 10, dt); lag('brow', (p.raise + p.brow) * 20, 300, 14, dt); lag('prop', swung * 0.5 + p.lean * 2 + high * 0.2, 150, 8, dt);
      lag('pack', p.lean * 2 + p.x * 0.2 + high * 0.5, 110, 8, dt); lag('lamp', (p.uR + p.gR + p.armR) * 0.7 + p.stride * Math.sin(p.step * Math.PI + 0.4) * 12 + p.lean * 3 + p.x * 0.4 + high * 0.6, 60, 3.2, dt); lag('stick', swung * 1.2 + p.lean * 1.5, 240, 8, dt); lag('flag', p.gR * 2 + p.x, 60, 5, dt);
      lag('chest', p.lean + p.tip, 300, 22, dt, 14); lag('head', p.lean * 0.8 + p.tilt, 260, 19, dt, 14);   // the chest is late for the hips and the head is late for the chest
      if (self.idle && t > fidgetAt) { fidgetAt = t + any(3.5, 7.5); if (!tls.length && !(self.scene && self.scene.acting) && !self.poked) fidget(); }
      setArm(0, dt); setArm(1, dt); if (standing) { setLeg(0, dt); setLeg(1, dt); } loosen(dt);
      coals = puppet.burn(); fig.glow = p.warm + self.fire * (0.6 + 0.5 * coals); fig.rim = self.fire ? 0.85 * coals : 0; fig.shade = self.fire ? 0.15 - 0.07 * coals : 0;
      fig.draw(); if (self.after) self.after(dt);
      for (k in JOLT) p[k] -= JOLT[k].x;
    };

    // ---- being poked. jab: a knock at a point on the screen, away from it. ruffle: a hand passing over the fur.
    var JOLT = {}; ['lean', 'tilt', 'hx', 'hy', 'squash', 'up1', 'x'].forEach(function (k) { JOLT[k] = { x: 0, v: 0 }; });
    this.local = function (cx, cy) { var r = fig.canvas.getBoundingClientRect(), b = fig.box; var u = (cx - r.left) / r.width; return [b[0] + ((self.flip || 1) < 0 ? 1 - u : u) * b[2], b[1] + (cy - r.top) / r.height * b[3]]; };
    this.jab = function (cx, cy) {
      var q = self.local(cx, cy), F = B.face, d = q[0] < F[0] ? 1 : -1, onHead = Math.hypot((q[0] - F[0]) / 170, (q[1] - F[1]) / 190) < 1;
      if (onHead) { JOLT.hx.v += d * 7; JOLT.tilt.v += d * 55; JOLT.hy.v += 4; if (blinking < 0) blinking = 0; }
      else { JOLT.squash.v += 1.6; JOLT.lean.v += d * 70; JOLT.up1.v -= 50; JOLT.x.v += d * 60; }
      self.ruffle(cx, cy, d * 900, -300);
      return onHead;
    };
    this.ruffle = function (cx, cy, vx, vy) {   // vx, vy: how fast, in the drawing's units a second
      var q = self.local(cx, cy); hair.forEach(function (h) { var n = Math.hypot(h.x - q[0], h.y - q[1]); if (n < 70) { var k = (1 - n / 70) * 0.35; h.vx += Math.max(-900, Math.min(900, vx)) * k; h.vy += Math.max(-900, Math.min(900, vy)) * k; } });
    };
    // Drops whatever it was in the middle of, so a reaction can start now.
    this.stop = function () { tls.slice().forEach(function (tl) { tl.kill(); }); tls.length = 0; lipTween = null; run(moves().to(p, { puff: 0, up: 0, jaw: 0, x: 0, armL: 0, armR: 0, foldL: 0, foldR: 0, up1: 0, bow: 0, squash: 0, duration: 0.25, ease: 'sine.out' })); run(DO.settle()); };   // and the arms go back to how it stands
    this.headTop = function () {   // where the top of its head is on the screen, and whether it is drawn at all
      var r = fig.canvas.getBoundingClientRect(), b = fig.box, F = B.face; if (!r.width) return null;
      return [r.left + r.width * ((self.flip || 1) < 0 ? 1 - (F[0] - b[0]) / b[2] : (F[0] - b[0]) / b[2]), r.top + r.height * (F[1] - (bing ? 215 : 200) - b[1]) / b[3], r.width / b[2]];
    };
    this.wrist = function (i) { return arms[i].w.slice(); };   // where a hand is, in the drawing's own units

    // ---- what a scene can ask for
    function run(tl) { tls.push(tl); tl.eventCallback('onComplete', function () { tls.splice(tls.indexOf(tl), 1); }); tl.paused(self.paused); return tl; }
    this.line = function () { return run(moves()); };
    this.busy = function () { return tls.length > 0; };
    this.pause = function (on) { self.paused = on; tls.forEach(function (tl) { tl.paused(on); }); };
    this.boing = function () { return run(moves().to(p, { squash: 0.1, duration: 0.08, ease: 'power2.out' }).to(p, { squash: 0, duration: 0.6, ease: 'elastic.out(1.2,0.35)' })); };

    // ---- poses. Where everything goes when nobody says otherwise, and the way from one pose to the next.
    var REST = { lean: 0, tilt: 0, hx: 0, hy: 0, squash: 0, bow: 0, tip: 0, up1: 0, ear: 0, toes: 0, footL: 0, footR: 0, x: 0, hip: 0, sL: 0, sR: 0, armL: 0, armR: 0 }, LEAD = { uL: 0.02, uR: 0.035, gL: 0.05, gR: 0.065, wL: 0.09, wR: 0.1, tilt: 0.03, hx: 0.02, hy: 0.03, up1: 0.01 }, idle = null;
    function hand2(i, shape, z, view) { var H = hands[i]; if (H.shape !== shape || H.view !== view) { H.shape = shape; H.view = view; H.pop = 0.8; } if (z != null) H.z = z; }
    // Puts a move on a timeline. pose: a name from POSES, or the same kind of object. o.at: when. o.t: seconds from pose to pose. o.wind: how far
    // it winds up the other way first (0 for none), o.over: how far it goes past. o.only: leave everything the pose doesn't mention as it is.
    function strike(l, pose, o) {
      o = o || {}; var P = typeof pose === 'string' ? POSES[who][pose] : pose, at = o.at == null ? l.duration() : o.at, T = o.t || 0.2, wind = o.wind == null ? 0.14 : o.wind, pre = wind ? Math.min(0.15, T * 0.7) : 0, over = o.over == null ? 1.5 : o.over, to = {}, k;
      if (bing && P.R && P.R[4] === 2) l.call(self.home, null, at);   // a hand on his face needs the face to be where it's drawn
      if (!o.only) for (k in REST) to[k] = REST[k];
      for (k in P) if (k !== 'L' && k !== 'R') to[k] = P[k];
      ['L', 'R'].forEach(function (s, i) { var a = P[s] || (o.only ? null : (idle && idle[s]) || POSES[who].hang[s]); if (!a) return; if (holding(i) && !a.grip && !o.drop) a = idle && idle[s] || a;
        to['u' + s] = a[0]; to['g' + s] = a[1]; to['w' + s] = a[2]; l.call(function () { hand2(i, a[3], a[4], a[5]); }, null, at + pre + T * 0.42); });
      // A forearm that has a long way to go doesn't swing round like a clock hand: it comes up toward us, so for a moment it looks short
      ['L', 'R'].forEach(function (s) {
        if (to['g' + s] == null) return; var from = at + pre + LEAD['g' + s] * Math.min(1.6, T / 0.2), out = { duration: T * 0.42, ease: 'sine.out' }, back = { duration: T * 1.15, ease: 'sine.inOut' };
        out['fold' + s] = function () { return Math.max(0, Math.min(0.6, (Math.abs(to['g' + s] - p['g' + s]) - 50) / 170)); }; back['fold' + s] = 0; l.to(p, out, from).to(p, back, from + T * 0.5);
      });
      ['L', 'R'].forEach(function (s, i) { l.call(function () { wander[i] = to['g' + s] == null ? 0 : any(2, 4.5) * (Math.random() < 0.5 ? -1 : 1); }, null, at + pre + T); });   // and a held pose goes on moving, very slowly
      if (pre) { var back = {}; Object.keys(to).forEach(function (k) { if (k !== 'ear' && k !== 'toes') back[k] = function () { var d = to[k] - p[k]; return p[k] - Math.max(-16, Math.min(16, d * wind)); }; }); back.duration = pre; back.ease = 'sine.out'; l.to(p, back, at); }
      Object.keys(to).forEach(function (k) { var far = /^[ugw][LR]$/.test(k) ? Math.min(1, 60 / Math.max(1, Math.abs(to[k] - p[k]))) : 1, v = { duration: T * 2.1, ease: 'back.out(' + (over * far).toFixed(2) + ')' };   // the further it has come, the smaller the part it goes past by
        v[k] = to[k]; l.to(p, v, at + pre + (LEAD[k] || 0) * Math.min(1.6, T / 0.2)); });
      return l;
    }
    this.strike = function (pose, o) { o = o || {}; o.at = 0; return run(strike(moves(), pose, o)); };
    this.rest = function (pose, now) {   // how it stands when nothing is happening, from here on
      var was = idle, k = holder ? 'R' : 'L'; idle = {}; pose = typeof pose === 'string' ? POSES[who][pose] : pose; for (var n in pose) idle[n] = pose[n]; if (held && was) ['L', 'R'].forEach(function (k, i) { if (holding(i) && !(pose[k] && pose[k].grip) && was[k]) idle[k] = was[k]; });   // a full hand stays where it carries
      if (now) { [['L', 0], ['R', 1]].forEach(function (s) { var a = idle[s[0]] || POSES[who].hang[s[0]]; p['u' + s[0]] = a[0]; p['g' + s[0]] = a[1]; p['w' + s[0]] = a[2]; hand2(s[1], a[3], a[4], a[5]); hands[s[1]].pop = 1; }); for (var m in REST) p[m] = idle[m] == null ? REST[m] : idle[m]; springs = {}; setArm(0, 0); setArm(1, 0); }
      else return self.strike(idle, { t: 0.3, wind: 0.06 });
    };
    this.grab = function (i, x, y, deg, way, z) {   // the arm that puts this hand's palm at a point, its thumb pointing deg round from straight up
      var s = i ? 1 : -1, h = s > 0 ? 180 - (deg + 90) : deg + 270 - 180, a = ((h + 540) % 360) - 180, d = dir(i, a), r = 46 * A[4] - 6 + LEN * 0.07, g = reach(i, x - d[0] * r, y - d[1] * r, way || 1), w = ((a - g[1] + 540) % 360) - 180;
      var a = [g[0], g[1], w, 'fist', z == null ? 1 : z, 'palm']; a.grip = true; return a;
    };
    this.calm = function () { self.home(); self.face(Math.random() < 0.75 ? 'neutral' : bing ? pick(['uneasy', 'happy']) : pick(['smirk', 'soft'])); self.settle(); };   // back to how it sits: mostly a plain face

    // ---- between acts nobody holds still: a glance, an ear, a smile that comes and goes. Only when nothing else is going on.
    var fidgetAt = any(3, 6);
    function fidget() {
      var l = run(moves()), back = mood;
      switch (pick(bing ? ['glance', 'glance', 'ear', 'smile', 'sigh', 'toes', 'blink'] : ['glance', 'glance', 'smirk', 'tilt', 'toes', 'blink', 'stretch'])) {
        case 'glance': var x = any(-1, 1), y = any(-0.4, 0.5); l.call(function () { self.look(x, y); }).call(function () { if (Math.random() < 0.5) self.look(bing ? x * 0.3 : -x * 0.6, y); }, null, any(0.9, 1.4)).call(function () { self.home(); }, null, any(2, 2.6)); break;
        case 'ear': l.add(DO.ears()); break;
        case 'smile': case 'smirk': l.call(function () { self.face(bing ? 'happy' : 'smirk'); }).call(function () { if (mood !== 'neutral') self.face(back); }, null, any(1.2, 2)); break;
        case 'sigh': l.to(p, { puff: 0.5, up1: 6, duration: 0.6, ease: 'sine.inOut' }).to(p, { puff: 0, up1: 0, duration: 0.7, ease: 'sine.inOut' }); break;
        case 'tilt': l.to(p, { tilt: any(5, 8) * (Math.random() < 0.5 ? -1 : 1), duration: 0.5, ease: 'sine.inOut' }).to(p, { tilt: 0, duration: 0.6, ease: 'sine.inOut' }, '+=0.9'); break;
        case 'stretch': l.to(p, { up1: 14, puff: 0.6, lean: -3, duration: 0.7, ease: 'sine.inOut' }).to(p, { up1: 0, puff: 0, lean: 0, duration: 0.6, ease: 'back.out(1.6)' }, '+=0.3'); break;
        case 'toes': l.add(DO.toes()); break;
        default: blinking = 0; again = true;
      }
    }
    this.idle = true;

    // ---- the face. Brows first, then the lids, then the mouth: three beats, a frame or two apart.
    var BROWS = { brow: 1, raise: 1, raiseL: 1, raiseR: 1, pinch: 1, cross: 1 };
    this.say = function (m, s, snap) {   // the mouth flows from the shape it is in to the next one
      var to = { duration: s || 0.22, ease: snap ? 'power2.out' : 'back.out(1.5)', overwrite: true }, M = MOUTHS[who][m]; Object.keys(SHUT).forEach(function (k) { to[k] = M[k] == null ? SHUT[k] : M[k]; });
      if (lipTween && tls.indexOf(lipTween) >= 0) { lipTween.kill(); tls.splice(tls.indexOf(lipTween), 1); }
      return (lipTween = run(gsap.timeline().to(lip, to)));
    };
    this.face = function (name, quick) {   // the face alone. express() moves the head and eyes with it
      var f = FACES[who][name], mine = ++turns, d = quick ? 0.16 : 0.26, l = moves(), fresh = name !== mood, ease = 'back.out(' + (quick ? 2.2 : 1.5) + ')', first = { duration: d, ease: ease }, then = { duration: d, ease: ease }; mood = name; wide = f.open || 1;
      Object.keys(FLAT).forEach(function (k) { (BROWS[k] ? first : then)[k] = f[k] == null ? FLAT[k] : f[k]; });
      if (fresh && !quick) { l.to(p, { open: 0.8, squash: '+=0.012', duration: 0.06, ease: 'sine.out' }, 0); if (blinking < 0 && (f.lid || 0) < 0.8) blinking = 0; }   // a blink and a small gather, then the change
      l.to(p, first, fresh && !quick ? 0.03 : 0).to(p, then, quick ? 0.03 : 0.08).call(function () { if (mine === turns) self.say(f.mouth, quick ? 0.16 : 0.26); }, null, quick ? 0.03 : 0.1).to(p, { open: wide, duration: d, ease: ease }, quick ? 0.05 : 0.1);
      if (fresh && !quick) l.to(p, { squash: '-=0.012', duration: 0.2 }, 0.08);
      return run(l);
    };
    this.express = function (name, quick) {
      var f = FACES[who][name]; self.face(name, quick); if (f.look) self.look(f.look[0], f.look[1]); else self.home();
      return run(moves().to(p, { tilt: f.tilt || 0, hx: f.hx || 0, hy: f.hy || 0, duration: quick ? 0.2 : 0.42, ease: 'back.out(1.7)' }, quick ? 0.02 : 0.1));
    };
    // What is in its hand: one of PROPS, or nothing. That arm goes to where it carries such a thing, and poses leave it there.
    var CARRIED = bing ? { mug: [66, 628, -8], sword: [52, 582, -12], torch: [48, 582, -10], sign: [58, 604, -5] } : { mug: [1044, 656, 8], sword: [1064, 622, 12], torch: [1068, 618, 10], sign: [1058, 630, 5] };
    this.hold = function (what) {
      if (!what && !held) return; var k = holder ? 'R' : 'L', next = {}; held = what || null; springs.prop = null; for (var n in idle) next[n] = idle[n];
      next[k] = CARRIED[what] ? self.grab.apply(self, [holder].concat(CARRIED[what])) : held ? next[k] : POSES[who].hang[k];
      var other = holder ? 'L' : 'R'; if (next[other] && next[other].grip && !holding(1 - holder)) next[other] = POSES[who].hang[other];   // no staff, no lantern
      self.rest(next, true);
    };
    this.mood = function () { return mood; };
    // Where to look, -1 to 1. The head goes too. Bing's face is drawn turned to our left, so it takes a turn just to face us.
    function facing(x) { return bing ? 0.55 + x * (x > 0 ? 2.15 : 1.6) : x * 1.6; }   // past about 0.45 he turns right round to our right
    function gaze(x, y, hx) { if (!bing && Math.abs(hx - aim[0]) > 0.7 && blinking < 0) blinking = 0; p.lx = x; p.ly = y; aim = [hx, y * 0.75]; dart = [0, 0]; dartAt = t + 1; }
    this.look = function (x, y) { gaze(x, y || 0, facing(x)); };
    this.home = function () { gaze(B.home[0], B.home[1], 0); };
    function wag(l, at, n, key, size, s) {   // a hand goes back and forth about where it is: the forearm leads and the wrist is dragged along
      for (var i = 0; i < n; i++) { var e = {}; e['g' + key] = '+=' + (i ? (i % 2 ? -2 : 2) * size : size); e['u' + key] = '+=' + (i ? (i % 2 ? -0.5 : 0.5) * size : size * 0.25); e.duration = s; e.ease = 'sine.inOut'; l.to(p, e, at + i * s); } return l;
    }
    var DO = {
      nod: function (n) { var l = moves(); l.to(p, { hy: -0.35, duration: 0.1, ease: 'sine.out' }); for (var i = 0; i < (n || 2); i++) l.to(p, { hy: 0.95 - i * 0.2, duration: 0.13, ease: 'power2.in' }).to(p, { hy: -0.2, duration: 0.17, ease: 'sine.out' }); return l.to(p, { hy: 0, duration: 0.25, ease: 'back.out(2)' }); },
      no: function () { var f = bing ? 0.55 : 0.9; return moves().to(p, { hx: -f, tilt: -2, duration: 0.14, ease: 'sine.out' }).to(p, { hx: f, tilt: 2, duration: 0.2, repeat: 3, yoyo: true, ease: 'sine.inOut' }).to(p, { hx: 0, tilt: 0, duration: 0.3, ease: 'back.out(2)' }); },
      hop: function (h) {   // down first, then up long, hang a moment, then a squash where it lands
        h = h || 46;
        return moves().to(p, { squash: 0.12, hy: 0.4, duration: 0.14, ease: 'power2.out' }).to(p, { squash: -0.09, hy: -0.4, duration: 0.08, ease: 'power2.in' }).to(p, { up: h, duration: 0.21, ease: 'power3.out' }, '<0.04').to(p, { squash: 0, duration: 0.14 }, '<0.1').to(p, { up: 0, duration: 0.18, ease: 'power3.in' }, '>0.02')
          .to(p, { squash: 0.14, hy: 0.5, duration: 0.07, ease: 'power2.out' }).to(p, { squash: 0, hy: 0, duration: 0.55, ease: 'elastic.out(1.1,0.4)' });
      },
      shiver: function (s) { return moves().to(p, { x: 3.2, duration: 0.035, repeat: Math.round((s || 0.8) / 0.035) | 1, yoyo: true, ease: 'none' }).to(p, { x: 0, duration: 0.05 }); },
      laugh: function (n) {
        var l = moves(); n = n || 5; self.face('laugh'); strike(l, bing ? 'hug' : 'belly', { at: 0, t: 0.2, only: true }); l.to(p, { hy: -0.8, tilt: bing ? 5 : -5, duration: 0.22, ease: 'back.out(2)' }, 0.05);
        for (var i = 0; i < n; i++) { var d = 0.085 + i * 0.006, big = 1 - i / (n + 2); l.to(p, { squash: 0.05 * big, up1: -3, jaw: 0, duration: d, ease: 'sine.out' }, 0.3 + i * d * 2).to(p, { squash: -0.03 * big, up1: 7 * big, jaw: 0.2 * big, duration: d, ease: 'sine.in' }, 0.3 + d + i * d * 2); }
        return l.to(p, { squash: 0, up1: 0, jaw: 0, hy: 0, tilt: 0, duration: 0.4, ease: 'sine.inOut' });
      },
      // Says a line: the mouth flows through each sound, and the head and a hand mark the beats. Give it the words.
      talk: function (line) {
        if (line && self.speech !== false) bubble(self, line);
        var l = moves(), back = FACES[who][mood || (bing ? 'worry' : 'fierce')].mouth, prev = '', beat = 0;
        String(line || 'yeah okay').toLowerCase().split('').forEach(function (c) {
          var s = sound(c), gap = /[.,!?]/.test(c) ? 0.26 : c === ' ' ? 0.045 : 0;
          if (gap) { if (gap > 0.1) { l.call(function () { self.say(SOUNDS[who].m, 0.1, true); }); prev = 'm'; } l.to({}, { duration: gap }); return; }
          if (!s || s === prev) return;
          prev = s; var vowel = /[aeou]/.test(s), m = SOUNDS[who][s], size = vowel ? any(0.88, 1.12) : 0.8, at = l.duration();
          l.call(function () { self.say(m, vowel ? 0.09 : 0.06, true); }).to(p, { open: size, duration: 0.07, ease: 'sine.out' });
          if (vowel && beat++ % 2 === 0) { l.to(p, { hy: any(-0.4, 0.4), tilt: any(-3, 3), raise: '+=0.25', duration: 0.13, ease: 'sine.inOut' }, at).to(p, { raise: '-=0.25', duration: 0.12 }, at + 0.13); }
          l.to({}, { duration: vowel ? any(0.06, 0.1) : 0.035 }, at + 0.07);
        });
        return l.call(function () { self.say(back); }).to(p, { open: wide, hy: 0, tilt: 0, duration: 0.3, ease: 'back.out(2)' });
      },
      settle: function () { return strike(moves(), idle || 'hang', { at: 0, t: 0.32, wind: 0.05, over: 1.2 }); },
      toes: function () { return moves().to(p, { footL: -10, footR: bing ? 2 : 10, toes: 0.8, duration: 0.2, ease: 'back.out(2)' }).to(p, { footL: 5, footR: bing ? 9 : -7, duration: 0.22, repeat: 3, yoyo: true, ease: 'sine.inOut' }).to(p, { footL: 0, footR: 0, toes: 0, duration: 0.5, ease: 'elastic.out(1,0.5)' }); },
      hips: function () { return strike(moves(), 'hips', { at: 0, t: 0.24 }); },
      thumbs: function () { var l = strike(moves(), 'thumb', { at: 0, t: 0.22, over: 2.2 }); return l.to(p, { gR: '+=10', uR: '+=4', duration: 0.12, ease: 'power2.out' }, 0.7).to(p, { gR: '-=10', uR: '-=4', duration: 0.3, ease: 'back.out(3)' }, 0.82); },
      point: function () { return strike(moves(), 'point', { at: 0, t: 0.15, wind: 0.22, over: 1.8 }); }
    };
    if (bing) {
      DO.recoil = function () { var l = strike(moves(), standing ? 'stop' : 'duck', { at: 0, t: 0.13, wind: 0, over: 1.4 }); return l.to(p, { squash: -0.06, hx: 0.5, duration: 0.14, ease: 'power3.out' }, 0).to(p, { squash: 0, duration: 0.5, ease: 'elastic.out(1,0.4)' }, 0.16).to(p, { ear: 14, armL: held ? 11 : 0, duration: 0.14, ease: 'power3.out' }, 0.02).to(p, { toes: -1, footL: -7, footR: 7, duration: 0.14, ease: 'power2.out' }, 0.02); };
      DO.blow = function () {   // a big breath in, then three puffs at whatever he is holding
        var l = moves().to(p, { puff: 1, lean: 5, hy: -0.6, up1: 8, duration: 0.5, ease: 'power2.inOut' }).call(function () { self.face('blow'); }, null, 0.3).to(p, { hx: -1, tilt: -5, lean: -6, up1: 0, armL: 5, duration: 0.18, ease: 'power3.in' });
        for (var i = 0; i < 3; i++) l.to(p, { puff: 0.66 - i * 0.33, hx: -1.15, jaw: 0.1, duration: 0.12 }).to(p, { hx: -0.95, jaw: 0, duration: 0.1 });
        return l;
      };
      DO.sigh = function () { self.face('uneasy'); return moves().to(p, { puff: 1, hy: -0.7, up1: 20, lid: 0.4, armR: 9, bow: -0.35, duration: 0.7, ease: 'sine.inOut' }).to(p, { puff: -0.8, hy: 1.1, up1: -18, armR: -5, tilt: -5, bow: 0.5, squash: 0.07, duration: 0.55, ease: 'power3.out' }).to({}, { duration: 0.45 }).call(function () { self.face('worry'); }).to(p, { puff: 0, hy: 0, up1: 0, armR: 0, tilt: 0, bow: 0, squash: 0, duration: 0.7, ease: 'sine.inOut' }); };
      DO.me = function () { self.face('shock'); var l = strike(moves(), 'me', { at: 0, t: 0.17, over: 2 }); for (var i = 0; i < 3; i++) l.to(p, { gR: '-=9', duration: 0.08, ease: 'power2.in' }, 0.62 + i * 0.22).to(p, { gR: '+=9', duration: 0.12, ease: 'sine.out' }, 0.7 + i * 0.22); return l.to({}, { duration: 0.25 }); };
      DO.cheek = function () { return strike(moves(), 'cheek', { at: 0, t: 0.34, wind: 0.08, over: 1.2 }); };
      DO.offer = function () { var l = strike(moves(), 'offer', { at: 0, t: 0.26, over: 1.6 }); wag(l, 0.75, 4, 'R', -12, 0.15); return l; };   // pats the place next to him
      DO.ears = function () { return moves().to(p, { ear: 11, duration: 0.06, repeat: 5, yoyo: true }).to(p, { ear: 0, duration: 0.1 }); };
      DO.turnStick = function () { return moves().to(p, { armL: 7, duration: 0.5, ease: 'sine.inOut' }).to(p, { armL: -5, duration: 0.6, ease: 'sine.inOut' }).to(p, { armL: 0, duration: 0.5, ease: 'sine.inOut' }); };
      DO.palm = function () { var l = strike(moves(), 'palm', { at: 0, t: 0.2, wind: 0.2 }); self.face('wince'); return l.to(p, { hx: -0.35, duration: 0.18, repeat: 3, yoyo: true, ease: 'sine.inOut' }, 0.7); };   // he can't look
      DO.phew = function () { self.face('relieved'); var l = strike(moves(), 'phew', { at: 0, t: 0.24 }); return l.to(p, { gR: '-=34', uR: '-=8', tilt: -3, duration: 0.42, ease: 'sine.inOut' }, 0.6).to({}, { duration: 0.15 }); };
      DO.fret = function () { var l = strike(moves(), 'fret', { at: 0, t: 0.26 }); self.face('worry'); for (var i = 0; i < 5; i++) l.call(function () { self.say('chew', 0.07, true); }, null, 0.65 + i * 0.24).call(function () { self.say('grimace', 0.08, true); }, null, 0.77 + i * 0.24).to(p, { gR: '-=4', duration: 0.1 }, 0.65 + i * 0.24).to(p, { gR: '+=4', duration: 0.12 }, 0.76 + i * 0.24); return l; };
      DO.yay = function () { self.face('laugh'); return strike(moves(), 'yay', { at: 0, t: 0.16, wind: 0.2, over: 2 }); };
      DO.shrug = function () { self.face('uneasy'); return strike(moves(), 'shrug', { at: 0, t: 0.2, over: 1.8 }).to({}, { duration: 0.6 }); };
    } else {
      DO.claws = function (over) { self.face('fierce'); var P = {}, k; for (k in POSES.beti.claws) P[k] = POSES.beti.claws[k]; if (over) P.L = [60, 170, 6, 'claw', 3]; var l = strike(moves(), P, { at: 0, t: 0.16, wind: 0.2, over: 2 }); l.to(p, { hy: -0.45, squash: -0.04, duration: 0.2, ease: 'back.out(2)' }, 0.12); wag(l, 0.55, 6, 'L', -9, 0.13); wag(l, 0.59, 6, 'R', 9, 0.13); return l; };
      DO.cheer = function () {
        self.face('laugh'); var l = strike(moves(), 'fists', { at: 0, t: 0.13, only: true, wind: 0 });
        for (var i = 0; i < 3; i++) { var a = 0.2 + i * 0.44; l.to(p, { squash: 0.1, hy: 0.4, uL: 50, uR: 46, gL: 140, gR: 132, sL: -12, sR: 12, duration: 0.13, ease: 'power2.out' }, a).to(p, { squash: -0.07, hy: -0.6, up: seated ? 22 : 48 - i * 8, duration: 0.15, ease: 'power3.out' }, a + 0.13).to(p, { uL: 106, uR: 112, gL: 176, gR: 186, sL: -28, sR: 30, duration: 0.17, ease: 'back.out(1.6)' }, a + 0.12).to(p, { up: 0, duration: 0.14, ease: 'power3.in' }, a + 0.3); }
        return l.to(p, { squash: 0.11, duration: 0.07 }).to(p, { squash: 0, hy: 0, duration: 0.55, ease: 'elastic.out(1,0.45)' });
      };
      DO.hello = function () { self.face('grin'); var l = strike(moves(), 'wave', { at: 0, t: 0.2, wind: 0.2, over: 1.8 }); wag(l, 0.42, 7, 'R', 19, 0.15); l.to(p, { tilt: 8, duration: 0.5, ease: 'sine.inOut' }, 0.4).to(p, { tilt: 2, duration: 0.5, ease: 'sine.inOut' }, 0.9); return l; };
      DO.nudge = function (far) { far = far || 0; return moves().to(p, { lean: 5, uL: 34, gL: -30, wL: -20, tilt: 3, duration: 0.22, ease: 'power2.out' }).call(function () { hand2(0, 'fist', 3); }, null, 0.08).to(p, { lean: -11, x: -16 - far, uL: 92, gL: -44, tilt: -5, sL: -36 - far, hip: -16, duration: 0.11, ease: 'power3.in' }).to(p, { lean: -8, duration: 0.12 }).to(p, { lean: 0, x: 0, tilt: 0, sL: 0, hip: 0, duration: 0.6, ease: 'back.out(1.8)' }).call(function () { strike(run(moves()), idle || 'hang', { at: 0, t: 0.28 }); }, null, 0.75); };
      DO.shrug = function () { var l = strike(moves(), 'shrug', { at: 0, t: 0.18, over: 1.8 }); return l.to(p, { brow: 1, raise: 1.2, duration: 0.2, ease: 'back.out(2)' }, 0.1).to({}, { duration: 0.55 }).call(function () { self.settle(); }); };
      DO.pat = function (at) {   // a hand on a shoulder, and three pats. at: where that shoulder is, in her own units
        at = at || [300, 470]; self.face('soft'); var pose = { lean: -8, tilt: -6, hx: -0.4, sL: -24, hip: -14 }, l = moves(), i;
        l.to(p, { lean: 3, hip: 5, duration: 0.14, ease: 'sine.out' }).call(function () {
          var was = [p.lean, p.hip], g; p.lean = pose.lean; p.hip = standing ? pose.hip : 0; g = reach(0, at[0] + 92, at[1] - 4, 1); p.lean = was[0]; p.hip = was[1]; pose.L = [g[0] - 4, g[1] - 4, 62 - g[1], 'rest', 3]; strike(run(moves()), pose, { at: 0, t: 0.24, wind: 0.04 });
        });
        for (i = 0; i < 3; i++) l.to(p, { armL: 13, duration: 0.13, ease: 'sine.out' }, 0.86 + i * 0.3).to(p, { armL: 0, duration: 0.09, ease: 'power2.in' }, 0.99 + i * 0.3);
        return l.to({}, { duration: 0.35 }).call(function () { self.settle(); });
      };
      DO.peek = function () { return moves().to(p, { lean: -9, tilt: -8, hx: -0.6, duration: 0.5, ease: 'back.out(1.3)' }).to({}, { duration: 0.8 }).to(p, { lean: 0, tilt: 0, hx: 0, duration: 0.5, ease: 'back.out(1.5)' }); };
      DO.dance = function () { self.face('grin'); var l = strike(moves(), 'fists', { at: 0, t: 0.16 }); for (var i = 0; i < 6; i++) { var s = i % 2 ? 1 : -1, a = 0.36 + i * 0.3; l.to(p, { lean: 6 * s, tip: -9 * s, tilt: -8 * s, hip: 20 * s, sL: s > 0 ? 14 : -20, sR: s < 0 ? -14 : 20, uL: s < 0 ? 100 : 36, gL: s < 0 ? 176 : 112, uR: s < 0 ? 34 : 104, gR: s < 0 ? 104 : 180, duration: 0.26, ease: 'back.out(1.5)' }, a).to(p, { squash: 0.09, duration: 0.11, ease: 'power2.out' }, a).to(p, { squash: -0.03, duration: 0.16, ease: 'sine.inOut' }, a + 0.12); } return l.call(function () { self.settle(); }); };
      DO.pointLaugh = function (at) {   // at: where his face is, in her own units. Her finger stops just short of it
        self.face('laugh'); var P = POSES.beti.point, to = {}, k, g; for (k in P) to[k] = P[k];
        if (at) { p.lean += P.lean; g = reach(0, at[0] + 330, at[1] + 78, 1); p.lean -= P.lean; to.L = [g[0], g[1], 106 - g[1], 'point', 3]; }
        var l = strike(moves(), to, { at: 0, t: 0.16, wind: 0.2, over: 2 }); for (var i = 0; i < 6; i++) l.to(p, { squash: 0.045, gL: '+=5', jaw: 0, duration: 0.09 }, 0.45 + i * 0.19).to(p, { squash: -0.02, gL: '-=5', jaw: 0.2, duration: 0.1 }, 0.54 + i * 0.19); return l.to(p, { squash: 0, jaw: 0, duration: 0.3 }); };
      DO.slap = function (n) {   // laughs so hard she slaps her knee: one hand on her belly, the other goes up and comes down
        self.face('laugh'); n = n || 3; var l = strike(moves(), { L: [30, -78, -8, 'rest', 1], R: [74, 148, 8, 'open', 1], hy: -0.9, lean: 5, tilt: -6, tip: 5, up1: 8, squash: -0.04 }, { at: 0, t: 0.17, wind: 0.2, over: 1.6 }), i, a;
        for (i = 0; i < n; i++) { a = 0.5 + i * 0.56;
          l.to(p, { uR: 60, gR: -32, wR: -14, lean: -5, hy: 0.5, tilt: 4, tip: -4, squash: 0.07, jaw: 0, duration: 0.12, ease: 'power3.in' }, a).call(function () { hand2(1, 'flat', 1, 'back'); }, null, a + 0.06).to(p, { up: 7, footR: 9, toes: 0.6, duration: 0.05, ease: 'power2.out' }, a + 0.12).to(p, { up: 0, footR: 0, toes: 0, duration: 0.3, ease: 'bounce.out' }, a + 0.17);
          if (i < n - 1) l.to(p, { uR: 72 - i * 8, gR: 144 - i * 14, wR: 8, lean: 5, hy: -0.8, tilt: -6, tip: 4, squash: -0.03, jaw: 0.2, duration: 0.26, ease: 'power2.out' }, a + 0.22).call(function () { hand2(1, 'open', 1); }, null, a + 0.3); }
        return l.to(p, { lean: 0, hy: -0.2, tilt: 0, tip: 0, squash: 0, duration: 0.5, ease: 'back.out(1.6)' });
      };
      DO.plot = function () { self.face('scheming'); var l = strike(moves(), 'plot', { at: 0, t: 0.26 }); for (var i = 0; i < 6; i++) l.to(p, { gL: i % 2 ? '-=10' : '+=10', gR: i % 2 ? '+=10' : '-=10', duration: 0.15, ease: 'sine.inOut' }, 0.6 + i * 0.15); return l; };
      DO.pump = function () { self.face('warcry'); return strike(moves(), 'pump', { at: 0, t: 0.15, wind: 0.24, over: 2 }); };
      DO.shout = function () { return strike(moves(), 'shout', { at: 0, t: 0.22 }); };
    }
    Object.keys(DO).forEach(function (k) { self[k] = function (a) { return run(DO[k](a)); }; });

    // How it starts: what is in its hand decides where that arm is.
    setArm(0, 0); setArm(1, 0); if (standing) { setLeg(0, 0); setLeg(1, 0); }
    var start = { L: POSES[who].hang.L, R: POSES[who].hang.R };
    if (!bing && seated) start = POSES.beti.knees;
    if (held === 'stick') { start.L = this.grab(0, 23, 584, -47); start.R = POSES.bing.knee.R; }
    else if (held === 'staff') { start.L = this.grab(0, 96, 500, 7, 1, 1); start.R = [12, 48, -6, 'fist', 1, 'palm']; start.R.grip = true; }   // and the lantern out to his side
    else if (held === 'oar') start.L = this.grab(0, 96, 520, 8, 1, 1);
    else if (held === 'pole') start.R = this.grab(1, 1050, 630, 2, 1, 1);
    this.rest(start, true);
  }

  // ---- speech bubbles. Whatever they say shows over their head, in the guild's display type, for as long as it takes to read.
  var said = null;
  function bubble(m, text, o) {
    o = o || {}; if (m.said) m.said.done();
    var el = document.createElement('div'), loud = /[A-Z]{4,}/.test(text), last = 0.9 + 0.06 * text.length, gone = false;
    el.className = 'bubble' + (loud ? ' loud' : ''); el.setAttribute('aria-hidden', 'true'); el.textContent = text; document.body.appendChild(el);
    if (o.tell) tell(m, text);
    function follow() {
      var h = m.headTop(); if (!h) { el.style.visibility = 'hidden'; return; }
      var w = el.offsetWidth, vw = document.documentElement.clientWidth, x = h[0] - 34, flip = x + w > vw - 8;
      if (flip) x = h[0] + 34 - w; x = Math.max(8, Math.min(vw - w - 8, x));
      el.classList.toggle('flip', flip); el.style.left = x + window.scrollX + 'px'; el.style.top = h[1] - el.offsetHeight - 14 + window.scrollY + 'px'; el.style.setProperty('--tail', Math.max(14, Math.min(w - 30, h[0] - x - 8)) + 'px'); el.style.visibility = '';
    }
    follow(); gsap.ticker.add(follow);
    gsap.fromTo(el, { scale: 0.3, opacity: 0, rotation: loud ? -8 : -3 }, { scale: 1, opacity: 1, rotation: loud ? -2 : 0, duration: 0.32, ease: 'back.out(2.4)' });
    var bye = gsap.delayedCall(Math.min(3.4, Math.max(1.5, last)), done);
    function done() { if (gone) return; gone = true; bye.kill(); if (m.said === api) m.said = null; gsap.to(el, { scale: 0.6, opacity: 0, y: -10, duration: 0.2, ease: 'power2.in', onComplete: function () { gsap.ticker.remove(follow); el.remove(); } }); }
    var api = m.said = { done: done };
    return api;
  }
  // Screen readers hear what was said after a poke, once: the bubbles themselves are hidden from them.
  function tell(m, text) {
    if (!said) { said = document.createElement('div'); said.className = 'sr-only'; said.setAttribute('role', 'status'); said.setAttribute('aria-live', 'polite'); document.body.appendChild(said); }
    said.textContent = (m.who === 'bing' ? 'Bing' : 'Beti') + ': ' + text;
  }
  // A hand moving over a figure ruffles its fur.
  var stroke = null;
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return; var now = performance.now(), was = stroke; stroke = { x: e.clientX, y: e.clientY, at: now }; if (!was || now - was.at > 80) return;
    cast.forEach(function (m) { if (m.paused) return; var r = m.canvas.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return; var k = m.box[2] / r.width / Math.max(8, now - was.at) * 1000; m.ruffle(e.clientX, e.clientY, (e.clientX - was.x) * k, (e.clientY - was.y) * k); });
  }, { passive: true });

  // ---- poking them. Once is fine. Keep going and they get annoyed, the way a unit in an old strategy game does when you click it too
  // often. Each level: what they might say, and what they do. go(m, other) puts it on a timeline; other is whoever is next to them.
  var ANNOY = {
    bing: [
      [['Hey.', 'Hm?', 'Yes?'], function (l, m) { l.call(function () { m.look(0, 0); m.face('surprised', true); m.ears(); m.boing(); }, null, 0); }],
      [['Can I help you?', 'I felt that.'], function (l, m) { l.call(function () { m.look(0, 0); m.face('annoyed'); }, null, 0); }],
      [['Do you mind?', 'I don’t have a quest for you.'], function (l, m) { l.call(function () { m.look(0, 0); m.face('annoyed'); m.line().to(m.p, { hx: -0.5, duration: 0.12, ease: 'sine.inOut' }).to(m.p, { hx: 0.5, duration: 0.18, repeat: 2, yoyo: true, ease: 'sine.inOut' }).to(m.p, { hx: 0, duration: 0.2 }); }, null, 0); }],
      [['Quit poking me.', 'Not talking to you.'], function (l, m) { l.call(function () { m.look(-1, 0.3); m.face('sulk'); m.line().to(m.p, { hx: -0.6, duration: 0.4, ease: 'back.out(1.5)' }).to(m.p, { hx: 0, duration: 0.5 }, '+=1.6'); }, null, 0); }],
      [['Beti!'], function (l, m, o) {
        l.call(function () { m.look(o ? 1 : 0, 0); m.face('panic', true); m.recoil(); }, null, 0);
        if (o) l.call(function () { o.stop(); o.poked = true; }, null, 0);
        if (o) l.call(function () { o.look(0, 0); o.face('angry'); o.say('frown'); }, null, 0.7).call(function () { if (m.said) m.said.done(); o.talk('Leave him alone. That’s my job.'); o.strike('point', { t: 0.15, wind: 0.24, over: 2 }); }, null, 1).call(function () { o.laugh(4); m.face('deadpan'); }, null, 3.2);
        else l.call(function () { m.palm(); m.talk('Why me?'); }, null, 1.1);
        l.call(function () { m.annoy = 0; if (o) { o.poked = false; o.calm(); } }, null, 4.4);
        return true;
      }]
    ],
    beti: [
      [['Yeah?', 'What’s up?'], function (l, m) { l.call(function () { m.look(0, 0); m.face('smirk'); m.line().to(m.p, { hy: 0.6, duration: 0.14, ease: 'sine.out' }).to(m.p, { hy: 0, duration: 0.3, ease: 'back.out(2)' }); }, null, 0); }],
      [['Ha. Again.', 'That tickles.'], function (l, m) { l.call(function () { m.look(0, 0); m.laugh(3); }, null, 0); }],
      [['Careful.', 'Watch it.'], function (l, m) { l.call(function () { m.look(0, 0); m.face('angry'); m.hips(); }, null, 0); }],
      [['You’re pulling aggro.'], function (l, m) { l.call(function () { m.look(0, 0); m.face('angry'); m.line().to(m.p, { lean: -6, hy: 0.4, duration: 0.3, ease: 'power2.out' }).to(m.p, { lean: 0, hy: 0, duration: 0.6, ease: 'back.out(1.6)' }, '+=1'); }, null, 0); }],
      [['RAAAH!'], function (l, m, o) {
        l.call(function () { m.look(0, 0); m.claws(); m.face('warcry', true); }, null, 0);
        if (o) l.call(function () { o.stop(); o.poked = true; o.look(1, 0); o.face('shock', true); o.recoil(); }, null, 0.25).call(function () { o.talk('Told you.'); o.face('deadpan'); }, null, 1.6);
        l.call(function () { m.settle(); m.face('grin'); m.talk('Okay. We’re good.'); m.annoy = 0; if (o) { o.poked = false; o.calm(); } }, null, o ? 3 : 1.9);
        return true;
      }]
    ]
  };
  // m: who gets poked. o.button: what takes the poke. o.show: the scene's programme (show()), so a poke can cut in. o.other: who is next to
  // them. o.cast: everyone in the scene. o.busy(): true when they can't stop (on the march). o.poke(): the scene's own extra (a boat that rocks).
  function pester(m, o) {
    o = o || {};
    function hit(cx, cy) {
      var now = performance.now(), head = m.jab(cx, cy); if (o.poke) o.poke(head);
      if (now - (m.pokedAt || 0) > 8000) m.annoy = 0; m.pokedAt = now;
      if (now - (m.reactAt || 0) < 700) return; m.reactAt = now;
      var n = m.annoy = Math.min(ANNOY[m.who].length, (m.annoy || 0) + 1), a = ANNOY[m.who][n - 1], line = pick(a[0]);
      if (o.busy && o.busy()) { bubble(m, pick(['Busy.', 'Not now.', 'Walking here.']), { tell: true }); m.face(m.who === 'bing' ? 'annoyed' : 'smirk', true); return; }
      function act(tl) {
        (o.cast || [m]).forEach(function (c) {   // everyone drops what they were doing; whoever is next to them turns to watch
          c.stop(); c.poked = true; if (c === m) return;
          var me = c.canvas.getBoundingClientRect(), it = m.canvas.getBoundingClientRect();
          c.look((it.left + it.width / 2 < me.left + me.width / 2 ? -1 : 1) * (c.flip || 1), 0); c.face(c.who === 'bing' ? 'uneasy' : 'smirk');
        });
        var big = a[1](tl, m, o.other);
        tl.call(function () { m.talk(line); }, null, 0.1).to({}, { duration: big ? 4.6 : 2.4 })
          .call(function () { (o.cast || [m]).forEach(function (c) { c.poked = false; c.calm(); }); });
      }
      if (o.show) o.show.interrupt(act); else act(gsap.timeline());
      tell(m, line);
    }
    var b = o.button;
    if (b) {
      var mouse = false;
      b.addEventListener('pointerdown', function (e) { mouse = e.pointerType === 'mouse'; if (mouse && e.button === 0) hit(e.clientX, e.clientY); });
      b.addEventListener('click', function (e) { if (mouse && e.detail) { mouse = false; return; } var r = b.getBoundingClientRect(); hit(e.detail ? e.clientX : r.left + r.width / 2, e.detail ? e.clientY : r.top + r.height * 0.3); });
    }
    return hit;
  }

  // ---- one clock for all of them. A mascot moves while its scene is on screen.
  // On a phone that can't keep up for two seconds running, they are drawn every second frame from then on, the way cartoons are.
  var cast = [], usual = 16, behind = 0, twos = false, held = 0;
  gsap.ticker.add(function (time, dt) {
    if (document.hidden) return;
    usual += (Math.min(dt, 80) - usual) * 0.05; behind = usual > 27 ? behind + dt : 0; if (behind > 2000) twos = true;
    held += dt; if (twos && held < 30) return;
    dt = held; held = 0;
    cast.forEach(function (m) { if (!m.resting) m.tick(dt / 1000); });
  });
  // make: the figure, ready but not in the page yet. scene: the block whose .away stops it.
  function make(who, pose, o) {
    o = o || {};
    return puppet.sheet(who).then(function (s) {
      var m = new Mascot(who, pose, s, o.box);
      m.face(o.face || 'neutral', true); cast.push(m);   // a scene whose still shows another face asks for it, and calms them once it's live
      var scene = m.scene = o.scene;
      function sync() { var r = !!(scene && scene.classList.contains('away')); if (r !== m.paused) m.pause(r); }
      if (scene) new MutationObserver(sync).observe(scene, { attributes: true, attributeFilter: ['class'] });
      sync();
      return m;
    });
  }
  // Keep a figure as sharp as the space it has. Returns the figure.
  function fit(m) {
    if (window.ResizeObserver) new ResizeObserver(function (es) { var w = es[0].contentRect.width; if (w > 1) m.size(w); }).observe(m.canvas);
    else { var go = function () { m.size(m.canvas.clientWidth || 2); }; window.addEventListener('resize', go); setTimeout(go, 0); }
    return m;
  }
  // A scene's programme: one act, a rest, then another, never the same twice running. acts: functions that put calls on a timeline.
  // It freezes while the scene is off screen.
  function show(scene, acts, o) {
    o = o || {};
    var tl = null, wait = null, bag = [], last = null, first = o.first;
    function quiet() { return scene.classList.contains('away'); }
    function sync() { var r = quiet(); if (tl) tl.paused(r); if (wait) wait.paused(r); }
    function go(act) {
      if (wait) { wait.kill(); wait = null; }
      if (!act) {
        if (!bag.length) bag = acts.slice().sort(function () { return Math.random() - 0.5; });
        act = first || bag.shift(); first = null;
        if (act === last && bag.length) { bag.push(act); act = bag.shift(); }
      }
      last = act; scene.acting = true;
      tl = gsap.timeline({ onComplete: function () { tl = null; scene.acting = false; next(o.rest || 3.5); } });
      act(tl); tl.to({}, { duration: 0.4 }); sync();
    }
    function next(s) { wait = gsap.delayedCall(s, go); sync(); }
    new MutationObserver(sync).observe(scene, { attributes: true, attributeFilter: ['class'] });
    next(o.start == null ? 0.6 : o.start);
    return { busy: function () { return !!tl; }, quiet: quiet, play: function (act) { if (!tl && !quiet()) go(act); },
      interrupt: function (act) { if (tl) { var old = tl; tl = null; old.kill(); } if (o.cut) o.cut(); go(act); } };   // cut: the scene puts back what an act left half done
  }
  window.BYMascots = { pester: pester, bubble: bubble, faces: FACES, sounds: SOUNDS, props: PROPS, poses: POSES, hands: HANDS, mouths: MOUTHS, make: make, fit: fit, show: show, twice: puppet.twice, picture: puppet.picture, pick: pick, any: any, BOX: BOX };
})();
