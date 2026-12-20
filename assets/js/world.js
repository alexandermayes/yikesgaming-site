// The living settings: the camp, the climb and the lake, drawn in layers with WebGL instead of as one flat picture. The far hills, the
// tree lines and the near ground each sit at their own depth, so the view shifts a little as you move the mouse or scroll. One wind
// (puppet.js) blows through all of it, and what a fire lights flickers with that fire.
// The layers are cut by tools/camp-scene.mjs and climb-scene.mjs and packed by tools/set-pack.py; sets.json says where each one goes. Stars,
// grass, the pool of firelight, the water, fireflies, embers and flames are drawn here. The picture underneath is complete without any of it.
//
//   BYWorld.open('camp', { front: ['table'], ... }).then(function (world) { world.back, world.front: two canvases; world.start(host) })
//   BYWorld.fire(width, height, seed): a flame. .draw(canvas context, x, y, size) paints it, .path(layer) gives the same shape to an SVG
(function () {
  var puppet = window.BYPuppet, gsap = window.gsap, dir = '/assets/scenes/', sets = null;
  if (!puppet || !gsap) return;
  var small = Math.min(window.innerWidth, window.innerHeight) < 700;
  function sm(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  // ---- what each scene is made of, back to front. deep: how far the layer drifts against the pair, who never do. sway: [how far the tips go,
  // where the roots are, how tall it stands]. lit: how much of the fire reaches it. drift: clouds. glow: light that breathes with the fire.
  // dots and water are drawn, not pictures. Layers after 'front' go in front of Bing and Beti.
  var WOODS = [
    { l: 'sky' }, { dots: 'stars', deep: 20 }, { l: 'moon', deep: 20, moon: 1 }, { dots: 'shooting', deep: 20 },
    { l: 'cloud1', deep: 17, drift: [70, 0.05] }, { l: 'cloud2', deep: 17, drift: [90, 0.04] }, { l: 'cloud3', deep: 17, drift: [80, 0.045] }, { l: 'cloud4', deep: 18, drift: [60, 0.06] }, { l: 'cloud5', deep: 18, drift: [70, 0.055] },
    { l: 'peaks', deep: 15, clouded: 1 }, { l: 'ridge', deep: 12 }, { l: 'mist1', deep: 10, mist: 1 },
    { l: 'far', deep: 8, sway: [9, 900, 240] }, { l: 'mist2', deep: 6, mist: 1.4 }, { l: 'mid', deep: 5, sway: [15, 935, 400], lit: 0.5 }, { dots: 'eyes', deep: 5 }, { l: 'left' },
    { l: 'ground', ground: 1 }, { l: 'pebbles', lit: 0.5 }, { l: 'tents', lit: 1 }, { l: 'trees', deep: 2, sway: [30, 1000, 900], lit: 1.3 }, { l: 'camp', lit: 1 }, { l: 'flag', wave: [13, 2250, 124, 4.2] },
    { l: 'glow', glow: 1 }, { l: 'props', lit: 0.7 }, { l: 'shade-bing' }, { l: 'shade-beti' }, { l: 'waiting', lit: 0.7 }, { dots: 'flies' },
    { front: 1 }, { l: 'lamp', deep: -3, glow: 1 }, { l: 'table', deep: -3, lit: 1 }, { l: 'grass', deep: -5 }, { l: 'foot' }
  ];
  var SETS = {
    camp: { layers: WOODS, skip: ['waiting'], fire: [1205, 1126], warm: [1205, 980, 900] },
    seat: { set: 'camp', layers: WOODS, skip: ['shade-beti'], fire: [1205, 1126], warm: [1205, 980, 900] },
    lake: { warm: [1212, 600, 420], water: 642, layers: [
      { l: 'sky' }, { aurora: 1, deep: 20 }, { dots: 'stars', deep: 20 }, { l: 'moon', deep: 20, moon: 1 }, { dots: 'shooting', deep: 20 },
      { l: 'cloud1', deep: 17, drift: [70, 0.05] }, { l: 'cloud2', deep: 17, drift: [90, 0.04] }, { l: 'cloud3', deep: 17, drift: [80, 0.045] }, { l: 'cloud4', deep: 18, drift: [60, 0.06] }, { l: 'cloud5', deep: 18, drift: [70, 0.055] },
      { l: 'peaks', deep: 14 }, { l: 'ridge', deep: 10 }, { l: 'mist1', deep: 8, mist: 1.4 }, { l: 'trees', deep: 4, sway: [7, 648, 240] }, { dots: 'chimney' }, { l: 'hall', lit: 1.2 }, { water: 1 }, { l: 'hall', lit: 1.2 }, { dots: 'glints' },
      { front: 1 }, { l: 'shore' }, { l: 'pines', deep: -7, sway: [26, 900, 900] }, { l: 'reeds', deep: -7, sway: [26, 935, 190] }, { l: 'bank', deep: -7 }, { dots: 'flies' }, { l: 'foot' }, { l: 'left' }] },
    'climb-wide': { layers: peak(1120), fire: null, warm: [118, 1150, 420], summit: [1712, 262] },
    'climb-tall': { layers: peak(1150), fire: null, warm: [886, 1200, 360], summit: [560, 286] }
  };
  function peak(ground) {
    return [{ l: 'sky' }, { aurora: 0.8, deep: 16 }, { dots: 'stars', deep: 16 }, { l: 'moon', deep: 16, moon: 1 }, { dots: 'shooting', deep: 16 }, { l: 'peaks', deep: 12 }, { l: 'cloud1', deep: 13, drift: [60, 0.07] }, { l: 'cloud2', deep: 13, drift: [50, 0.08] }, { l: 'cloud3', deep: 13, drift: [50, 0.06] },
      { l: 'mist1', deep: 9, mist: 1.6 }, { dots: 'plume' }, { l: 'mountain', clouded: 1 }, { l: 'trees', sway: [9, ground, 300] }, { l: 'rocks' }, { l: 'mist2', mist: 1.6 }, { l: 'camp', lit: 1.2 }, { dots: 'snow' },
      { front: 1 }, { l: 'grass', deep: -4 }, { l: 'pines', deep: -5, sway: [20, ground + 150, 380] }, { l: 'foot' }, { l: 'left' }];
  }

  // ---- the shaders. Flat colour with hard edges everywhere, like the drawing.
  var HEAD = '#version 300 es\nprecision highp float;\n', NOISE = 'float h1(float n){return fract(sin(n*127.1)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}';
  var WIND = 'float wind(float x){float s=t-x*1.6,g=sin(s*.41)+.7*sin(s*.23+1.3)+.35*sin(s*.97);return .3+.1*sin(s*2.3)+max(0.,g-.35)*.68;}';   // the same wind as in puppet.js
  var VS = HEAD + 'in vec2 g;uniform vec4 box,view,uvs,wave;uniform vec3 sway;uniform vec2 off;uniform float t,wide;out vec2 uv,p;' + WIND +
    'void main(){p=box.xy+g*box.zw;uv=uvs.xy+g*uvs.zw;vec2 q=p;if(sway.x>0.){float h=clamp((sway.y-p.y)/sway.z,0.,1.2),w=wind(p.x/wide);h=h*sqrt(h);q.x+=sway.x*h*(w*(1.+.35*sin(t*2.1+p.x*.011))-.3+.1*sin(t*4.7+p.x*.06+p.y*.01));q.y+=sway.x*h*.12*w;}' +
    'if(wave.x>0.){float u=clamp((p.x-wave.y)/wave.z,0.,1.),w=wind(p.x/wide);q.y+=wave.x*u*sin(u*wave.w-t*6.)*(.35+.5*w);q.x-=wave.z*u*.07*(1.+sin(u*wave.w-t*6.+1.));}' +
    'q+=off;gl_Position=vec4((q.x-view.x)/view.z*2.-1.,1.-(q.y-view.y)/view.w*2.,0.,1.);}';
  var FS = HEAD + 'uniform sampler2D s,r;uniform vec4 view,fire;uniform vec3 warm;uniform float t,wide,alpha,lit,burn,mode,water;in vec2 uv,p;out vec4 o;' + NOISE + WIND +
    'float edge(float d){return clamp(.5-d/max(fwidth(d),1e-4),0.,1.);}' +
    // the pool of light round the fire: five flat rings, each with a ragged edge that moves with the flames
    'vec4 pool(vec2 q){float a=atan(q.y,q.x*.22);vec4 c=vec4(0.);for(int i=0;i<5;i++){float n=float(i);vec2 c0=fire.xy+vec2(i==0?130.:i==1?110.:i==2?80.:i==3?40.:14.,0.),R=i==0?vec2(900,186):i==1?vec2(690,146):i==2?vec2(480,106):i==3?vec2(290,68):vec2(178,42);' +
    'vec2 d=(p-c0)/R;float an=atan(d.y,d.x),k=1.+burn*(.025+.018*n)+.05*(nz(vec2(an*7.+n*9.,t*(1.1+n*.4)))-.5)+.03*(nz(vec2(an*19.+n*5.,t*2.6))-.5);float m=edge((length(d)-k)*R.y);' +
    'vec3 col=i==0?vec3(.114,.165,.141):i==1?vec3(.227,.165,.102):i==2?vec3(.396,.227,.106):i==3?vec3(.639,.353,.137):vec3(.89,.569,.224);c=mix(c,vec4(col,1.),m);}return c;}' +
    // a shadow on the ground, thrown away from the fire: it starts as wide as what throws it, spreads, and swings as the flames move
    'float shadow(vec2 a,vec2 b,float w0,float w1){b+=vec2(0.,14.*burn+8.*sin(t*3.1));vec2 d=b-a;float u=dot(p-a,d)/dot(d,d);vec2 e=p-a-d*clamp(u,0.,1.);e.x*=.35;float w=mix(w0,w1,u);return edge(length(e)-w*(1.+.1*(nz(vec2(u*9.,t*2.))-.5)))*(1.-smoothstep(.5,1.,u))*step(0.,u);}' +
    'void main(){' +
    'if(mode==3.){' +   // water: the picture above it, upside down, broken by ripples that grow toward you
    'float d=(p.y-water)/(view.y+view.w-water),dy=p.y-water;float big=.4+3.2*d;float rip=(nz(vec2(p.x*.006/big+t*.12,p.y*.09/big-t*.55))-.5)*2.+(nz(vec2(p.x*.02/big-t*.2,p.y*.22/big-t*.9))-.5);' +
    'vec2 m=vec2(p.x+rip*(6.+60.*d),water-dy*(1.15-.25*d)+rip*(3.+16.*d));vec2 ss=vec2((m.x-view.x)/view.z,1.-(m.y-view.y)/view.w);vec3 c=texture(r,clamp(ss,vec2(.002),vec2(.998))).rgb;' +
    'vec3 deep=mix(vec3(.2,.43,.51),vec3(.05,.13,.18),smoothstep(0.,.75,d));c=mix(c*vec3(.72,.86,.92),deep,.28+.5*d);' +
    'float l=nz(vec2(p.x*.0045/big+t*.05,p.y*.075/big-t*.32));float crest=edge(abs(l-.62)*60.-1.1)*step(.5,nz(vec2(p.x*.004+3.,p.y*.03+t*.1)));c=mix(c,vec3(.5,.69,.72),crest*.34*(1.-.4*d));float tr=edge(abs(l-.34)*60.-1.6);c=mix(c,vec3(.04,.1,.14),tr*.35);' +
    'c=mix(c,vec3(.07,.19,.25),edge(dy-7.-3.*rip)*.75);o=vec4(c,1.);return;}' +
    'if(mode==4.){' +   // aurora: three flat folds of light that sway, brightest at the hem
    'vec4 c=vec4(0.);for(int i=0;i<3;i++){float n=float(i),x=p.x/wide;float hem=.30+.07*n+.05*sin(x*6.+t*.11+n*2.)+.03*sin(x*15.-t*.19+n);float y=p.y/1000.,up=(hem-y)/(.2+.05*sin(x*9.+n));float ray=.25+.75*nz(vec2(x*52.+sin(t*.16+n)*2.5,n*7.+t*.12));float band=smoothstep(0.,.1,up)*(1.-smoothstep(.1,.45+.55*ray,up))*(.35+.65*ray);' +
    'float m=smoothstep(.1,.35,x)*(1.-smoothstep(.75,1.,x))*(.6+.4*sin(t*.13+n*2.1));vec3 col=mix(vec3(.36,.85,.62),vec3(.24,.5,.75),clamp(up*1.3,0.,1.));c+=vec4(col,1.)*band*m*.3*alpha;}o=vec4(c.rgb,0.);return;}' +
    'vec4 c=texture(s,uv);c.rgb*=c.a;' +
    'if(mode==1.)c*=clamp(.55+.95*nz(vec2(p.x*.0032-t*.045,p.y*.012+t*.02))+.35*nz(vec2(p.x*.011-t*.09,p.y*.03)),0.,1.6);' +
    'if(mode==5.)c.rgb*=1.-.22*smoothstep(.48,.74,nz(vec2(p.x*.0024-t*.035,p.y*.0042+t*.006)));' +   // the shadows of clouds, sliding over the rock
    'if(mode==2.){vec4 f=pool(p-fire.xy);c.rgb=mix(c.rgb,f.rgb,f.a*c.a);float sh=shadow(fire.xy+vec2(230.,-66.),fire.xy+vec2(1240.,-170.),40.,120.)*.62;sh=max(sh,shadow(fire.xy+vec2(-190.,-8.),fire.xy+vec2(-760.,44.),9.,26.)*.5);c.rgb*=1.-sh;}' +
    // what the fire lights: warm colours brighten and dim with it, and the rest takes a little of its colour in two flat steps
    'if(lit>0.){float y=smoothstep(.12,.45,(c.r-c.b)/max(c.a,.01)),L=1.-length((p-warm.xy)*vec2(1.,1.15))/(warm.z*(1.+.06*burn));L=L<.12?0.:L<.45?.35:L<.7?.65:1.;c.rgb*=1.+lit*burn*mix(vec3(0.),vec3(.16,.2,.24),y);c.rgb+=c.rgb*vec3(.5,.2,.02)*L*lit*(.55+.45*burn);}' +
    'o=min(c,vec4(1.))*alpha;o.rgb=min(o.rgb,vec3(o.a));}';
  // dots: round, or with a soft halo. blades: grass
  var DV = HEAD + 'in vec4 a;in vec4 c;uniform vec4 view;uniform vec2 off;uniform float px;out vec4 k;out float soft,r;void main(){vec2 q=a.xy+off;gl_Position=vec4((q.x-view.x)/view.z*2.-1.,1.-(q.y-view.y)/view.w*2.,0.,1.);r=a.z*px;soft=a.w;gl_PointSize=r*2.+2.;k=c;}';
  var DF = HEAD + 'in vec4 k;in float soft,r;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*(r*2.+2.);float m=soft>.5?pow(max(0.,1.-d/r),2.):clamp(r-d+.5,0.,1.);o=vec4(k.rgb*k.a*m,k.a*m);}';
  var GV = HEAD + 'in vec4 a;in vec3 c;uniform vec4 view;uniform vec2 off;uniform float t,wide,burn;uniform vec3 warm;out vec3 k;' + WIND + 'void main(){vec2 q=a.xy;float w=wind(q.x/wide);q.x+=a.z*(w*(.5+.18*sin(t*3.3+a.w))-.16+.07*sin(t*5.9+a.w*3.));q.y+=a.z*.1*w*w;q+=off;' +
    'gl_Position=vec4((q.x-view.x)/view.z*2.-1.,1.-(q.y-view.y)/view.w*2.,0.,1.);float L=warm.z>0.?max(0.,1.-length((a.xy-warm.xy)/vec2(warm.z*.7,warm.z*.36))):0.;k=c+c*vec3(1.5,.6,.1)*L*(.8+.4*burn);}';
  var GF = HEAD + 'in vec3 k;out vec4 o;void main(){o=vec4(k,1.);}';

  function program(gl, v, f, names) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) { var x = gl.createShader(s[0]); gl.shaderSource(x, s[1]); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('world: ' + gl.getShaderInfoLog(x)); gl.attachShader(p, x); });
    gl.linkProgram(p); var u = { p: p }; names.split(' ').forEach(function (n) { u[n] = gl.getUniformLocation(p, n); }); return u;
  }
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }

  // One canvas with a few of the layers on it.
  function Plate(pic, info, layers, cfg) {   // pic: the picture, ready for the graphics card (puppet.card)
    var cv = this.canvas = document.createElement('canvas'), opaque = layers[0].l === 'sky';
    var gl = cv.getContext('webgl2', { alpha: !opaque, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) throw new Error('world: no WebGL 2');
    var P, D, G, grid, dotv, dotb, grass = {}, tex, mirror, NX = 72, NY = 10, count, self = this, view = [0, 0, info.w, info.h];
    cv.className = 'world'; cv.setAttribute('aria-hidden', 'true');
    function setup(src) {
      P = program(gl, VS, FS, 'box view uvs wave sway off t wide s r fire warm alpha lit burn mode water'); D = program(gl, DV, DF, 'view off px'); G = program(gl, GV, GF, 'view off t wide burn warm');
      var v = [], ix = [], x, y; for (y = 0; y <= NY; y++) for (x = 0; x <= NX; x++) v.push(x / NX, y / NY);
      for (y = 0; y < NY; y++) for (x = 0; x < NX; x++) { var i = y * (NX + 1) + x; ix.push(i, i + 1, i + NX + 1, i + 1, i + NX + 2, i + NX + 1); }
      count = ix.length;
      function vao(p, data, parts, how) { var a = gl.createVertexArray(), b = gl.createBuffer(), n = parts.reduce(function (s, q) { return s + q[1]; }, 0) * 4, o = 0; gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); if (data) gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), how || gl.STATIC_DRAW); parts.forEach(function (q) { var l = gl.getAttribLocation(p, q[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, q[1], gl.FLOAT, false, n, o); o += q[1] * 4; }); return [a, b]; }
      grid = vao(P.p, v, [['g', 2]])[0]; var e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
      var d = vao(D.p, null, [['a', 4], ['c', 4]]); dotv = d[0]; dotb = d[1];
      layers.forEach(function (l) { var b = l.l && info.grass[l.l]; if (!b) return; var a = []; Object.keys(b).forEach(function (c) { var k = rgb(c), q = b[c], i; for (i = 0; i < q.length; i += 6) { var h = q[i + 1] - q[i + 3], ph = q[i] * 0.03; [[q[i], q[i + 1], 0], [q[i + 2], q[i + 3], h], [q[i + 4], q[i + 5], 0]].forEach(function (z) { a.push(z[0], z[1], z[2], ph, k[0], k[1], k[2]); }); } }); grass[l.l] = [vao(G.p, a, [['a', 4], ['c', 3]])[0], a.length / 7]; });
      gl.bindVertexArray(null);
      tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
      mirror = null; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }
    setup(pic.src);
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); self.lost = true; });
    cv.addEventListener('webglcontextrestored', function () { pic.again().then(function (src) { setup(src); if (src.close) src.close(); self.lost = false; }); });
    this.size = function (v, w, h) { view = v; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; mirror = null; } };
    this.draw = function (t, move, burn, dots) {
      if (self.lost) return;
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      var px = cv.width / view[2], on = null;
      function use(p) { if (on === p) return; on = p; gl.useProgram(p.p); gl.uniform4fv(p.view, view); if (p.t) gl.uniform1f(p.t, t); if (p.wide) gl.uniform1f(p.wide, info.w); if (p.burn) gl.uniform1f(p.burn, burn); if (p.warm) gl.uniform3fv(p.warm, cfg.warm || [0, 0, 0]); if (p === P) { gl.uniform4f(P.fire, cfg.fire ? cfg.fire[0] : 0, cfg.fire ? cfg.fire[1] : 0, 0, 0); gl.uniform1i(P.s, 0); gl.uniform1i(P.r, 1); gl.uniform1f(P.water, cfg.water || 0); } if (p === D) gl.uniform1f(D.px, px); }
      layers.forEach(function (l, i) {
        var dx = (l.deep || 0) * move[0] + (l.drift ? l.drift[0] * Math.sin(t * l.drift[1] + i * 1.7) - l.drift[0] * Math.sin(i * 1.7) : 0), dy = (l.deep || 0) * 0.55 * move[1];
        if (l.dots) {
          var d = dots[l.dots]; if (!d || !d.length) return;
          use(D); gl.uniform2f(D.off, dx, dy); gl.bindVertexArray(dotv); gl.bindBuffer(gl.ARRAY_BUFFER, dotb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, d.length / 8); return;
        }
        var q = info.layers[l.l], box = q ? q.slice(0, 4) : null, mode = l.mist ? 1 : l.ground ? 2 : l.water ? 3 : l.aurora ? 4 : l.clouded ? 5 : 0;
        if (l.water) {
          box = [view[0] - 10, cfg.water, view[2] + 20, info.h - cfg.water + 10];
          gl.activeTexture(gl.TEXTURE1);   // what is above the water so far, to turn upside down in it
          if (!mirror) { mirror = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, mirror); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, cv.width, cv.height, 0, gl.RGB, gl.UNSIGNED_BYTE, null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (z) { gl.texParameteri(gl.TEXTURE_2D, z[0], z[1]); }); }
          gl.bindTexture(gl.TEXTURE_2D, mirror); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, cv.width, cv.height); gl.activeTexture(gl.TEXTURE0);
        }
        if (l.aurora) box = [-40, 0, info.w + 80, info.h * 0.6];
        if (box) {
          use(P); gl.bindVertexArray(grid); gl.uniform4fv(P.box, box); gl.uniform4fv(P.uvs, q ? q.slice(4) : [0, 0, 1, 1]); gl.uniform2f(P.off, dx, dy); gl.uniform3fv(P.sway, l.sway || [0, 0, 1]); gl.uniform4fv(P.wave, l.wave || [0, 0, 1, 0]);
          gl.uniform1f(P.mode, mode); gl.uniform1f(P.lit, l.lit || 0); gl.uniform1f(P.alpha, l.glow ? 0.9 + 0.28 * burn : l.moon ? 0.97 + 0.03 * Math.sin(t * 0.7) : l.aurora || 1);
          gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
        }
        if (grass[l.l]) { use(G); gl.uniform2f(G.off, dx, dy); gl.bindVertexArray(grass[l.l][0]); gl.drawArrays(gl.TRIANGLES, 0, grass[l.l][1]); }
      });
    };
    this.free = function () { var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); };
  }

  // ---- small lives: everything round that moves by itself. Each kind gives [x, y, radius, soft, r, g, b, alpha] for each of its dots.
  function lives(info, cfg, want) {
    var made = {}, out = {}, W = info.w, H = info.h, i;
    function many(n, f) { var a = []; for (i = 0; i < n; i++) a.push(f(i)); return a; }
    if (want.stars) made.stars = info.stars.map(function (s) { return { s: s, k: rnd(0.5, 2.2), ph: rnd(0, 6.3), much: Math.random() < 0.35 ? 0.7 : 0.3 }; });
    if (want.flies) made.flies = many(small ? 9 : 16, function () { return { x: rnd(0.03, 0.97) * W, y: rnd(cfg.water ? 0.72 : 0.68, 0.9) * H, ph: rnd(0, 6.3), k: rnd(0.25, 0.6), r: rnd(26, 70) }; });
    if (want.eyes) made.eyes = [[150, 842, 9, 4.6], [420, 872, 8, 4], [640, 812, 7, 3.6], [1180, 846, 7, 3.4], [2020, 866, 8, 4]].map(function (e) { return { e: e, at: rnd(2, 14), look: 0 }; });
    if (want.snow) made.snow = many(small ? 70 : 130, function () { var d = Math.random(); return { x: rnd(0, W), y: rnd(0, H), d: d, ph: rnd(0, 6.3) }; });
    if (want.plume) made.plume = many(90, function () { return { a: Math.random(), ph: rnd(0, 6.3), s: rnd(0.6, 1.5) }; });
    if (want.chimney) made.chimney = many(22, function (n) { return { a: n / 22, ph: rnd(0, 6.3) }; });
    if (want.glints) made.glints = many(26, function () { return { x: rnd(-60, 60), y: Math.pow(Math.random(), 1.4), ph: rnd(0, 6.3), k: rnd(1.5, 4) }; });
    var star = { next: rnd(5, 11), a: -1 }, moon = info.layers.moon;
    return function (t, dt) {
      Object.keys(want).forEach(function (n) { out[n] = []; });
      (made.stars || []).forEach(function (q) { var s = q.s, tw = 1 - q.much * (0.5 + 0.5 * Math.sin(t * q.k + q.ph)) * (0.6 + 0.4 * Math.sin(t * q.k * 3.1 + q.ph)), r = s[2] * (s[4] ? 1.5 : 1); out.stars.push(s[0], s[1], r * (0.8 + 0.3 * tw), 0, 0.88, 0.93, 0.95, Math.min(1, s[3] * tw * 1.25)); if (s[4]) for (var k = 1; k < 4; k++) { var l = s[2] * k * 1.25 * tw, rr = s[2] * (0.85 - k * 0.2); out.stars.push(s[0] + l, s[1], rr, 0, 0.92, 0.95, 0.95, s[3] * tw, s[0] - l, s[1], rr, 0, 0.92, 0.95, 0.95, s[3] * tw, s[0], s[1] + l, rr, 0, 0.92, 0.95, 0.95, s[3] * tw, s[0], s[1] - l, rr, 0, 0.92, 0.95, 0.95, s[3] * tw); } });
      if (want.shooting) {   // one every quarter of a minute or so
        if (star.a < 0) { star.next -= dt; if (star.next < 0) { star.a = 0; star.x = rnd(0.35, 0.8) * W; star.y = rnd(0.05, 0.2) * H; star.v = [rnd(-1, 1) > 0 ? 1 : -1, rnd(0.35, 0.6)]; } }
        else { star.a += dt / 0.8; for (i = 0; i < 60; i++) { var b = star.a - i * 0.005; if (b > 0 && b < 1) out.shooting.push(star.x + star.v[0] * 520 * b, star.y + star.v[1] * 520 * b, 3.1 * (1 - i / 62), 0, 1, 1, 0.95, (1 - i / 60) * Math.sin(Math.PI * Math.min(1, star.a))); } if (star.a > 1.4) { star.a = -1; star.next = rnd(12, 24); } }
      }
      (made.flies || []).forEach(function (f) { var on = sm(0.1, 0.7, Math.sin(t * f.k * 2 + f.ph)), x = f.x + f.r * (Math.sin(t * f.k + f.ph) + 0.5 * Math.sin(t * f.k * 2.3 + f.ph * 2)), y = f.y + f.r * 0.6 * Math.sin(t * f.k * 1.4 + f.ph * 3); if (on > 0.02) out.flies.push(x, y, 22, 1, 0.75, 0.95, 0.35, 0.4 * on, x, y, 3.2, 0, 0.93, 1, 0.6, on); });
      (made.eyes || []).forEach(function (q) {   // something in the trees looks out, blinks, and is gone
        q.at -= dt; if (q.at < -7) q.at = rnd(8, 22); if (q.at > 0) return;
        var a = -q.at, open = Math.min(1, a * 5, (7 - a) * 5) * (Math.abs(a - 2.2) < 0.09 || Math.abs(a - 2.5) < 0.07 || Math.abs(a - 5) < 0.09 ? 0 : 1), e = q.e, look = a > 3.4 && a < 4.8 ? 3 : 0;
        if (open > 0.1) [-1, 1].forEach(function (s) { var x = e[0] + s * e[2] + look, y = e[1]; out.eyes.push(x, y, e[3] * 2.6, 1, 0.99, 0.75, 0.2, 0.35 * open, x, y, e[3] * Math.sqrt(open), 0, 0.99, 0.8, 0.25, 0.95, x + look * 0.4, y, e[3] * 0.42, 0, 0.03, 0.05, 0.06, 1); });
      });
      (made.snow || []).forEach(function (s) { var w = puppet.wind(s.x / W); s.y += (26 + 46 * s.d) * dt; s.x += (14 + 80 * w * (0.4 + s.d)) * dt + Math.sin(t * 1.3 + s.ph) * 0.3; if (s.y > H * 0.99) { s.y = -10; s.x = rnd(-0.2, 1) * W; } if (s.x > W + 20) s.x = -20; out.snow.push(s.x, s.y, 1.4 + 2.6 * s.d * s.d, 0, 0.92, 0.96, 0.97, (0.25 + 0.5 * s.d) * (1 - sm(0.8, 0.98, s.y / H))); });
      (made.plume || []).forEach(function (q) {   // snow blown off the summit
        var w = puppet.wind(cfg.summit[0] / W); q.a += dt * (0.14 + 0.3 * w) * q.s; if (q.a > 1) { q.a = 0; q.s = rnd(0.6, 1.5); }
        var a = q.a; out.plume.push(cfg.summit[0] + 8 + a * 330 * (0.6 + w * 0.5), cfg.summit[1] + 8 - 34 * Math.sin(a * 2.2) * q.s + Math.sin(t * 1.4 + q.ph) * 12 * a, 9 + 40 * a * q.s, 1, 0.86, 0.93, 0.95, 0.26 * Math.sin(Math.PI * Math.min(1, a * 1.02)) * Math.min(1, 0.3 + w)); });
      (made.chimney || []).forEach(function (q) { q.a += dt * 0.085; if (q.a > 1) q.a -= 1; var a = q.a, w = puppet.wind(0.5); out.chimney.push(1240 + a * a * 150 * (0.6 + w) + Math.sin(a * 11 - t * 0.9) * 16 * a + Math.sin(q.ph) * 14 * a, 400 - a * 250 + Math.cos(q.ph) * 9 * a, 13 + 40 * a, 1, 0.62, 0.76, 0.8, 0.5 * Math.min(1, a * 9) * (1 - a)); });
      if (made.glints && moon) made.glints.forEach(function (q) { var y = cfg.water + 14 + q.y * 250, on = Math.max(0, Math.sin(t * q.k + q.ph)), x = moon[0] + moon[2] / 2 + q.x * (0.4 + q.y * 1.5); var r = 1.1 + 1.9 * q.y; for (i = -6; i < 7; i++) out.glints.push(x + i * r * 1.1, y, r * (1 - Math.abs(i) / 9), 0, 0.93, 0.97, 0.94, on * on * 0.8); });
      return out;
    };
  }

  // ---- a scene. world.start(host) puts the two canvases over the picture and runs them while the host is on screen.
  function open(name, o) {
    o = o || {}; var cfg = SETS[name], id = cfg.set || name, v = o.v || '';
    sets = sets || fetch(dir + 'sets.json' + v).then(function (r) { if (!r.ok) throw new Error('sets'); return r.json(); });
    var pic = puppet.card(dir + 'set-' + id + (small || o.small ? '-s' : '') + '.webp' + v, false);
    return Promise.all([sets, pic]).then(function (g) {
      var info = g[0][id], skip = cfg.skip || [], use = cfg.layers.filter(function (l) { return !l.l || (skip.indexOf(l.l) < 0 && (info.layers[l.l] || info.grass[l.l])); }), cut = use.findIndex(function (l) { return l.front; }), want = {};
      use.forEach(function (l) { if (l.dots) want[l.dots] = 1; });
      var back = new Plate(g[1], info, use.slice(0, cut), cfg), front = new Plate(g[1], info, use.slice(cut + 1), cfg), alive = lives(info, cfg, want), world = { back: back.canvas, front: front.canvas, info: info, on: null };
      g[1].done();
      world.start = function (host, frame, clip) {   // frame: the element the drawing fills. clip: the one that cuts it off
        var at = [0, 0], to = [0, 0], k = 1, slow = 0, skipOne = false, t0 = performance.now() / 1000, fine = window.matchMedia('(pointer: fine)').matches;
        function fit() {   // only the part that shows is drawn
          var f = frame.getBoundingClientRect(), c = clip.getBoundingClientRect(); if (!f.width || !c.width) return;
          var u = info.w / f.width, x0 = Math.max(0, (c.left - f.left) * u), y0 = Math.max(0, (c.top - f.top) * u), x1 = Math.min(info.w, (c.right - f.left) * u), y1 = Math.min(info.h, (c.bottom - f.top) * u), w = Math.max(10, x1 - x0), h = Math.max(10, y1 - y0);
          var d = Math.min(window.devicePixelRatio || 1, 2), pw = Math.min(small ? 900 : 1920, w / u * d) * k;
          [back, front].forEach(function (p) { p.size([x0, y0, w, h], Math.round(pw), Math.round(pw * h / w)); var s = p.canvas.style; s.left = x0 / info.w * 100 + '%'; s.top = y0 / info.h * 100 + '%'; s.width = w / info.w * 100 + '%'; s.height = h / info.h * 100 + '%'; });
        }
        function tick(_, ms) {
          if (host.classList.contains('away') || document.hidden) return;
          // a slow machine gets a smaller picture first, then every second frame
          slow = slow * 0.97 + (ms > 26 ? 1 : 0) * 0.03; if (slow > 0.6 && k > 0.5) { k *= 0.75; slow = 0.2; fit(); } else if (slow > 0.6 && !world.half) { world.half = true; slow = 0; }
          if (world.half && (skipOne = !skipOne)) return;
          var t = performance.now() / 1000, r = host.getBoundingClientRect(), dt = Math.min(0.05, ms / 1000) * (world.half ? 2 : 1), ease = Math.min(1, (t - t0) / 1.5);
          to[1] = Math.max(-1, Math.min(1, (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight)) * -1; if (!fine) to[0] = 0.4 * Math.sin(t * 0.13);
          at[0] += (to[0] * ease - at[0]) * Math.min(1, dt * 3); at[1] += (to[1] * ease - at[1]) * Math.min(1, dt * 5);
          var burn = puppet.burn(), dots = alive(t, dt); back.draw(t, at, burn, dots); front.draw(t, at, burn, dots);
          if (world.each) world.each(t, dt, burn);
        }
        if (fine) window.addEventListener('pointermove', function (e) { to[0] = -(e.clientX / window.innerWidth * 2 - 1); }, { passive: true });
        fit(); new ResizeObserver(fit).observe(clip); window.addEventListener('resize', fit); gsap.ticker.add(tick); tick(0, 16); world.fit = fit;
        world.stop = function () { gsap.ticker.remove(tick); back.free(); front.free(); };
      };
      return world;
    });
  }

  // ---- a flame. A handful of tongues, each rising and falling in its own time. Waves run up them, so a tip curls one way and then the other,
  // and the wind leans it. Now and then the top of one comes away and burns out by itself. Four flat colours over one line of ink, whose
  // width never changes however big the flame is.
  var HEAT = ['#D9481A', '#FB8E1E', '#FFDF7E', '#FFF6D0'];
  function Fire(w, h, o) {
    o = o || {}; var self = this, n = o.tongues || 5, T = [], bits = [], next = 1, seed = o.seed == null ? rnd(0, 99) : o.seed, i;
    for (i = 0; i < n; i++) { var u = n === 1 ? 0.5 : i / (n - 1); T.push({ u: u, h: n < 4 ? (i === 1 ? 1 : 0.46) : (0.34 + 0.66 * Math.sin(Math.PI * (0.12 + 0.76 * u))) * (i % 2 ? 0.86 : 1), k: 2.3 + (i * 7 % 5) * 0.55, ph: seed + i * 2.4 }); }
    this.lean = 0; this.power = 1; this.size = 1;   // lean: pushed sideways (a draught, or being carried). power: 0 is out
    var wv = 0, hot = 0; function bend(x, y, t) { var r = Math.max(0, -y / h); return [x * (1 - 0.1 * r) + w * r * (0.13 * Math.sin(r * 5 - t * 7.5 + seed) + 0.08 * Math.sin(r * 11 - t * 12 + seed * 2)) + h * r * r * ((wv - 0.3) * 0.42 + self.lean), y]; }
    function shape(layer, t) {   // the outline, as points, foot at 0, 0
      var s = [1, 0.74, 0.46, 0.22][layer], half = w / 2 * (1 - layer * 0.17), pts = [], lift = h * 0.02 * layer, a = self.power, j, k; wv = puppet.wind(o.across || 0.5) * (o.air == null ? 1 : o.air); hot = puppet.burn();
      var tip = T.map(function (q) { var flick = 0.78 + 0.16 * Math.sin(t * q.k * 0.43 + q.ph * 3) + 0.16 * Math.sin(t * q.k + q.ph + layer * 0.7) + 0.14 * Math.sin(t * q.k * 2.7 + q.ph * 2); return { x: (q.u - 0.5) * 2 * half * 0.86, y: -h * s * q.h * flick * a * (0.9 + 0.12 * hot) }; });
      function seg(p0, c, p1, m) { for (k = 1; k <= m; k++) { var v = k / m, e = 1 - v; pts.push(bend(e * e * p0[0] + 2 * e * v * c[0] + v * v * p1[0], e * e * p0[1] + 2 * e * v * c[1] + v * v * p1[1], t)); } }
      var left = [-half * 0.72, -lift], last = left, gap = half * 1.72 / Math.max(1, n - 1); pts.push(bend(left[0], left[1], t));
      tip.forEach(function (q, z) {
        var end = z === n - 1, low = end ? [half * 0.72, -lift] : [(q.x + tip[z + 1].x) / 2, Math.min(-lift, Math.max(q.y, tip[z + 1].y) * (0.42 + 0.1 * Math.sin(t * 3.1 + z * 2 + seed)))];
        seg(last, [q.x - gap * (z ? 0.42 : 0.95), (z ? q.y * 0.3 + last[1] * 0.7 : q.y * 0.34)], [q.x, q.y], 7); seg([q.x, q.y], [q.x + gap * (end ? 0.95 : 0.42), (end ? q.y * 0.34 : q.y * 0.3 + low[1] * 0.7)], low, 7); last = low;
      });
      for (j = 1; j < 8; j++) { var an = Math.PI * j / 8; pts.push([Math.cos(an) * half * 0.72, -lift + Math.sin(an) * h * 0.05 * s]); }   // round underneath
      return pts;
    }
    this.path = function (layer, t) { var p = shape(layer, t == null ? performance.now() / 1000 : t); return 'M' + p.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + 'Z'; };
    function trace(x, p) { x.beginPath(); p.forEach(function (q, i) { if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); x.closePath(); }
    function drop(b, k) { var r = b.r * b.a * k, l = r * 2.6, s = Math.sin(b.ph + b.a * 8) * r * 0.9; return 'M' + [b.x - r, b.y].join(' ') + 'C' + [b.x - r, b.y - r, b.x - r * 0.3 + s, b.y - l * 0.6, b.x + s, b.y - l].join(' ') + 'C' + [b.x + r * 0.4 + s * 0.4, b.y - l * 0.5, b.x + r, b.y - r, b.x + r, b.y].join(' ') + 'C' + [b.x + r, b.y + r, b.x - r, b.y + r, b.x - r, b.y].join(' ') + 'Z'; }
    this.draw = function (x, at, ink, dt) {
      if (self.power < 0.03) return;
      var t = performance.now() / 1000; x.save(); x.translate(at[0], at[1]); x.scale(self.size, self.size); ink /= self.size; x.lineJoin = 'round';
      if (dt) { next -= dt; if (next < 0 && self.power > 0.5) { next = rnd(0.28, 0.8); var q = T[Math.floor(rnd(0, n))], p = bend((q.u - 0.5) * w * 0.8, -h * q.h * 0.86 * self.power, t); bits.push({ x: p[0], y: p[1], r: w * rnd(0.05, 0.1), a: 1, ph: rnd(0, 6), v: h * rnd(0.55, 0.9) }); } bits = bits.filter(function (b) { b.a -= dt * 1.7; b.y -= b.v * dt; b.x += (h * 0.5 * (puppet.wind(o.across || 0.5) * (o.air == null ? 1 : o.air) - 0.15 + self.lean) + Math.sin(t * 8 + b.ph) * w * 0.2) * dt; return b.a > 0.12; }); }
      bits.forEach(function (b) { var d = new Path2D(drop(b, 1)); x.lineWidth = ink * 1.7 * Math.min(1, b.a * 1.6); x.strokeStyle = '#050505'; x.stroke(d); x.fillStyle = HEAT[0]; x.fill(d); x.fillStyle = HEAT[1]; x.fill(new Path2D(drop(b, 0.62))); });
      [0, 1, 2, 3].forEach(function (l) { trace(x, shape(l, t)); if (!l) { x.lineWidth = ink * 2; x.strokeStyle = '#050505'; x.stroke(); } x.fillStyle = HEAT[l]; x.fill(); });
      x.restore();
    };
  }

  // Sparks and smoke over a scene, on a plain canvas. Sparks ride the hot air up, wobble, and go out; smoke is flat puffs that grow and thin.
  function Air() {
    var bits = [], puffs = [];
    this.spark = function (x, y, hot) { bits.push({ x: x, y: y, vx: rnd(-40, 40), vy: -rnd(150, 270) * (hot ? 1.5 : 1), a: 1, r: rnd(2.4, 5), k: rnd(0.35, 0.7) * (hot ? 1.2 : 1), ph: rnd(0, 6.3) }); };
    this.puff = function (x, y, r, a, up) { puffs.push({ x: x, y: y, r: r, a: 0, top: a, v: up || 60, ph: rnd(0, 6.3) }); };
    this.draw = function (x, dt, across) {
      var t = performance.now() / 1000, w = puppet.wind(across);
      puffs = puffs.filter(function (p) { p.a += dt * 0.55; p.y -= p.v * dt * (1 - p.a * 0.4); p.x += (w * 60 * p.a + Math.sin(t * 2 + p.ph) * 14) * dt; if (p.a > 1) return false; x.globalAlpha = p.top * Math.min(1, p.a * 6) * (1 - p.a); x.fillStyle = '#B9C4C6'; x.beginPath(); x.arc(p.x, p.y, p.r * (0.5 + 1.6 * p.a), 0, 7); x.fill(); return true; });
      bits = bits.filter(function (b) { b.a -= dt * b.k; b.vx += (Math.sin(t * 5 + b.ph + b.y * 0.02) * 260 + w * 120 - b.vx * 1.2) * dt; b.vy *= 1 - 0.35 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.a < 0) return false; var sp = Math.hypot(b.vx, b.vy) || 1, l = Math.min(16, sp * 0.045); x.globalAlpha = Math.min(1, b.a * 2) * (0.75 + 0.25 * Math.sin(t * 22 + b.ph)); x.strokeStyle = b.a > 0.6 ? '#FFDF7E' : b.a > 0.3 ? '#FB8E1E' : '#D9481A'; x.lineCap = 'round'; x.lineWidth = b.r * (0.5 + 0.5 * b.a); x.beginPath(); x.moveTo(b.x, b.y); x.lineTo(b.x - b.vx / sp * l, b.y - b.vy / sp * l); x.stroke(); return true; });
      x.globalAlpha = 1;
    };
  }
  // Steam off a mug: two lines that snake upward.
  function steam(x, at, across) {
    var t = performance.now() / 1000, w = puppet.wind(across); x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#DCE9EC'; x.lineWidth = 6;
    [0, 22].forEach(function (dx, n) { var go = (t * 0.45 + n * 0.5) % 1, i; x.globalAlpha = 0.5 * Math.sin(Math.PI * go); x.beginPath(); for (i = 0; i <= 14; i++) { var u = i / 14, y = -(u * 46 + go * 30); x[i ? 'lineTo' : 'moveTo'](at[0] + dx + Math.sin(u * 7 - t * 3.2 + n * 2) * 6 * (0.4 + u) + w * 12 * (u + go) * (u + go), at[1] + y); } x.stroke(); });
    x.globalAlpha = 1;
  }
  // A plain canvas over part of a scene, drawn in the scene's own units. begin() clears it and hands back its pen.
  function paper(W, H, x, y, w, h) {
    var el = document.createElement('canvas'), pen = el.getContext('2d'), s = el.style, k = 1; el.setAttribute('aria-hidden', 'true');
    s.left = x / W * 100 + '%'; s.top = y / H * 100 + '%'; s.width = w / W * 100 + '%'; s.height = h / H * 100 + '%';
    new ResizeObserver(function () { var cw = el.clientWidth; if (!cw) return; el.width = Math.round(Math.min(cw * Math.min(window.devicePixelRatio || 1, 2), w * 1.5)); el.height = Math.round(el.width * h / w); k = el.width / w; }).observe(el);
    return { el: el, begin: function () { pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, el.width, el.height); pen.setTransform(k, 0, 0, k, -x * k, -y * k); return pen; } };
  }
  window.BYWorld = { paper: paper, steam: steam, open: open, Fire: Fire, Air: Air, HEAT: HEAT };
})();
