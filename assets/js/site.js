// Site behaviour, every page: the phone menu, the header's Join button, copy buttons, the photo reel, and small
// reveals when GSAP loaded and the visitor allows motion. Every page reads and works without this file.
// Motion rules are in DESIGN.md: parts rise and photos open once as they come into view, controls answer in 120ms, and only the
// home page's scenes keep moving, with a button that stops them.
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var live = document.getElementById('live');
  var gsap = window.gsap;
  // A browser that asks for reduced motion gets a still page, with a button on each scene to play them anyway. That choice is kept
  // until they pause. Plenty of people turned animations off in Windows for speed, and browsers pass that on as reduced motion.
  var calm = !window.matchMedia('(prefers-reduced-motion: no-preference)').matches, chose = false;
  function choose(on) { try { if (on) localStorage.setItem('by-motion', 'on'); else localStorage.removeItem('by-motion'); return true; } catch (e) { return false; } }
  try { chose = localStorage.getItem('by-motion') === 'on'; } catch (e) {}
  var motionOK = !!gsap && (!calm || chose);
  if (calm && motionOK) root.classList.add('motion-on');

  // ---- parts marked data-rise come up once, the first time they are seen. Parts already on screen are left alone.
  function rise() {
    var els = Array.prototype.slice.call(document.querySelectorAll('[data-rise]'));
    if (!els.length || !('IntersectionObserver' in window)) return;
    var vh = window.innerHeight, waiting = [];
    els.forEach(function (el) { if (el.getBoundingClientRect().top > vh * 0.9) { waiting.push(el); gsap.set(el, { opacity: 0, y: 18 }); } });
    var io = new IntersectionObserver(function (entries) {
      var seen = [];
      entries.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); seen.push(e.target); } });
      if (seen.length) gsap.to(seen, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out', stagger: 0.06, clearProps: 'opacity,transform' });
    }, { rootMargin: '0px 0px -6% 0px' });
    waiting.forEach(function (el) { io.observe(el); });
    // Printing, or a jump to the page end, must never leave a part hidden.
    window.addEventListener('beforeprint', function () { gsap.set(waiting, { clearProps: 'opacity,transform' }); });
  }
  if (motionOK) { try { rise(); } catch (e) { gsap.set('[data-rise]', { clearProps: 'all' }); } }

  // ---- photos marked data-wipe open from the left once, the first time each is seen, also when the reel is dragged to them.
  // A photo already on screen at load is left alone. The observer watches the photo's parent: a photo clipped to nothing never
  // counts as on screen. A <picture> around the photo has no box of its own here, so the one above it is watched.
  function wipe() {
    var els = Array.prototype.slice.call(document.querySelectorAll('[data-wipe]'));
    if (!els.length || !('IntersectionObserver' in window)) return;
    var vw = window.innerWidth, vh = window.innerHeight, waiting = [];
    els.forEach(function (el) { var r = el.getBoundingClientRect(); if (el.parentElement && (r.left > vw * 0.9 || r.top > vh * 0.9)) { waiting.push(el); gsap.set(el, { clipPath: 'inset(0 100% 0 0)' }); } });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        gsap.to(e.target.querySelectorAll('[data-wipe]'), { clipPath: 'inset(0 0% 0 0)', duration: 0.32, ease: 'power2.out', clearProps: 'clipPath' });
      });
    }, { threshold: 0.25 });
    waiting.forEach(function (el) { var p = el.parentElement; io.observe(p.tagName === 'PICTURE' && p.parentElement ? p.parentElement : p); });
    window.addEventListener('beforeprint', function () { gsap.set(waiting, { clearProps: 'clipPath' }); });
  }
  if (motionOK) { try { wipe(); } catch (e) { gsap.set('[data-wipe]', { clearProps: 'clipPath' }); } }

  // ---- a number counts up to its value the first time it is set. Without motion it is just written.
  function count(el, value) {
    var n = Number(value);
    if (!el) return;
    if (!motionOK || !isFinite(n) || n < 2) { el.textContent = String(value); return; }
    var o = { v: 0 };
    gsap.to(o, { v: n, duration: 0.7, ease: 'power2.out', onUpdate: function () { el.textContent = String(Math.round(o.v)); }, onComplete: function () { el.textContent = String(value); } });
  }

  // ---- an emote pops out of something you tapped: up, a little turn, gone
  function pop(x, y, name, dx, dy) {
    if (!motionOK) return;
    var img = new Image();
    img.className = 'pop'; img.alt = ''; img.src = '/assets/brand/stickers/' + name + '.png';
    img.style.left = (x - 36) + 'px'; img.style.top = (y - 36) + 'px';
    document.body.appendChild(img);
    var turn = (Math.random() - 0.5) * 50;
    gsap.timeline({ onComplete: function () { img.remove(); } })
      .fromTo(img, { scale: 0.3, rotation: -turn }, { scale: 1, rotation: turn, duration: 0.3, ease: 'back.out(2.4)' })
      .to(img, { y: dy || -90, duration: 0.5, ease: 'power2.out' }, 0)
      .to(img, { x: dx || 0, duration: 1, ease: 'none' }, 0)
      .to(img, { y: (dy || -90) + 60, opacity: 0, duration: 0.5, ease: 'power2.in' }, 0.5);
  }

  // ---- the fires keep moving after a scene has played. One button in the corner of each scene stops or starts all of them, the
  // choice lasts for the visit, and a scene off screen rests by itself.
  var PAUSE = '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6v12M15 6v12"/></svg>';
  var PLAY = '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M8 5v14l11-7z"/></svg>';
  function still() { return root.classList.contains('still'); }
  function label(b) { b.innerHTML = still() ? PLAY : PAUSE; b.setAttribute('aria-label', still() ? 'Play the animation' : 'Pause the animation'); }
  function ambient(scene) {
    if (!motionOK) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'motion'; label(b);
    b.addEventListener('click', function () {
      root.classList.toggle('still');
      try { sessionStorage.setItem('by-still', still() && !calm ? '1' : ''); } catch (e) {}
      if (calm) choose(!still());
      document.querySelectorAll('.motion').forEach(label);
    });
    scene.appendChild(b);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { scene.classList.toggle('away', !es[0].isIntersecting); }).observe(scene);
  }
  try { if (sessionStorage.getItem('by-still')) root.classList.add('still'); } catch (e) {}
  if (gsap && calm && !chose) document.querySelectorAll('[data-camp], [data-climb], [data-lake]').forEach(function (scene) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'motion ask'; b.innerHTML = PLAY + 'Play animations';
    // The scenes set themselves up as the page loads, so it loads again, at the same place.
    b.addEventListener('click', function () { try { sessionStorage.removeItem('by-still'); } catch (e) {} if (choose(true)) location.reload(); });
    scene.appendChild(b);
  });
  window.BYSite = { count: count, motionOK: motionOK, pop: pop, ambient: ambient, still: still };

  // ---- what do you play: the nine classes become buttons and the list shows the one you picked
  document.querySelectorAll('[data-classes]').forEach(function (box) {
    var list = box.querySelector('ul'), items = Array.prototype.slice.call(list.children);
    var pick = document.createElement('div'), shown = document.createElement('div');
    pick.className = 'pick'; pick.setAttribute('role', 'group'); pick.setAttribute('aria-label', 'Your class');
    shown.className = 'picked'; shown.setAttribute('aria-live', 'polite');
    box.insertBefore(pick, list); box.insertBefore(shown, list); shown.appendChild(list);
    items.forEach(function (li) {
      if (li.hasAttribute('data-all')) return;   // the whole raid shows until you pick
      li.hidden = true;
      var b = document.createElement('button'), img = li.querySelector('img').cloneNode();
      b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.appendChild(img); b.appendChild(document.createTextNode(li.getAttribute('data-class')));
      b.addEventListener('click', function () {
        pick.querySelectorAll('button').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        items.forEach(function (o) { o.hidden = o !== li; });
        if (motionOK) {
          gsap.fromTo(img, { y: 0, scale: 1 }, { keyframes: [{ y: -12, scale: 1.12, duration: 0.14, ease: 'power2.out' }, { y: 0, scale: 1, duration: 0.3, ease: 'bounce.out' }], clearProps: 'transform', overwrite: true });
          gsap.fromTo(li.children, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.24, ease: 'power2.out', stagger: 0.05, clearProps: 'opacity,transform', overwrite: true });
        }
      });
      pick.appendChild(b);
    });
  });

  // ---- the emotes: tap one and a handful of them go off
  var wall = document.getElementById('stickers');
  if (wall && motionOK) {
    wall.querySelectorAll('img').forEach(function (img) {
      var b = document.createElement('button'), name = img.getAttribute('src').replace(/^.*\/(.+)\.png.*$/, '$1');
      b.type = 'button'; img.parentNode.insertBefore(b, img); b.appendChild(img);
      b.addEventListener('click', function () {
        var r = b.getBoundingClientRect();
        for (var i = 0; i < 6; i++) pop(r.left + r.width / 2, r.top + r.height / 2, name, (i - 2.5) * 46 + (Math.random() - 0.5) * 30, -90 - Math.random() * 120);
      });
    });
    if ('IntersectionObserver' in window && wall.getBoundingClientRect().top > window.innerHeight) {
      var lis = wall.children;
      gsap.set(lis, { opacity: 0, scale: 1.5 });
      var landing = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        landing.disconnect();
        gsap.to(lis, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)', stagger: 0.04, clearProps: 'opacity,scale,transform' });
      }, { threshold: 0.3 });
      landing.observe(wall);
    }
  }

  // ---- the photo nobody has taken yet: Bing and Beti hop for the camera when the frame comes into view, and again when tapped
  var frame = document.querySelector('.next-photo');
  if (frame && motionOK) {
    var posers = [];
    var hop = function (img, at) { gsap.fromTo(img, { y: 0 }, { keyframes: [{ y: -18, duration: 0.16, ease: 'power2.out' }, { y: 0, duration: 0.34, ease: 'bounce.out' }], delay: at, clearProps: 'transform', overwrite: true }); };
    [['Poke Beti', ['beti', 'lfg']], ['Poke Bing', ['bingsmile', 'bingwink']]].forEach(function (d, i) {
      var img = frame.querySelectorAll('img')[i];
      if (!img) return;
      var b = document.createElement('button'), n = 0;
      b.type = 'button'; b.setAttribute('aria-label', d[0]);
      img.parentNode.insertBefore(b, img); b.appendChild(img);
      b.addEventListener('click', function () {
        var r = b.getBoundingClientRect();
        pop(r.left + r.width / 2, Math.max(60, r.top + 10), d[1][n++ % d[1].length], (Math.random() - 0.5) * 50);
        hop(img, 0);
      });
      posers.push(img);
    });
    if ('IntersectionObserver' in window) {
      var cheese = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        cheese.disconnect();
        posers.forEach(function (img, i) { hop(img, 0.15 + i * 0.12); });
      }, { threshold: 0.6 });
      cheese.observe(frame);
    }
  }

  // ---- FAQ answers fade in when opened
  document.querySelectorAll('details').forEach(function (d) {
    d.addEventListener('toggle', function () {
      var body = d.querySelector('div');
      if (d.open && motionOK && body) gsap.from(body, { opacity: 0, y: -4, duration: 0.2, ease: 'power2.out', clearProps: 'opacity,transform' });
    });
  });

  // ---- copy buttons: <button data-copy="text" data-copy-name="Address"> with a <template> holding the "done" content
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  }
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    var idle = btn.innerHTML;
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var what = btn.getAttribute('data-copy-name') || 'Text';
      var done = btn.querySelector('template');
      function ok() {
        if (done) btn.innerHTML = done.innerHTML;
        btn.classList.add('is-done');
        if (live) live.textContent = what + ' copied';
        setTimeout(function () { btn.innerHTML = idle; btn.classList.remove('is-done'); }, 1800);
      }
      function fail() {
        if (fallbackCopy(text)) ok();
        else if (live) live.textContent = 'Copy failed. Select the text and press Ctrl+C.';
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fail);
      else fail();
    });
  });

  // ---- phone menu: the Menu link jumps to the footer links without this script; with it, it opens a sheet
  (function () {
    var toggle = document.querySelector('.menu-toggle'), sheet = document.getElementById('menu-sheet'), nav = document.getElementById('site-nav');
    if (!toggle || !sheet || !nav || !sheet.showModal) return;
    var list = sheet.querySelector('.sheet-nav');
    toggle.setAttribute('role', 'button');
    toggle.addEventListener('click', function (e) {
      e.preventDefault();
      if (!list.children.length) {
        var home = '<a href="/"' + (location.pathname === '/' ? ' aria-current="page"' : '') + '>Home</a>';
        list.innerHTML = home + nav.innerHTML;
      }
      sheet.showModal();
    });
    sheet.addEventListener('click', function (e) { if (e.target === sheet || (e.target.closest && e.target.closest('a'))) sheet.close(); });
    sheet.addEventListener('close', function () { toggle.focus(); });
  })();

  // ---- one yellow action in view: the header's Join button is quiet while a page's main action is on screen (the
  // stylesheet starts it quiet, so nothing flips at load) and turns yellow once that action has scrolled away
  (function () {
    var mains = document.querySelectorAll('[data-main-cta]');
    if (!mains.length || !('IntersectionObserver' in window)) return;
    var on = new Set();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) on.add(e.target); else on.delete(e.target); });
      root.classList.toggle('cta-away', on.size === 0);
    }, { rootMargin: '-56px 0px 0px 0px' });
    mains.forEach(function (m) { io.observe(m); });
  })();

  // ---- photo reel: arrow buttons, and drag with a mouse
  document.querySelectorAll('[data-reel]').forEach(function (reel) {
    var box = reel.closest('section') || document;
    var step = function (dir) { reel.scrollBy({ left: dir * reel.clientWidth * 0.8, behavior: motionOK ? 'smooth' : 'auto' }); };
    var prev = box.querySelector('[data-reel-prev]'), next = box.querySelector('[data-reel-next]');
    function ends() {
      if (!prev || !next) return;
      prev.disabled = reel.scrollLeft < 8;
      next.disabled = reel.scrollLeft > reel.scrollWidth - reel.clientWidth - 8;
    }
    if (prev) prev.addEventListener('click', function () { step(-1); });
    if (next) next.addEventListener('click', function () { step(1); });
    reel.addEventListener('scroll', ends, { passive: true }); window.addEventListener('resize', ends); ends();
    var startX = 0, startLeft = 0, down = false;
    reel.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; down = true; startX = e.clientX; startLeft = reel.scrollLeft; });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      if (Math.abs(e.clientX - startX) > 4) reel.classList.add('dragging');
      reel.scrollLeft = startLeft - (e.clientX - startX);
    });
    window.addEventListener('pointerup', function () { down = false; reel.classList.remove('dragging'); });
    reel.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });
})();
