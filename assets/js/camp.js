// The home page's two campfires. At the top Bing and Beti sit at the fire and little things keep happening: his marshmallow flares, he
// tries to blow it out, Beti scares him, pokes him or cheers him up. At the bottom Bing sits alone and looks at the free seat.
// Tap either of them and they react; point at a Join button and they perk up. It all rests when you scroll away.
// The pictures are complete without this file. It runs only when GSAP and WebGL 2 are there and the pieces arrive in time.
// The figures come from mascots.js, the other pieces from tools/camp-scene.mjs, all placed in the drawing's own units (2400 by 1350).
(function () {
  var gsap = window.gsap, site = window.BYSite, cast = window.BYMascots;
  if (!gsap || !site || !site.motionOK || !cast || !('IntersectionObserver' in window)) return;
  var W = 2400, H = 1350, dir = '/assets/scenes/';
  var WAIT = 15000;                                   // the pieces have this long to arrive
  var PATCH = [1080, 430, 1300, 790];
  var K = 0.86, SEATS = { bing: [1346, 380], beti: [1430, 400] };   // how big the pair are drawn, and where each one's drawing starts
  var SHOULDER = [(SEATS.bing[0] - SEATS.beti[0]) / K + 430, (SEATS.bing[1] - SEATS.beti[1]) / K + 498];   // Bing's near shoulder, in Beti's units
  var CHEEK = [SHOULDER[0] - 130, SHOULDER[1] - 110];
  var MARSH = [1208, 735];                            // where the marshmallow burns at rest
  var MARSH_AT = [(MARSH[0] - SEATS.bing[0]) / K, (MARSH[1] - SEATS.bing[1]) / K];   // the same point in Bing's own units
  var MARSH_UP = 251;                                 // and how far up the stick from his fist
  var SCENES = {
    camp: { back: 'camp-patch', front: 'camp-fore', beti: true, emotes: ['bingoof', 'bingyikes', 'bingsurprised', 'bingwink'] },
    seat: { back: 'spot-patch', front: null, beti: false, emotes: ['lfg', 'joinvc', 'bingwink', 'bingsmile'] }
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
    var v = camp.getAttribute('data-camp') ? '?v=' + camp.getAttribute('data-camp') : '', late = false, timer;

    function image(name) {
      if (!name) return null;
      return cast.picture(dir + name + '.webp' + v).then(function (img) { place(img, PATCH[0], PATCH[1], PATCH[2], PATCH[3]); return img; });
    }
    function sit(who) {
      return cast.make(who, 'sit', { scene: camp }).then(function (m) {
        var b = m.box, at = SEATS[who];
        place(m.canvas, at[0] + K * b[0], at[1] + K * b[1], K * b[2], K * b[3]);
        if (who === 'beti') place(m.over(), at[0] + K * b[0], at[1] + K * b[1], K * b[2], K * b[3]);   // her arm, when she reaches across him
        m.fire = who === 'bing' ? 0.16 : 0.08;
        return cast.fit(m);
      });
    }
    // One group of the flames drawing, in a box no bigger than it needs, so the browser repaints a small area.
    function flames(text, keep, pad) {
      var box = document.createElement('div');
      box.innerHTML = text;
      var svg = box.querySelector('svg'), drop = svg.querySelector(keep === 'fire' ? '.mallow' : '.fire');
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
      }
      return svg;
    }
    function dots(cls, n) { var a = []; for (var i = 0; i < n; i++) { var e = document.createElement('i'); e.className = cls; live.appendChild(e); a.push(e); } return a; }

    // The free seat is at the far end of the page: its pieces load when it is near.
    var near = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      near.disconnect();
      timer = setTimeout(function () { late = true; }, WAIT);
      Promise.all([image(cfg.back), image(cfg.front), sit('bing'), cfg.beti ? sit('beti') : null,
        cast.twice(function () { return fetch(dir + 'camp-flames.svg' + v).then(function (r) { if (!r.ok) throw new Error('flames'); return r.text(); }); })
      ]).then(function (got) {
        clearTimeout(timer);
        if (late) throw new Error('late');
        var p = { bing: got[2], beti: got[3] };
        live.appendChild(got[0]);
        p.light = document.createElement('i'); p.light.className = 'firelight'; live.appendChild(p.light);
        p.fire = flames(got[4], 'fire', 60);
        if (p.beti) live.appendChild(p.beti.canvas);
        live.appendChild(p.bing.canvas);
        if (p.beti) live.appendChild(p.beti.over());
        if (got[1]) live.appendChild(got[1]);
        p.mallow = flames(got[4], 'mallow', 90);
        p.smoke = dots('smoke', 5); p.embers = dots('ember', 14);
        live.classList.add('on');
        play(p);
      }).catch(function () { clearTimeout(timer); live.classList.remove('on'); live.textContent = ''; });
    }, { rootMargin: '60% 0px' });
    near.observe(camp);

    function play(p) {
      var bing = p.bing, beti = p.beti, flame = { s: 1, lean: 0, blow: 0, was: null }, m = p.mallow.querySelector('.mallow');
      p.fire.querySelectorAll('.f1, .f2, .f3').forEach(function (f) { f.classList.add('flick'); });
      m.querySelectorAll('path').forEach(function (f) { f.classList.add('flick'); });
      site.ambient(camp);

      // The flame stays on the marshmallow wherever the stick goes, and trails behind when it is quick.
      bing.after = function (dt) {
        var q = bing.prop(0, -MARSH_UP), x = SEATS.bing[0] + K * q[0], y = SEATS.bing[1] + K * q[1];
        if (flame.was && dt) flame.lean += ((flame.was[0] - x) / dt * 0.09 - flame.lean) * Math.min(1, dt * 9);
        flame.was = [x, y];
        m.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') skewX(' + Math.max(-38, Math.min(38, -flame.lean + (flame.blow || 0))).toFixed(1) + ') scale(' + Math.max(0.001, flame.s).toFixed(3) + ') translate(' + -MARSH[0] + ' ' + -MARSH[1] + ')');
      };
      bing.after(0);
      // Beti starts in the pose the picture shows, so nothing jumps when the live pair takes over. Then she sits back down.
      if (beti) { beti.rest('claws', true); beti.face('fierce', true); beti.tick(0.016); beti.line().call(function () { beti.rest('knees'); beti.face('grin'); }, null, 1.3); }

      var embers = p.embers, next = 0;
      function ember(hot) {
        var e = embers[next++ % embers.length], up = 13 + Math.random() * (hot ? 22 : 12), drift = (Math.random() - 0.4) * (hot ? 9 : 5), d = 0.9 + Math.random() * 0.5;
        gsap.set(e, { left: 50.2 + (Math.random() - 0.5) * 3.4 + '%', top: 72 + Math.random() * 3 + '%', x: 0, y: 0 });
        gsap.timeline().to(e, { keyframes: [{ opacity: 0.95, duration: 0.15 }, { opacity: 0, duration: d - 0.15, ease: 'power1.in' }] }, 0)
          .to(e, { y: -up / 100 * stage.clientHeight, x: drift / 100 * stage.clientWidth, duration: d, ease: 'power1.out' }, 0);
      }
      function sparks(n) { for (var i = 0; i < n; i++) gsap.delayedCall(i * 0.05, ember, [true]); }
      setInterval(function () { if (!document.hidden && !prog.quiet()) ember(); }, 700);
      // The marshmallow's flame, and how much of it falls on the two of them.
      function flare(size, d, ease) {
        bing.line().to(flame, { s: size, duration: d || 0.18, ease: ease || 'back.out(2)' }, 0).to(p.light, { opacity: Math.min(1, Math.max(0, size - 0.9)), duration: d || 0.18 }, 0);
        [bing, beti].forEach(function (c, i) { if (c) c.line().to(c.p, { warm: Math.max(0, size - 1) * (i ? 0.5 : 0.9), duration: d || 0.18 }); });
      }
      function puff() {
        var q = flame.was, u = stage.clientWidth / W;
        p.smoke.forEach(function (e, i) {
          gsap.set(e, { left: q[0] / W * 100 + '%', top: q[1] / H * 100 + '%', x: 0, y: 0, scale: 0.4, opacity: 0 });
          gsap.timeline({ delay: i * 0.1 }).to(e, { opacity: 0.55, duration: 0.12 }).to(e, { y: -(110 + i * 22) * u, x: (i % 2 ? 26 : -18) * u, scale: 1.5 + i * 0.15, duration: 1.3, ease: 'power1.out' }, 0).to(e, { opacity: 0, duration: 0.8 }, 0.5);
        });
      }

      // ---- the acts. Each puts what happens on a timeline, in seconds.
      function flares(tl) {   // the marshmallow flares and he nearly falls off the log. She thinks it's great.
        tl.call(function () { bing.look(-1, 0.2); }, null, 0)
          .call(function () { flare(2, 0.16); sparks(6); bing.face('shock', true); bing.recoil(); if (beti) { beti.look(-1, 0); beti.face('wow', true); beti.strike({ lean: 8, up1: 12, tilt: 5, squash: -0.03 }, { only: true, t: 0.14, wind: 0 }); } }, null, 0.45)
          .call(function () { bing.look(1, 0); bing.face('panic', true); }, null, 1.05)   // did you see that?
          .call(function () { bing.look(-1, 0); flare(1, 0.6, 'power2.out'); }, null, 1.6)
          .call(function () { bing.face('uneasy'); bing.settle(); }, null, 2);
        if (beti) tl.call(function () { beti.pointLaugh(CHEEK); }, null, 1.9).call(function () { bing.look(1, -0.1); bing.face('deadpan'); }, null, 2.9).call(function () { bing.palm(); beti.settle(); }, null, 3.6);
        tl.call(function () { bing.calm(); if (beti) beti.calm(); }, null, beti ? 5.2 : 3.6);
      }
      function blowsItOut(tl) {   // he blows it out, is pleased with himself, and it lights again
        tl.call(function () { bing.look(-1, 0.1); bing.face('uneasy'); }, null, 0)
          .call(function () { bing.blow(); if (beti) { beti.look(-1, 0.1); beti.face('smirk'); } }, null, 0.5)
          .call(function () { bing.line().to(flame, { blow: 30, s: 0.6, duration: 0.14 }).to(flame, { s: 0.75, duration: 0.08 }).to(flame, { s: 0.35, duration: 0.14 }).to(flame, { s: 0.45, duration: 0.08 }).to(flame, { s: 0, blow: 0, duration: 0.16 }); }, null, 1.2)
          .call(puff, null, 1.8)
          .call(function () { bing.settle(); bing.look(0, 0); bing.face('happy'); bing.nod(2); }, null, 2.2);
        if (beti) tl.call(function () { beti.peek(); }, null, 2.6);
        tl.call(function () { flare(1.6, 0.22, 'back.out(3)'); sparks(4); bing.look(-1, 0.2); bing.face('shock', true); bing.recoil(); }, null, 4.2)
          .call(function () { flare(1, 0.5, 'power2.out'); if (beti) beti.laugh(5); }, null, 4.8)
          .call(function () { bing.look(0, 0); bing.palm(); }, null, 5.5)
          .call(function () { bing.calm(); if (beti) beti.calm(); }, null, 7.4);
      }
      function nudge(tl) {   // she bumps him and looks at the sky
        tl.call(function () { beti.look(-1, 0.1); beti.face('smirk'); }, null, 0)
          .call(function () { beti.nudge(); }, null, 0.8)
          .call(function () { bing.face('shock', true); bing.line().to(bing.p, { lean: -13, x: -18, tilt: -7, armR: 16, duration: 0.12, ease: 'power3.out' }).to(bing.p, { lean: 0, x: 0, tilt: 0, armR: 0, duration: 1, ease: 'elastic.out(1,0.4)' }); bing.ears(); }, null, 1.13)
          .call(function () { beti.look(0.4, -1); beti.face('soft'); beti.say('o'); }, null, 1.5)
          .call(function () { bing.look(1, 0); bing.me(); }, null, 1.9)
          .call(function () { bing.face('deadpan'); }, null, 3.3)
          .call(function () { beti.look(-0.8, 0); beti.face('grin'); beti.shrug(); }, null, 3.7)
          .call(function () { bing.calm(); beti.calm(); }, null, 5);
      }
      function scares(tl) {   // claws out. It works every time.
        tl.call(function () { beti.look(-1, 0); beti.claws(true); beti.line().to(beti.p, { lean: -6, duration: 0.2, ease: 'power3.out' }); }, null, 0)
          .call(function () { bing.look(1, 0); bing.face('shock', true); bing.recoil(); bing.line().to(bing.p, { lean: -12, duration: 0.18, ease: 'power3.out' }); bing.shiver(0.9); }, null, 0.3)
          .call(function () { beti.settle(); beti.laugh(6); }, null, 1.7)
          .call(function () { bing.settle(); bing.look(0, 0); bing.face('uneasy'); }, null, 2)
          .call(function () { bing.phew(); }, null, 2.8)
          .call(function () { bing.calm(); beti.calm(); }, null, 4.6);
      }
      function cheersUp(tl) {   // he sighs; she looks over and gets a smile out of him
        tl.call(function () { bing.look(-0.6, 0.6); bing.sigh(); }, null, 0)
          .call(function () { beti.look(-1, 0.1); beti.pat(SHOULDER); }, null, 1.1)
          .call(function () { bing.look(1, 0); }, null, 2)
          .call(function () { beti.look(0, 0); beti.dance(); }, null, 3.3)
          .call(function () { bing.face('happy'); bing.thumbs(); bing.toes(); }, null, 4)
          .call(function () { bing.calm(); beti.calm(); }, null, 5.8);
      }
      function chat(tl) {   // he turns round and asks her something. She's sure. He isn't. They both laugh about it
        tl.call(function () { bing.look(1, 0); bing.face('uneasy'); bing.talk('have we got a healer'); }, null, 0)
          .call(function () { beti.look(-1, 0); beti.face('soft'); }, null, 0.5)
          .call(function () { beti.look(-0.3, -0.8); beti.face('scheming'); }, null, 1.9)   // she thinks about it
          .call(function () { beti.look(-1, 0); beti.face('grin'); beti.talk('nope'); beti.strike({ R: [22, 152, -36, 'flat', 1], up1: 14, tilt: 7 }, { only: true }); }, null, 2.7)
          .call(function () { bing.look(0, 0); bing.face('deadpan'); }, null, 3.4)           // he looks at you
          .call(function () { beti.look(0, 0); beti.face('wink'); }, null, 4.4)
          .call(function () { bing.look(0.8, 0); bing.laugh(5); beti.look(-0.8, 0); beti.laugh(5); }, null, 5.2)
          .call(function () { bing.calm(); beti.calm(); }, null, 7);
      }
      function hello(tl) {   // she waves at you; he notices
        tl.call(function () { beti.look(0, 0); beti.hello(); }, null, 0)
          .call(function () { bing.look(1, 0); }, null, 0.6)
          .call(function () { bing.look(0, 0); bing.face('happy'); bing.nod(1); }, null, 1.2)
          .call(function () { beti.toes(); }, null, 2.1)
          .call(function () { bing.calm(); beti.calm(); }, null, 3.2);
      }
      function lonely(tl) {   // on his own: chin in his hand, he looks at the free seat, sighs, then sees you and pats it
        tl.call(function () { bing.look(-0.6, 0.5); bing.face('bored'); bing.cheek(); }, null, 0)
          .call(function () { bing.settle(); bing.look(1, 0.5); }, null, 1.7)
          .call(function () { bing.sigh(); }, null, 2.4)
          .call(function () { bing.look(0, 0); bing.ears(); bing.face('surprised', true); bing.boing(); }, null, 4.3)
          .call(function () { bing.face('happy'); }, null, 4.8)
          .call(function () { bing.look(1, 0.7); bing.offer(); }, null, 5.3)
          .call(function () { bing.look(0, 0); bing.nod(2); }, null, 6.6)
          .call(function () { bing.calm(); }, null, 8);
      }
      function roasting(tl) {   // minding the marshmallow
        tl.call(function () { bing.look(-1, 0.1); bing.fret(); bing.turnStick(); }, null, 0).call(function () { bing.toes(); }, null, 2.2).call(function () { bing.calm(); }, null, 3.4);
      }
      var prog = cast.show(camp, beti ? [flares, blowsItOut, chat, nudge, scares, cheersUp, hello] : [lonely, roasting, flares, blowsItOut], { first: beti ? flares : lonely, start: 0.8, rest: 2.6 });

      // ---- you. Tapping one of them always gets an emote and a wobble, and a whole reaction when nothing else is going on.
      var ASK = {
        bing: [function (tl) { tl.call(function () { bing.look(0, 0); bing.face('shock', true); bing.hop(30); bing.ears(); }, null, 0).call(function () { bing.face('happy'); }, null, 0.9).call(function () { bing.calm(); }, null, 2.4); },
          function (tl) { tl.call(function () { bing.look(0, 0); bing.me(); }, null, 0).call(function () { bing.face('laugh'); bing.laugh(4); }, null, 1.1).call(function () { bing.calm(); }, null, 2.8); }],
        beti: [function (tl) { tl.call(function () { beti.look(0, 0); beti.claws(); bing.look(1, 0); bing.face('uneasy'); }, null, 0).call(function () { beti.calm(); bing.calm(); }, null, 1.9); },
          function (tl) { tl.call(function () { beti.look(0, 0); beti.cheer(); bing.look(1, 0); bing.face('happy'); }, null, 0).call(function () { beti.calm(); bing.calm(); }, null, 2.2); }]
      };
      function poke(name, m, x, y, w, h, emotes) {
        var b = document.createElement('button'), n = 0, acts = ASK[m.who];
        b.type = 'button'; b.className = 'poke'; b.setAttribute('aria-label', name); place(b, x, y, w, h);
        b.addEventListener('click', function () {
          var r = b.getBoundingClientRect();
          site.pop(r.left + r.width / 2, Math.max(60, r.top + 20), emotes[n % emotes.length], (Math.random() - 0.5) * 60);
          if (prog.busy() || prog.quiet()) m.boing(); else prog.play(acts[n % acts.length]);
          n++;
        });
        stage.appendChild(b);
      }
      poke('Poke Bing', bing, 1390, 500, 420, 700, cfg.emotes);
      if (beti) poke('Poke Beti', beti, 1810, 572, 440, 630, ['beti', 'lfg', 'joinvc']);
      // Point at this section's Join button and they perk up.
      var wrap = camp.parentElement, join = wrap && wrap.querySelector('[data-main-cta]');
      if (join) ['pointerenter', 'focus'].forEach(function (ev) {
        join.addEventListener(ev, function () {
          prog.play(function (tl) {
            tl.call(function () { bing.look(0, 0); bing.face('happy'); bing.hop(26); if (beti) { beti.look(0, 0); beti.cheer(); } }, null, 0).call(function () { bing.nod(2); }, null, 0.8).call(function () { bing.calm(); if (beti) beti.calm(); }, null, 2.4);
          });
        });
      });
    }
  }
})();
