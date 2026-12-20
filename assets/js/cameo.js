// Bing and Beti away from the big scenes: a small drawing of one or both of them, living on a page. A <div data-cameo="join"> holds a
// still picture; once the puppets load they take its place, and it gets the same pause button as the scenes. Tap them and they react.
// Point at the page's Join button and they perk up. The still is all there is without GSAP or WebGL 2.
// view: the part of the drawing shown, in the master's units. Everyone in it is at one scale. who: the pose, how far right they stand, and what they hold. arm: how Bing's free
// arm hangs between acts.
// The stills are taken from this file by tools/cameo-stills.mjs. Take them again after changing a view, a prop or a first pose.
(function () {
  var gsap = window.gsap, site = window.BYSite, cast = window.BYMascots;
  if (!gsap || !site || !site.motionOK || !cast || !('IntersectionObserver' in window)) return;
  var CAMEOS = {
    // The photo nobody has taken yet. Bing blinks in every one.
    photo: {
      view: [-110, 60, 1520, 850], who: { bing: ['free', 0], beti: ['wave', 205] },
      arm: -95,
      rest: function (c) { c.bing.face('uneasy'); c.beti.face('grin'); c.beti.arms(1, 0.4, 0); c.bing.look(0, 0); c.beti.look(0, 0); },
      acts: [
        function (tl, c) {
          tl.call(function () { c.bing.look(0, 0); c.beti.look(0, 0); c.beti.talk('everybody say yikes'); }, null, 0)
            .call(function () { c.beti.cheer(); c.bing.face('happy'); c.bing.line().to(c.bing.p, { armL: 30, duration: 0.3, ease: 'back.out(2)' }); }, null, 1.8)
            .call(function () { c.bing.face('wince', true); }, null, 2.45).call(flash, [c], 2.5)
            .call(function () { c.bing.express('annoyed'); c.bing.line().to(c.bing.p, { armL: -95, duration: 0.4, ease: 'power2.inOut' }); }, null, 3.1)
            .call(function () { c.beti.look(-1, 0); c.beti.laugh(5); }, null, 3.5);
        },
        function (tl, c) {   // rabbit ears
          tl.call(function () { c.beti.look(-0.8, 0); c.beti.face('scheming'); c.beti.arms(0.05, 0.4, 1); }, null, 0)
            .call(function () { c.beti.look(0, 0); c.beti.face('cheeky'); c.bing.face('happy'); }, null, 1).call(flash, [c], 1.7)
            .call(function () { c.bing.look(1, 0); c.bing.face('sideeye'); }, null, 2.3).call(function () { c.beti.arms(1); c.beti.face('caught'); }, null, 2.8);
        }
      ]
    },
    // Looking for more: the sign does the asking, and Bing isn't sure about any of it.
    join: {
      view: [-110, 40, 1520, 870], who: { bing: ['free', 0], beti: ['wave', 200, 'sign'] },
      arm: -95,
      rest: function (c) { c.bing.home(); c.bing.face('worry'); c.beti.look(0, 0); c.beti.face('grin'); c.beti.arms(1, 0.4, 0); },
      acts: [
        function (tl, c) {   // she calls it out, and the sign goes up and down
          tl.call(function () { c.beti.look(0, 0); c.beti.talk('looking for more come raid with us'); c.beti.line().to(c.beti.p, { armR: -7, duration: 0.2 }).to(c.beti.p, { armR: 7, duration: 0.24, repeat: 5, yoyo: true, ease: 'sine.inOut' }).to(c.beti.p, { armR: 0, duration: 0.3 }); }, null, 0)
            .call(function () { c.bing.look(1, 0); c.bing.face('sideeye'); }, null, 1.2).call(function () { c.bing.look(0, 0); c.bing.face('happy'); c.bing.line().to(c.bing.p, { armL: 28, duration: 0.3, ease: 'back.out(2)' }).to(c.bing.p, { armL: 14, duration: 0.18, repeat: 3, yoyo: true }).to(c.bing.p, { armL: -95, duration: 0.5, ease: 'power2.inOut' }); }, null, 2.6);
        },
        function (tl, c) { tl.call(function () { c.beti.look(-1, 0); c.beti.nudge(); }, null, 0).call(function () { c.bing.face('shock', true); c.bing.hop(26); }, null, 0.4).call(function () { c.bing.look(0, 0); c.bing.talk('hi'); c.bing.nod(2); }, null, 1.5).call(function () { c.beti.arms(1, 0.4, 0); c.beti.look(0, 0); c.beti.face('wink'); }, null, 2.2); },
        function (tl, c) { tl.call(function () { c.bing.look(1, -0.8); c.bing.face('uneasy'); c.bing.line().to(c.bing.p, { lean: 5, tilt: 6, duration: 0.5 }); }, null, 0).call(function () { c.bing.settle(-95); c.bing.talk('four more please'); }, null, 1.3).call(function () { c.beti.laugh(4); }, null, 2.4); }
      ]
    },
    // Ready check.
    ready: {
      view: [-150, 20, 1540, 890], who: { bing: ['free', 0, 'sword'], beti: ['wave', 200, 'torch'] },
      arm: 44,
      rest: function (c) { c.bing.home(); c.bing.face('uneasy'); c.beti.look(0, 0); c.beti.face('scheming'); c.beti.arms(1, 0.4, 0); },
      acts: [
        function (tl, c) {   // she calls the pull. He was not ready.
          tl.call(function () { c.beti.look(-1, 0); c.beti.talk('ready check'); }, null, 0).call(function () { c.bing.look(1, 0); c.bing.no(); c.bing.face('panic'); }, null, 1)
            .call(function () { c.beti.look(0, 0); c.beti.face('warcry', true); c.beti.arms(0.2, 0.2, 0); c.beti.hop(60); }, null, 2).call(function () { c.bing.face('shock', true); c.bing.hop(30); }, null, 2.25).call(function () { c.bing.face('sulk'); }, null, 3.4);
        },
        function (tl, c) {   // a practice swing
          tl.call(function () { c.bing.face('proud'); c.bing.look(0, 0); c.bing.line().to(c.bing.p, { armL: 62, lean: 4, duration: 0.45, ease: 'power2.inOut' }).to(c.bing.p, { armL: 6, lean: -6, duration: 0.14, ease: 'power3.in' }).to(c.bing.p, { armL: 44, lean: 0, duration: 0.7, ease: 'back.out(1.6)' }); }, null, 0)
            .call(function () { c.beti.look(-1, 0); c.beti.face('wow'); }, null, 0.6).call(function () { c.beti.face('grin'); c.beti.nod(2); c.bing.face('happy'); }, null, 1.6);
        }
      ]
    },
    // 404: he went to look for the page as well.
    lost: {
      view: [-210, 60, 880, 850], who: { bing: ['free', 0, 'torch'] },
      arm: 34,
      rest: function (c) { c.bing.look(-0.8, 0); c.bing.face('uneasy'); },
      acts: [
        function (tl, c) {
          var b = c.bing;
          tl.call(function () { b.look(-1, 0); b.line().to(b.p, { hx: -0.9, lean: -4, armL: 18, duration: 0.6, ease: 'power2.inOut' }); }, null, 0)
            .call(function () { b.look(1, 0); b.line().to(b.p, { hx: 1, lean: 4, armL: 48, duration: 0.7, ease: 'power2.inOut' }); }, null, 1.3)
            .call(function () { b.look(0, 0); b.settle(34); b.face('worry'); b.talk('hello'); }, null, 2.7).call(function () { b.sigh(); }, null, 3.8);
        },
        function (tl, c) { var b = c.bing; tl.call(function () { b.ears(); b.look(1, -0.4); }, null, 0).call(function () { b.face('shock', true); b.hop(34); }, null, 0.6).call(function () { b.shiver(1); b.face('panic'); }, null, 1.2).call(function () { b.face('relieved'); }, null, 2.6); }
      ]
    }
  };
  var EMOTES = { bing: ['bingsmile', 'bingyikes', 'bingwink', 'bingoof'], beti: ['beti', 'lfg', 'joinvc'] };
  var ASK = {
    bing: [function (tl, c) { tl.call(function () { c.bing.look(0, 0); c.bing.face('shock', true); c.bing.hop(34); c.bing.ears(); }, null, 0).call(function () { c.bing.face('happy'); }, null, 0.9); }, function (tl, c) { tl.call(function () { c.bing.look(0, 0); c.bing.me(); }, null, 0).call(function () { c.bing.laugh(4); }, null, 1.1); }],
    beti: [function (tl, c) { tl.call(function () { c.beti.look(0, 0); c.beti.face('wink'); c.beti.hop(44); }, null, 0).to({}, { duration: 1.6 }); }, function (tl, c) { tl.call(function () { c.beti.look(0, 0); c.beti.face('fierce', true); c.beti.shrug(); c.beti.face('cheeky'); }, null, 0).to({}, { duration: 1.6 }); }]
  };
  function flash(c) { gsap.fromTo(c.flash, { opacity: 0.9 }, { opacity: 0, duration: 0.5, ease: 'power2.out' }); }

  document.querySelectorAll('[data-cameo]').forEach(function (box) {
    var cfg = CAMEOS[box.getAttribute('data-cameo')], V = cfg && cfg.view, names = cfg && Object.keys(cfg.who);
    if (!cfg) return;
    function place(el, x, y, w, h) { el.style.left = (x - V[0]) / V[2] * 100 + '%'; el.style.top = (y - V[1]) / V[3] * 100 + '%'; el.style.width = w / V[2] * 100 + '%'; if (h) el.style.height = h / V[3] * 100 + '%'; }
    var near = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      near.disconnect();
      Promise.all(names.map(function (who) {
        var w = cfg.who[who], x0 = V[0] - w[1], b = cast.BOX[who][w[0]], l = Math.max(b[0], x0), r = Math.min(b[0] + b[2], x0 + V[2]), bottom = V[1] + V[3];
        return cast.make(who, w[0], { scene: box, box: [l, V[1], r - l, bottom - V[1]] }).then(function (m) { place(m.canvas, l + w[1], V[1], r - l); if (w[2]) m.hold(w[2]); return cast.fit(m); });
      })).then(function (got) {
        var c = { box: box }, live = document.createElement('div'); live.className = 'cameo-live';
        // Beti stands behind Bing, so she goes in first.
        got.slice().reverse().forEach(function (m) { c[m.who] = m; live.appendChild(m.canvas); });
        c.flash = document.createElement('i'); c.flash.className = 'cameo-flash'; box.appendChild(live); box.appendChild(c.flash);
        site.ambient(box); c.bing.p.armL = cfg.arm; cfg.rest(c); got.forEach(function (m) { m.tick(0.016); }); box.classList.add('on');
        function act(f) { return function (tl) { f(tl, c); tl.to({}, { duration: 0.9 }).call(function () { got.forEach(function (m) { m.settle(cfg.arm); }); cfg.rest(c); }); }; }
        var prog = cast.show(box, cfg.acts.map(act), { first: act(cfg.acts[0]), start: 1, rest: 2.8 });
        names.forEach(function (who) {
          var b = document.createElement('button'), n = 0, x = cfg.who[who][1];
          b.type = 'button'; b.className = 'poke'; b.setAttribute('aria-label', 'Poke ' + (who === 'bing' ? 'Bing' : 'Beti'));
          if (who === 'bing') place(b, x + 60, 140, 400, 760); else place(b, x + 490, 190, 400, 710);
          b.addEventListener('click', function () {
            var r = b.getBoundingClientRect();
            site.pop(r.left + r.width / 2, Math.max(60, r.top + 14), EMOTES[who][n % EMOTES[who].length], (Math.random() - 0.5) * 50);
            if (prog.busy() || prog.quiet()) c[who].boing(); else prog.play(act(ASK[who][n % 2]));
            n++;
          });
          live.appendChild(b);
        });
        var join = document.querySelector('main [data-main-cta]');
        if (join) ['pointerenter', 'focus'].forEach(function (ev) { join.addEventListener(ev, function () { prog.play(act(function (tl) { tl.call(function () { got.forEach(function (m) { m.look(0, 0); m.hop(m.who === 'bing' ? 28 : 46); }); c.bing.face('happy'); if (c.beti) c.beti.face('laugh'); }, null, 0).to({}, { duration: 1 }); })); }); });
      }).catch(function () {});
    }, { rootMargin: '60% 0px' });
    near.observe(box);
  });
})();
