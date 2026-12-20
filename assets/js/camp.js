// The home page's two campfires. The camp at the top opens with one gag: the marshmallow flares, Bing leans back from it, Beti's
// claws shake, the fire flickers and a few embers rise. The free seat at the bottom opens quietly: the fire catches and a few embers
// go up. After that each fire keeps burning and the camp's gag comes round again every few seconds, until you pause it or scroll
// away. Tapping Bing or Beti sets them off too. The pictures are complete without this file. It runs only when GSAP loaded, the tab is in front and the
// fire is on screen. If the pieces are slow to arrive it never runs.
// The pieces are cut by tools/camp-scene.mjs and placed in the drawing's own units (2400 by 1350). The free seat is the same drawing
// with Beti gone, so Bing and the flames sit in the same place in both.
(function () {
  var gsap = window.gsap;
  if (!gsap || !window.BYSite || !window.BYSite.motionOK) return;
  if (!('IntersectionObserver' in window)) return;
  var W = 2400, H = 1350, dir = '/assets/scenes/';
  var WAIT = 15000;         // the pieces have this long to arrive. At rest they are the still picture, so a late start shows no jump
  var REST = 7;             // seconds between one gag and the next
  var SEAT = [1578, 1046];  // where Bing sits: he turns about this point, and so does the flame on his stick
  // file, x, y, width, height, and the point it turns about (in its own box)
  var BETI_L = ['camp-beti-l', 1690, 572, 240, 340, '88% 93%'], BETI_R = ['camp-beti-r', 2110, 572, 240, 340, '12% 93%'];
  var BING = ['camp-bing', 1170, 486, 660, 730, '61.8% 76.7%'];
  // patch: the picture without the pieces that move. gag: the camp's opening. The emotes each of them throws when tapped.
  var SCENES = {
    camp: { patch: 'camp-patch', beti: true, gag: true, bing: ['bingoof', 'bingyikes', 'bingsurprised', 'bingwink'] },
    seat: { patch: 'spot-patch', beti: false, gag: false, bing: ['lfg', 'joinvc', 'bingwink', 'bingsmile'] }
  };
  document.querySelectorAll('[data-camp]').forEach(function (box) {
    var cfg = SCENES[box.getAttribute('data-scene') || 'camp'];
    if (cfg) scene(box, cfg);
  });

  function place(el, x, y, w, h) {
    el.style.left = (x / W * 100) + '%'; el.style.top = (y / H * 100) + '%';
    el.style.width = (w / W * 100) + '%'; el.style.height = (h / H * 100) + '%';
  }

  function scene(camp, cfg) {
    var stage = camp.querySelector('.camp-stage'), live = camp.querySelector('.camp-live');
    if (!stage || !live) return;
    var v = camp.getAttribute('data-camp') ? '?v=' + camp.getAttribute('data-camp') : '';
    var pieces = [[cfg.patch, 1080, 430, 1300, 790, '50% 50%']].concat(cfg.beti ? [BETI_L, BETI_R] : [], [BING]);

    function image(p) {
      var img = new Image();
      img.alt = ''; img.decoding = 'async'; img.src = dir + p[0] + '.webp' + v;
      place(img, p[1], p[2], p[3], p[4]);
      return (img.decode ? img.decode() : new Promise(function (ok, no) { img.onload = ok; img.onerror = no; })).then(function () { return img; });
    }
    // One group of the flames drawing, in a box no bigger than it needs, so the browser repaints a small area.
    function flames(text, keep, pad) {
      var box = document.createElement('div');
      box.innerHTML = text;
      var svg = box.querySelector('svg');
      var drop = svg.querySelector(keep === 'fire' ? '.mallow' : '.fire');
      if (drop) drop.remove();
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.style.overflow = 'visible';
      place(svg, 0, 0, W, H);
      live.appendChild(svg);
      var b = svg.querySelector('g').getBBox();
      if (b.width && b.height) {
        var x = Math.floor(b.x - pad), y = Math.floor(b.y - pad), w = Math.ceil(b.width + pad * 2), h = Math.ceil(b.height + pad * 2);
        svg.setAttribute('viewBox', x + ' ' + y + ' ' + w + ' ' + h);
        place(svg, x, y, w, h);
        svg.style.transformOrigin = ((SEAT[0] - x) / w * 100) + '% ' + ((SEAT[1] - y) / h * 100) + '%';
      }
      return svg;
    }
    function clear() { live.classList.remove('on'); live.textContent = ''; }

    var late = false, timer = setTimeout(function () { late = true; }, WAIT);
    Promise.all([
      Promise.all(pieces.map(image)),
      fetch(dir + 'camp-flames.svg' + v).then(function (r) { if (!r.ok) throw new Error('flames'); return r.text(); })
    ]).then(function (got) {
      clearTimeout(timer);
      if (late) return;
      var imgs = got[0], text = got[1];
      var parts = { patch: imgs[0], bing: imgs[imgs.length - 1], betiL: cfg.beti ? imgs[1] : null, betiR: cfg.beti ? imgs[2] : null };
      // Layer order: the patch, the fire, Beti's arms, Bing, the marshmallow flame, embers.
      live.appendChild(parts.patch);
      parts.fire = flames(text, 'fire', 60);
      [parts.betiL, parts.betiR, parts.bing].forEach(function (el) { if (el) live.appendChild(el); });
      parts.mallow = flames(text, 'mallow', 90);
      parts.embers = [];
      for (var i = 0; i < 14; i++) { var e = document.createElement('i'); e.className = 'ember'; live.appendChild(e); parts.embers.push(e); }
      // Wait for the fire itself to be on screen, a little above the bottom edge. On a phone that is after the first scroll.
      var mark = document.createElement('span');
      mark.style.cssText = 'left:50%;top:70%;width:1px;height:1px';
      live.appendChild(mark);
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting || document.hidden) return;
        io.disconnect(); mark.remove();
        try { live.classList.add('on'); play(parts); } catch (err) { gsap.killTweensOf(live.querySelectorAll('*')); clear(); }
      }, { rootMargin: '0px 0px -8% 0px' });
      io.observe(mark);
      document.addEventListener('visibilitychange', function () { if (!document.hidden && mark.isConnected) { io.unobserve(mark); io.observe(mark); } });
    }).catch(function () { clearTimeout(timer); clear(); });

    function flicker(tl, el, amp, beats, at, span) {
      var kf = [], d = span / beats;
      for (var k = 0; k < beats; k++) {
        var a = k < beats * 0.6 ? 1 : (beats - k) / (beats * 0.4) * 0.8, s = k % 2 ? -1 : 1;
        kf.push({ scaleY: 1 + s * amp * a, scaleX: 1 - s * amp * 0.45 * a, skewX: s * amp * 38 * a, duration: d, ease: 'sine.inOut' });
      }
      kf.push({ scaleY: 1, scaleX: 1, skewX: 0, duration: 0.3, ease: 'sine.out' });
      tl.to(el, { keyframes: kf }, at);
    }

    function play(p) {
      var betiL = p.betiL, betiR = p.betiR, bing = p.bing, mallow = p.mallow, fire = p.fire, embers = p.embers;
      var m = mallow.querySelector('.mallow'), site = window.BYSite || {}, movers = [bing, mallow].concat(betiL ? [betiL, betiR] : []);
      if (betiL) { gsap.set(betiL, { transformOrigin: BETI_L[5] }); gsap.set(betiR, { transformOrigin: BETI_R[5] }); }
      gsap.set(bing, { transformOrigin: BING[5] });
      gsap.set(movers, { willChange: 'transform' });
      if (m) gsap.set(m, { svgOrigin: '1208 735' });
      var rest = null, round = null, poked = [];   // the wait before the next gag, the gag playing now, and what a poke set off
      if (site.still && site.still()) { idle(); return; }   // paused on an earlier page or visit: no opening
      var tl = gsap.timeline({ delay: 0.25, onComplete: idle });

      // the fire: three tongues, each on its own beat, kept low so the marshmallow is the thing to watch
      fire.querySelectorAll('.f1, .f2, .f3').forEach(function (f, i) {
        gsap.set(f, { transformOrigin: '50% 100%' });
        flicker(tl, f, 0.03 + i * 0.02, 7 + i * 2, 0, 2.4);
      });
      if (cfg.gag) tl.add(wince(), 0.1).add(shake(), 0.5);
      embers.forEach(function (e, i) { tl.add(ember(e), 0.15 + i * 0.1); });

      // the marshmallow catches, one flare, then burns down; Bing pulls back from it, holds, and settles, and the flame goes with him
      function wince() {
        var t = gsap.timeline();
        if (m) { t.to(m, { scale: 1.7, duration: 0.18, ease: 'power2.out' }, 0); flicker(t, m, 0.14, 8, 0.2, 1.6); }
        return t.to([bing, mallow], { keyframes: [{ rotation: 5, duration: 0.22, ease: 'power3.out' }, { rotation: 4, duration: 0.5, ease: 'sine.inOut' }, { rotation: 0, duration: 0.7, ease: 'power2.inOut' }] }, 0.15);
      }
      // Beti sees it: their claws shake
      function shake() {
        var t = gsap.timeline(), beats = [-7, 5, -6, 4, -3, 0], frames = function (way) { return beats.map(function (r, i) { return { rotation: way * r, duration: i === 5 ? 0.4 : 0.3, ease: 'sine.inOut' }; }); };
        return t.to(betiL, { keyframes: frames(1) }, 0).to(betiR, { keyframes: frames(-1) }, 0.06);
      }
      function ember(e) {
        var up = 13 + Math.random() * 12, drift = (Math.random() - 0.4) * 5, d = 0.9 + Math.random() * 0.5, t = gsap.timeline();
        gsap.set(e, { left: 50.2 + (Math.random() - 0.5) * 3.4 + '%', top: 72 + Math.random() * 3 + '%', x: 0, y: 0 });
        return t.to(e, { keyframes: [{ opacity: 0.95, duration: 0.15 }, { opacity: 0, duration: d - 0.15, ease: 'power1.in' }] }, 0)
          .to(e, { y: -up / 100 * stage.clientHeight, x: drift / 100 * stage.clientWidth, duration: d, ease: 'power1.out' }, 0);
      }

      // After the opening: the fire burns on, an ember goes up now and then, and Bing and Beti can be poked.
      function idle() {
        gsap.set(movers, { clearProps: 'willChange' });
        fire.querySelectorAll('.f1, .f2, .f3').forEach(function (f) { gsap.set(f, { clearProps: 'all' }); f.removeAttribute('transform'); f.classList.add('flick'); });
        if (site.ambient) site.ambient(camp);
        var next = 0;
        setInterval(function () { if (document.hidden || camp.classList.contains('away') || (site.still && site.still())) return; ember(embers[next++ % embers.length]); }, 700);
        poke('Poke Bing', 1390, 500, 420, 700, wince, cfg.bing);
        if (betiL) poke('Poke Beti', 1810, 572, 440, 630, shake, ['beti', 'lfg', 'joinvc']);
        if (!cfg.gag) return;

        // The gag again, after a rest. It freezes with everything else when the scenes are paused or this one is off screen.
        function again() {
          rest = gsap.delayedCall(REST, function () {
            rest = null;
            if (poked.some(function (t) { return t.isActive(); })) { again(); return; }
            round = gsap.timeline({ onComplete: function () { round = null; again(); } }).add(wince(), 0).add(shake(), 0.4);
            for (var i = 0; i < 6; i++) round.add(ember(embers[next++ % embers.length]), 0.1 + i * 0.12);
          });
          sync();
        }
        function sync() {
          var r = camp.classList.contains('away') || !!(site.still && site.still());
          [rest, round].forEach(function (t) { if (t) t.paused(r); });
        }
        new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
        new MutationObserver(sync).observe(camp, { attributes: true, attributeFilter: ['class'] });
        again();
      }
      function poke(name, x, y, w, h, act, emotes) {
        var b = document.createElement('button'), n = 0, i = poked.length;
        b.type = 'button'; b.className = 'poke'; b.setAttribute('aria-label', name); place(b, x, y, w, h);
        b.addEventListener('click', function () {
          var r = b.getBoundingClientRect();
          if (site.pop) site.pop(r.left + r.width / 2, Math.max(60, r.top + 20), emotes[n++ % emotes.length], (Math.random() - 0.5) * 60);
          if (!round && !(poked[i] && poked[i].isActive())) poked[i] = act();
        });
        stage.appendChild(b);
      }
    }
  }
})();
