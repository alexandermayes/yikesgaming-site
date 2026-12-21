// The puppet stage: draws a figure made of picture layers, each on a grid of points that can bend, so arms, fur and faces flex instead
// of turning like paper cut-outs. mascots.js says what Bing and Beti are made of and how they move; this file only draws.
// One WebGL canvas, never in the page, draws every figure and the result is copied to that figure's own canvas. Without WebGL 2
// nothing here runs and the still pictures stay. The sheets are cut by tools/puppets.mjs.
(function () {
  var site = window.BYSite, gsap = window.gsap;
  if (!site || !site.motionOK || !gsap || !window.Promise) return;
  var me = document.currentScript, ver = (me && me.src.split('?')[1]) ? '?' + me.src.split('?')[1] : '', dir = (me && me.dataset.sheets) || '/assets/puppets/';
  var gl = null, stage = null, prog, loc = {}, sheets = {}, all = [], parts = null, dead = false;

  function shader(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  function setup() {
    prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, '#version 300 es\nin vec3 p;in vec2 t;uniform vec4 box;out vec2 uv;out float side,show;void main(){uv=t;show=p.z;vec2 q=(p.xy-box.xy)/box.zw;side=q.x;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0.,1.);}'));
    // glow: how much the fire lights the side it is on. rim: how bright the fire is this moment, which the yellow edges follow. shade: how
    // much darker the far side is. show: a layer can be there at one end and gone at the other, with a clean ragged edge like fur
    // between, which is how the light on an arm changes sides. Above 1 it is see-through instead: 1.3 is a layer at 30%. Colours in the sheet already carry their alpha.
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;uniform sampler2D s;uniform float glow,rim,shade;in vec2 uv;in float side,show;out vec4 o;void main(){vec4 c=texture(s,uv);if(show<.999){float r=uv.y*62.,k=show-.5+(abs(fract(r)-.5)-.25)*.3+(abs(fract(r*.43+.3)-.5)-.25)*.2;c*=clamp(k/max(fwidth(k),1e-4)+.5,0.,1.);}if(show>1.0001)c*=show-1.;float y=smoothstep(.5,.72,(c.r-c.b)/max(c.a,.01));c.rgb*=mix(vec3(1.),vec3(1.+rim*.06,1.+rim*.2,1.+rim*.5),y);c.rgb*=1.-shade*smoothstep(.25,1.,side)*vec3(1.,.86,.7);c.rgb+=c.rgb*vec3(.42,.16,-.1)*glow*(1.-smoothstep(0.,.8,side));o=vec4(min(c.rgb,vec3(c.a)),c.a);}'));
    gl.bindAttribLocation(prog, 0, 'p'); gl.bindAttribLocation(prog, 1, 't'); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('puppet shader');
    gl.useProgram(prog); ['box', 'glow', 'rim', 'shade'].forEach(function (n) { loc[n] = gl.getUniformLocation(prog, n); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  }
  function texture(img) {
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);   // the climbers are drawn small, so the sheets need smaller copies
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  function open() {
    if (gl || dead) return !!gl;
    stage = document.createElement('canvas'); stage.width = stage.height = 64;
    gl = stage.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) { dead = true; return false; }
    setup();
    stage.addEventListener('webglcontextlost', function (e) { e.preventDefault(); dead = true; });
    stage.addEventListener('webglcontextrestored', function () {
      setup();
      Promise.all(Object.keys(sheets).map(function (k) { var s = sheets[k]; return s.pics && Promise.all(s.pics.map(function (pic, i) { return pic.again().then(function (src) { s.tex[i] = texture(src); if (src.close) src.close(); }); })); }))
        .then(function () { all.forEach(function (f) { f.upload(); }); dead = false; });
    });
    return true;
  }
  // Downloads sometimes drop. One more try, a moment later, before a scene gives up and keeps its still picture.
  function twice(get) { return get().catch(function () { return new Promise(function (ok) { setTimeout(ok, 700); }).then(get); }); }
  function picture(src) {
    return twice(function () {
      var img = new Image(); img.alt = ''; img.decoding = 'async'; img.src = src;
      return (img.decode ? img.decode() : new Promise(function (ok, no) { img.onload = ok; img.onerror = no; })).then(function () { return img; });
    });
  }
  // A picture for the graphics card: { src, again (), done () }. Chrome and Firefox decode a picture again, on the page's own thread, when
  // it goes to the card, and a sheet held a phone up for a quarter of a second. So they get a bitmap decoded on another thread from the file
  // itself, and keep the file in case the card is lost and it has to go over again. Safari has had bugs with a bitmap's alpha: it keeps the picture.
  var ua = navigator.userAgent, bits = typeof window.createImageBitmap === 'function' && !(/AppleWebKit/.test(ua) && !/Chrome|Chromium/.test(ua));
  function card(src, premultiply) {
    if (!bits) return picture(src).then(function (img) { return { src: img, again: function () { return Promise.resolve(img); }, done: function () {} }; });
    var how = { premultiplyAlpha: premultiply ? 'premultiply' : 'none' };
    return twice(function () {
      return fetch(src).then(function (r) { if (!r.ok) throw new Error(src); return r.blob(); }).then(function (file) {
        return createImageBitmap(file, how).then(function (b) { return { src: b, again: function () { return createImageBitmap(file, how); }, done: function () { b.close(); } }; });
      });
    });
  }
  function sheet(who) {
    if (!sheets[who]) {
      var s = sheets[who] = { pics: null, tex: [] };   // Bing has a second sheet: his head, at every step of its turn
      s.ready = Promise.all([parts || (parts = twice(function () { return fetch(dir + 'parts.json' + ver).then(function (r) { if (!r.ok) throw new Error('parts'); return r.json(); }); })), Promise.all((who === 'bing' ? ['bing', 'bing-turn'] : [who]).map(function (n) { return card(dir + n + '.webp' + ver, true); }))]).then(function (got) {
        if (!open()) throw new Error('no WebGL');
        s.pics = got[1]; s.map = got[0][who]; s.tex = s.pics.map(function (pic) { var x = texture(pic.src); pic.done(); return x; }); return s;
      });
    }
    return sheets[who].ready;
  }

  // layers: [{ name, step (size of a grid square), bend (point), when (), order () }], back to front. A point is
  // [x, y, how much of it shows]; bend is also told which point of the layer it is. order: where it goes in the stack now, when that changes (an arm can pass behind the body or over the face).
  // live: { box, key (), paint (context) } instead of a picture: drawn fresh whenever key changes, which is how the mouths and the eyes move.
  // A layer whose order is FRONT or more goes on a second canvas, if over() was asked for one: a scene puts that one in front of somebody
  // else, so an arm can reach across them.
  // box: the part of the figure's own drawing its canvas shows, [left, top, width, height].
  var FRONT = 1000;
  function Figure(s, layers, box) {
    var self = this, top = null, topx = null, used = false, cv = document.createElement('canvas'), ctx = cv.getContext('2d'), rest = [], uvs = [], idx = [], S = s.map.scale;
    this.canvas = cv; this.box = box; this.glow = this.rim = this.shade = 0; cv.setAttribute('aria-hidden', 'true'); cv.className = 'puppet';
    this.layers = layers.map(function (l, at) {
      var m = l.live ? [0, 0, 1, 1, l.live.box[0], l.live.box[1]] : s.map.layers[l.name], w = l.live ? l.live.box[2] : m[2] / S, h = l.live ? l.live.box[3] : m[3] / S, on = l.live ? 0 : m[6] || 0, sw = l.live ? 1 : s.map.sheets[on][1], sh = l.live ? 1 : s.map.sheets[on][2];
      var nx = Math.max(1, Math.round(w / (l.step || 26))), ny = Math.max(1, Math.round(h / (l.step || 26))), from = rest.length / 2, first = idx.length;
      for (var j = 0; j <= ny; j++) for (var i = 0; i <= nx; i++) { rest.push(m[4] + w * i / nx, m[5] + h * j / ny); uvs.push((m[0] + m[2] * i / nx) / sw, (m[1] + m[3] * j / ny) / sh); }
      for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var a = from + j * (nx + 1) + i, b = a + nx + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
      return { name: l.name, sheet: on, bend: l.bend, when: l.when, order: l.order, live: l.live, at: at, from: from, to: rest.length / 2, first: first, count: idx.length - first };
    });
    rest = new Float32Array(rest); var now = new Float32Array(rest.length * 1.5), q = [0, 0, 1], vao, pb, unit = 0;
    this.upload = function () {
      vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      pb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, now, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvs), gl.STATIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
      self.layers.forEach(function (l) { l.tex = l.was = null; });
    };
    this.upload(); all.push(this);
    // Its size on screen, in CSS pixels. Drawn two pixels to one even on an ordinary screen, or the edge of a half-shut eye looks torn.
    this.size = function (w) {
      var d = w > 900 ? Math.min(2, window.devicePixelRatio || 1) : 2, W = Math.max(2, Math.round(w * d)), H = Math.max(2, Math.round(W * box[3] / box[2]));
      unit = W / box[2];
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; if (top) { top.width = W; top.height = H; } if (stage.width < W) stage.width = W; if (stage.height < H) stage.height = H; }
    };
    this.over = function () { if (!top) { top = document.createElement('canvas'); topx = top.getContext('2d'); top.width = cv.width; top.height = cv.height; top.className = 'puppet'; top.setAttribute('aria-hidden', 'true'); } return top; };
    // A live layer is painted on a small canvas of its own, at the size it will be seen.
    function paint(l) {
      var key = l.live.key() + '|' + unit; if (key === l.was) return; l.was = key;
      var c = l.cv || (l.cv = document.createElement('canvas')), b = l.live.box, k = Math.max(1, Math.min(3, unit * 1.15)), w = Math.ceil(b[2] * k), h = Math.ceil(b[3] * k), x = l.cx || (l.cx = c.getContext('2d', { willReadFrequently: true }));
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; l.tex = null; }
      x.setTransform(w / b[2], 0, 0, h / b[3], 0, 0); x.clearRect(0, 0, b[2], b[3]); x.translate(-b[0], -b[1]); l.live.paint(x);
      if (!l.tex) { l.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, l.tex); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (a) { gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]); }); }
      gl.bindTexture(gl.TEXTURE_2D, l.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    }
    this.draw = function () {
      if (dead || cv.width < 3) return;
      var W = cv.width, H = cv.height, live = self.layers.filter(function (l) { l.on = !l.when || l.when(); if (l.on) l.z = l.order ? l.order() : l.at; return l.on; });
      live.sort(function (a, b) { return a.z - b.z; });
      live.forEach(function (l) { for (var i = l.from; i < l.to; i++) { q[0] = rest[i * 2]; q[1] = rest[i * 2 + 1]; q[2] = 1; l.bend(q, i - l.from); now[i * 3] = q[0]; now[i * 3 + 1] = q[1]; now[i * 3 + 2] = q[2]; } if (l.live) paint(l); });
      gl.viewport(0, stage.height - H, W, H); gl.clearColor(0, 0, 0, 0);
      gl.uniform4f(loc.box, box[0], box[1], box[2], box[3]); gl.uniform1f(loc.glow, self.glow); gl.uniform1f(loc.rim, self.rim); gl.uniform1f(loc.shade, self.shade);
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, now);
      var cut = live.length; while (top && cut && live[cut - 1].z >= FRONT) cut--;
      pass(live.slice(0, cut), ctx, W, H);
      if (top && (used || cut < live.length)) { used = cut < live.length; pass(live.slice(cut), topx, W, H); }
      gl.bindVertexArray(null);
    };
    function pass(list, to, W, H) {
      to.clearRect(0, 0, W, H); if (!list.length) return;
      gl.clear(gl.COLOR_BUFFER_BIT);
      list.forEach(function (l) {
        gl.bindTexture(gl.TEXTURE_2D, l.live ? l.tex : s.tex[l.sheet]);
        gl.drawElements(gl.TRIANGLES, l.count, gl.UNSIGNED_SHORT, l.first * 2);
      });
      to.drawImage(stage, 0, 0, W, H, 0, 0, W, H);
    }
  }
  // One wind for everything in a scene: hair, trees, flames, smoke. It comes in gusts that cross the picture from left to right. x: how far
  // across, 0 to 1. Around 0.3 in a lull, up to about 1.4.
  function wind(x) { var s = performance.now() / 1000 - (x || 0) * 1.6, g = Math.sin(s * 0.41) + 0.7 * Math.sin(s * 0.23 + 1.3) + 0.35 * Math.sin(s * 0.97); return 0.3 + 0.1 * Math.sin(s * 2.3) + Math.max(0, g - 0.35) * 0.68; }
  // And one fire: how bright it burns right now, from about -1 to 1. Everything it lights goes by this, so the flames, the ground and their
  // fur flicker together.
  function burn() { var s = performance.now() / 1000; return 0.5 * Math.sin(s * 9.1) * Math.sin(s * 5.3) + 0.3 * Math.sin(s * 2.7 + 1) + 0.2 * Math.sin(s * 14.3) * Math.sin(s * 1.9) - 0.15 * (wind(0.5) - 0.3); }
  window.BYPuppet = { wind: wind, burn: burn, sheet: sheet, Figure: Figure, twice: twice, picture: picture, card: card };
})();
