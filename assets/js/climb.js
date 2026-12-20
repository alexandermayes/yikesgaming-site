// The climb: raid progress as a walk up the mountain. The boss list under the picture is the source. One torch per boss stands on
// the trail, lit when the boss is down, and Bing and Beti walk from camp to where the raid is now. The first time, when the picture
// comes into view, the torches light and the number counts up as they pass. After a rest they set out from camp again, and from then
// on the torches stay lit and the number stays put, so the picture never says less than the list. It all stops when you pause the
// scenes or scroll away. If GSAP never loads, everything is simply in place. The stops come from tools/climb-scene.mjs (climb-points.json), in the drawing's own units.
(function () {
  var box = document.querySelector('[data-climb]'), rows = Array.prototype.slice.call(document.querySelectorAll('#bosses li'));
  if (!box || !rows.length) return;
  var gsap = window.gsap, site = window.BYSite || {}, moves = !!(gsap && site.motionOK), NS = 'http://www.w3.org/2000/svg';
  var SCENES = {
    wide: { w: 2400, h: 1300, size: 270, peak: 262, ground: 1120, stops: [[330, 1128], [560, 1092], [790, 1112], [1020, 1050], [1250, 984], [1470, 1020], [1690, 938], [1880, 838], [1710, 752], [1530, 672], [1655, 572], [1790, 470], [1712, 318]] },
    tall: { w: 1000, h: 1300, size: 235, peak: 286, ground: 1150, stops: [[130, 1176], [350, 1150], [590, 1164], [830, 1098], [640, 1010], [420, 956], [215, 884], [400, 800], [610, 742], [770, 660], [610, 574], [486, 476], [560, 340]] }
  };
  // The walkers: picture size, and where their feet are in it.
  var BING = { src: 'climb-bing.webp', w: 700, h: 880, x: 330, y: 838 }, BETI = { src: 'climb-beti.webp', w: 770, h: 960, x: 335, y: 872 };
  var down, last, total, counter = document.querySelector('[data-climb-count]');
  function read() {
    rows = Array.prototype.slice.call(document.querySelectorAll('#bosses li'));
    down = rows.map(function (r) { return r.getAttribute('data-state') === 'Down'; }); last = down.lastIndexOf(true); total = down.filter(Boolean).length;
  }
  read();
  var small = window.matchMedia('(max-width: 700px)'), played = false, now = null, root = document.documentElement;
  var REST = 6;   // seconds they stand where the raid is before they set out again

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
      torches[i] = { at: at[i], post: t, show: [lit, f] };
      if (!down[i]) torches[i].show.forEach(function (e) { e.setAttribute('visibility', 'hidden'); });
    });
    function walker(w) {
      var g = el('g', { 'class': 'walker' }, svg), k = S.size / w.h;
      el('ellipse', { cx: 0, cy: 0, rx: 74, ry: 13, fill: '#050505', opacity: 0.42 }, g);
      var body = el('g', {}, g);
      var art = el('g', {}, body);
      el('image', { href: '/assets/scenes/' + w.src, width: w.w * k, height: w.h * k, x: -w.x * k, y: -w.y * k }, art);
      return { g: g, body: body, art: art };
    }
    var beti = walker(BETI), bing = walker(BING);
    function put(w, len, hop, lean) {
      var off = Math.min(0, len), p = path.point(Math.max(0, len)), k = scale(p.y);
      w.g.setAttribute('transform', 'translate(' + (p.x + off) + ' ' + p.y + ') scale(' + k + ')');
      w.body.setAttribute('transform', 'translate(0 ' + -hop + ') rotate(' + lean + ')');
    }
    var gap = S.size * 0.92;
    // Beti follows Bing by a distance measured along the trail. Round a switchback that can put her straight below him, one drawn
    // over the other, so where they stop she drops back until there is clear ground between them and she isn't hiding a torch.
    function apart(v) {
      var p = path.point(v), usual = gap * scale(p.y), best = 0, most = -1;
      for (var g = usual; g < usual * 3.5; g += 6) {
        var l = v - g, q = path.point(Math.max(0, l)), kq = scale(q.y), tall = S.size * Math.max(scale(p.y), kq);
        var dx = (q.x + Math.min(0, l) - p.x) / (tall * 0.72), dy = (q.y - p.y) / tall, room = dx * dx + dy * dy;
        if (at.some(function (a) {
          var t = path.point(a), kt = scale(t.y);
          return Math.abs(t.x - q.x) < S.size * kq * 0.28 + 25 * kt && t.y - 184 * kt < q.y && t.y > q.y - S.size * kq * 0.7;
        })) continue;
        if (room >= 1) return g - usual;
        if (room > most) { most = room; best = g - usual; }
      }
      return best;
    }
    var time = Math.min(4.2, 1.2 + 0.5 * (last + 1)), extra = apart(goal), ease = Math.max(360, extra * 2.2);
    function walk(v, moving) {
      var step = v / 46, k = moving ? 1 : 0;
      // She falls back to that distance over the last stretch, slowly enough that she never walks backwards.
      var t = Math.max(0, Math.min(1, 1 - (goal - v) / ease)), back = v - gap * scale(path.point(v).y) - extra * t * t * (3 - 2 * t);
      // Whoever is lower on the mountain is nearer, so they are drawn in front.
      var front = path.point(Math.max(0, back)).y > path.point(v).y ? beti : bing;
      if (svg.lastChild !== front.g) svg.appendChild(front.g);
      // Bing is drawn facing left, so he turns round wherever the trail runs right. Beti faces you.
      bing.art.setAttribute('transform', path.point(v + 12).x >= path.point(v - 12).x ? 'scale(-1 1)' : 'scale(1 1)');
      put(bing, v, k * Math.abs(Math.sin(step * Math.PI)) * 18, k * Math.sin(step * Math.PI) * 4);
      put(beti, back, k * Math.abs(Math.sin((step + 0.5) * Math.PI)) * 18, k * Math.sin((step + 0.5) * Math.PI) * 4);
      steps.forEach(function (s) { s.el.setAttribute('visibility', s.l < v - 40 ? 'visible' : 'hidden'); });
    }
    function hop(w) { tween(w.body, lift, [0, [34, 0.16, 'power2.out'], [0, 0.26, 'bounce.out']]); }
    // Every torch that should be lit is, and the number is the real one.
    var told = true;
    function tell() {
      told = true;
      torches.forEach(function (t, i) { if (down[i]) t.show.forEach(function (e) { e.setAttribute('visibility', 'visible'); }); });
      if (counter) counter.textContent = total;
    }
    function settle() { walk(goal, false); tell(); }
    function play() {
      var o = { v: 0 }, n = 0, done = {};
      told = false;
      torches.forEach(function (t, i) { if (down[i]) t.show.forEach(function (e) { e.setAttribute('visibility', 'hidden'); }); });
      if (counter) counter.textContent = 0;
      walk(0, false);
      var tl = gsap.timeline({ onComplete: function () { settle(); queue(); } });
      tl.to(o, { v: goal, duration: time, ease: 'sine.inOut', onUpdate: function () {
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
      tl.call(hop, [bing], '>').call(hop, [beti], '>0.12');
      now.tl = tl;
      sync();
    }
    // The walk again: they fade out where they stand, set out from camp, and each lit torch jumps as they pass it.
    function again() {
      var o = { v: 0 }, done = {}, who = [bing.g, beti.g, prints];
      var tl = gsap.timeline({ onComplete: function () { settle(); queue(); } });
      tl.to(who, { opacity: 0, duration: 0.3 }).call(function () { walk(0, false); }).to(who, { opacity: 1, duration: 0.3 });
      tl.to(o, { v: goal, duration: time, ease: 'sine.inOut', onUpdate: function () {
        walk(o.v, true);
        torches.forEach(function (t, i) {
          if (!down[i] || done[i] || o.v < t.at) return;
          done[i] = true; tween(t.show[1], size, [1, [1.35, 0.14, 'power2.out'], [1, 0.4]]);
        });
      } });
      tl.call(hop, [bing], '>').call(hop, [beti], '>0.12');
      now.tl = tl;
      sync();
    }
    function queue() { if (goal > 0) { now.rest = gsap.delayedCall(REST, again); sync(); } }
    [[bing, 'bingsmile'], [beti, 'beti']].forEach(function (w) {
      w[0].g.addEventListener('click', function () {
        if (!moves || !site.pop) return;
        var r = w[0].g.getBoundingClientRect(); site.pop(r.left + r.width / 2, r.top, w[1]);
        if (!now.tl || !now.tl.isActive()) hop(w[0]);
      });
    });
    now = { svg: svg, play: play, settle: settle, tell: tell, queue: queue, torches: torches, tl: null, rest: null };
    settle();
    if (played) queue();
  }

  // Paused, or off screen: they stop where they are. A pause in the middle of the first walk still shows the real number.
  function paused() { return root.classList.contains('still'); }
  function sync() {
    var r = paused() || box.classList.contains('away');
    if (paused()) now.tell();
    [now.tl, now.rest].forEach(function (t) { if (t) t.paused(r); });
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
  small.addEventListener('change', build);
  // Newer logs from HQ replaced the list (raids.js): climb to where the raid is now.
  document.addEventListener('by:bosses', function () { read(); build(); point(); });
  if (!moves || !('IntersectionObserver' in window)) return;
  if (site.ambient) site.ambient(box);
  [root, box].forEach(function (e) { new MutationObserver(sync).observe(e, { attributes: true, attributeFilter: ['class'] }); });
  // It plays the first time most of the picture is on screen. A reader who lands past it finds it already done.
  var io = new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting || document.hidden || played) return;
    played = true; io.disconnect();
    if (paused()) { now.queue(); return; }
    try { now.play(); } catch (e) { now.settle(); }
  }, { threshold: 0.45 });
  io.observe(box);
})();
