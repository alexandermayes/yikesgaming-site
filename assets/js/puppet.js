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
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, 'attribute vec2 p,t;uniform vec4 box;varying vec2 uv;varying float side;void main(){uv=t;vec2 q=(p-box.xy)/box.zw;side=q.x;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0.,1.);}'));
    // glow: how much the fire lights the side it is on. Colours in the sheet already carry their alpha.
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, 'precision mediump float;uniform sampler2D s;uniform float cut,glow;varying vec2 uv;varying float side;void main(){vec4 c=texture2D(s,uv);if(cut>.5&&c.a<.5)discard;c.rgb+=c.rgb*vec3(.42,.16,-.1)*glow*(1.-smoothstep(0.,.8,side));gl_FragColor=c;}'));
    gl.bindAttribLocation(prog, 0, 'p'); gl.bindAttribLocation(prog, 1, 't'); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('puppet shader');
    gl.useProgram(prog); ['box', 'cut', 'glow'].forEach(function (n) { loc[n] = gl.getUniformLocation(prog, n); });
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
    gl = stage.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, stencil: true });
    if (!gl) { dead = true; return false; }
    setup();
    stage.addEventListener('webglcontextlost', function (e) { e.preventDefault(); dead = true; });
    stage.addEventListener('webglcontextrestored', function () { dead = false; setup(); Object.keys(sheets).forEach(function (k) { if (sheets[k].img) sheets[k].tex = texture(sheets[k].img); }); all.forEach(function (f) { f.upload(); }); });
    return true;
  }
  function sheet(who) {
    if (!sheets[who]) {
      var img = new Image(), s = sheets[who] = { img: null, tex: null };
      img.decoding = 'async'; img.src = dir + who + '.webp' + ver;
      s.ready = Promise.all([parts || (parts = fetch(dir + 'parts.json' + ver).then(function (r) { if (!r.ok) throw new Error('parts'); return r.json(); })),
        img.decode ? img.decode() : new Promise(function (ok, no) { img.onload = ok; img.onerror = no; })]).then(function (got) {
        if (!open()) throw new Error('no WebGL');
        s.img = img; s.map = got[0][who]; s.tex = texture(img); return s;
      });
    }
    return sheets[who].ready;
  }

  // layers: [{ name, step (size of a grid square), bend (x, y, out), mask ('set' or 'in'), when () }], back to front.
  // box: the part of the figure's own drawing its canvas shows, [left, top, width, height].
  function Figure(s, layers, box) {
    var self = this, cv = document.createElement('canvas'), ctx = cv.getContext('2d'), rest = [], uvs = [], idx = [], S = s.map.scale;
    this.canvas = cv; this.box = box; this.glow = 0; cv.setAttribute('aria-hidden', 'true'); cv.className = 'puppet';
    this.layers = layers.map(function (l) {
      var m = s.map.layers[l.name], w = m[2] / S, h = m[3] / S, nx = Math.max(1, Math.round(w / (l.step || 26))), ny = Math.max(1, Math.round(h / (l.step || 26))), from = rest.length / 2, first = idx.length;
      for (var j = 0; j <= ny; j++) for (var i = 0; i <= nx; i++) { rest.push(m[4] + w * i / nx, m[5] + h * j / ny); uvs.push((m[0] + m[2] * i / nx) / s.map.size[0], (m[1] + m[3] * j / ny) / s.map.size[1]); }
      for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var a = from + j * (nx + 1) + i, b = a + nx + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
      return { name: l.name, bend: l.bend, mask: l.mask, when: l.when, from: from, to: rest.length / 2, first: first, count: idx.length - first };
    });
    rest = new Float32Array(rest); var now = new Float32Array(rest.length), q = [0, 0], vao, pb;
    this.upload = function () {
      vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      pb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, now, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvs), gl.STATIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    };
    this.upload(); all.push(this);
    // Its size on screen, in CSS pixels. Drawn two pixels to one even on an ordinary screen, or the edge of a half-shut eye looks torn.
    this.size = function (w) {
      var d = w > 900 ? Math.min(2, window.devicePixelRatio || 1) : 2, W = Math.max(2, Math.round(w * d)), H = Math.max(2, Math.round(W * box[3] / box[2]));
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; if (stage.width < W) stage.width = W; if (stage.height < H) stage.height = H; }
    };
    this.draw = function () {
      if (dead || cv.width < 3) return;
      var W = cv.width, H = cv.height, live = self.layers.filter(function (l) { l.on = !l.when || l.when(); return l.on; });
      live.forEach(function (l) { for (var i = l.from; i < l.to; i++) { q[0] = rest[i * 2]; q[1] = rest[i * 2 + 1]; l.bend(q); now[i * 2] = q[0]; now[i * 2 + 1] = q[1]; } });
      gl.viewport(0, stage.height - H, W, H); gl.clearColor(0, 0, 0, 0); gl.stencilMask(255); gl.clear(gl.COLOR_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
      gl.bindTexture(gl.TEXTURE_2D, s.tex); gl.uniform4f(loc.box, box[0], box[1], box[2], box[3]); gl.uniform1f(loc.glow, self.glow);
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, now);
      live.forEach(function (l) {
        if (l.mask === 'set') { gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.ALWAYS, 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); }
        else if (l.mask === 'in') { gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); }
        else gl.disable(gl.STENCIL_TEST);
        gl.uniform1f(loc.cut, 0);
        if (l.mask === 'set') {   // once for the shape the pupil must stay inside, once for its soft edge
          gl.uniform1f(loc.cut, 1); gl.drawElements(gl.TRIANGLES, l.count, gl.UNSIGNED_SHORT, l.first * 2); gl.uniform1f(loc.cut, 0); gl.disable(gl.STENCIL_TEST);
        }
        gl.drawElements(gl.TRIANGLES, l.count, gl.UNSIGNED_SHORT, l.first * 2);
      });
      gl.disable(gl.STENCIL_TEST); gl.bindVertexArray(null);
      ctx.clearRect(0, 0, W, H); ctx.drawImage(stage, 0, 0, W, H, 0, 0, W, H);
    };
  }
  window.BYPuppet = { sheet: sheet, Figure: Figure };
})();
