// Bing and Beti, alive. What each is made of, how they bend, the faces they pull and the things they do. puppet.js does the drawing.
// Bing is the worrier: small quick breaths, eyes that dart, a face that expects the worst. Beti is the loud one: big slow breaths, big
// arms, and she likes winding him up. Both blink, shift their weight, look where you point and settle back by themselves, so a scene
// only has to say what happens: BYMascots.make('bing', 'sit', box).then(function (bing) { bing.face('shock'); bing.recoil(); })
// Positions are in the master drawing's units (1080 square), the same as tools/puppets.mjs.
(function () {
  var puppet = window.BYPuppet, gsap = window.gsap, root = document.documentElement;
  if (!puppet) return;
  function sm(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function near(x, y, cx, cy, rx, ry) { var a = (x - cx) / rx, b = (y - cy) / ry; return Math.exp(-a * a - b * b); }
  function turn(q, cx, cy, deg) { if (!deg) return; var a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), x = q[0] - cx, y = q[1] - cy; q[0] = cx + x * c - y * s; q[1] = cy + x * s + y * c; }
  function any(a, b) { return a + Math.random() * (b - a); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  // A new move takes over from whatever was already moving the same part.
  function moves() { return gsap.timeline({ defaults: { overwrite: 'auto' } }); }

  // Where each body bends. hip: the point the trunk leans about. neck: the point the head turns about. face: the middle of the dome the
  // features slide over when the head turns. eyes: middle, tilt, half width, arch above and below (tools/puppets.mjs draws the same).
  // brow: what brow: 1 does to the two brows, in degrees. home: where the eyes rest. arms: each of her shoulders, then the elbow, then the wrist.
  var BODY = {
    bing: { hip: [300, 700], neck: [300, 505], belly: [300, 610], face: [252, 352, 135, 150], mid: 300, seat: 742, pace: 2.5, deep: 0.8,
      eyes: [[222.5, 351, -3, 22, 13, 6.5], [290.5, 341, -18, 22, 13, 7]], pupils: [[233, 349.5], [300.5, 337.5]], centre: [-10.5, -10], reach: [11, 4.5], home: [0.75, 0],
      brows: [[226, 306], [290, 298]], brow: [-15, 15], mouth: [257, 402], lift: 11 },
    beti: { hip: [682, 705], neck: [686, 560], belly: [680, 660], face: [694, 380, 140, 130], mid: 676, seat: 756, pace: 3.5, deep: 1.35,
      eyes: [[644.5, 353, 0, 26, 15, 15.5], [742.5, 350, 0, 26, 15, 15.5]], pupils: [[646.7, 354], [740.3, 352.7]], centre: [-2, 2], reach: [9, 6], home: [0, 0],
      brows: [[652, 334], [738, 333]], brow: [-24, 24], mouth: [694, 400], lift: 9,
      arms: [[513, 472, 425, 488, 440, 406], [860, 472, 948, 488, 933, 406]] }
  };
  // The faces, sixteen each. A face is the whole attitude, so most carry a turn of the head as well; look: where the eyes go.
  // lid: 1 shut, below 0 wide. happy: shut eyes curve up, not down. low: the lower lid pushed up by a cheek. pup: pupil size. brow: turns both
  // brows, raise lifts them, pinch draws them together. Ending in L or R: that side only, as we see it. mouth: which drawing, then curl bends
  // its corners up, skew lifts our right side, wide and jaw stretch it. long: the whole head stretches (above 0) or bunches up.
  var FACES = {
    bing: {
      worry: { mouth: 'grimace', brow: 0.1, lid: 0.06 },
      uneasy: { mouth: 'flat', brow: 0.6, raise: 0.4, raiseR: 0.5, lid: 0.12, tilt: 3 },
      sideeye: { mouth: 'flat', brow: -0.3, raiseR: 0.9, lid: 0.3, look: [1, 0.1], hx: -0.5, tilt: -3, skew: -0.5 },
      deadpan: { mouth: 'flat', brow: -0.5, raise: -0.3, lid: 0.5, look: [0.1, 0], open: 0.6 },
      shock: { mouth: 'gasp', brow: 1, raise: 1.5, lid: -1, pup: 0.72, long: 0.7, hy: -0.3 },
      panic: { mouth: 'yell', brow: 1.2, raise: 1.3, lid: -1.1, pup: 0.6, long: 0.9, jaw: 0.3, tilt: 5, look: [0.2, 0], sweat: 1 },
      wince: { mouth: 'grimace', brow: -0.9, raise: -0.5, pinch: 0.8, lid: 1, low: 0.6, long: -0.9, tilt: 6, hx: 0.6, wide: 0.12 },
      blow: { mouth: 'blow', brow: -0.3, raise: 0.3, lid: 0.45 },
      relieved: { mouth: 'ah', brow: 0.9, raise: 0.9, lid: 0.85, hy: -0.5, tilt: 4, sweat: 1, curl: 0.5, open: 0.8 },
      happy: { mouth: 'smile', brow: 0.3, raise: 0.9, lid: 0.12, happy: 0.5, low: 0.5, tilt: 3 },
      laugh: { mouth: 'ha', brow: 0.6, raise: 1, lid: 1, happy: 1, jaw: 0.1, hy: -0.5, tilt: 5, long: 0.3 },
      proud: { mouth: 'smirk', brow: -0.6, raise: 0.7, raiseR: 0.5, lid: 0.55, hy: -0.9, tilt: 5, look: [0, 0.2], curl: 0.3 },
      sad: { mouth: 'frown', brow: 1.3, raise: 0.5, pinch: 0.5, lid: 0.3, look: [0, 0.8], hy: 0.7, tilt: -5, tear: 1 },
      annoyed: { mouth: 'frown', cross: 1, raise: -0.3, lid: 0.3, look: [0.8, 0], hy: 0.3, skew: 0.4 },
      sulk: { mouth: 'pout', cross: 1, raise: 0.3, lid: 0.35, look: [-1, 0.4], hx: -0.8, tilt: -4, long: -0.3 },
      sleepy: { mouth: 'ah', brow: 0.5, raise: -0.5, lid: 0.8, lidR: 0.2, look: [0, 0.6], hy: 0.6, tilt: -8, open: 0.7, wide: -0.15 }
    },
    beti: {
      fierce: { mouth: 'roar' },
      warcry: { mouth: 'ha', brow: -0.3, raise: -0.2, pinch: 0.7, lid: -0.4, pup: 0.8, jaw: 0.3, hy: -0.4, long: 0.6, curl: -0.2, wide: -0.1 },
      grin: { mouth: 'grin', brow: 0.6, raise: 0.5, low: 0.35, tilt: -3 },
      smirk: { mouth: 'smirk', brow: 0.15, raise: 0.1, raiseR: 0.9, lid: 0.28, tilt: 4 },
      wink: { mouth: 'grin', brow: 0.5, raiseL: -0.5, raiseR: 1.1, lidL: 1, happy: 1, low: 0.3, tilt: -7, hx: 0.3, skew: 0.5 },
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
  // Talking: which mouth goes with which letters. The sounds that look the same share one.
  var SOUNDS = {
    bing: { a: 'ah', e: 'smile', o: 'gasp', u: 'blow', m: 'flat', f: 'fv', l: 'ah', s: 'fv' },
    beti: { a: 'ah', e: 'grin', o: 'o', u: 'pout', m: 'flat', f: 'fv', l: 'ah', s: 'fv' }
  };
  function sound(c) { return /[ai]/.test(c) ? 'a' : /[ey]/.test(c) ? 'e' : c === 'o' ? 'o' : /[uwq]/.test(c) ? 'u' : /[mbp]/.test(c) ? 'm' : /[fv]/.test(c) ? 'f' : /[lrthn]/.test(c) ? 'l' : /[sczxdgkj]/.test(c) ? 's' : ''; }
  var FLAT = { brow: 0, raise: 0, raiseL: 0, raiseR: 0, pinch: 0, lid: 0, lidL: 0, lidR: 0, low: 0, happy: 0, pup: 1, jaw: 0, curl: 0, skew: 0, wide: 0, long: 0, sweat: 0, tear: 0, cross: 0 };
  var FACE = ['eye-l', 'pupil-l', 'eye-r', 'pupil-r', 'lash-l', 'lash-r', 'nose', 'mouth', 'brow-l', 'brow-r', 'cross-l', 'cross-r', 'tear-l', 'tear-r', 'sweat'];
  var PROPS = { bing: ['stick', 'mug', 'sword', 'torch', 'sign'], beti: ['mug', 'sword', 'torch', 'sign'] };   // what a hand can hold
  var LOOKS = {   // back to front
    bing: { sit: ['sit-legs', 'upper', 'sit-body', 'hand', 'foot-l', 'foot-r', 'head', 'FACE', 'fist', 'PROP', 'fingers'], free: ['upper', 'body', 'hand', 'head', 'FACE', 'fist', 'PROP', 'fingers'], stand: ['pack', 'body', 'strap', 'hand', 'head', 'FACE', 'lamp', 'staff'], row: ['body', 'oar', 'hand', 'head', 'FACE', 'grip'] },
    beti: { sit: ['sit-legs', 'sit-body', 'foot-l', 'foot-r', 'FACE', 'arm-l', 'arm-r', 'PROP', 'fingers'], stand: ['body', 'FACE', 'arm-l', 'flag', 'pole'], wave: ['body', 'FACE', 'arm-l', 'arm-r', 'PROP', 'fingers'] }
  };
  var BOX = { bing: { sit: [-300, 60, 880, 820], stand: [-60, 50, 800, 870], free: [-300, 60, 880, 870], row: [-50, 50, 630, 656] }, beti: { sit: [110, 110, 1150, 770], stand: [110, -60, 1070, 980], wave: [110, 90, 1150, 830] } };
  var MOUTHS = { bing: ['grimace', 'smile', 'gasp', 'blow', 'flat', 'frown', 'yell', 'smirk', 'ah', 'fv', 'ha', 'pout'], beti: ['roar', 'grin', 'o', 'smirk', 'frown', 'flat', 'ah', 'fv', 'ha', 'tongue', 'pout'] };

  // The last place the visitor pointed, and when.
  var hand = { x: 0, y: 0, at: -1e9 };
  window.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { hand.x = e.clientX; hand.y = e.clientY; hand.at = performance.now(); } }, { passive: true });

  function Mascot(who, pose, sheet, box) {
    var self = this, B = BODY[who], seated = pose === 'sit', t = any(0, 9), tls = [], base = seated ? B.seat : who === 'bing' ? 900 : 890;
    // What a scene sets. Angles are degrees, the rest are units of the drawing or 0 to 1.
    var p = this.p = { lean: 0, tilt: 0, hx: 0, hy: 0, lx: B.home[0], ly: B.home[1], up: 0, squash: 0, puff: 0, armL: 0, armR: 0, wristL: 0, wristR: 0, dropL: 0, dropR: 0, claw: 0, handX: 0, handY: 0, handR: 0, footL: 0, footR: 0, toes: 0,
      prop: 0, open: 1, step: 0, stride: 0, row: 0, x: 0, ear: 0, warm: 0 };
    Object.keys(FLAT).forEach(function (k) { p[k] = FLAT[k]; });
    var held = who === 'bing' && seated ? 'stick' : null;
    var breath = 0, sway = 0, row = 0, nodv = 0, blink = 0, blinkAt = any(1, 3), blinking = -1, again = false, eye = [p.lx, p.ly], head = [0, 0], dart = [0, 0], dartAt = 0, mood = null, wind = any(0, 9);
    var mouth = MOUTHS[who][0], wide = 1, springs = {};
    this.who = who; this.curious = true; this.paused = false; this.fire = 0; this.after = null;   // fire: how much a campfire lights it. after: called once it is drawn
    // A spring that chases a target. What it returns is how far behind (or past) it is: that is what fur, a pack or a lamp swings by.
    function lag(name, target, k, c, dt) {
      var s = springs[name] || (springs[name] = { x: target, v: 0 });
      for (var i = 0; i < 2; i++) { s.v += ((target - s.x) * k - s.v * c) * dt / 2; s.x += s.v * dt / 2; }
      return (s.off = Math.max(-40, Math.min(40, s.x - target)));
    }
    function off(name) { return springs[name] ? springs[name].off || 0 : 0; }

    // ---- how it bends. Each of these moves one point, q, in place.
    function weight(y) { return sm((B.hip[1] - y) / (B.hip[1] - B.neck[1])); }
    function trunk(q, k) {   // k: how much of the lean it gets, when that is fixed. Props, hands and the face don't swell with the belly.
      var c = k == null ? Math.exp(-Math.pow((q[1] - B.belly[1]) / 100, 2)) : 0;
      if (k == null) k = weight(q[1]);
      q[0] += (q[0] - B.mid) * (0.02 * breath + 0.07 * p.puff) * c; q[1] += off('belly') * 0.9 * c - (4.5 * breath + 9 * p.puff) * k;
      q[1] = base + (q[1] - base) * (1 - p.squash); q[0] = B.mid + (q[0] - B.mid) * (1 + p.squash * 0.7);
      turn(q, B.hip[0], B.hip[1], (p.lean + sway) * k);
      q[0] += p.x; q[1] -= p.up;
    }
    function legs(q) {   // the standing legs: each foot lifts and swings in turn, the hips rock over the one that is down
      if (!p.stride) return;
      var d = sm((q[1] - 700) / 175), left = sm((B.mid + 28 - q[0]) / 56), s = p.step * Math.PI, a = Math.sin(s), b = -a, L = Math.max(0, a), R = Math.max(0, b), far = who === 'bing' ? 30 : 13;
      q[0] += p.stride * (d * (left * -Math.cos(s) + (1 - left) * Math.cos(s)) * far + (1 - d) * a * 9);
      q[1] -= p.stride * (d * d * (left * L + (1 - left) * R) * 46 + (1 - d) * Math.abs(a) * 10);
    }
    function skull(q, k) {
      // The face turns as if it were on a ball: what comes toward us spreads, what goes round the side bunches up. The rim goes the other way.
      var F = B.face, dx = (q[0] - F[0]) / F[2], dy = (q[1] - F[1]) / F[3], d = sm((1.5 - Math.sqrt(dx * dx + dy * dy)) / 1.1), hx = p.hx + head[0], hy = p.hy + head[1] + nodv, top = who === 'bing' ? 275 : 262;
      var cx = Math.max(-1, Math.min(1, dx)), cy = Math.max(-1, Math.min(1, dy)), a = hx * 0.19, b = hy * 0.13;
      q[0] += k * (F[2] * (cx * (Math.cos(a) - 1) + Math.sqrt(1 - cx * cx) * Math.sin(a)) * d - 6 * hx * (1 - d));
      q[1] += k * (F[3] * (cy * (Math.cos(b) - 1) + Math.sqrt(1 - cy * cy) * Math.sin(b)) * d - 4 * hy * (1 - d));
      if (p.long) { q[1] = B.neck[1] + (q[1] - B.neck[1]) * (1 + k * p.long * 0.06); q[0] = F[0] + (q[0] - F[0]) * (1 - k * p.long * 0.045); }
      var h = Math.max(0, top - q[1]) / 100; q[0] += h * h * off('hair') * 1.5; q[1] += h * off('bounce') * 0.5;
      turn(q, B.neck[0], B.neck[1], k * p.tilt);
    }
    function furry(q) {   // Bing's head and beard are one layer. The beard hangs on his chest and swings late.
      var y = q[1], low = sm((y - 470) / 115), g = near(q[0], q[1], 400, 346, 44, 58);
      turn(q, 372, 362, p.ear * g); q[0] += low * off('hair') * 0.7; q[1] += p.jaw * 26 * near(q[0], q[1], 258, 448, 70, 34);
      skull(q, 1 - 0.55 * low); trunk(q, weight(y));
    }
    function mane(q) {   // Beti's head and body are one drawing, so the head's turn fades out through the mane
      var r = Math.sqrt(Math.pow((q[0] - 688) / 172, 2) + Math.pow((q[1] - 378) / 190, 2)), k = sm((1.42 - r) / 0.5) * sm((655 - q[1]) / 140), y = q[1];
      q[0] += off('hair') * 0.45 * sm((y - 470) / 80) * sm((640 - y) / 90);
      q[1] += p.jaw * 22 * near(q[0], q[1], 694, 450, 78, 24);
      if (k > 0) skull(q, k);
      if (!seated) legs(q);
      for (var i = 0; i < 2; i++) {   // the upper arms are part of this drawing and turn with the arms
        var S = B.arms[i], w = sm((i ? q[0] - S[0] : S[0] - q[0]) / 48) * sm((602 - q[1]) / 42) * sm((q[1] - 378) / 26);
        if (w > 0) turn(q, S[0], S[1], lift(i) * w);
      }
      trunk(q);
    }
    function lift(i) { return i ? p.armR + 20 * p.dropR : p.armL - 20 * p.dropL; }   // how far a shoulder has turned
    function feature(q, more) { q[0] += (p.hx + head[0]) * (more || 0); q[1] += (p.hy + head[1] + nodv) * (more || 0) * 0.7; skull(q, 1); trunk(q, 1); }
    function eyelid(i, part) {
      var e = B.eyes[i], a = e[2] * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
      return function (q) {
        var x = q[0] - e[0], y = q[1] - e[1], u = x * c + y * s, v = -x * s + y * c, m = Math.max(0, 1 - u * u / (e[3] * e[3])), up = -e[4] * m, low = e[5] * m, shut = Math.max(p.lid + (i ? p.lidR : p.lidL), blink), L = Math.max(0, Math.min(1, shut)), to = low + (up * 0.55 - low) * p.happy;
        if (part === 'white' && v > 0) v -= low * 1.15 * p.low * (1 - L);
        if (part === 'white') v += (to - v) * L * 0.97; else v += (to - up) * L;
        if (p.lid < 0 && blink < 0.2) { v += (part === 'white' ? v : up) * -p.lid * 0.42; u *= 1 - p.lid * 0.07; }
        q[0] = e[0] + u * c - v * s; q[1] = e[1] + u * s + v * c; feature(q, 2);
      };
    }
    function pupil(i) {
      var e = B.pupils[i];
      return function (q) { q[0] = e[0] + (q[0] - e[0]) * p.pup + B.centre[i] + eye[0] * B.reach[0]; q[1] = e[1] + (q[1] - e[1]) * p.pup + eye[1] * B.reach[1]; feature(q, 2); };
    }
    function brow(i) { var e = B.brows[i]; return function (q) { turn(q, e[0], e[1], B.brow[i] * p.brow); q[0] += (i ? -7 : 7) * p.pinch; q[1] += blink * 2.5 + p.pinch * 3.5 + p.low * -1.5 - (p.raise + (i ? p.raiseR : p.raiseL)) * B.lift; feature(q, 2); }; }
    function lips(q) { var m = B.mouth; q[0] = m[0] + (q[0] - m[0]) * (1 + (1 - p.open) * 0.28); q[1] = m[1] + (q[1] - m[1]) * p.open; if (q[1] > m[1] - 8) q[1] += (q[1] - m[1] + 8) * p.jaw;
      var u = (q[0] - m[0]) / 42; q[1] -= p.curl * (14 * Math.min(1.7, u * u) - 4) + p.skew * 8 * u; q[0] += (q[0] - m[0]) * p.wide; feature(q, 3); }
    // Drops run down from where they start and come round again. Not there at all until a face asks for one.
    function bead(x, y, way, key, shift) { return function (q) { var r = (t * 0.55 + shift) % 1, s = p[key] * sm(r / 0.2) * sm((1 - r) / 0.25); q[0] = x + (q[0] - x) * s; q[1] = y + (q[1] - y) * s + way * r * r; feature(q, 1.5); }; }
    function arm(i, hold) {   // her forearm swings at the elbow, and the whole arm with the shoulder. drop: 0 claws up, 1 hands down by her sides
      var a = B.arms[i];
      return function (q) {
        var up = sm((a[5] + 34 - q[1]) / 70), down = hold ? 0 : i ? p.dropR : p.dropL, sweep = Math.sin(Math.PI * Math.min(1, Math.max(0, down)));
        if (!hold) {
          var f = p.claw * sm((318 - q[1]) / 70); q[0] += (a[4] - q[0]) * f * 0.16; q[1] += (340 - q[1]) * f * 0.34;
          turn(q, a[4], a[5], up * ((i ? p.wristR : p.wristL) + off('arms') * (i ? 0.5 : -0.5) + (i ? -18 : 18) * sweep));
          turn(q, a[2], a[3], (i ? 158 : -158) * down);
        }
        turn(q, a[0], a[1], lift(i)); trunk(q, 0.92);
      };
    }
    // Something held goes where the palm goes, stiff, and turns with it. A mug stays level.
    function carry(bend, x, y, level) {
      return function (q) {
        var A = [x, y], C = [x, y - 30]; bend(A); bend(C);
        var a = (level == null ? Math.atan2(C[0] - A[0], A[1] - C[1]) * 180 / Math.PI : level) + p.prop + off('prop') * 0.5;
        turn(q, x, y, a); q[0] += A[0] - x; q[1] += A[1] - y;
      };
    }
    function shoulder(q, g) { q[0] += p.handX * g; q[1] += p.handY * g; }
    function roast(q) {   // the stick is springy: the further from his fist, the more it gives
      var d = Math.max(0, Math.hypot(q[0] - 40, q[1] - 570) - 40) / 260;
      turn(q, 165, 627, p.armL + off('stick') * 0.35); q[1] += d * d * off('stick') * 1.6;
      var low = sm((-p.armL - 20) / 70); q[0] -= 30 * low; q[1] -= 14 * low; trunk(q, 0.4);   // hanging down, the arm clears his belly
    }
    function grip(q) { turn(q, 178, 560, p.armL + row); trunk(q, 0.62); }
    var BEND = {
      'sit-legs': function (q) { trunk(q, 0); }, 'sit-body': who === 'beti' ? mane : function (q) { shoulder(q, near(q[0], q[1], 460, 548, 80, 70)); trunk(q); },
      body: who === 'beti' ? mane : function (q) { shoulder(q, near(q[0], q[1], 460, 548, 80, 70)); legs(q); trunk(q); },
      strap: function (q) { legs(q); trunk(q); },
      hand: function (q) { turn(q, 452, 560, p.handR); shoulder(q, 1); trunk(q, weight(530)); },
      head: furry, nose: function (q) { feature(q, 6); }, mouth: lips, upper: function (q) { trunk(q, 0.4); }, fist: roast, stick: roast,
      'tear-l': who === 'bing' ? bead(216, 372, 46, 'tear', 0) : bead(632, 376, 46, 'tear', 0), 'tear-r': who === 'bing' ? bead(296, 362, 46, 'tear', 0.45) : bead(756, 374, 46, 'tear', 0.45), sweat: who === 'bing' ? bead(186, 300, 40, 'sweat', 0.2) : bead(596, 318, 40, 'sweat', 0.2),
      'eye-l': eyelid(0, 'white'), 'eye-r': eyelid(1, 'white'), 'lash-l': eyelid(0), 'lash-r': eyelid(1), 'pupil-l': pupil(0), 'pupil-r': pupil(1), 'brow-l': brow(0), 'brow-r': brow(1), 'cross-l': brow(0), 'cross-r': brow(1),
      'foot-l': function (q) { foot(q, who === 'bing' ? [138, 840] : [524, 842], p.footL); }, 'foot-r': function (q) { foot(q, who === 'bing' ? [446, 842] : [792, 844], p.footR); },
      pack: function (q) { turn(q, 470, 420, off('pack') * 0.5); q[1] += off('belly') * 1.6; trunk(q, 0.8); },
      staff: grip, oar: grip, grip: grip,
      lamp: function (q) { turn(q, 80, 322, off('lamp') * 1.5 + Math.sin(t * 1.7) * 2.5); grip(q); },
      flag: function (q) { var d = Math.max(0, q[0] - 912); q[1] += Math.sin(wind * 5.2 - d * 0.036) * d * 0.075 + d * 0.02 * Math.abs(off('flag')); q[0] += Math.cos(wind * 5.2 - d * 0.036) * d * 0.02 - d * 0.03; turn(q, B.arms[1][0], B.arms[1][1], lift(1)); trunk(q, 0.92); }
    };
    if (who === 'beti') { BEND['arm-l'] = arm(0); BEND['arm-r'] = arm(1); BEND.pole = arm(1, true); BEND.fingers = BEND['arm-r']; } else BEND.fingers = roast;
    var palm = who === 'bing' ? [53, 585] : [905, 345];
    PROPS[who].forEach(function (n) { if (n !== 'stick') BEND[n] = carry(BEND.fingers, palm[0], palm[1], n === 'mug' ? (who === 'bing' ? 51 : 0) : null); });
    function foot(q, heel, deg) { var curl = sm((790 - q[1]) / 80); q[1] += curl * p.toes * 9; turn(q, heel[0], heel[1], deg); trunk(q, 0); }

    var layers = [];
    LOOKS[who][pose].forEach(function (n) {
      (n === 'FACE' ? FACE : [n]).forEach(function (l) {
        if (l === 'mouth') MOUTHS[who].forEach(function (m) { layers.push({ name: m, step: 9, bend: lips, when: function () { return mouth === m; } }); });
        else if (l === 'PROP') PROPS[who].forEach(function (m) { layers.push({ name: m, step: m === 'stick' ? 26 : 34, bend: BEND[m], when: function () { return held === m; } }); });
        else if (/^(cross|brow)/.test(l) && who === 'bing') layers.push({ name: l, step: 8, bend: BEND[l], when: function () { return (p.cross > 0.5) === (l[0] === 'c'); } });
        else if (/^cross/.test(l)) return;
        else if (l === 'fingers' || l === 'sweat' || l.indexOf('tear') === 0) layers.push({ name: l, step: 18, bend: BEND[l], when: function () { return l === 'fingers' ? !!held : p[l.slice(0, 5).replace('-', '')] > 0.02; } });
        else layers.push({ name: l, step: FACE.indexOf(l) >= 0 ? 5 : l === 'head' || l === 'body' || l === 'sit-body' ? 21 : 26, bend: BEND[l], mask: /^eye/.test(l) ? 'set' : /^pupil/.test(l) ? 'in' : '' });
      });
    });
    var fig = this.fig = new puppet.Figure(sheet, layers, box || BOX[who][pose]);
    this.canvas = fig.canvas; this.box = fig.box;
    // Where a point of the drawing is now, after a layer's bending: the marshmallow's flame and the emotes use it.
    this.point = function (layer, x, y) { var q = [x, y]; BEND[layer](q); return q; };
    this.size = function (w) { fig.size(w); fig.draw(); };

    // ---- what it does by itself, every frame
    this.tick = function (dt) {
      if (self.paused) return;
      dt = Math.min(dt, 0.05); t += dt; wind += dt * (1 + p.stride * 0.6);
      var f = t * 2 * Math.PI / B.pace; breath = (Math.sin(f) + 0.22 * Math.sin(2 * f + 0.6)) * B.deep;
      sway = (Math.sin(t * 0.9) + 0.6 * Math.sin(t * 0.53 + 2)) * 0.55; nodv = Math.sin(f + 0.9) * 0.1;
      if (p.row) { row = p.row * 11 * Math.sin(t * 2.5 - 0.7); sway = p.row * -5.5 * Math.sin(t * 2.5); nodv += p.row * 0.3 * Math.sin(t * 2.5 - 1); } else row = 0;
      // blinks, sometimes two
      if (blinking >= 0) { blinking += dt; blink = blinking < 0.07 ? sm(blinking / 0.07) : blinking < 0.1 ? 1 : 1 - sm((blinking - 0.1) / 0.12); if (blinking > 0.22) { blinking = -1; blink = 0; blinkAt = t + (again ? 0.12 : any(1.6, who === 'bing' ? 3.6 : 5)); again = !again && Math.random() < 0.22; } }
      else if (t > blinkAt) blinking = 0;
      // where it looks: at you if you are pointing at something near, otherwise where the scene says, with small darts
      var lx = p.lx, ly = p.ly, watching = false;
      if (self.curious && performance.now() - hand.at < 2600) {
        var r = fig.canvas.getBoundingClientRect(), F = B.face, b = fig.box, fx = r.left + r.width * (F[0] - b[0]) / b[2], fy = r.top + r.height * (F[1] - b[1]) / b[3];
        lx = Math.max(-1, Math.min(1, (hand.x - fx) / 330)) * (self.flip || 1); ly = Math.max(-1, Math.min(1, (hand.y - fy) / 300)); watching = true;
      } else if (t > dartAt) { dartAt = t + any(0.7, who === 'bing' ? 1.8 : 3.4); dart = Math.random() < 0.45 ? [0, 0] : [any(-0.4, 0.4), any(-0.35, 0.35)]; }
      if (!watching) { lx += dart[0]; ly += dart[1]; }
      var quick = 1 - Math.exp(-dt * 22), slow = 1 - Math.exp(-dt * (who === 'bing' ? 6 : 4.5));
      lx = Math.max(-1, Math.min(1, lx)); ly = Math.max(-1, Math.min(1, ly));
      eye[0] += (lx - eye[0]) * quick; eye[1] += (ly - eye[1]) * quick;
      head[0] += ((lx - B.home[0]) * 0.5 - head[0]) * slow; head[1] += (ly * 0.45 - head[1]) * slow;
      // fur, pack, lamp and stick catch up late
      var ang = p.tilt + p.lean + (p.row ? sway : 0) + (p.hx + head[0]) * 9, high = p.up + p.squash * -90 + (p.stride ? Math.abs(Math.sin(p.step * Math.PI)) * 10 * p.stride : 0);
      lag('hair', ang * 1.3 + p.x * 0.4, 190, 11, dt); lag('bounce', high, 260, 13, dt); lag('belly', -high, 230, 10, dt); lag('arms', p.lean * 2 + p.x * 0.3, 170, 10, dt); lag('prop', (who === 'bing' ? p.armL : p.armR) * 1.4 + p.lean * 2 + high * 0.2, 150, 8, dt);
      lag('pack', p.lean * 2 + p.x * 0.2 + high * 0.5, 110, 8, dt); lag('lamp', p.armL * 3 + p.lean * 3 + p.x * 0.4 + high, 60, 3.2, dt); lag('stick', p.armL * 2.6 + p.lean * 1.5, 240, 8, dt); lag('flag', p.armR * 3 + p.x, 60, 5, dt);
      fig.glow = p.warm + self.fire * (0.6 + 0.4 * Math.sin(t * 9.1) * Math.sin(t * 5.3));
      fig.draw(); if (self.after) self.after(dt);
    };

    // ---- what a scene can ask for
    function run(tl) { tls.push(tl); tl.eventCallback('onComplete', function () { tls.splice(tls.indexOf(tl), 1); }); tl.paused(self.paused); return tl; }
    this.line = function () { return run(moves()); };
    this.busy = function () { return tls.length > 0; };
    this.pause = function (on) { self.paused = on; tls.forEach(function (tl) { tl.paused(on); }); };
    this.boing = function () { return run(moves().to(p, { squash: 0.1, duration: 0.08, ease: 'power2.out' }).to(p, { squash: 0, duration: 0.6, ease: 'elastic.out(1.2,0.35)' })); };
    this.calm = function () { self.home(); if (who === 'bing') self.face('worry'); else if (Math.random() < 0.4) { self.face('fierce'); self.arms(0); } else { self.face(pick(['soft', 'smirk', 'grin'])); self.arms(1); } self.settle(); };   // back to how it sits
    this.say = function (m) {   // the mouth closes a little, changes, and opens past its size
      if (m === mouth) return;
      run(moves().to(p, { open: 0.25, duration: 0.06, ease: 'power1.in' }).call(function () { mouth = m; }).to(p, { open: wide, duration: 0.3, ease: 'back.out(3)' }));
    };
    this.face = function (name, quick) {   // the face alone. express() moves the head and eyes with it
      var f = FACES[who][name], to = { duration: quick ? 0.1 : 0.24, ease: quick ? 'power3.out' : 'back.out(1.6)' }; mood = name;
      Object.keys(FLAT).forEach(function (k) { to[k] = f[k] == null ? FLAT[k] : f[k]; });
      wide = f.open || 1; self.say(f.mouth); if (mouth === f.mouth && !tls.length) p.open = wide;
      return run(moves().to(p, to));
    };
    this.express = function (name, quick) {
      var f = FACES[who][name]; self.face(name, quick); if (f.look) self.look(f.look[0], f.look[1]); else self.home();
      return run(moves().to(p, { tilt: f.tilt || 0, hx: f.hx || 0, hy: f.hy || 0, duration: quick ? 0.12 : 0.38, ease: 'back.out(1.7)' }));
    };
    this.hold = function (what) { held = what || null; springs.prop = null; };   // one of PROPS, or nothing
    this.mood = function () { return mood; };
    this.look = function (x, y) { p.lx = x; p.ly = y || 0; dart = [0, 0]; dartAt = t + 1; };
    this.home = function () { self.look(B.home[0], B.home[1]); };
    var DO = {
      nod: function (n) { var l = moves(); for (var i = 0; i < (n || 2); i++) l.to(p, { hy: 0.9, duration: 0.14, ease: 'power2.out' }).to(p, { hy: -0.15, duration: 0.16 }); return l.to(p, { hy: 0, duration: 0.2 }); },
      no: function () { return moves().to(p, { hx: -0.9, duration: 0.14 }).to(p, { hx: 0.9, duration: 0.2, repeat: 3, yoyo: true }).to(p, { hx: 0, duration: 0.25 }); },
      hop: function (h) {   // down first, then up long, then a squash where it lands
        h = h || 46;
        return moves().to(p, { squash: 0.11, duration: 0.13, ease: 'power2.out' }).to(p, { squash: -0.08, duration: 0.1, ease: 'power2.in' }).to(p, { up: h, duration: 0.2, ease: 'power2.out' }, '<0.04').to(p, { up: 0, duration: 0.19, ease: 'power2.in' })
          .to(p, { squash: 0.12, duration: 0.07, ease: 'power2.out' }).to(p, { squash: 0, duration: 0.5, ease: 'elastic.out(1.1,0.4)' });
      },
      shiver: function (s) { return moves().to(p, { x: 3.2, duration: 0.035, repeat: Math.round((s || 0.8) / 0.035) | 1, yoyo: true, ease: 'none' }).to(p, { x: 0, duration: 0.05 }); },
      laugh: function (n) { var l = moves(); self.face('laugh'); l.to(p, { hy: -0.7, tilt: who === 'bing' ? 4 : -4, duration: 0.18 }); for (var i = 0; i < (n || 5); i++) l.to(p, { squash: 0.045, jaw: 0, duration: 0.09 }).to(p, { squash: -0.02, jaw: 0.2, duration: 0.09 }); return l.to(p, { squash: 0, jaw: 0, hy: 0, tilt: 0, duration: 0.3 }); },
      // Says a line: the mouth makes each sound, and the head marks the beats. Give it the words.
      talk: function (line) {
        var l = moves(), back = FACES[who][mood || (who === 'bing' ? 'worry' : 'fierce')].mouth, prev = '', beat = 0;
        String(line || 'yeah okay').toLowerCase().split('').forEach(function (c) {
          var s = sound(c), gap = /[.,!?]/.test(c) ? 0.26 : c === ' ' ? 0.05 : 0;
          if (gap) { if (gap > 0.1) { l.call(function () { mouth = SOUNDS[who].m; }); prev = 'm'; } l.to({}, { duration: gap }); return; }
          if (!s || s === prev) return;
          prev = s; var vowel = /[aeou]/.test(s), m = SOUNDS[who][s];
          l.call(function () { mouth = m; }).to(p, { open: vowel ? any(0.9, 1.12) : 0.72, duration: 0.035, ease: 'power2.out' });
          if (vowel && beat++ % 2 === 0) l.to(p, { hy: any(-0.35, 0.35), tilt: any(-2.5, 2.5), duration: 0.12, ease: 'sine.inOut' }, '<');
          l.to({}, { duration: vowel ? any(0.07, 0.11) : 0.045 });
        });
        return l.call(function () { mouth = back; }).to(p, { open: wide, hy: 0, tilt: 0, duration: 0.25, ease: 'back.out(2)' });
      }
    };
    if (who === 'bing') {
      DO.recoil = function () { return moves().to(p, { lean: 9, tilt: 5, hx: 0.5, squash: -0.05, duration: 0.16, ease: 'power3.out' }).to(p, { handY: -26, handX: -10, handR: -12, ear: 14, duration: 0.16, ease: 'power3.out' }, 0).to(p, { toes: -1, footL: -7, footR: 7, duration: 0.14, ease: 'power2.out' }, 0); };
      DO.settle = function (arm) { return moves().to(p, { lean: 0, tilt: 0, hx: 0, hy: 0, squash: 0, handX: 0, handY: 0, handR: 0, ear: 0, toes: 0, footL: 0, footR: 0, armL: arm || 0, duration: 0.7, ease: 'back.out(1.5)' }); };
      DO.blow = function () {   // a big breath in, then three puffs at whatever he is holding
        var l = moves().to(p, { puff: 1, lean: 4, hy: -0.5, duration: 0.5, ease: 'power2.inOut' }).call(function () { self.face('blow'); }, null, 0.3).to(p, { hx: -1, tilt: -5, lean: -5, armL: 5, duration: 0.18, ease: 'power3.in' });
        for (var i = 0; i < 3; i++) l.to(p, { puff: 0.66 - i * 0.33, hx: -1.15, jaw: 0.1, duration: 0.12 }).to(p, { hx: -0.95, jaw: 0, duration: 0.1 });
        return l;
      };
      DO.sigh = function () { self.face('uneasy'); return moves().to(p, { puff: 1, hy: -0.5, lid: 0.4, duration: 0.7, ease: 'sine.inOut' }).to(p, { puff: -0.6, hy: 0.7, tilt: -3, squash: 0.035, duration: 0.8, ease: 'power2.out' }).call(function () { self.face('worry'); }).to(p, { puff: 0, hy: 0, tilt: 0, squash: 0, duration: 0.6, ease: 'sine.inOut' }); };
      DO.me = function () { self.face('shock'); return moves().to(p, { handY: -14, handR: -20, hy: -0.3, duration: 0.14, ease: 'power3.out' }).to(p, { handX: -12, duration: 0.1, repeat: 5, yoyo: true }).to(p, { handX: 0, handY: 0, handR: 0, hy: 0, duration: 0.35, ease: 'back.out(2)' }); };
      DO.ears = function () { return moves().to(p, { ear: 11, duration: 0.06, repeat: 5, yoyo: true }).to(p, { ear: 0, duration: 0.1 }); };
      DO.toes = function () { return moves().to(p, { footL: -9, toes: 0.7, duration: 0.22 }).to(p, { footR: 9, footL: 4, duration: 0.24 }).to(p, { footL: -8, footR: -4, duration: 0.24 }).to(p, { footL: 0, footR: 0, toes: 0, duration: 0.5, ease: 'elastic.out(1,0.5)' }); };
      DO.turnStick = function () { return moves().to(p, { armL: 7, duration: 0.5, ease: 'sine.inOut' }).to(p, { armL: -5, duration: 0.6, ease: 'sine.inOut' }).to(p, { armL: 0, duration: 0.5, ease: 'sine.inOut' }); };
      DO.stroke = function (s) { return moves().to(p, { lean: -7, armL: -13, hy: 0.4, duration: s * 0.42, ease: 'sine.inOut' }).to(p, { lean: 7, armL: 11, hy: -0.3, puff: 0.5, duration: s * 0.58, ease: 'power1.inOut' }).to(p, { puff: 0, duration: s * 0.2 }, '-=' + s * 0.2); };
    } else {
      DO.claws = function () { self.face('fierce'); self.arms(0, 0.16); return moves().to(p, { armL: -7, armR: 7, claw: 1, wristL: -10, wristR: 10, hy: -0.4, duration: 0.18, ease: 'back.out(2)' }).to(p, { armL: 5, armR: -5, wristL: 12, wristR: -12, duration: 0.15, repeat: 5, yoyo: true, ease: 'sine.inOut' }).to(p, { armL: 0, armR: 0, wristL: 0, wristR: 0, claw: 0, hy: 0, duration: 0.45, ease: 'back.out(1.6)' }); };
      DO.cheer = function () {
        self.face('laugh'); self.arms(0, 0.18); var l = moves();
        for (var i = 0; i < 3; i++) l.to(p, { squash: 0.09, armL: -13, armR: 13, wristL: -8, wristR: 8, duration: 0.13, ease: 'power2.out' }).to(p, { squash: -0.06, up: seated ? 20 : 44, armL: 3, armR: -3, wristL: 4, wristR: -4, duration: 0.15, ease: 'power2.out' }).to(p, { up: 0, duration: 0.13, ease: 'power2.in' });
        return l.to(p, { squash: 0.08, duration: 0.07 }).to(p, { squash: 0, armL: 0, armR: 0, wristL: 0, wristR: 0, duration: 0.5, ease: 'elastic.out(1,0.45)' });
      };
      DO.hello = function () { self.face('grin'); self.arms(1, 0.25, 0); return moves().to(p, { armR: 13, tilt: 5, lean: -2, duration: 0.2, ease: 'power2.out' }).to(p, { wristR: 28, duration: 0.14 }).to(p, { wristR: -14, duration: 0.17, repeat: 5, yoyo: true, ease: 'sine.inOut' }).to(p, { wristR: 0, armR: 0, tilt: 0, lean: 0, duration: 0.4, ease: 'back.out(2)' }); };
      DO.nudge = function () { self.arms(0.3, 0.3, 1); return moves().to(p, { lean: 3, armL: 5, duration: 0.2, ease: 'power2.out' }).to(p, { lean: -10, x: -16, armL: -9, tilt: -4, duration: 0.13, ease: 'power3.in' }).to(p, { lean: 0, x: 0, armL: 0, tilt: 0, duration: 0.6, ease: 'back.out(1.8)' }); };
      // arms(how far down, seconds, her other arm if it differs)
      this.arms = function (l, s, r) { if (pose === 'stand') r = 0;   // that hand has the flag
        return run(moves().to(p, { dropL: l, dropR: r == null ? l : r, duration: s || 0.5, ease: l > p.dropL ? 'power3.inOut' : 'back.out(1.5)' })); };
      DO.shrug = function () { self.arms(0.5, 0.2); return moves().to(p, { squash: -0.05, tilt: 7, brow: 1, raise: 1.2, wristL: -14, wristR: 14, duration: 0.2, ease: 'back.out(2)' }).to({}, { duration: 0.7 }).to(p, { squash: 0, tilt: 0, wristL: 0, wristR: 0, duration: 0.35, ease: 'power2.out' }).call(function () { self.arms(1); }); };
      DO.pat = function () { self.face('soft'); self.arms(0.36, 0.35, 1); return moves().to(p, { lean: -8, tilt: -5, hx: -0.5, duration: 0.45, ease: 'power2.inOut' }).to(p, { wristL: -22, duration: 0.15 }).to(p, { wristL: 6, duration: 0.16, repeat: 5, yoyo: true, ease: 'sine.inOut' }).to(p, { lean: 0, tilt: 0, hx: 0, wristL: 0, duration: 0.5, ease: 'back.out(1.5)' }).call(function () { self.arms(1); }); };
      DO.peek = function () { return moves().to(p, { lean: -9, tilt: -8, hx: -0.6, duration: 0.55, ease: 'power2.inOut' }).to({}, { duration: 0.9 }).to(p, { lean: 0, tilt: 0, hx: 0, duration: 0.5, ease: 'back.out(1.5)' }); };
      DO.dance = function () { self.face('grin'); self.arms(0.4, 0.25); var l = moves(); for (var i = 0; i < 4; i++) { var s = i % 2 ? 1 : -1; l.to(p, { lean: 6 * s, tilt: -7 * s, armL: s < 0 ? 4 : -12, armR: s < 0 ? 12 : -4, squash: 0.05, duration: 0.2, ease: 'power2.out' }).to(p, { squash: -0.03, duration: 0.14 }); } return l.to(p, { lean: 0, tilt: 0, armL: 0, armR: 0, squash: 0, duration: 0.5, ease: 'back.out(1.6)' }); };
      DO.settle = function () { return moves().to(p, { lean: 0, tilt: 0, hx: 0, hy: 0, x: 0, squash: 0, armL: 0, armR: 0, wristL: 0, wristR: 0, claw: 0, duration: 0.6, ease: 'back.out(1.5)' }); };
      DO.toes = function () { return moves().to(p, { footL: -10, footR: 10, toes: 0.8, duration: 0.2 }).to(p, { footL: 7, footR: -7, duration: 0.2, repeat: 3, yoyo: true, ease: 'sine.inOut' }).to(p, { footL: 0, footR: 0, toes: 0, duration: 0.5, ease: 'elastic.out(1,0.5)' }); };
    }
    Object.keys(DO).forEach(function (k) { self[k] = function (a) { return run(DO[k](a)); }; });
  }

  // ---- one clock for all of them. A mascot moves while its scene is on screen and the scenes are not paused.
  var cast = [];
  gsap.ticker.add(function (time, dt) {
    if (document.hidden) return;
    cast.forEach(function (m) { if (!m.resting) m.tick(dt / 1000); });
  });
  // make: the figure, ready but not in the page yet. scene: the block whose .away and the page's .still stop it.
  function make(who, pose, o) {
    o = o || {};
    return puppet.sheet(who).then(function (s) {
      var m = new Mascot(who, pose, s, o.box);
      m.face(who === 'bing' ? 'worry' : 'fierce', true); cast.push(m);
      var scene = o.scene;
      function sync() { var r = root.classList.contains('still') || !!(scene && scene.classList.contains('away')); if (r !== m.paused) m.pause(r); }
      [root, scene].forEach(function (e) { if (e) new MutationObserver(sync).observe(e, { attributes: true, attributeFilter: ['class'] }); });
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
  // It freezes with everything else when the scenes are paused or this one is off screen.
  function show(scene, acts, o) {
    o = o || {};
    var tl = null, wait = null, bag = [], last = null, first = o.first;
    function quiet() { return root.classList.contains('still') || scene.classList.contains('away'); }
    function sync() { var r = quiet(); if (tl) tl.paused(r); if (wait) wait.paused(r); }
    function go(act) {
      if (wait) { wait.kill(); wait = null; }
      if (!act) {
        if (!bag.length) bag = acts.slice().sort(function () { return Math.random() - 0.5; });
        act = first || bag.shift(); first = null;
        if (act === last && bag.length) { bag.push(act); act = bag.shift(); }
      }
      last = act;
      tl = gsap.timeline({ onComplete: function () { tl = null; next(o.rest || 3.5); } });
      act(tl); tl.to({}, { duration: 0.4 }); sync();
    }
    function next(s) { wait = gsap.delayedCall(s, go); sync(); }
    [root, scene].forEach(function (e) { new MutationObserver(sync).observe(e, { attributes: true, attributeFilter: ['class'] }); });
    next(o.start == null ? 0.6 : o.start);
    return { busy: function () { return !!tl; }, quiet: quiet, play: function (act) { if (!tl && !quiet()) go(act); } };
  }
  window.BYMascots = { faces: FACES, sounds: SOUNDS, props: PROPS, make: make, fit: fit, show: show, pick: pick, any: any, BOX: BOX };
})();
