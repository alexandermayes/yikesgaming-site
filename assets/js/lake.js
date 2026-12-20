// The Yikesheim lake on the home page. The longship rocks on the water with Beti in the middle of it and Bing doing the rowing, and as
// you scroll past it sails a little way toward the hall. Tap either of them and the ship wobbles. The picture is complete without this
// file. It runs only when GSAP and WebGL 2 are there, loads its pieces once the lake is near, and rests when you pause the scenes,
// scroll away or switch tabs.
// The pieces are cut by tools/camp-scene.mjs, in the drawing's own units (2400 by 1000): the water and the hall with no ship, the sail
// and mast, the hull, and the shore, trees and shade in front of it. Bing and Beti are the puppets from mascots.js, between sail and hull.
(function () {
  var lake = document.querySelector('[data-lake]'), gsap = window.gsap, site = window.BYSite || {}, cast = window.BYMascots;
  if (!lake || !gsap || !cast || !site.motionOK || !('IntersectionObserver' in window)) return;
  var img = lake.querySelector('picture img'), live = lake.querySelector('.lake-live');
  if (!img || !live) return;
  var W = 2400, H = 1000, dir = '/assets/scenes/', v = lake.getAttribute('data-lake') ? '?v=' + lake.getAttribute('data-lake') : '';
  var BOX = [1240, 30, 1160, 840];             // where all the pieces sit
  // How big the pair are drawn, where each one's drawing starts, and how much of it: the hull hides the rest.
  var K = 0.66, CREW = { beti: ['wave', 1574.6, 234, [110, 90, 1150, 622]], bing: ['row', 1586, 234, [-60, 40, 660, 720]] };
  var KEEL = [1912, 812];                      // the middle of the hull at the waterline: the ship rocks about this point
  var SAIL = 140, SAIL_PHONE = 60;             // how far the ship sails toward the hall while the lake scrolls past
  var small = window.matchMedia('(max-width: 700px)'), root = document.documentElement;
  function pct(n, of) { return (n / of * 100) + '%'; }
  function put(el, x, y, w, h) { el.style.left = pct(x, W); el.style.top = pct(y, H); el.style.width = pct(w, W); el.style.height = pct(h, H); }

  // The layer is the whole drawing, laid exactly over the picture however the browser has cropped it (a strip on a phone).
  function fit() {
    var cs = getComputedStyle(img), pos = cs.objectPosition.split(' ').map(parseFloat);
    var src = small.matches ? [1400, 0, 1000, 1000] : [0, 0, W, H];
    var bw = img.offsetWidth, bh = img.offsetHeight, k = cs.objectFit === 'cover' ? Math.max(bw / src[2], bh / src[3]) : bw / src[2];
    var ox = (bw - src[2] * k) * (pos[0] / 100 || 0), oy = (bh - src[3] * k) * (isNaN(pos[1]) ? 0.5 : pos[1] / 100);
    live.style.left = (img.offsetLeft + ox - src[0] * k) + 'px'; live.style.top = (img.offsetTop + oy - src[1] * k) + 'px';
    live.style.width = (W * k) + 'px'; live.style.height = (H * k) + 'px';
  }

  function load(name) { return cast.picture(dir + name + '.webp' + v); }

  function crew(who) {
    var c = CREW[who], b = c[3];
    return cast.make(who, c[0], { scene: lake, box: b }).then(function (m) {
      var s = m.canvas.style;
      s.left = pct(c[1] + K * b[0] - BOX[0], BOX[2]); s.top = pct(c[2] + K * b[1] - BOX[1], BOX[3]); s.width = pct(K * b[2], BOX[2]);
      return cast.fit(m);
    });
  }

  var near = new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting) return;
    near.disconnect();
    Promise.all(['lake-patch', 'lake-sail', 'lake-hull', 'lake-fore'].map(load).concat(['beti', 'bing'].map(crew))).then(start).catch(function () { live.textContent = ''; });
  }, { rootMargin: '50% 0px' });
  near.observe(lake);

  function start(p) {
    // ship: sails (moved by scrolling) > hull: rocks > tip: wobbles when poked. All turn about the keel.
    var ship = document.createElement('div'), hull = document.createElement('div'), tip = document.createElement('div');
    ship.className = 'ship'; put(ship, BOX[0], BOX[1], BOX[2], BOX[3]);
    var keel = pct(KEEL[0] - BOX[0], BOX[2]) + ' ' + pct(KEEL[1] - BOX[1], BOX[3]);
    [hull, tip].forEach(function (e) { e.className = 'hull'; e.style.transformOrigin = keel; });
    [p[0], p[3]].forEach(function (e) { put(e, BOX[0], BOX[1], BOX[2], BOX[3]); });
    [p[1], p[4].canvas, p[5].canvas, p[4].over(), p[2]].forEach(function (e) { tip.appendChild(e); }); hull.appendChild(tip); ship.appendChild(hull);
    live.appendChild(p[0]); live.appendChild(ship); live.appendChild(p[3]);
    var beti = p[4], bing = p[5];
    beti.over().style.cssText = beti.canvas.style.cssText;
    fit();
    window.addEventListener('resize', fit);
    small.addEventListener('change', fit);
    live.classList.add('on');

    // Rocking: a roll and a rise and fall on different beats, both starting from the drawn pose so nothing jumps.
    var rock = [
      gsap.timeline({ repeat: -1 }).to(hull, { rotation: 0.7, duration: 1.3, ease: 'sine.out' }).to(hull, { rotation: -0.7, duration: 2.6, ease: 'sine.inOut' }).to(hull, { rotation: 0, duration: 1.3, ease: 'sine.in' }),
      gsap.timeline({ repeat: -1 }).to(hull, { yPercent: 0.7, duration: 1.7, ease: 'sine.inOut' }).to(hull, { yPercent: 0, duration: 1.7, ease: 'sine.inOut' })
    ];
    // Sailing: from where it is drawn when the lake comes up the screen, toward the hall as it leaves the top.
    var sail = gsap.quickTo(ship, 'xPercent', { duration: 0.8, ease: 'power3.out' });
    function onScroll() {
      if (resting()) return;
      var r = lake.getBoundingClientRect(), vh = window.innerHeight, t = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      sail(-(small.matches ? SAIL_PHONE : SAIL) * t * t / BOX[2] * 100);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    function resting() { return root.classList.contains('still') || lake.classList.contains('away'); }
    function sync() { var r = resting(); rock.forEach(function (t) { if (r) t.pause(); else t.resume(); }); }
    if (site.ambient) site.ambient(lake);
    new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(sync).observe(lake, { attributes: true, attributeFilter: ['class'] });
    sync();

    function wobble(big) { gsap.fromTo(tip, { rotation: 0 }, { keyframes: [{ rotation: -2.4 * (big || 1), duration: 0.14, ease: 'power2.out' }, { rotation: 1.6 * (big || 1), duration: 0.3, ease: 'sine.inOut' }, { rotation: -0.8, duration: 0.3, ease: 'sine.inOut' }, { rotation: 0, duration: 0.4, ease: 'sine.out' }], overwrite: true }); }
    // Little things that happen on board. Bing never stops rowing.
    function calm() { bing.p.row = 1; bing.home(); bing.face(cast.pick(['uneasy', 'worry'])); bing.settle(); beti.look(0, 0); beti.face(cast.pick(['grin', 'smirk', 'soft'])); beti.settle(); }
    function hello(tl) { tl.call(function () { beti.look(0, 0); beti.hello(); }, null, 0).call(function () { bing.look(0, 0); bing.face('happy'); bing.nod(2); }, null, 1).call(calm, null, 3); }
    function dances(tl) {   // she rocks the boat
      tl.call(function () { beti.look(0, 0); beti.dance(); }, null, 0).call(wobble, [0.7], 0.3).call(function () { bing.look(1, 0); bing.face('panic', true); bing.recoil(); }, null, 0.5)
        .call(wobble, [0.9], 1).call(function () { beti.laugh(5); }, null, 1.8).call(function () { bing.face('annoyed'); bing.settle(); }, null, 2.2).call(calm, null, 4);
    }
    function orders(tl) {   // land ahead, and she has opinions about the rowing
      tl.call(function () { beti.look(-1, -0.1); beti.point(); beti.face('wow'); }, null, 0).call(function () { beti.look(-0.7, 0); beti.face('warcry'); beti.shout(); }, null, 1).call(function () { beti.talk('faster row faster'); }, null, 1.3).call(function () { bing.look(1, 0); bing.face('annoyed'); }, null, 2)
        .call(function () { bing.talk('you row'); bing.nod(1); }, null, 3.1).call(function () { beti.look(0, 0); beti.face('caught'); beti.strike({ R: [22, 152, -36, 'flat', 1], up1: 14, tilt: 7 }, { t: 0.18, over: 1.8 }); }, null, 3.9).call(function () { bing.look(0, 0); bing.face('deadpan'); }, null, 4.4).call(calm, null, 5.9);
    }
    function tired(tl) { tl.call(function () { bing.look(-0.4, 0.6); bing.sigh(); }, null, 0).call(function () { bing.face('sleepy'); }, null, 2).call(function () { beti.look(-1, 0); beti.claws(); }, null, 2.9).call(function () { bing.face('shock', true); bing.hop(20); wobble(0.6); }, null, 3.1).call(function () { beti.laugh(5); }, null, 4.2).call(calm, null, 6); }
    beti.rest('hips', true); calm();   // the captain
    var prog = cast.show(lake, [hello, dances, orders, tired], { first: hello, start: 0.8, rest: 2.4 });
    var ASK = {
      'Poke Bing': function (tl) { tl.call(function () { bing.look(0, 0); bing.me(); }, null, 0).call(function () { beti.look(-1, 0); beti.laugh(4); }, null, 0.8).call(calm, null, 2.6); },
      'Poke Beti': function (tl) { tl.call(function () { beti.look(0, 0); beti.cheer(); bing.look(1, 0); bing.face('panic', true); }, null, 0).call(calm, null, 2.4); }
    };

    // Tap Bing or Beti: an emote, the ship lurches and settles, and they react when nothing else is going on.
    [['Poke Bing', 1650, 330, 250, 350, ['bingsmile', 'bingwink', 'bingyikes']], ['Poke Beti', 1900, 380, 340, 300, ['beti', 'lfg', 'joinvc']]].forEach(function (d) {
      var b = document.createElement('button'), n = 0;
      b.type = 'button'; b.className = 'poke'; b.setAttribute('aria-label', d[0]);
      b.style.left = pct(d[1] - BOX[0], BOX[2]); b.style.top = pct(d[2] - BOX[1], BOX[3]); b.style.width = pct(d[3], BOX[2]); b.style.height = pct(d[4], BOX[3]);
      b.addEventListener('click', function () {
        var r = b.getBoundingClientRect();
        if (site.pop) site.pop(r.left + r.width / 2, Math.max(60, r.top + 10), d[5][n++ % d[5].length], (Math.random() - 0.5) * 60);
        wobble();
        if (prog.busy() || prog.quiet()) (d[0] === 'Poke Bing' ? bing : beti).boing(); else prog.play(ASK[d[0]]);
      });
      tip.appendChild(b);
    });
  }
})();
