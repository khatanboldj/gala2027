/* Нээлт: Санта буганы хамт хуудасны дээгүүр нисэж гялбаад алга болно (Fairy.santa()).
   Биеийг нь зургийн хуудаснаас, мөрийн гэрлийг нь шууд зурна. Видео, CSS холилт ашиглахгүй тул iPhone дээр ч ажиллана.
   Гэрлэн fairy: Санта алга болсон цэгээс гарч ирээд хайлтын хажууд хөөрч зогсоно, сонгосон ширээг гэрэлтүүлнэ.
   Fairy.enter({x,y}) – тэр цэгээс нисэж гарах (цэггүй бол баруун захаас), Fairy.light(element, onHit) – ширээ рүү нисэж гэрэлтүүлэх, Fairy.home() – буцах */
var Fairy = (function () {
  var CW = 232, CH = 242, COLS = 8;
  var ANIM = { hover: [0, 16, 13], wave: [16, 16, 12], fly: [32, 12, 18], cast: [44, 12, 13] }; // эхлэл, тоо, fps
  var TIP = [0.247,0.42,0.249,0.414,0.25,0.41,0.248,0.408,0.244,0.41,0.239,0.414,0.234,0.421,0.229,0.429,0.225,0.437,0.223,0.444,0.223,0.449,0.224,0.45,0.228,0.448,0.232,0.443,0.238,0.436,0.243,0.428,0.253,0.42,0.256,0.413,0.256,0.409,0.255,0.407,0.252,0.409,0.247,0.413,0.242,0.42,0.238,0.428,0.234,0.437,0.232,0.443,0.231,0.448,0.232,0.449,0.235,0.447,0.239,0.442,0.244,0.435,0.249,0.427,0.202,0.703,0.2,0.692,0.199,0.684,0.198,0.681,0.199,0.684,0.2,0.692,0.202,0.703,0.204,0.714,0.206,0.722,0.206,0.725,0.206,0.722,0.204,0.714,0.12,0.781,0.123,0.783,0.12,0.774,0.11,0.756,0.105,0.744,0.108,0.753,0.12,0.781,0.134,0.808,0.138,0.817,0.13,0.806,0.121,0.787,0.117,0.778];
  // Сантагийн кадр: зураг дахь x,y; дэлгэц дэх x,y,w,h (414x897 суурь); төв x,y; хэмжээ; буга1, буга2, чарганы цэг
  var TR = [[498,2497,-58,817,158,80,2.5,1088.1,0.5422,68.5,896.0,13.9,1055.6,-77.6,1320.8],[1291,2322,-49,787,166,110,12.4,1053.9,0.5503,78.0,862.5,26.9,1021.6,-70.8,1286.4],[412,2322,-37,754,155,143,22.4,1019.8,0.5583,88.2,829.2,39.3,987.8,-63.9,1251.7],[1716,2050,-55,717,166,180,32.8,985.8,0.5659,100.4,796.6,50.5,954.2,-56.3,1216.8],[1082,2050,-67,680,202,217,43.9,952.1,0.5732,114.9,765.2,60.3,920.6,-48.0,1181.8],[645,2050,-58,652,220,245,55.6,918.8,0.5799,131.1,734.8,69.5,886.9,-38.9,1146.7],[0,2050,-48,627,234,270,67.9,885.9,0.586,147.8,705.2,79.3,853.4,-28.9,1111.7],[1407,1655,-31,599,231,298,80.9,853.2,0.5915,163.9,675.8,90.7,820.4,-18.0,1076.7],[1028,1655,-7,566,203,331,94.3,820.9,0.5963,178.4,646.2,104.5,788.4,-6.4,1041.8],[632,1655,-7,530,226,367,108.0,788.9,0.6004,191.4,616.1,120.2,757.5,5.8,1007.1],[0,1655,-56,504,299,393,121.7,757.2,0.6039,203.1,585.9,136.8,727.5,18.1,972.6],[1464,1156,-46,477,302,420,135.0,725.7,0.6065,214.3,555.9,153.0,697.8,30.5,938.4],[971,1156,-31,449,296,448,147.9,694.5,0.6084,225.6,526.7,167.9,668.0,42.7,904.3],[442,1156,-78,423,335,474,160.5,663.6,0.6096,237.6,498.4,181.2,637.8,54.6,870.4],[1473,592,-76,396,346,501,172.9,632.9,0.61,250.6,471.1,193.4,607.4,66.4,836.6],[628,592,-61,366,354,531,185.3,602.6,0.6096,263.7,444.5,205.1,577.2,78.5,802.9],[0,592,-49,335,360,562,197.6,572.6,0.6083,275.6,417.9,216.9,547.6,91.3,769.6],[0,0,-34,307,360,590,209.6,543.1,0.606,285.7,391.0,229.1,518.9,104.8,737.0],[362,0,-18,283,337,586,221.4,514.0,0.6028,293.5,363.9,242.2,491.2,119.1,705.0],[701,0,-1,259,324,576,232.7,485.5,0.5988,299.4,337.0,255.5,464.1,134.1,673.9],[1027,0,16,230,320,572,243.5,457.6,0.5938,303.9,311.1,268.0,437.2,149.5,643.5],[1349,0,34,201,301,569,253.3,430.3,0.5877,307.3,286.9,278.9,409.9,165.1,613.7],[1652,0,52,176,285,563,262.1,403.9,0.5807,309.9,265.1,287.7,382.3,180.4,584.5],[362,592,69,160,264,548,269.8,378.2,0.5729,311.8,245.4,294.6,354.7,195.1,555.5],[984,592,86,145,246,531,276.3,353.3,0.5643,312.4,227.3,300.2,327.7,208.8,526.7],[1232,592,99,131,239,513,281.5,329.3,0.555,311.3,210.5,304.9,302.2,221.3,497.6],[0,1156,112,115,227,497,285.4,306.4,0.5453,308.1,194.5,308.6,278.9,233.3,468.5],[229,1156,124,103,211,476,288.0,284.5,0.5354,302.9,179.3,311.4,257.7,244.7,439.4],[779,1156,135,94,190,452,289.5,263.6,0.5252,296.2,165.2,312.9,238.3,255.3,410.4],[1269,1156,146,84,193,430,289.7,243.8,0.5149,288.9,152.6,312.7,220.3,265.0,381.6],[1768,1156,158,73,183,412,288.9,225.3,0.5045,281.6,142.0,310.1,203.1,273.8,353.2],[301,1655,169,64,168,393,286.7,208.2,0.494,273.7,134.0,305.4,186.7,281.5,325.4],[471,1655,171,60,159,369,283.4,192.9,0.4833,265.5,128.5,299.1,171.4,287.8,298.7],[860,1655,162,58,166,344,279.1,179.2,0.4726,256.9,124.5,291.8,157.6,292.4,273.6],[1233,1655,153,58,172,318,273.9,167.2,0.4619,247.8,121.3,284.4,145.8,295.1,250.3],[1640,1655,143,59,185,292,268.0,156.5,0.4513,237.9,118.2,276.6,136.6,296.3,228.7],[236,2050,135,57,198,270,261.2,147.3,0.4409,227.6,114.9,268.2,130.1,296.0,208.8],[436,2050,127,56,207,248,253.8,139.2,0.4306,217.3,111.5,259.3,125.5,294.1,190.6],[867,2050,120,52,213,229,246.0,132.0,0.4205,207.8,108.3,249.7,122.0,290.7,174.0],[1286,2050,114,50,215,210,238.1,125.5,0.4107,199.8,105.6,239.3,118.7,285.7,159.0],[1503,2050,112,50,211,189,230.4,119.7,0.401,193.8,103.6,228.5,115.2,279.3,145.5],[0,2322,109,47,207,173,222.7,114.6,0.3915,189.0,102.4,217.6,111.7,271.6,133.6],[209,2322,107,48,201,154,214.9,110.4,0.3823,184.7,101.7,207.5,108.3,261.8,123.9],[569,2322,106,49,191,139,207.1,107.0,0.3732,180.5,101.2,198.9,105.4,250.4,116.3],[762,2322,100,49,184,127,199.7,104.1,0.3643,176.0,100.2,192.4,103.0,238.1,110.3],[948,2322,96,47,174,121,192.5,101.9,0.3555,171.1,98.9,187.2,101.7,225.8,105.8],[1124,2322,91,48,165,114,185.7,100.1,0.3469,166.1,97.4,182.6,101.0,213.9,102.5],[1459,2322,88,49,155,109,179.4,98.7,0.3385,161.6,96.0,178.2,100.5,203.1,100.0],[1616,2322,90,50,141,105,173.8,97.5,0.3302,158.1,95.1,173.5,99.7,193.6,97.9],[1759,2322,90,50,129,102,169.1,96.5,0.322,155.9,94.9,168.6,98.6,186.0,95.9],[1890,2322,90,51,122,98,165.3,95.6,0.314,155.0,95.4,163.7,97.1,179.7,94.1],[0,2497,88,52,116,93,162.0,95.0,0.3061,155.0,96.2,159.4,95.8,173.6,92.8],[118,2497,89,52,107,89,159.4,94.6,0.2984,155.6,96.8,156.1,94.9,167.9,91.7],[227,2497,90,51,98,87,157.4,94.4,0.2909,156.3,97.2,154.2,94.8,162.5,90.7],[327,2497,92,53,87,82,156.0,94.3,0.2834,157.0,97.2,153.8,95.2,157.4,89.9],[416,2497,92,54,80,81,155.3,94.3,0.2762,157.8,96.9,154.6,96.0,152.9,89.1],[658,2497,89,56,83,77,155.1,94.3,0.269,159.1,96.8,156.1,96.9,149.2,88.5],[743,2497,87,58,87,71,155.6,94.5,0.262,161.2,97.1,157.9,97.6,146.4,88.0],[832,2497,87,59,88,70,156.8,94.8,0.2552,164.1,97.9,159.7,98.0,144.7,87.7]];
  var T0 = -0.15, TF = 13, sheet = new Image(), S = null, slow = 0;
  var img = new Image(), ready = false, failed = false, cv, cx, dpr, W, H, raf = 0, last = 0, perch, sprites;
  var P = [], f = null, wantEnter = false, start = null;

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
  function run() { if (!raf && (f || S) && !document.hidden) raf = requestAnimationFrame(tick); }
  function say(x) { if (window.log) log(x); }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function put(x, y, vx, vy, kind, s, life, g) { if (P.length < (slow > 25 ? 420 : 900)) P.push({ x: x, y: y, vx: vx, vy: vy, k: kind, s: s, l: life, a: 0, g: g || 0, p: Math.random() * 9 }); }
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
    raf = 0; if ((!f && !S) || document.hidden) return;
    var dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now; slow = Math.max(0, Math.min(60, slow + (dt > .03 ? 1 : -1)));
    var body = S && santaStep(dt);
    paintDust(dt);
    if (body) body();
    if (f) fairyStep(now, dt);
    if (f || S) run(); else cx.clearRect(0, 0, W, H);
  }
  // Санта ба буганууд
  function santaStep(dt) {
    var n = TR.length, k = W / H > .8 ? H / 897 : Math.max(W / 414, H / 897), ox = (W - 414 * k) / 2, oy = (H - 897 * k) / 2;
    S.t += dt; var u = Math.max(0, (S.t - T0) * TF), i = Math.min(n - 1, Math.ceil(u)), h = Math.max(0, i - 1), e = i ? Math.min(1, u - h) : 1, a = TR[h], b = TR[i];
    function at(j) { return a[j] + (b[j] - a[j]) * e; }
    var x = at(6), y = at(7), s = at(8), z = s / .54, left = (n - 1) / TF + T0 - S.t;
    S.p = { x: ox + x * k, y: oy + y * k };
    if (left <= 0) {
      say('Санта гялбалаа'); burst(S.p.x, S.p.y, 110, 170); put(S.p.x, S.p.y, 0, 0, 'star', 330, .8); put(S.p.x, S.p.y, 0, 0, 'star', 150, .6);
      var q = S.p, done = S.done; S = null; done(q); return null;
    }
    var rate = (slow > 25 ? .45 : 1) * dt * 60;
    [[9, 'ice', 1], [11, 'ice', 1], [13, 'gold', 1.25]].forEach(function (c) {
      var g = z * k, X = ox + at(c[0]) * k - 30 * g, Y = oy + at(c[0] + 1) * k + 4 * g; if (Y > H + 120 || X < -120) return;
      for (var m = rate * .75 * c[2]; m > 0; m--) if (m >= 1 || Math.random() < m) put(X + rnd(-24, 24) * g, Y + rnd(-8, 40) * g, rnd(-12, 12), rnd(-4, 20), 'mist', rnd(20, 46) * g, rnd(.6, 1.5));
      for (m = rate * 2.6 * c[2]; m > 0; m--) if (m >= 1 || Math.random() < m) put(X + rnd(-34, 34) * g, Y + rnd(-16, 46) * g, rnd(-20, 20), rnd(-8, 30), Math.random() < (c[1] === 'ice' ? .72 : .25) ? 'ice' : 'gold', rnd(2.5, 8.5) * Math.max(.6, g), rnd(.6, 1.9), 18);
    });
    var fade = Math.min(1, left / .18), r = s / b[8];
    return function () {
      cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = .8 * fade;
      [9, 11, 13].forEach(function (c) { var R = 92 * z * k; cx.drawImage(sprites.mist, ox + (at(c) - 26 * z) * k - R, oy + at(c + 1) * k - R, R * 2, R * 2); });
      var dx = ox + (x + (b[2] - b[6]) * r) * k, dy = oy + (y + (b[3] - b[7]) * r) * k;
      cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = fade; cx.drawImage(sheet, b[0], b[1], b[4], b[5], dx, dy, b[4] * r * k, b[5] * r * k);
      cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = .34 * fade; cx.drawImage(sheet, b[0], b[1], b[4], b[5], dx, dy, b[4] * r * k, b[5] * r * k); // гэрэлтэлт
      cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
    };
  }
  function paintDust(dt) {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H); cx.globalCompositeOperation = 'lighter';
    var keep = [];
    P.forEach(function (o) {
      o.a += dt; if (o.a >= o.l) return; keep.push(o);
      var v = o.a / o.l, al = o.k === 'star' ? Math.pow(1 - v, 1.5) : Math.min(1, v * 8) * (1 - v), s = o.s;
      o.vy += o.g * dt; o.x += o.vx * dt; o.y += o.vy * dt;
      if (o.k === 'star') s *= .5 + v; else if (o.k === 'mist') s *= 1 + v; else al *= .65 + .35 * Math.sin(o.a * 22 + o.p);
      cx.globalAlpha = Math.max(0, al); cx.drawImage(sprites[o.k], o.x - s, o.y - s, s * 2, s * 2);
    });
    P = keep; cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
  }
  function fairyStep(now, dt) {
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

    cx.globalCompositeOperation = 'lighter';
    cx.globalAlpha = .55 + .1 * Math.sin(now / 300); cx.drawImage(sprites.mist, p.x - h * .85, p.y - h * .85, h * 1.7, h * 1.7);
    cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
    cx.save(); cx.translate(p.x, p.y); cx.scale(flip, 1); cx.drawImage(img, i % COLS * CW, Math.floor(i / COLS) * CH, CW, CH, -w / 2, -h / 2, w, h); cx.restore();
    cx.globalCompositeOperation = 'lighter'; var g = 13 + 3 * Math.sin(now / 130) + (f.beam > 0 ? 9 : 0);
    cx.globalAlpha = .9; cx.drawImage(sprites.star, tx - g, ty - g, g * 2, g * 2); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
  }

  function enter(p) {
    if (p) start = p;
    wantEnter = true; if (!ready || f) return;
    init(); size();
    var q = start || { x: W + 50, y: Math.max(70, perchPos().y - 40) }, sx = Math.min(q.x, W - 6);
    f = { pos: { x: q.x, y: q.y, h: start ? 26 : 104 }, face: 1, beam: 0 };
    put(sx, q.y, 0, 0, 'star', 130, .9);
    for (var i = 0; i < 54; i++) { var a = Math.random() * 6.283, v = rnd(20, 150); put(sx, q.y, start ? Math.cos(a) * v : -v, Math.sin(a) * v * (start ? 1 : .4), Math.random() < .6 ? 'gold' : 'ice', rnd(4, 10), rnd(.6, 1.5), 20); }
    say('fairy нисэж эхэллээ'); f.end = 'wave'; flyTo(perchPos, 2.1, function () { say('fairy ирлээ'); });
  }
  function santa(done) {
    var over = false, end = function (p) { if (!over) { over = true; done(p); } };
    sheet.onload = function () { say('Санта ачаалагдлаа ' + sheet.naturalWidth + 'x' + sheet.naturalHeight); if (over) return; init(); size(); S = { t: T0, done: end }; last = 0; run(); };
    sheet.onerror = function () { say('Санта зураг нээгдсэнгүй'); end(); };
    setTimeout(function () { if (!S && !over) { say('Санта: сүлжээ удаан'); end(); } }, 8000);
    sheet.src = 'assets/train.webp?v=1';
    return function () { var p = S && S.p; S = null; end(p); };
  }
  return {
    santa: santa,
    load: function (el) {
      perch = el; img.decoding = 'async';
      img.onload = function () { ready = true; say('fairy ачаалагдлаа ' + img.naturalWidth + 'x' + img.naturalHeight); if (wantEnter) enter(); };
      img.onerror = function () { failed = true; say('fairy зураг нээгдсэнгүй'); document.documentElement.classList.remove('fairy'); };
      img.src = 'assets/fairy.webp?v=2';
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
