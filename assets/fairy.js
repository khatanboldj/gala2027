/* Гэрлэн fairy: баруун талаас нисэж ирээд хайлтын хажууд хөөрч зогсоно, сонгосон ширээг гэрэлтүүлнэ.
   Fairy.enter() – нисэж орж ирэх, Fairy.light(element, onHit) – ширээ рүү нисэж гэрэлтүүлэх, Fairy.home() – буцах */
var Fairy = (function () {
  var CW = 272, CH = 284, COLS = 8;
  var ANIM = { hover: [0, 16, 13], wave: [16, 16, 12], fly: [32, 12, 18], cast: [44, 12, 13] }; // эхлэл, тоо, fps
  var TIP = [0.247,0.42,0.249,0.414,0.25,0.41,0.248,0.408,0.244,0.41,0.239,0.414,0.234,0.421,0.229,0.429,0.225,0.437,0.223,0.444,0.223,0.449,0.224,0.45,0.228,0.448,0.232,0.443,0.238,0.436,0.243,0.428,0.253,0.42,0.256,0.413,0.256,0.409,0.255,0.407,0.252,0.409,0.247,0.413,0.242,0.42,0.238,0.428,0.234,0.437,0.232,0.443,0.231,0.448,0.232,0.449,0.235,0.447,0.239,0.442,0.244,0.435,0.249,0.427,0.202,0.703,0.2,0.692,0.199,0.684,0.198,0.681,0.199,0.684,0.2,0.692,0.202,0.703,0.204,0.714,0.206,0.722,0.206,0.725,0.206,0.722,0.204,0.714,0.12,0.781,0.123,0.783,0.12,0.774,0.11,0.756,0.105,0.744,0.108,0.753,0.12,0.781,0.134,0.808,0.138,0.817,0.13,0.806,0.121,0.787,0.117,0.778];
  var img = new Image(), ready = false, failed = false, cv, cx, dpr, W, H, raf = 0, last = 0, perch, sprites;
  var P = [], f = null, wantEnter = false;

  function dot(stops) {
    var c = document.createElement('canvas'), x, g; c.width = c.height = 64; x = c.getContext('2d');
    g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c;
  }
  function flare() {
    var c = document.createElement('canvas'), x; c.width = c.height = 256; x = c.getContext('2d');
    var g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,252,240,1)'); g.addColorStop(.1, 'rgba(255,235,190,.7)'); g.addColorStop(.35, 'rgba(255,205,120,.16)'); g.addColorStop(1, 'rgba(120,170,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.globalCompositeOperation = 'lighter'; x.fillStyle = 'rgba(255,248,225,.85)';
    [[0, 126, 2.4], [90, 126, 2.4], [45, 58, 1.6], [135, 58, 1.6]].forEach(function (r) {
      x.save(); x.translate(128, 128); x.rotate(r[0] * Math.PI / 180); x.beginPath(); x.moveTo(-r[1], 0); x.lineTo(0, -r[2]); x.lineTo(r[1], 0); x.lineTo(0, r[2]); x.fill(); x.restore();
    });
    return c;
  }
  function init() {
    if (cv) return;
    cv = document.createElement('canvas'); cv.id = 'fay'; cv.setAttribute('aria-hidden', 'true'); cx = cv.getContext('2d');
    sprites = {
      gold: dot([[0, 'rgba(255,250,225,1)'], [.2, 'rgba(255,214,120,.9)'], [.5, 'rgba(255,170,60,.25)'], [1, 'rgba(255,150,40,0)']]),
      ice: dot([[0, 'rgba(245,250,255,1)'], [.2, 'rgba(160,210,255,.85)'], [.5, 'rgba(80,150,255,.22)'], [1, 'rgba(60,130,255,0)']]),
      mist: dot([[0, 'rgba(110,175,255,.30)'], [.5, 'rgba(80,145,255,.12)'], [1, 'rgba(60,120,255,0)']]),
      star: flare()
    };
    document.body.append(cv); size(); addEventListener('resize', size);
    document.addEventListener('visibilitychange', function () { last = 0; if (!document.hidden) run(); });
  }
  function size() { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; }
  function run() { if (!raf && f && !document.hidden) raf = requestAnimationFrame(tick); }
  function say(x) { if (window.log) log(x); }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function put(x, y, vx, vy, kind, s, life, g) { if (P.length < 520) P.push({ x: x, y: y, vx: vx, vy: vy, k: kind, s: s, l: life, a: 0, g: g || 0, p: Math.random() * 9 }); }
  function burst(x, y, n, v) {
    for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, q = v * Math.pow(Math.random(), .7); put(x, y, Math.cos(a) * q, Math.sin(a) * q, Math.random() < .55 ? 'gold' : 'ice', rnd(4, 11), rnd(.5, 1.3), 30); }
    put(x, y, 0, 0, 'star', v * 1.5, .55);
  }

  function perchPos() { var r = perch.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, h: 128, flip: 1 }; }
  // Савааны од ширээний ирмэгт тулах байрлал
  function tablePos(e) {
    var r = e.getBoundingClientRect(), h = 92, w = h * CW / CH, x = r.left + r.width / 2, y = r.top + r.height / 2;
    var flip = x + w * 1.05 > W ? -1 : 1, R = Math.min(r.width, r.height) * .42;
    return { x: x + flip * (R * .75 + w * .41), y: y - R * .65 - h * .33, h: h, flip: flip, tx: x, ty: y };
  }
  function flyTo(target, dur, done) {
    var a = f.pos || target();
    f.from = { x: a.x, y: a.y, h: a.h }; f.target = target; f.t = 0; f.dur = dur; f.done = done; f.mode = 'fly'; f.anim = 'fly'; f.time = 0;
    var b = target(); f.loop = Math.min(70, Math.max(34, Math.hypot(b.x - a.x, b.y - a.y) * .22)); run();
  }
  function idle(kind) { f.mode = 'idle'; f.anim = kind || 'wave'; f.time = 0; f.rounds = 0; }

  function tick(now) {
    raf = 0; if (!f || document.hidden) return;
    var dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now;
    var T = f.target(), p, px = f.pos ? f.pos.x : T.x, py = f.pos ? f.pos.y : T.y;
    if (f.mode === 'fly') {
      f.t = Math.min(1, f.t + dt / f.dur);
      var u = f.t, e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, k = Math.min(1, Math.max(0, (u - .28) / .44)), a = 6.283 * (k * k * (3 - 2 * k));
      var dir = T.x < f.from.x ? -1 : 1;
      p = { x: f.from.x + (T.x - f.from.x) * e + dir * Math.sin(a) * f.loop, y: f.from.y + (T.y - f.from.y) * e - (1 - Math.cos(a)) * f.loop * .8 + Math.sin(u * 3.14) * 18, h: f.from.h + (T.h - f.from.h) * e };
      if (Math.abs(p.x - px) > .4) f.face = p.x < px ? 1 : -1;
      if (u > .9 && f.anim === 'fly') { f.anim = f.end || 'hover'; f.time = 0; }
      if (u >= 1) { var d = f.done; f.done = null; idle(f.end || 'wave'); if (d) d(); }
    } else p = { x: T.x, y: T.y + Math.sin(now / 520) * 3.5, h: T.h };
    f.pos = p; f.time += dt;
    var A = ANIM[f.anim], n = Math.floor(f.time * A[2]);
    if (f.mode === 'idle' && n >= A[1]) {
      f.time -= A[1] / A[2]; n = 0; f.rounds++;
      if (f.anim === 'cast' && f.rounds > 2) f.anim = 'hover';
      else if (f.anim === 'wave' && f.rounds > 1) { f.anim = 'hover'; f.rounds = 0; }
      else if (f.anim === 'hover' && f.rounds > 3) { f.anim = 'wave'; f.rounds = 0; }
    }
    var i = A[0] + n % A[1], h = p.h, w = h * CW / CH, flip = f.anim === 'fly' ? f.face : (T.flip || 1);
    var tx = p.x + flip * (TIP[i * 2] - .5) * w, ty = p.y + (TIP[i * 2 + 1] - .5) * h;

    // мөрийн гэрэл
    var dist = Math.hypot(p.x - px, p.y - py);
    if (f.mode === 'fly') for (var j = 0, m = Math.min(16, 2 + dist * .8); j < m; j++) {
      var q = Math.random(), X = px + (p.x - px) * q + rnd(-7, 7), Y = py + (p.y - py) * q + rnd(-10, 12);
      if (Math.random() < .3) put(X, Y, rnd(-8, 8), rnd(-6, 10), 'mist', rnd(16, 34), rnd(.5, 1));
      else put(X, Y, rnd(-16, 16), rnd(-10, 22), Math.random() < .62 ? 'gold' : 'ice', rnd(3, 9), rnd(.6, 1.7), 16);
    } else if (Math.random() < dt * 9) put(tx, ty, rnd(-14, 14), rnd(-14, 8), Math.random() < .7 ? 'gold' : 'ice', rnd(3, 7), rnd(.6, 1.2), 22);
    if (f.beam > 0) {
      f.beam -= dt;
      for (j = 0; j < 4; j++) { var z = rnd(-9, 9), c = rnd(.28, .45); put(tx + rnd(-3, 3), ty + rnd(-3, 3), (T.tx - tx + z) / c, (T.ty - ty + rnd(-9, 9)) / c, Math.random() < .7 ? 'gold' : 'ice', rnd(5, 10), c); }
    }

    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H); cx.globalCompositeOperation = 'lighter';
    var keep = [];
    P.forEach(function (o) {
      o.a += dt; if (o.a >= o.l) return; keep.push(o);
      var v = o.a / o.l, al = o.k === 'star' ? Math.pow(1 - v, 1.5) : Math.min(1, v * 8) * (1 - v), s = o.s;
      o.vy += o.g * dt; o.x += o.vx * dt; o.y += o.vy * dt;
      if (o.k === 'star') s *= .5 + v; else if (o.k === 'mist') s *= 1 + v; else al *= .65 + .35 * Math.sin(o.a * 22 + o.p);
      cx.globalAlpha = Math.max(0, al); cx.drawImage(sprites[o.k], o.x - s, o.y - s, s * 2, s * 2);
    });
    P = keep;
    cx.globalAlpha = .55 + .1 * Math.sin(now / 300); cx.drawImage(sprites.mist, p.x - h * .85, p.y - h * .85, h * 1.7, h * 1.7);
    cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
    cx.save(); cx.translate(p.x, p.y); cx.scale(flip, 1); cx.drawImage(img, i % COLS * CW, Math.floor(i / COLS) * CH, CW, CH, -w / 2, -h / 2, w, h); cx.restore();
    cx.globalCompositeOperation = 'lighter'; var g = 13 + 3 * Math.sin(now / 130) + (f.beam > 0 ? 9 : 0);
    cx.globalAlpha = .9; cx.drawImage(sprites.star, tx - g, ty - g, g * 2, g * 2); cx.globalAlpha = 1;
    run();
  }

  function enter() {
    wantEnter = true; if (!ready || f) return;
    init(); size();
    var y = Math.max(70, perchPos().y - 40);
    f = { pos: { x: W + 50, y: y, h: 104 }, face: 1, beam: 0 };
    put(W - 6, y, 0, 0, 'star', 130, .9); for (var i = 0; i < 46; i++) put(W - 4, y + rnd(-14, 14), rnd(-190, -15), rnd(-70, 70), Math.random() < .6 ? 'gold' : 'ice', rnd(4, 10), rnd(.6, 1.5), 20);
    say('fairy нисэж эхэллээ'); f.end = 'wave'; flyTo(perchPos, 2.1, function () { say('fairy ирлээ'); });
  }
  return {
    load: function (el) {
      perch = el; img.decoding = 'async';
      img.onload = function () { ready = true; say('fairy ачаалагдлаа ' + img.naturalWidth + 'x' + img.naturalHeight); if (wantEnter) enter(); };
      img.onerror = function () { failed = true; say('fairy зураг нээгдсэнгүй'); document.documentElement.classList.remove('fairy'); };
      img.src = 'assets/fairy.webp?v=1';
    },
    enter: enter,
    // onHit заавал дуудагдана: fairy байхгүй бол шууд
    light: function (el, onHit) {
      var called = false, hit = function () { if (!called) { called = true; onHit(); } };
      if (!f) { hit(); return; }
      setTimeout(hit, 2600);
      f.end = 'cast'; f.beam = 0;
      flyTo(function () { return tablePos(el); }, 1.35, function () {
        f.beam = .9; setTimeout(function () { var r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 60, 95); run(); hit(); }, 330);
      });
    },
    home: function () { if (f) { f.beam = 0; f.end = 'wave'; flyTo(perchPos, 1.2); } else if (wantEnter) enter(); },
    sparkle: function () { if (f && f.mode === 'idle' && f.pos) burst(f.pos.x - f.pos.h * .28, f.pos.y - f.pos.h * .05, 16, 45); }
  };
})();
