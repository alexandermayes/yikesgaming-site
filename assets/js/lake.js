// The Yikesheim lake on the home page. The longship rocks on the water with Bing and Beti in it, and as you scroll past it sails a
// little way toward the hall. Tap either of them and the ship wobbles. The picture is complete without this file. It runs only when
// GSAP loaded and the visitor allows motion, loads its pieces once the lake is near, and rests when you pause the scenes, scroll away
// or switch tabs.
// The pieces are cut by tools/camp-scene.mjs, in the drawing's own units (2400 by 1000): the water and the hall with no ship, the
// ship, and the shore, trees and shade in front of it. Stacked at rest they are the still picture, so nothing jumps when they appear.
(function () {
  var lake = document.querySelector('[data-lake]'), gsap = window.gsap, site = window.BYSite || {};
  if (!lake || !gsap || !site.motionOK || !('IntersectionObserver' in window)) return;
  var img = lake.querySelector('picture img'), live = lake.querySelector('.lake-live');
  if (!img || !live) return;
  var W = 2400, H = 1000, dir = '/assets/scenes/', v = lake.getAttribute('data-lake') ? '?v=' + lake.getAttribute('data-lake') : '';
  var BOX = [1240, 80, 1160, 790];             // where all three pieces sit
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

  function load(name) {
    var p = new Image();
    p.alt = ''; p.decoding = 'async'; p.src = dir + name + '.webp' + v;
    return (p.decode ? p.decode() : new Promise(function (ok, no) { p.onload = ok; p.onerror = no; })).then(function () { return p; });
  }

  var near = new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting) return;
    near.disconnect();
    Promise.all(['lake-patch', 'lake-boat', 'lake-fore'].map(load)).then(start).catch(function () { live.textContent = ''; });
  }, { rootMargin: '50% 0px' });
  near.observe(lake);

  function start(p) {
    // ship: sails (moved by scrolling) > hull: rocks > tip: wobbles when poked. All turn about the keel.
    var ship = document.createElement('div'), hull = document.createElement('div'), tip = document.createElement('div');
    ship.className = 'ship'; put(ship, BOX[0], BOX[1], BOX[2], BOX[3]);
    var keel = pct(KEEL[0] - BOX[0], BOX[2]) + ' ' + pct(KEEL[1] - BOX[1], BOX[3]);
    [hull, tip].forEach(function (e) { e.className = 'hull'; e.style.transformOrigin = keel; });
    [p[0], p[2]].forEach(function (e) { put(e, BOX[0], BOX[1], BOX[2], BOX[3]); });
    tip.appendChild(p[1]); hull.appendChild(tip); ship.appendChild(hull);
    live.appendChild(p[0]); live.appendChild(ship); live.appendChild(p[2]);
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

    // Tap Bing or Beti: an emote, and the ship lurches and settles.
    function wobble() { gsap.fromTo(tip, { rotation: 0 }, { keyframes: [{ rotation: -2.4, duration: 0.14, ease: 'power2.out' }, { rotation: 1.6, duration: 0.3, ease: 'sine.inOut' }, { rotation: -0.8, duration: 0.3, ease: 'sine.inOut' }, { rotation: 0, duration: 0.4, ease: 'sine.out' }], overwrite: true }); }
    [['Poke Bing', 1690, 300, 190, 390, ['bingsmile', 'bingwink', 'bingyikes']], ['Poke Beti', 1930, 290, 220, 400, ['beti', 'lfg', 'joinvc']]].forEach(function (d) {
      var b = document.createElement('button'), n = 0;
      b.type = 'button'; b.className = 'poke'; b.setAttribute('aria-label', d[0]);
      b.style.left = pct(d[1] - BOX[0], BOX[2]); b.style.top = pct(d[2] - BOX[1], BOX[3]); b.style.width = pct(d[3], BOX[2]); b.style.height = pct(d[4], BOX[3]);
      b.addEventListener('click', function () {
        var r = b.getBoundingClientRect();
        if (site.pop) site.pop(r.left + r.width / 2, Math.max(60, r.top + 10), d[5][n++ % d[5].length], (Math.random() - 0.5) * 60);
        wobble();
      });
      tip.appendChild(b);
    });
  }
})();
