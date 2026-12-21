// The climb: raid progress as a walk up the mountain. The boss list under the picture is the source. One torch per boss stands on
// the trail, lit when the boss is down, and Bing and Beti walk from camp to where the raid is now. The first time, when the picture
// comes into view, the torches light and the number counts up as they pass. After a rest they set out from camp again, and from then
// on the torches stay lit and the number stays put, so the picture never says less than the list. It all stops when you
// scroll away. The two are the puppets from mascots.js, over the drawing; until those load, or without WebGL, they are the
// still cut-outs. If GSAP never loads, everything is simply in place. The stops come from tools/climb-scene.mjs (climb-points.json), in the drawing's own units.
(function () {
  var box = document.querySelector('[data-climb]'), rows = Array.prototype.slice.call(document.querySelectorAll('#bosses li'));
  if (!box || !rows.length) return;
  var gsap = window.gsap, site = window.BYSite || {}, moves = !!(gsap && site.motionOK), NS = 'http://www.w3.org/2000/svg';
  var SCENES = {
    wide: { w: 2400, h: 1300, size: 270, peak: 262, ground: 1120, stops: [[330, 1128], [560, 1092], [790, 1112], [1020, 1050], [1250, 984], [1470, 1020], [1690, 938], [1880, 838], [1710, 752], [1530, 672], [1655, 572], [1790, 470], [1712, 318]] },
    tall: { w: 1000, h: 1300, size: 235, peak: 286, ground: 1150, stops: [[130, 1176], [350, 1150], [590, 1164], [830, 1098], [640, 1010], [420, 956], [215, 884], [400, 800], [610, 742], [770, 660], [610, 574], [486, 476], [560, 340]] }
  };
  // The walkers: their still's size and where the feet are in it, and the point between the feet in the puppet's own units. Both are
  // drawn at one scale, TALL units to the walker's height, so Beti is always the shorter one.
  var TALL = 900, BING = { who: 'bing', src: 'climb-bing.webp', w: 700, h: 880, x: 330, y: 838, foot: [290, 900] }, BETI = { who: 'beti', src: 'climb-beti.webp', w: 770, h: 960, x: 335, y: 872, foot: [665, 884] };
  var cast = window.BYMascots, worlds = window.BYWorld, world = null, asked = false, half = false, pups = null, layer = null, U = 1;
  var down, last, total, counter = document.querySelector('[data-climb-count]');
  function read() {
    rows = Array.prototype.slice.call(document.querySelectorAll('#bosses li'));
    down = rows.map(function (r) { return r.getAttribute('data-state') === 'Down'; }); last = down.lastIndexOf(true); total = down.filter(Boolean).length;
  }
  read();
  var small = window.matchMedia('(max-width: 700px)'), played = false, now = null;

  function el(name, attrs, parent) { var e = document.createElementNS(NS, name); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  // Parts are moved by their transform attribute, about their own foot, so nothing depends on how a browser measures a nested group.
  function tween(node, write, frames) {
    var o = { v: frames[0] }; if (node.run) node.run.kill();
    node.run = gsap.to(o, { keyframes: frames.slice(1).map(function (f) { return { v: f[0], duration: f[1], ease: f[2] || 'sine.inOut' }; }), onUpdate: function () { node.setAttribute('transform', write(o.v)); } });
  }
  function size(v) { return 'scale(' + v + ')'; } function turn(v) { return 'rotate(' + v + ')'; } function lift(v) { return 'translate(0 ' + -v + ')'; }
  // The trail as a table of points and how far along each one is, worked out here. Asking the browser for points on a drawn path
  // costs seconds on a slow phone. Same curve as the picture: smooth through every stop.
  function trail(s) {
    var k = 0.16, xs = [s[0][0]], ys = [s[0][1]], far = [0], stops = [0];
    for (var i = 0; i < s.length - 1; i++) {
      var a = s[i - 1] || s[i], b = s[i], c = s[i + 1], e = s[i + 2] || c;
      for (var j = 1; j <= 24; j++) {
        var t = j / 24, u = 1 - t, p = [0, 1].map(function (d) {
          return u * u * u * b[d] + 3 * u * u * t * (b[d] + (c[d] - a[d]) * k) + 3 * u * t * t * (c[d] - (e[d] - b[d]) * k) + t * t * t * c[d];
        }), n = xs.length - 1;
        far.push(far[n] + Math.hypot(p[0] - xs[n], p[1] - ys[n])); xs.push(p[0]); ys.push(p[1]);
      }
      stops.push(far[far.length - 1]);
    }
    return { full: far[far.length - 1], stops: stops, point: function (l) {
      var lo = 0, hi = far.length - 1; l = Math.max(0, Math.min(far[hi], l));
      while (hi - lo > 1) { var m = (lo + hi) >> 1; if (far[m] <= l) lo = m; else hi = m; }
      var f = (l - far[lo]) / (far[hi] - far[lo] || 1);
      return { x: xs[lo] + (xs[hi] - xs[lo]) * f, y: ys[lo] + (ys[hi] - ys[lo]) * f };
    } };
  }

  function build() {
    if (now) { if (now.tl) now.tl.kill(); if (now.rest) now.rest.kill(); now.svg.remove(); }
    if (pups) [pups.bing, pups.beti].forEach(function (m) { m.p.stride = 0; });
    var S = small.matches ? SCENES.tall : SCENES.wide, n = rows.length;
    var svg = el('svg', { viewBox: '0 0 ' + S.w + ' ' + S.h, 'class': 'climb-live', 'aria-hidden': 'true', focusable: 'false' }, box);
    var glow = el('radialGradient', { id: 'torch-glow' }, el('defs', {}, svg));
    [[0, 0.5], [0.4, 0.2], [1, 0]].forEach(function (g) { el('stop', { offset: g[0], 'stop-color': '#FFB347', 'stop-opacity': g[1] }, glow); });
    var path = trail(S.stops), full = path.full;
    // How far along the trail each boss is. The trail has 13 stops; a raid with another number of bosses is spread evenly.
    var at = rows.map(function (_, i) { return n === S.stops.length ? path.stops[i] : full * (n === 1 ? 1 : i / (n - 1)); });
    var scale = function (y) { return 0.42 + 0.58 * (y - S.peak) / (S.ground - S.peak); };
    var goal = last < 0 ? 0 : last === n - 1 ? full : at[last] + (at[last + 1] - at[last]) * 0.52;

    // footprints, left then right, up to where they stand
    var steps = [], prints = el('g', { fill: '#FFCF7A' }, svg);
    for (var l = 8, side = 1; l < goal; l += 30, side = -side) {
      var p = path.point(l), q = path.point(Math.min(full, l + 4)), k = scale(p.y);
      steps.push({ l: l, el: el('ellipse', { rx: 9 * k, ry: 4.4 * k, transform: 'translate(' + p.x + ' ' + (p.y + side * 4.5 * k) + ') rotate(' + Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI + ')' }, prints) });
    }
    // torches, far ones first
    var torches = [];
    rows.map(function (_, i) { return i; }).sort(function (a, b) { return path.point(at[a]).y - path.point(at[b]).y; }).forEach(function (i) {
      var p = path.point(at[i]), g = el('g', { transform: 'translate(' + p.x + ' ' + (p.y - 8 * scale(p.y)) + ') scale(' + 1.15 * scale(p.y) + ')' }, svg), t = el('g', {}, g);
      var lit = el('g', {}, t);
      el('circle', { cy: -104, r: 120, fill: 'url(#torch-glow)' }, lit);
      el('path', { d: 'M-7 4L-5 -72H5L7 4Z', fill: '#7A4622', stroke: '#050505', 'stroke-width': 6, 'stroke-linejoin': 'round' }, t);
      el('path', { d: 'M-1.5 -62V-8', fill: 'none', stroke: '#B9773A', 'stroke-width': 3, 'stroke-linecap': 'round' }, t);
      el('path', { d: 'M-6 -46H6M-6.5 -40H6.5', fill: 'none', stroke: '#050505', 'stroke-width': 3 }, t);
      // stones heaped at its foot, and cold coals that show until it is lit
      el('path', { d: 'M-21 7C-22 -3 -10 -8 -3 -2C3 -10 20 -7 21 7Z', fill: '#2C4A57', stroke: '#050505', 'stroke-width': 5, 'stroke-linejoin': 'round' }, t);
      el('path', { d: 'M-14 1C-12 -3 -8 -4 -5 -2', fill: 'none', stroke: '#6E98A0', 'stroke-width': 3, 'stroke-linecap': 'round' }, t);
      el('path', { d: 'M-13 -82C-11 -92 -2 -93 0 -86C4 -94 12 -91 13 -82Z', fill: '#1A2226', stroke: '#050505', 'stroke-width': 5, 'stroke-linejoin': 'round' }, t);
      var fire = el('g', { transform: 'translate(0 -84)' }, t), f = el('g', {}, fire);
      el('path', { 'class': 'flick', d: 'M-17 6C-30 -10 -24 -26 -26 -42C-18 -36 -14 -30 -13 -22C-12 -42 2 -52 -4 -76C14 -66 24 -50 18 -30C24 -34 26 -42 25 -50C38 -34 34 -10 19 6Z', fill: '#E4561B', stroke: '#050505', 'stroke-width': 6, 'stroke-linejoin': 'round' }, f);
      el('path', { 'class': 'flick', d: 'M-10 5C-18 -6 -14 -14 -14 -24C-8 -20 -6 -14 -5 -10C-4 -24 4 -30 2 -44C12 -34 14 -24 9 -12C13 -14 15 -18 16 -22C21 -10 18 0 10 5Z', fill: '#FFCF5E' }, f);
      el('path', { d: 'M-5 4C-9 -2 -7 -7 -7 -12C-3 -9 -1 -6 0 -3C2 -8 5 -12 4 -18C9 -12 9 -3 5 4Z', fill: '#FFF1C2' }, f);
      el('path', { d: 'M-18 -84H18L12 -64H-12Z', fill: '#3A4748', stroke: '#050505', 'stroke-width': 6, 'stroke-linejoin': 'round' }, t);
      el('path', { d: 'M-12 -78H10', fill: 'none', stroke: '#8C979A', 'stroke-width': 3, 'stroke-linecap': 'round' }, t);
      torches[i] = { at: at[i], post: t, show: [lit, f], halo: lit.firstChild, flame: worlds && new worlds.Fire(48, 82, { tongues: 3, seed: i * 1.7, across: p.x / S.w, air: 1.1 }), parts: f.childNodes };
      if (!down[i]) torches[i].show.forEach(function (e) { e.setAttribute('visibility', 'hidden'); });
    });
    function walker(w) {
      var g = el('g', { 'class': 'walker' }, svg), k = S.size / TALL;
      el('ellipse', { cx: 0, cy: 0, rx: 74, ry: 13, fill: '#050505', opacity: 0.42 }, g);
      var body = el('g', {}, g);
      var art = el('g', {}, body);
      var img = el('image', { href: '/assets/scenes/' + w.src, width: w.w * k, height: w.h * k, x: -w.x * k, y: -w.y * k }, art);
      return { who: w.who, foot: w.foot, g: g, body: body, art: art, img: img, len: 0, way: 1, dir: 1 };
    }
    var beti = walker(BETI), bing = walker(BING);
    function put(w, len, hop, lean) {
      var off = Math.min(0, len), p = path.point(Math.max(0, len)), k = scale(p.y);
      w.g.setAttribute('transform', 'translate(' + (p.x + off) + ' ' + p.y + ') scale(' + k + ')');
      w.body.setAttribute('transform', 'translate(0 ' + -hop + ') rotate(' + lean + ')');
      var m = pups && pups[w.who], ahead = path.point(Math.max(0, len) + 12);
      var far = len - w.len; w.len = len; w.x = p.x + off; w.y = p.y; w.k = k;
      w.way = ahead.x >= path.point(Math.max(0, len) - 12).x ? 1 : -1;
      if (!m) return;
      if (walking && far > 0 && far < 200) {   // feet keep time with the ground they cover, and they lean the way they are going
        m.p.step += far / (S.size * (w === bing ? 0.2 : 0.16) * k); m.p.walk += (w.way - m.p.walk) * 0.15;
        m.p.lean += ((w === bing ? -5 : 4 * w.way) - m.p.lean) * 0.12;
        if (w === beti) m.p.lx += (w.way * 0.8 - m.p.lx) * 0.1;
      }
      dress(w, m);
    }
    // Put the puppet's canvas on its spot: feet on the trail, and Bing turned the way he is walking.
    function dress(w, m) {
      var ks = S.size / TALL * U, fx = (w.foot[0] - m.box[0]) * ks, fy = (w.foot[1] - m.box[1]) * ks;
      m.canvas.style.width = m.box[2] * ks + 'px'; m.canvas.style.transformOrigin = fx + 'px ' + fy + 'px';
      m.canvas.style.transform = 'translate(' + (w.x * U - fx) + 'px,' + (w.y * U - fy) + 'px) scale(' + w.k * w.dir + ',' + w.k + ')';
    }
    // Bing is drawn facing left. To turn round he hops and brings his face to the front, which is where the drawing and its mirror image
    // look alike, so that is when they swap. Then the face goes on round to the new side.
    function face(dir) {
      if (bing.to === dir) return;
      bing.to = dir; if (bing.turn) bing.turn.kill();
      var m = pups && pups.bing; if (m) m.flip = dir;
      if (!m || !walking) { bing.dir = dir; if (m) { m.p.square = 0; dress(bing, m); } return; }
      var was = bing.dir < 0 ? -1 : 1;
      bing.turn = gsap.timeline({ onUpdate: function () { dress(bing, m); } }).to(m.p, { squash: 0.07, duration: 0.07, ease: 'sine.out' }, 0).to(m.p, { square: 1, tilt: 4, duration: 0.17, ease: 'sine.inOut' }, 0)
        .to(m.p, { up: 34, squash: -0.03, duration: 0.12, ease: 'power2.out' }, 0.06).to(bing, { dir: was * 0.82, duration: 0.11, ease: 'sine.in' }, 0.06)
        .call(function () { bing.dir = dir * 0.82; m.p.tilt = -4; }, null, 0.175).to(bing, { dir: dir, duration: 0.14, ease: 'sine.out' }, 0.18)
        .to(m.p, { square: 0, duration: 0.42, ease: 'sine.inOut' }, 0.2).to(m.p, { tilt: 0, duration: 0.3, ease: 'back.out(1.6)' }, 0.18).to(m.p, { up: 0, duration: 0.13, ease: 'power2.in' }, 0.2).to(m.p, { squash: 0.08, duration: 0.06 }, 0.33).to(m.p, { squash: 0, duration: 0.3, ease: 'back.out(2)' }, 0.39);
    }
    var walking = false;
    function stride(on) { walking = on; if (pups) ['bing', 'beti'].forEach(function (n) { gsap.to(pups[n].p, { stride: on ? 1.5 : 0, duration: on ? 0.2 : 0.25, overwrite: 'auto' }); }); }
    var gap = S.size * 1.02;
    // Beti follows Bing by a distance measured along the trail. Round a switchback that can put her straight below him, one drawn
    // over the other, so she drops back until there is clear ground between them. Where they stop she mustn't hide a torch either.
    function apart(v, stop) {
      var p = path.point(v), usual = gap * scale(p.y), best = 0, most = -1;
      for (var g = usual; g < usual * 3.5; g += 6) {
        var l = v - g, q = path.point(Math.max(0, l)), kq = scale(q.y), tall = S.size * Math.max(scale(p.y), kq);
        var dx = (q.x + Math.min(0, l) - p.x) / (tall * 0.72), dy = (q.y - p.y) / tall, room = dx * dx + dy * dy;
        if (stop && at.some(function (a) {
          var t = path.point(a), kt = scale(t.y);
          return Math.abs(t.x - q.x) < S.size * kq * 0.28 + 25 * kt && t.y - 184 * kt < q.y && t.y > q.y - S.size * kq * 0.7;
        })) continue;
        if (room >= 1) return g - usual;
        if (room > most) { most = room; best = g - usual; }
      }
      return best;
    }
    var time = Math.min(8, 2.2 + 0.72 * (last + 1));
    // Where she is for every bit of trail he has covered. She waits below a bend while he turns, then catches up: never backwards, and
    // never more than about twice his pace.
    var STEP = 12, trailing = [], count = Math.ceil(goal / STEP), i;
    for (i = 0; i <= count; i++) { var v = i === count ? goal : i * STEP; trailing.push(v - gap * scale(path.point(v).y) - apart(v, i === count)); }
    for (i = count - 1; i >= 0; i--) trailing[i] = Math.min(trailing[i], trailing[i + 1]);
    for (i = 1; i <= count; i++) trailing[i] = Math.min(trailing[i], trailing[i - 1] + STEP * 2.2);
    function follow(v) { var f = Math.min(count, v / STEP), lo = Math.floor(f), hi = Math.min(count, lo + 1); return trailing[lo] + (trailing[hi] - trailing[lo]) * (f - lo); }
    function walk(v, moving) {
      var step = v / 46, k = moving ? 1 : 0;
      var back = follow(v);
      // Whoever is lower on the mountain is nearer, so they are drawn in front.
      var front = path.point(Math.max(0, back)).y > path.point(v).y ? beti : bing;
      if (svg.lastChild !== front.g) svg.appendChild(front.g);
      if (pups) { pups.bing.canvas.style.zIndex = front === bing ? 2 : 1; pups.beti.canvas.style.zIndex = front === bing ? 1 : 2; }
      // Bing is drawn facing left, so he turns round wherever the trail runs right. Beti faces you.
      var right = path.point(v + 12).x >= path.point(v - 12).x;
      bing.art.setAttribute('transform', right ? 'scale(-1 1)' : 'scale(1 1)');
      face(right ? -1 : 1);
      put(bing, v, k * Math.abs(Math.sin(step * Math.PI)) * 18, k * Math.sin(step * Math.PI) * 4);
      put(beti, back, k * Math.abs(Math.sin((step + 0.5) * Math.PI)) * 18, k * Math.sin((step + 0.5) * Math.PI) * 4);
      steps.forEach(function (s) { s.el.setAttribute('visibility', s.l < v - 40 ? 'visible' : 'hidden'); });
    }
    function hop(w) { if (pups) { pups[w.who].hop(w === beti ? 60 : 40); return; } tween(w.body, lift, [0, [34, 0.16, 'power2.out'], [0, 0.26, 'bounce.out']]); }
    // Every torch that should be lit is, and the number is the real one.
    var told = true;
    function tell() {
      told = true;
      torches.forEach(function (t, i) { if (down[i]) t.show.forEach(function (e) { e.setAttribute('visibility', 'visible'); }); });
      if (counter) counter.textContent = total;
    }
    function settle() { stride(false); walk(goal, false); tell(); }
    // They get there: she is thrilled, he needs a minute. Then they talk about the next one for a while.
    var torch = last + 1 < n ? path.point(at[last + 1]) : null;
    function up(m) { var w = m === pups.bing ? bing : beti; m.look(torch ? (torch.x < w.x ? -1 : 1) * (w === bing && bing.dir < 0 ? -1 : 1) * 0.9 : 0, torch ? -0.8 : -0.3); }
    function arrive(tl) {
      var b = pups.bing, e = pups.beti;
      tl.call(function () { e.look(0, 0); e.cheer(); b.settle(); }, null, 0)
        .call(function () { b.home(); b.face('relieved'); b.sigh(); }, null, 0.3)
        .call(function () { e.face('grin'); e.hips(); }, null, 2);
    }
    var CHAT = [
      function (tl) { tl.call(function () { up(pups.beti); pups.beti.face('wow'); }, null, 0).call(function () { pups.beti.face('grin'); pups.beti.talk('That one next.'); }, null, 0.9).call(function () { up(pups.bing); pups.bing.face('panic'); pups.bing.shiver(0.8); }, null, 1.7).call(function () { pups.bing.home(); pups.bing.palm(); }, null, 2.9); },
      function (tl) { tl.call(function () { pups.bing.home(); pups.bing.talk('Are we there yet?'); }, null, 0).call(function () { pups.beti.look(0, 0); pups.beti.laugh(6); }, null, 1.4).call(function () { pups.bing.face('annoyed'); }, null, 2.4); },
      function (tl) { tl.call(function () { pups.beti.look(0, 0); pups.beti.dance(); }, null, 0).call(function () { pups.bing.face('sideeye'); }, null, 0.6).call(function () { pups.bing.face('happy'); pups.bing.thumbs(); }, null, 1.9); },
      function (tl) { tl.call(function () { pups.bing.fret(); pups.bing.shiver(1.2); }, null, 0).call(function () { pups.beti.look(0, 0); pups.beti.face('soft'); pups.beti.nod(1); }, null, 0.9).call(function () { pups.bing.face('sulk'); }, null, 1.8); }
    ], said = Math.floor(Math.random() * CHAT.length);
    function off() { stride(true); if (pups) { pups.bing.express('neutral'); pups.beti.express('neutral'); pups.beti.settle(); } }
    function play() {
      var o = { v: 0 }, n = 0, done = {};
      told = false;
      torches.forEach(function (t, i) { if (down[i]) t.show.forEach(function (e) { e.setAttribute('visibility', 'hidden'); }); });
      if (counter) counter.textContent = 0;
      walk(0, false);
      var tl = gsap.timeline({ onComplete: function () { settle(); queue(); } });
      tl.call(off, null, 0.2).to(o, { v: goal, duration: time, ease: 'sine.inOut', onUpdate: function () {
        walk(o.v, true);
        torches.forEach(function (t, i) {
          if (told || !down[i] || done[i] || o.v < t.at) return;
          done[i] = true; n++;
          t.show.forEach(function (e) { e.setAttribute('visibility', 'visible'); });
          tween(t.show[1], size, [0.1, [1, 0.5, 'back.out(3)']]);
          gsap.fromTo(t.show[0], { opacity: 0 }, { opacity: 1, duration: 0.3 });
          if (counter) counter.textContent = n;
        });
      } }, 0.2);
      if (!pups) tl.call(hop, [bing], '>').call(hop, [beti], '>0.12');
      now.tl = tl;
      sync();
    }
    // The walk again: they fade out where they stand, set out from camp, and each lit torch jumps as they pass it.
    function again() {
      var o = { v: 0 }, done = {}, who = [bing.g, beti.g, prints].concat(pups ? [pups.bing.canvas, pups.beti.canvas] : []);
      var tl = gsap.timeline({ onComplete: function () { settle(); queue(); } });
      tl.to(who, { opacity: 0, duration: 0.3 }).call(function () { walk(0, false); }).to(who, { opacity: 1, duration: 0.3 });
      tl.call(off).to(o, { v: goal, duration: time, ease: 'sine.inOut', onUpdate: function () {
        walk(o.v, true);
        torches.forEach(function (t, i) {
          if (!down[i] || done[i] || o.v < t.at) return;
          done[i] = true; tween(t.show[1], size, [1, [1.35, 0.14, 'power2.out'], [1, 0.4]]);
        });
      } });
      if (!pups) tl.call(hop, [bing], '>').call(hop, [beti], '>0.12');
      now.tl = tl;
      sync();
    }
    // Their rest, then they set out again. With nothing killed yet they just stand at camp and chat.
    function queue() {
      var tl = gsap.timeline({ onComplete: goal > 0 ? again : queue });
      if (pups) {
        var at = 0;
        if (goal > 0) { arrive(tl); at = 3.2; }
        for (var i = 0; i < 2; i++) { var one = gsap.timeline(); CHAT[said++ % CHAT.length](one); tl.add(one, at); at += 5.2; }
        tl.call(function () { pups.bing.calm(); pups.beti.calm(); }, null, at - 0.8).to({}, { duration: 1 });
      } else tl.to({}, { duration: 6 });
      now.rest = tl; sync();
    }
    // The puppets have arrived, or the drawing was rebuilt around them: they take over from the stills.
    function wear() {
      [bing, beti].forEach(function (w) { w.img.setAttribute('opacity', 0); dress(w, pups[w.who]); });
      pups.bing.flip = bing.to; stride(walking); if (walking) pups.beti.express('grin');
    }
    // Poke one on the path: they flinch where you poked and say something; keep at it and they get annoyed. On the march they're busy.
    [bing, beti].forEach(function (w) {
      var hit = null;
      w.g.addEventListener('click', function (e) {
        if (!moves || !pups) return;
        if (!hit) hit = cast.pester(pups[w.who], { other: pups[w === bing ? 'beti' : 'bing'], cast: [pups.bing, pups.beti], busy: function () { return walking; } });
        if (!walking) hop(w);
        hit(e.clientX, e.clientY);
      });
    });
    now = { svg: svg, play: play, settle: settle, tell: tell, queue: queue, wear: wear, dress: function () { dress(bing, pups.bing); dress(beti, pups.beti); }, torches: torches, tl: null, rest: null };
    U = box.clientWidth / S.w || 1;
    stack(); settle(); if (pups) wear();
    if (played) queue();
  }

  // Back to front: the far half of the setting, the trail and torches, the walkers, the near half.
  function stack() { [world && world.back, now.svg, layer, world && world.front].forEach(function (e) { if (e) box.appendChild(e); }); }

  // Off screen they stop where they are.
  function sync() {
    var r = box.classList.contains('away');
    [now.tl, now.rest].forEach(function (t) { if (t) t.paused(r); });
  }

  // The mountain itself: a living setting (world.js) over the picture, with the trail, the torches and the walkers between its two halves.
  function living(tall) {
    if (!worlds) return;
    asked = true;
    if (world) { world.stop(); world.back.remove(); world.front.remove(); world = null; }
    worlds.open(tall ? 'climb-tall' : 'climb-wide', { v: box.getAttribute('data-climb') ? '?v=' + box.getAttribute('data-climb') : '' }).then(function (w) {
      if (tall !== small.matches) return;   // turned round while it loaded
      world = w; stack(); w.start(box, box, box);
      w.each = function (t, dt, burn) {
        if ((half = !half)) return;
        now.torches.forEach(function (o, i) {
          if (!down[i]) return;
          var b = 0.7 * burn + 0.3 * Math.sin(t * 7.3 + i * 2.1); o.halo.setAttribute('r', (118 * (1 + 0.07 * b)).toFixed(1));
          [0, 2, 3].forEach(function (l, k) { var e = o.parts[k]; if (e.hasAttribute('class')) e.removeAttribute('class'); e.setAttribute('d', o.flame.path(l, t)); });
        });
      };
      requestAnimationFrame(function () { w.back.classList.add('on'); w.front.classList.add('on'); });
    }).catch(function () {});
  }

  // Pointing at a boss in the list nudges its torch.
  function point() {
    if (moves) rows.forEach(function (r, i) {
      r.addEventListener('pointerenter', function (e) {
        if (e.pointerType !== 'mouse') return;
        tween(now.torches[i].post, turn, [0, [9, 0.1], [-7, 0.14], [0, 0.2]]);
      });
    });
  }
  build(); point();
  small.addEventListener('change', function () { build(); if (asked) living(small.matches); });
  // Newer logs from HQ replaced the list (raids.js): climb to where the raid is now.
  document.addEventListener('by:bosses', function () { read(); build(); point(); });
  if (!moves || !('IntersectionObserver' in window)) return;
  if (site.ambient) site.ambient(box);
  // The puppets load when the mountain is near. They sit over the drawing and move with it.
  if (cast) {
    var near = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      near.disconnect(); living(small.matches);
      Promise.all([cast.make('bing', 'stand', { scene: box }), cast.make('beti', 'stand', { scene: box })]).then(function (m) {
        layer = document.createElement('div'); layer.className = 'climb-cast'; layer.setAttribute('aria-hidden', 'true'); stack();
        m.forEach(function (c) { c.curious = false; layer.appendChild(c.canvas); cast.fit(c); });
        pups = { bing: m[0], beti: m[1] }; now.wear();
        new ResizeObserver(function () { U = box.clientWidth / (small.matches ? SCENES.tall : SCENES.wide).w; now.dress(); }).observe(box);
      }).catch(function () {});
    }, { rootMargin: '80% 0px' });
    near.observe(box);
  }
  new MutationObserver(sync).observe(box, { attributes: true, attributeFilter: ['class'] });
  // It plays the first time most of the picture is on screen. A reader who lands past it finds it already done.
  var io = new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting || document.hidden || played) return;
    played = true; io.disconnect();
    try { now.play(); } catch (e) { now.settle(); }
  }, { threshold: 0.45 });
  io.observe(box);
})();
