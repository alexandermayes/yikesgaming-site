// The home page's two campfires. At the top Bing and Beti sit at the fire and little things keep happening: his marshmallow flares, he
// tries to blow it out, Beti scares him, pokes him or cheers him up. At the bottom Bing sits alone and looks at the free seat.
// Tap either of them and they react; point at a Join button and they perk up. It all rests when you scroll away.
// The pictures are complete without this file. It runs only when GSAP and WebGL 2 are there and the pieces arrive in time.
// The figures come from mascots.js, the living setting, the flames and the sparks from world.js, all placed in the drawing's own units
// (2400 by 1350).
(function () {
  var gsap = window.gsap, site = window.BYSite, cast = window.BYMascots, worlds = window.BYWorld;
  if (!gsap || !site || !site.motionOK || !cast || !worlds || !('IntersectionObserver' in window)) return;
  var W = 2400, H = 1350, dir = '/assets/scenes/';
  var WAIT = 15000;                                   // the pieces have this long to arrive
  var HEARTH = [1040, 1000, 420, 220], FIRE = [1205, 1096];   // the logs and stones in front of the flames, and the foot of the flames
  var K = 0.86, SEATS = { bing: [1346, 380], beti: [1430, 400] };   // how big the pair are drawn, and where each one's drawing starts
  var SHOULDER = [(SEATS.bing[0] - SEATS.beti[0]) / K + 430, (SEATS.bing[1] - SEATS.beti[1]) / K + 498];   // Bing's near shoulder, in Beti's units
  var MARSH = [1208, 735];                            // where the marshmallow burns at rest
  var MARSH_AT = [(MARSH[0] - SEATS.bing[0]) / K, (MARSH[1] - SEATS.bing[1]) / K];   // the same point in Bing's own units
  var MARSH_UP = 251;                                 // and how far up the stick from his fist
  var SCENES = {
    camp: { beti: true, steam: [[2238, 1050]] },
    seat: { beti: false, steam: [[1958, 960], [2238, 1050]] }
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

    function sit(who) {
      return cast.make(who, 'sit', { scene: camp, face: who === 'bing' ? 'worry' : 'fierce' }).then(function (m) {
        var b = m.box, at = SEATS[who];
        place(m.canvas, at[0] + K * b[0], at[1] + K * b[1], K * b[2], K * b[3]);
        if (who === 'beti') place(m.over(), at[0] + K * b[0], at[1] + K * b[1], K * b[2], K * b[3]);   // her arm, when she reaches across him
        m.fire = who === 'bing' ? 0.16 : 0.08;
        return cast.fit(m);
      });
    }
    // The free seat is at the far end of the page: its pieces load when it is near.
    var near = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      near.disconnect();
      timer = setTimeout(function () { late = true; }, WAIT);
      Promise.all([worlds.open(camp.getAttribute('data-scene') || 'camp', { v: v }), cast.picture(dir + 'camp-hearth.webp' + v), sit('bing'), cfg.beti ? sit('beti') : null]).then(function (got) {
        clearTimeout(timer);
        if (late) throw new Error('late');
        var p = { world: got[0], hearth: got[1], bing: got[2], beti: got[3] };
        p.light = document.createElement('i'); p.light.className = 'firelight';
        p.fire = worlds.paper(W, H, 930, 560, 560, 660); p.air = worlds.paper(W, H, 900, 60, 1480, 1100);
        [p.world.back, p.light, p.fire.el, p.beti && p.beti.canvas, p.bing.canvas, p.beti && p.beti.over(), p.world.front, p.air.el].forEach(function (e) { if (e) live.appendChild(e); });
        p.world.start(camp, stage, camp);
        live.classList.add('on');
        play(p);
      }).catch(function () { clearTimeout(timer); live.classList.remove('on'); live.textContent = ''; });
    }, { rootMargin: '60% 0px' });
    near.observe(camp);

    function play(p) {
      var bing = p.bing, beti = p.beti, flame = { s: 1, lean: 0, blow: 0, was: null }, air = new worlds.Air(), big = new worlds.Fire(212, 292, { seed: 3, across: 0.5, air: 0.8 }), toast = new worlds.Fire(66, 112, { tongues: 3, seed: 9, across: 0.5, air: 0.5 }), sparkAt = 0.5, puffAt = 1;
      site.ambient(camp);

      // The flame stays on the marshmallow wherever the stick goes, and trails behind when it is quick.
      bing.after = function (dt) {
        var q = bing.prop(0, -MARSH_UP), x = SEATS.bing[0] + K * q[0], y = SEATS.bing[1] + K * q[1];
        if (flame.was && dt) flame.lean += ((flame.was[0] - x) / dt * 0.0012 - flame.lean) * Math.min(1, dt * 9);
        flame.was = [x, y];
      };
      bing.after(0);
      p.world.each = function (t, dt, burn) {   // once a frame, with the setting: the fire, then what flies over everything
        var x = p.fire.begin(); big.draw(x, FIRE, 7, dt); x.drawImage(p.hearth, HEARTH[0], HEARTH[1], HEARTH[2], HEARTH[3]);
        x = p.air.begin();
        toast.size = Math.max(0.01, Math.pow(flame.s, 0.85)); toast.power = Math.min(1, flame.s * 1.6); toast.lean = Math.max(-0.9, Math.min(0.9, flame.lean - (flame.blow || 0) * 0.03)); toast.draw(x, [flame.was[0], flame.was[1] + 10], 5.5, dt);
        if ((sparkAt -= dt) < 0) { sparkAt = cast.any(0.12, 0.5) - burn * 0.08; air.spark(FIRE[0] + cast.any(-55, 55), FIRE[1] - cast.any(60, 190)); }
        if ((puffAt -= dt) < 0) { puffAt = cast.any(0.5, 1.1); air.puff(FIRE[0] + cast.any(-26, 26), FIRE[1] - 285, cast.any(14, 26), 0.16, 95); }
        air.draw(x, dt, 0.5); cfg.steam.forEach(function (m) { worlds.steam(x, m, m[0] / W); });
      };
      // Beti starts in the pose the picture shows, so nothing jumps when the live pair takes over. Then she sits back down.
      if (beti) { beti.rest('claws', true); beti.face('fierce', true); beti.tick(0.016); beti.line().call(function () { beti.rest('knees'); beti.face('neutral'); }, null, 1.3); }
      bing.line().call(function () { bing.face('neutral'); }, null, 1.1);   // the still has his worried face: he lets it go once he's live

      function sparks(n) { for (var i = 0; i < n * 2; i++) gsap.delayedCall(i * 0.03, function () { if (flame.was) air.spark(flame.was[0] + cast.any(-16, 16), flame.was[1] - cast.any(20, 90), true); air.spark(FIRE[0] + cast.any(-60, 60), FIRE[1] - cast.any(40, 200), true); }); }
      // The marshmallow's flame, and how much of it falls on the two of them.
      function flare(size, d, ease) {
        bing.line().to(flame, { s: size, duration: d || 0.18, ease: ease || 'back.out(2)' }, 0).to(p.light, { opacity: Math.min(1, Math.max(0, size - 0.9)), duration: d || 0.18 }, 0);
        [bing, beti].forEach(function (c, i) { if (c) c.line().to(c.p, { warm: Math.max(0, size - 1) * (i ? 0.5 : 0.9), duration: d || 0.18 }); });
      }
      function puff() { for (var i = 0; i < 7; i++) gsap.delayedCall(i * 0.09, function () { air.puff(flame.was[0] + cast.any(-8, 8), flame.was[1] - 14, cast.any(13, 22), 0.6, 120); }); }

      // ---- the acts. Each puts what happens on a timeline, in seconds.
      function flares(tl) {   // the marshmallow flares and he nearly falls off the log. She thinks it's great.
        tl.call(function () { bing.look(-1, 0.2); }, null, 0)
          .call(function () { flare(2, 0.16); sparks(6); bing.face('shock', true); bing.recoil(); if (beti) { beti.look(-1, 0); beti.face('wow', true); beti.strike({ lean: 8, up1: 12, tilt: 5, squash: -0.03 }, { only: true, t: 0.14, wind: 0 }); } }, null, 0.45)
          .call(function () { bing.look(1, 0); bing.face('panic', true); }, null, 1.05)   // did you see that?
          .call(function () { bing.look(-1, 0); flare(1, 0.6, 'power2.out'); }, null, 1.6)
          .call(function () { bing.face('uneasy'); bing.settle(); }, null, 2);
        if (beti) tl.call(function () { beti.slap(3); }, null, 1.9).call(function () { bing.look(1, -0.1); bing.face('deadpan'); }, null, 2.9).call(function () { bing.palm(); beti.settle(); }, null, 3.6);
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
        tl.call(function () { bing.look(1, 0); bing.face('uneasy'); bing.talk('Did you bring the flasks?'); }, null, 0)
          .call(function () { beti.look(-1, 0); beti.face('soft'); }, null, 0.5)
          .call(function () { beti.look(-0.3, -0.8); beti.face('scheming'); }, null, 1.9)   // she thinks about it
          .call(function () { beti.look(-1, 0); beti.face('grin'); beti.talk('What flasks?'); beti.strike({ R: [22, 152, -36, 'flat', 1], up1: 14, tilt: 7 }, { only: true }); }, null, 2.7)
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
      var prog = cast.show(camp, beti ? [flares, blowsItOut, chat, nudge, scares, cheersUp, hello] : [lonely, roasting, flares, blowsItOut], { first: beti ? flares : lonely, start: 0.8, rest: 2.6, cut: function () { gsap.killTweensOf(flame); gsap.to(flame, { s: 1, blow: 0, duration: 0.6 }); } });

      // ---- you. Poke one and they react where you poked; keep at it and they get annoyed. Whatever they were doing stops for it.
      function poke(name, m, x, y, w, h) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'poke'; b.setAttribute('aria-label', name); place(b, x, y, w, h);
        cast.pester(m, { button: b, show: prog, other: m === bing ? beti : bing, cast: beti ? [bing, beti] : [bing] });
        stage.appendChild(b);
      }
      poke('Poke Bing', bing, 1390, 500, 420, 700);
      if (beti) poke('Poke Beti', beti, 1810, 572, 440, 630);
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
