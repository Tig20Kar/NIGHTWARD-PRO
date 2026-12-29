/* NIGHTWARD ART — original hero & creature designs (visual only, no gameplay changes).
   Load right after game.js. Enemies are pre-rendered into cached frames for speed.
   V14 animation pass: jointed run cycles, attack/cast/hurt poses, spawn and death effects. */
(() => {
  'use strict';
  const SHARP = (window.devicePixelRatio || 1) >= 1.5;
  const TAU = Math.PI * 2, SS = 2, HSS = SHARP ? 3 : 2, FRAMES = 24, INK = 'rgba(8,6,12,0.92)';

  // ---------- painting helpers ----------
  const path = (pts) => (c) => {            // smooth closed shape through points
    const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let m = mid(pts[n - 1], pts[0]); c.moveTo(m[0], m[1]);
    for (let i = 0; i < n; i++) { m = mid(pts[i], pts[(i + 1) % n]); c.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); }
    c.closePath();
  };
  const poly = (pts) => (c) => { pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  const oval = (x, y, rx, ry, rot = 0) => (c) => c.ellipse(x, y, rx, ry, rot, 0, TAU);
  const rnd = (i) => { const n = Math.sin(i * 91.7 + 13.1) * 43758.5453; return n - Math.floor(n); };

  // Volumetric fill: moonlight from upper-left, coloured rim light, grain, ink edge.
  function vol(c, shape, box, tones, opt = {}) {
    const [x, y, w, h] = box, [hi, mid, lo] = tones;
    c.save(); c.beginPath(); shape(c); c.clip();
    const g = c.createLinearGradient(x, y, x + w * 0.75, y + h);
    g.addColorStop(0, hi); g.addColorStop(0.45, mid); g.addColorStop(1, lo);
    c.fillStyle = g; c.fillRect(x - 4, y - 4, w + 8, h + 8);
    const grain = opt.grain === undefined ? 40 : opt.grain;
    for (let i = 0; i < grain; i++) {
      c.fillStyle = i % 2 ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.09)';
      c.fillRect(x + rnd(i + w) * w, y + rnd(i * 3 + h) * h, 0.8, 0.8);
    }
    if (opt.rim) { c.save(); c.translate(-1.1, 0.5); c.beginPath(); shape(c); c.strokeStyle = opt.rim; c.lineWidth = 1.3; c.stroke(); c.restore(); }
    c.restore();
    c.beginPath(); shape(c); c.strokeStyle = INK; c.lineWidth = opt.line || 1; c.stroke();
  }
  function line(c, pts, color, width) {
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    c.strokeStyle = color; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; c.stroke();
  }
  function limb(c, pts, width, color, light) { line(c, pts, INK, width + 1.4); line(c, pts, color, width); if (light) line(c, pts.map(p => [p[0] - width * 0.22, p[1] - width * 0.15]), light, width * 0.28); }
  // One gradient sprite per colour instead of a new gradient for every glow.
  const dots = new Map();
  function dot(rgb) {
    let cv = dots.get(rgb);
    if (cv) return cv;
    cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    dots.set(rgb, cv); return cv;
  }
  function glow(c, x, y, r, rgb, a = 0.8) {
    if (!(r > 0) || !(a > 0)) return;
    const alpha = c.globalAlpha, op = c.globalCompositeOperation;
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = alpha * Math.min(1, a);
    c.drawImage(dot(rgb), x - r, y - r, r * 2, r * 2);
    c.globalAlpha = alpha; c.globalCompositeOperation = op;
  }
  const eye = (c, x, y, r, rgb) => { glow(c, x, y, r * 3.6, rgb, 0.6); c.fillStyle = `rgb(${rgb})`; c.beginPath(); c.ellipse(x, y, r, r * 0.65, 0.2, 0, TAU); c.fill(); };

  // ---------- heroes (all face right, feet at y=+15) ----------
  const HERO = {
    hunter: { rgb: '60,227,208', cloth: ['#4a5a68', '#2a3442', '#10151f'], trim: '#c59a54' },
    pyro: { rgb: '255,123,41', cloth: ['#8a3a30', '#551c1d', '#22090c'], trim: '#e0a446' },
    frost: { rgb: '123,223,242', cloth: ['#8b97a0', '#4c5a69', '#1d2732'], trim: '#bfe9f2' },
    storm: { rgb: '179,136,255', cloth: ['#5c4a77', '#34264e', '#140d24'], trim: '#cf8a52' }
  };
  const SKIN = ['#d9a983', '#a8704f', '#5c3728'], LEATHER = ['#7a5538', '#4a2f1f', '#1f130c'], BRONZE = ['#f3d18a', '#a5742f', '#3f2a10'], STEEL = ['#eef4f8', '#8d9cab', '#343f4c'];

  // anim: { ph: run phase, mv: 0..1, t: seconds, atk: 0..1 (-1 none), cast: 0..1 (-1 none), hurt: 0..1, dash: bool }
  const ease = (x) => x * x * (3 - 2 * x), lerp = (a, b, k) => a + (b - a) * k;
  // two-bone joint: middle point bent to one side so limbs have knees and elbows
  function joint(a, b, len, dir) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 0.001;
    const h = Math.sqrt(Math.max(0, len * len / 4 - d * d / 4));
    return [(a[0] + b[0]) / 2 + dy / d * h * dir, (a[1] + b[1]) / 2 - dx / d * h * dir];
  }
  // weapon pose over one attack: wind back, snap forward, settle
  function swing(a) {
    if (a < 0) return { rot: 0, x: 0, y: 0 };
    if (a < 0.25) { const k = ease(a / 0.25); return { rot: -1.0 * k, x: -3 * k, y: -4 * k }; }
    if (a < 0.55) { const k = ease((a - 0.25) / 0.3); return { rot: lerp(-1.0, 1.35, k), x: lerp(-3, 4, k), y: lerp(-4, 2, k) }; }
    const k = ease((a - 0.55) / 0.45); return { rot: lerp(1.35, 0, k), x: lerp(4, 0, k), y: lerp(2, 0, k) };
  }

  function hero(c, id, anim) {
    const p = HERO[id], rim = `rgba(${p.rgb},0.85)`, A = anim || {};
    const ph = A.ph || 0, mv = A.mv || 0, t = A.t || 0, dash = !!A.dash;
    const atk = A.atk === undefined ? -1 : A.atk, cast = A.cast === undefined ? -1 : A.cast, hurt = A.hurt || 0;
    const s = Math.sin(ph) * mv + Math.sin(t * 2.4) * 0.35 * (1 - mv);
    const breath = Math.sin(t * 2.4) * (1 - mv);
    const bob = -Math.abs(Math.cos(ph)) * 2.2 * mv + breath * 0.6;
    const sway = Math.sin(ph - 0.9) * 3 * mv + Math.sin(t * 1.7) * 0.8;
    const trail = mv * 4 + (dash ? 9 : 0);
    const k = cast >= 0 ? Math.sin(Math.min(1, cast) * Math.PI) : 0;
    const sw = swing(atk), blink = (t % 3.4) < 0.11;
    const lean = mv * 0.07 + (dash ? 0.22 : 0) + (atk >= 0 ? sw.rot * 0.07 : 0) - hurt * 0.28 - k * 0.08;

    // legs & boots: planted foot slides back, swinging foot lifts
    [[-3, Math.PI, '#1b202c'], [3, 0, '#2a3140']].forEach(([x, off, col]) => {
      const q = ph + off;
      let fx = x + Math.sin(q) * 6.5 * mv, fy = 12.5 - Math.max(0, Math.cos(q)) * 5 * mv;
      if (dash) { fx = off ? x - 9 : x + 7; fy = off ? 9 : 12.5; }
      if (atk >= 0 && !mv) fx += (off ? -2 : 3) * Math.sin(atk * Math.PI);
      const hip = [x * 0.6, 1 + bob], knee = joint(hip, [fx, fy], 13.5, 1);
      limb(c, [hip, knee, [fx, fy]], 4, col, 'rgba(255,255,255,0.14)');
      vol(c, path([[fx - 2.5, fy - 2.5], [fx + 2, fy - 2.5], [fx + 5.5, fy + 2.5], [fx - 3, fy + 3]]), [fx - 3, fy - 2.5, 9, 6], LEATHER, { grain: 6 });
    });

    c.save(); c.translate(0, 3 + bob); c.rotate(lean); c.translate(0, -3);
    // far arm counter-swings
    const fh = [-6 - s * 6 - k * 3, 0 - k * 17];
    limb(c, [[-4, -10], joint([-4, -10], fh, 13, -1), fh], 3, p.cloth[2], p.cloth[1]);
    // back gear
    if (id === 'pyro') { // clay fire-pot carried on the back
      vol(c, oval(-11, -7, 7, 8), [-18, -15, 14, 16], ['#c07a4a', '#7c4327', '#301509'], { rim });
      line(c, [[-17, -7], [-5, -7]], p.trim, 1.3); glow(c, -11, -17, 9, p.rgb, 0.7);
      vol(c, path([[-14, -14], [-13, -22 - s * 2], [-11, -17], [-8, -23 + s * 2], [-8, -14]]), [-15, -24, 9, 10], ['#fff2a8', '#ff8a24', '#b32d12'], { grain: 0, line: 0.6 });
    }
    if (id === 'storm') { // copper lightning rods
      [[-13, -30], [-18, -22]].forEach(([x, y]) => { limb(c, [[-6, -6], [x, y]], 1.6, '#b87342', '#ffd2a0'); glow(c, x, y, 6, p.rgb, 0.8); vol(c, oval(x, y, 2, 2), [x - 2, y - 2, 4, 4], BRONZE, { grain: 0 }); });
    }
    // cloak: rippling felt mantle that trails behind
    const wide = id === 'frost' ? 3 : 0;
    const w = (i) => Math.sin((mv ? ph * 1.4 : t * 2.2) - i * 1.25) * (0.7 + mv * 2.2);
    const lift = mv * 2.5 + (dash ? 6 : 0) + k * 4;
    vol(c, poly([[-8 - wide, -14], [7 + wide, -14], [11 + wide - mv * 2, 6 + w(0) * 0.4], [6 - trail * 0.2, 9 + w(1)], [3 - trail * 0.35, 6 + w(2)], [-2 - trail * 0.6, 12 + w(3) - lift * 0.4], [-6 - trail * 0.8, 9 + w(4) - lift * 0.6],
    [-11 - trail - sway, 13 + w(5) - lift], [-15 - wide - trail - sway, 8 + w(6) - lift], [-12 - wide - trail * 0.3, -5]]), [-22 - trail, -15, 36 + trail, 28], p.cloth, { rim, grain: 90 });
    line(c, [[-9, -8], [-11 - sway * 0.6 - trail * 0.6, 8 - lift * 0.5]], 'rgba(0,0,0,0.45)', 1.4);
    line(c, [[-4, -6], [-4 - sway * 0.4 - trail * 0.4, 8 - lift * 0.3]], 'rgba(255,255,255,0.1)', 1);
    // torso: layered coat, woven sash, strap
    vol(c, path([[-7, -13], [7, -13], [6, -3], [8, 7], [0, 8], [-7, 6], [-5, -3]]), [-8, -13, 16, 21], p.cloth, { rim });
    vol(c, poly([[-6, -1], [7, -1.5], [7, 2.5], [-6, 3]]), [-6, -2, 13, 5], ['#b7483d', '#7c2523', '#3a0f10'], { grain: 8, line: 0.7 });
    for (let x = -4; x < 6; x += 3) line(c, [[x, 0.7], [x + 1.2, -0.3], [x + 2.4, 0.7], [x + 1.2, 1.7], [x, 0.7]], p.trim, 0.6);
    limb(c, [[-5, -12], [5, -2]], 1.8, '#3b2517', '#a57a50');
    vol(c, oval(0, -7, 2, 2), [-2, -9, 4, 4], BRONZE, { grain: 0, line: 0.7 });
    if (id === 'hunter') { // hip lantern swings with momentum
      const q = Math.sin(t * 2.1) * 0.15 + Math.sin(ph - 1.6) * 0.55 * mv + (dash ? 0.9 : 0);
      const lx = -6 - Math.sin(q) * 5, ly = 2 + Math.cos(q) * 2;
      line(c, [[-4, 2], [lx, ly]], INK, 0.8); glow(c, lx, ly + 4, 11, '255,190,90', 0.5 + Math.sin(t * 9) * 0.07);
      vol(c, poly([[lx - 2.5, ly + 0.5], [lx + 2.5, ly + 0.5], [lx + 2, ly + 6], [lx - 2, ly + 6]]), [lx - 3, ly, 6, 6], ['#fff1b8', '#f2a63c', '#7b4210'], { grain: 0 });
      line(c, [[lx, ly + 0.5], [lx, ly + 6]], '#3f2a10', 0.8);
    }
    c.save(); c.translate(-hurt * 1.5, Math.sin(ph * 2 - 0.8) * 0.6 * mv - breath * 0.3); // head lags a beat
    // head
    const headShape = path([[-4.5, -23], [1, -25.5], [5.5, -22], [5.8, -17], [2, -13.5], [-3, -15]]);
    if (id === 'hunter') { // tall felt hood and hammered bronze half-mask
      vol(c, path([[-8, -14], [-9, -24], [-4, -30], [3, -28], [8, -22], [6, -13], [-1, -12]]), [-9, -30, 17, 18], p.cloth, { rim });
      vol(c, headShape, [-5, -26, 11, 13], SKIN, { grain: 8 });
      vol(c, poly([[-3, -23], [6, -22.5], [5.8, -18.5], [2.5, -17], [-1, -19]]), [-3, -23, 9, 6], BRONZE, { grain: 10 });
      line(c, [[-6, -24], [1, -27], [6, -23]], p.trim, 0.9);
      blink ? line(c, [[1.4, -20.3], [3.8, -20.3]], INK, 0.9) : eye(c, 2.6, -20.3, 1.1, p.rgb);
    } else {
      vol(c, headShape, [-5, -26, 11, 13], SKIN, { grain: 8, rim });
      line(c, [[2, -16], [4.8, -16.3]], '#5a2d26', 0.8); blink ? line(c, [[2.4, -20], [4.4, -20]], '#1a0e0a', 0.9) : eye(c, 3.4, -20, 0.9, p.rgb); line(c, [[1.8, -21.6], [5, -21.4]], '#1a0e0a', 0.9);
      if (id === 'pyro') { // long braid and coin headband
        vol(c, path([[-7, -17], [-7, -26], [0, -28], [6, -24], [1, -23], [-2, -19], [-3, -13]]), [-7, -28, 13, 15], ['#4a2b25', '#24100e', '#0b0404'], { rim });
        for (let i = 0; i < 5; i++) vol(c, oval(-6 - i * 1.6 - sway * i * 0.12, -14 + i * 3.4, 2.4 - i * 0.2, 2.6), [-15, -17, 12, 20], ['#4a2b25', '#24100e', '#0b0404'], { grain: 0, line: 0.6 });
        line(c, [[-5, -24.5], [5, -23.5]], p.trim, 1); for (let x = -3; x <= 5; x += 2.5) { c.fillStyle = '#f5cf72'; c.fillRect(x, -23.2, 1.2, 1.5); }
      } else if (id === 'frost') { // shaggy sheepskin hat and collar, beard
        vol(c, path([[-7, -21], [-8, -29], [-2, -32], [5, -30], [7, -23], [1, -24]]), [-8, -32, 15, 11], ['#e9e4da', '#a39c92', '#4c4742'], { grain: 110, rim });
        vol(c, path([[0, -17], [6, -17], [5, -10], [2, -8], [-1, -12]]), [-1, -17, 7, 9], ['#f2f6f8', '#aab8c1', '#5b6973'], { grain: 30 });
        for (let i = 0; i < 6; i++) vol(c, oval(-9 + i * 3.4, -12 + Math.abs(i - 2.5) * 0.6, 3, 2.6), [-12, -15, 22, 6], ['#e9e4da', '#a39c92', '#4c4742'], { grain: 6, line: 0.6 });
      } else { // cropped white hair and smith goggles
        vol(c, path([[-6, -19], [-7, -26], [-3, -25], [-1, -30], [2, -26], [6, -27], [5, -23], [-2, -22]]), [-7, -30, 13, 11], ['#ffffff', '#b9b4cf', '#5f5877'], { rim });
        line(c, [[-5, -23], [6, -23]], '#3b2517', 1.6); vol(c, oval(3.5, -23.4, 2.2, 1.9), [1, -26, 5, 5], BRONZE, { grain: 0 });
      }
    }
    c.restore();
    // weapon arm and weapon
    let hx = 11 - s * 2.5 + sw.x - k * 3, hy = -1 + sw.y - k * 13;
    let rot = sw.rot + Math.sin(ph) * 0.14 * mv + breath * 0.05 - k * 0.35 - (dash ? -0.9 : 0);
    if (id === 'frost' && atk >= 0) { const b = Math.sin(atk * Math.PI); hx = 11 + b * 8; hy = -1 - b * 2; rot = b * 0.2; }   // shield bash
    if (id === 'pyro' && atk >= 0) { rot = sw.rot * 0.7; hx += Math.sin(atk * Math.PI) * 3; }
    if (atk >= 0.25 && atk < 0.8 && id !== 'frost') { // slash trail
      const fade = 1 - (atk - 0.25) / 0.55, from = -2.35, to = -2.35 + Math.min(1, (atk - 0.25) / 0.3) * 2.6;
      c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      [[20, 5, 0.35], [21.5, 2, 0.75]].forEach(([r, lw, al]) => { c.beginPath(); c.arc(7, -4, r, from, to); c.strokeStyle = `rgba(${p.rgb},${al * fade})`; c.lineWidth = lw; c.stroke(); });
      c.restore();
    }
    const elbow = joint([3, -10], [hx, hy], 15, 1);
    limb(c, [[3, -10], elbow, [hx, hy]], 3.6, p.cloth[1], p.cloth[0]);
    c.save(); c.translate(hx, hy); c.rotate(rot); c.translate(-hx, -hy);
    if (id === 'hunter') { // sickle blade + hip lantern
      limb(c, [[hx - 1, hy + 2], [hx + 2, hy - 2]], 1.8, '#4a2f1f');
      vol(c, (c) => { c.moveTo(hx + 1, hy - 2); c.quadraticCurveTo(hx + 14, hy - 17, hx + 1, hy - 21); c.quadraticCurveTo(hx + 8, hy - 14, hx + 3.5, hy - 1.5); c.closePath(); }, [hx, hy - 21, 12, 20], STEEL, { rim, grain: 8 });
    } else if (id === 'pyro') { // iron fire ladle
      limb(c, [[hx - 3, hy + 7], [hx + 3, hy - 16]], 1.8, '#4a2f1f', '#a57a50'); glow(c, hx + 4, hy - 19, 12, p.rgb, 0.75);
      vol(c, path([[hx, hy - 18], [hx + 9, hy - 18], [hx + 7, hy - 13], [hx + 2, hy - 13]]), [hx, hy - 18, 9, 5], ['#8b8f96', '#43474e', '#17191d'], {});
      vol(c, path([[hx + 1, hy - 18], [hx + 2, hy - 25], [hx + 4.5, hy - 21], [hx + 7, hy - 24 - s], [hx + 8, hy - 18]]), [hx, hy - 25, 9, 8], ['#fff2a8', '#ff8a24', '#b32d12'], { grain: 0, line: 0.5 });
    } else if (id === 'frost') { // round stone shield
      vol(c, oval(hx + 1, hy, 6.5, 10), [hx - 6, hy - 10, 14, 20], ['#c6d6de', '#6f8796', '#2b3c49'], { rim, grain: 70 });
      line(c, [[hx + 1, hy - 7], [hx + 1, hy + 7]], p.trim, 1.2); line(c, [[hx - 3, hy], [hx + 5, hy]], p.trim, 1.2); glow(c, hx + 1, hy, 7, p.rgb, 0.45);
    } else { // smith hammer
      limb(c, [[hx - 2, hy + 4], [hx + 4, hy - 13]], 2, '#4a2f1f', '#a57a50');
      vol(c, poly([[hx - 1, hy - 18], [hx + 10, hy - 14], [hx + 8, hy - 9], [hx - 3, hy - 13]]), [hx - 3, hy - 18, 13, 9], STEEL, { rim }); glow(c, hx + 4, hy - 13, 9, p.rgb, 0.55);
    }
    c.restore();
    if (atk >= 0.3 && atk < 0.75) { // impact burst
      const f = 1 - (atk - 0.3) / 0.45;
      glow(c, hx + 11, hy - 4, 8 + (1 - f) * 10, p.rgb, f * 0.8);
      for (let i = 0; i < 6; i++) { const a = -1.1 + i * 0.44, r = 8 + (1 - f) * 12; line(c, [[hx + 9 + Math.cos(a) * r, hy - 4 + Math.sin(a) * r], [hx + 9 + Math.cos(a) * (r + 4 * f), hy - 4 + Math.sin(a) * (r + 4 * f)]], `rgba(${p.rgb},${f})`, 1.2); }
    }
    if (k > 0) { glow(c, fh[0], fh[1], 9 * k + 2, p.rgb, k); glow(c, hx, hy - 6, 12 * k + 2, p.rgb, k * 0.8); eye(c, 3, -20, 1.1, p.rgb); }
    c.restore();
  }

  // ---------- creatures (t = 0..1 animation loop) ----------
  const ENEMY = {
    // Night moth: furry body, torn veined wings, bone face. a = dive attack
    bat(c, t, k, v, a = 0) {
      const f = lerp(Math.sin(t * TAU), 0.9, a), g = lerp(Math.sin(t * TAU - 1.1), 1.3, a);
      c.save(); c.translate(0, -Math.cos(t * TAU) * 1.6 + a * 3);
      [-1, 1].forEach(d => {
        const elbow = [d * (11 - a * 2), -11 - f * 7], tip = [d * (23 - a * 7), -6 - g * 12 - a * 3];
        vol(c, poly([[d * 3, -4], elbow, tip, [d * 18, -1 - g * 6], [d * 19, 5 - g * 5], [d * 12, 2 - f * 3], [d * 12, 9 - f * 2], [d * 7, 4], [d * 3, 7]]), [d < 0 ? -23 : 0, -20, 23, 32], ['#80526f', '#43263f', '#1a0d1c'], { rim: `rgba(${k},0.6)` });
        limb(c, [[d * 3, -3], elbow, tip], 1.6, '#2a1726', 'rgba(255,200,210,0.25)');
        line(c, [elbow, [d * 18, -1 - g * 6]], '#1a0d1c', 0.7); line(c, [elbow, [d * 12, 2 - f * 3]], '#1a0d1c', 0.7);
        limb(c, [[d * 2, 7], [d * (4 + a * 5), 11 - a * 2 + f], [d * (3 + a * 3), 13 + a * 2 + g]], 1 + a * 0.6, '#2a1726');
      });
      vol(c, oval(0, 2 + f * 0.5, 5.5, 8.5 - f * 0.6), [-6, -7, 12, 18], ['#6e5468', '#38263a', '#140c17'], { grain: 80, rim: `rgba(${k},0.6)` });
      [-1, 1].forEach(d => vol(c, poly([[d * 1.5, -7], [d * (8 + g), -15 + g * 1.5], [d * 5.5, -3]]), [-9, -17, 18, 14], ['#80526f', '#43263f', '#1a0d1c'], {}));
      vol(c, path([[-4.5, -7], [0, -9], [4.5, -7], [3, -1], [0, 1.5], [-3, -1]]), [-5, -9, 10, 11], ['#f1e8d6', '#b6a98f', '#5a5043'], { grain: 12 });
      if (a > 0.3) vol(c, oval(0, 0.8 + a, 2.2, a * 2.6), [-3, -2, 6, 6], ['#5a0d18', '#2a040c', '#0c0205'], { grain: 0, line: 0.5 });
      eye(c, -2, -4.6, 1.3 + a * 0.6, k); eye(c, 2, -4.6, 1.3 + a * 0.6, k);
      line(c, [[-1.4, -0.6], [-1, 1.8 + a * 2.4]], '#f1e8d6', 0.8); line(c, [[1.4, -0.6], [1, 1.8 + a * 2.4]], '#f1e8d6', 0.8);
      c.restore();
    },
    // Lean four-legged hunter: galloping, spine flexing. a = pounce and bite
    stalker(c, t, k, v, a = 0) {
      const q = t * TAU, fur = ['#5a4a5e', '#2c2233', '#0f0b14'];
      const flex = Math.sin(q) * 2.2 * (1 - a), rise = -Math.abs(Math.sin(q)) * 2.5 * (1 - a) - a * 2;
      const paw = (hx, off, rx) => { const p = q + off; return a > 0 ? [lerp(hx + Math.sin(p) * 7, rx, a), lerp(13 - Math.max(0, Math.cos(p)) * 6, rx > 0 ? 8 : 14, a)] : [hx + Math.sin(p) * 7, 13.5 - Math.max(0, Math.cos(p)) * 6]; };
      const leg = (hip, foot, w, col, hl, dir) => limb(c, [hip, joint(hip, foot, 17, dir), foot], w, col, hl);
      const rear = [-9, 0 + rise * 0.6], front = [6, -1 + rise];
      leg(rear, paw(-11, 2.4, -16), 3, '#19121f', null, -1); leg(front, paw(9, 0.5, 18), 3, '#19121f', null, 1);
      line(c, [[-12, -1 + rise], [-19, -4 + Math.sin(q - 1) * 3 + rise - a * 5], [-23, 0 + Math.sin(q - 2.2) * 4 - a * 9]], '#2c2233', 2.2);
      vol(c, path([[-14, rise], [-10, -8 + rise - flex], [-2, -9 + rise - flex * 1.4], [5, -12 + rise], [11, -6 + rise], [7, 2 + rise], [-2, 1 + rise - flex], [-8, 6 + rise]]), [-14, -15, 26, 22], fur, { grain: 100, rim: `rgba(${k},0.75)` });
      for (let i = 0; i < 6; i++) { const y = rise - flex * Math.sin((i + 1) / 7 * Math.PI) - i * 0.6; vol(c, poly([[-11 + i * 3.4, -6 + y], [-12.5 + i * 3.4 - a * 2, -13 - (i % 2) * 2 + y - a * 3], [-8 + i * 3.4, -7 + y]]), [-15, -20, 28, 16], ['#e8ddc8', '#8b7d69', '#2e261f'], { grain: 0, line: 0.6 }); }
      glow(c, 0, -3 + rise, 9 + a * 3, k, 0.45 + a * 0.3); for (let i = 0; i < 3; i++) line(c, [[-4 + i * 3.6, -6 + rise], [-5 + i * 3.6, -2 + rise], [-3.5 + i * 3.6, rise]], '#cdbfa6', 1);
      const fb = paw(-6, 3.4, -13), ff = paw(12, 1.4, 21);
      leg([-7, 2 + rise * 0.6], fb, 3.6, '#2c2233', '#6d5a72', -1); leg([6, rise], ff, 3.6, '#2c2233', '#6d5a72', 1);
      [fb, ff].forEach(([x, y]) => [0, 2, 4].forEach(o => line(c, [[x + o - 1, y], [x + o + 1.5, y + 1.6 + a]], '#d8cbb2', 0.8)));
      c.save(); c.translate(a * 3, rise + Math.sin(q - 0.8) * 1.2 * (1 - a));
      limb(c, [[7, -8], [8, -18], [4, -21]], 1.8, '#8b7d69', '#e8ddc8');
      vol(c, path([[6, -10], [12, -11], [19, -4 - a * 2], [17, -1 - a * 2], [11, -3], [7, -4]]), [6, -11, 13, 11], ['#f4ead6', '#b3a58c', '#4e4437'], { grain: 20 });
      if (a > 0) vol(c, poly([[8, -3], [17, -1 + a * 6], [14, 1 + a * 6], [8, 0]]), [8, -3, 9, 10], ['#b3a58c', '#6e6353', '#2e261f'], { grain: 6, line: 0.7 });
      limb(c, [[10, -10], [15, -17], [20, -16]], 1.8, '#8b7d69', '#e8ddc8');
      eye(c, 11.5, -7, 1.5 + a * 0.6, k);
      for (let x = 11; x < 17; x += 2) line(c, [[x, -2.5 - a * 1.5], [x + 0.6, 0.4 - a * 0.5]], '#f4ead6', 0.8);
      c.restore();
    },
    // Golem of broken khachkar stone, moss and molten cracks
    brute(c, t, k, v, a = 0) {
      const s = Math.sin(t * TAU) * (1 - a), up = a < 0.65 ? ease(a / 0.65) : ease((1 - a) / 0.35), slam = a > 0.65 ? ease((a - 0.65) / 0.35) : 0;
      const stone = ['#a8a196', '#645f5c', '#26232a'], rim = `rgba(${k},0.6)`;
      [[-8, s], [8, -s]].forEach(([x, o]) => { const l = Math.max(0, o) * 4; vol(c, poly([[x - 5, 8 - l * 0.4], [x + 5, 8 - l * 0.4], [x + 6 + o * 2, 19 - l], [x - 6 + o * 2, 19 - l]]), [x - 7, 4, 15, 16], stone, { rim }); });
      c.save(); c.translate(s * 1.6, -Math.abs(Math.cos(t * TAU)) * 2 * (1 - a) - up * 3 + slam * 4); c.rotate(s * 0.07);
      [-1, 1].forEach(d => {
        const sw = d * s * 4 - up * 17 + slam * 7;
        vol(c, poly([[d * 13, -9], [d * 22, -6], [d * 24, 4 + sw], [d * 15, 3 + sw]]), [d < 0 ? -25 : 13, -10, 12, 16], stone, { rim });
        vol(c, poly([[d * 14, 3 + sw], [d * 25, 2 + sw], [d * 27, 13 + sw], [d * 20, 16 + sw], [d * 13, 11 + sw]]), [d < 0 ? -28 : 12, 2, 16, 16], stone, { rim });
      });
      vol(c, poly([[-12, -17], [-3, -21], [11, -18], [16, -6], [11, 11], [-10, 12], [-16, -5]]), [-16, -21, 32, 33], stone, { grain: 170, rim, line: 1.3 });
      glow(c, 0, -3, 14, k, 0.35);
      line(c, [[-11, -10], [-5, -6], [-7, 0], [-2, 5], [-4, 11]], `rgb(${k})`, 1.2); line(c, [[12, -9], [7, -3], [9, 3]], `rgb(${k})`, 1);
      // carved cross with rosette
      [[[1, -10], [1, 8]], [[-5, -4], [7, -4]]].forEach(l => { line(c, l, '#2b282c', 3.2); line(c, l.map(p => [p[0] - 0.6, p[1] - 0.6]), '#c7bfae', 1); });
      [[1, -10], [1, 8], [-5, -4], [7, -4]].forEach(([x, y]) => { c.fillStyle = '#2b282c'; c.beginPath(); c.arc(x, y, 2, 0, TAU); c.fill(); });
      c.strokeStyle = '#c7bfae'; c.lineWidth = 0.9; c.beginPath(); c.arc(1, -4, 3.4, 0, TAU); c.stroke();
      // head sunk between shoulders
      vol(c, poly([[-7, -26], [6, -27], [9, -18], [5, -13], [-6, -14], [-9, -19]]), [-9, -27, 18, 14], stone, { rim });
      line(c, [[-7, -21.5], [7, -22]], '#17141a', 3); eye(c, -3, -20.5, 1.5, k); eye(c, 4, -20.8, 1.5, k);
      [[-11, -16, 4], [10, -17, 3.4], [-13, 4, 2.6], [-4, -26, 2.5]].forEach(([x, y, r]) => vol(c, oval(x, y, r * 1.3, r * 0.7), [x - r, y - r, r * 2, r * 2], ['#93a552', '#52672c', '#22300f'], { grain: 20, line: 0.4 }));
      glow(c, 0, -3, 18, k, a * 0.55);
      c.restore();
      if (slam > 0) for (let i = 0; i < 7; i++) { const x = -27 + i * 9; line(c, [[x, 19], [x + (x < 0 ? -3 : 3) * slam, 19 - (4 + (i % 3) * 3) * slam]], `rgba(${k},${slam})`, 1.6); }
    },
    // Swamp crawler with a translucent acid sac
    spitter(c, t, k, v, a = 0) {
      const b = Math.sin(t * TAU), swell = a * 0.28, skin = ['#7d8c66', '#46533f', '#172018'], rim = 'rgba(170,255,90,0.6)';
      [[-10, -1], [-1, 1], [8, -1]].forEach(([x, d], i) => { const q = t * TAU + i * 2.1, fx = x + d * 8 + Math.sin(q) * 4.5, fy = 13 - Math.max(0, Math.cos(q)) * 5; limb(c, [[x, 3], [(x + fx) / 2 + d * 3, (3 + fy) / 2 - 4], [fx, fy]], 2.8, '#2a3526', '#6d7c58'); });
      c.save(); c.translate(0, -Math.abs(b) * 1.2);
      c.save(); c.translate(-7, 0); c.scale(1 + swell + b * 0.04, 1 + swell - b * 0.03); c.translate(7, 0);
      vol(c, path([[-17, 2], [-14, -10 - b], [-4, -13 - b], [3, -5], [1, 7], [-10, 9]]), [-17, -14, 20, 23], ['#d9f58a', '#79a72c', '#26400d'], { grain: 30, rim });
      glow(c, -7, -2, 13, '150,255,60', 0.4 + b * 0.12);
      [[-10, -5, 2.4], [-5, -1, 1.7], [-9, 2, 1.3], [-4, -8, 1.4]].forEach(([x, y, r]) => { glow(c, x, y - b, r * 2.4, '210,255,120', 0.7); c.fillStyle = '#e9ffb0'; c.beginPath(); c.arc(x, y - b, r, 0, TAU); c.fill(); });
      line(c, [[-14, -4], [-8, -9], [-6, -3], [-1, -6]], 'rgba(30,60,10,0.6)', 0.8);
      c.restore();
      c.translate(a * 2, -a * 3); c.rotate(-a * 0.16);
      vol(c, path([[-3, -6], [5, -12], [14, -9], [17, -2], [12, 0], [15, 5], [7, 9], [-1, 7]]), [-3, -12, 21, 21], skin, { grain: 80, rim });
      [[-1, -9], [4, -13], [9, -12]].forEach(([x, y]) => vol(c, poly([[x - 2, y + 3], [x - 1, y - 4], [x + 2, y + 2]]), [x - 2, y - 4, 4, 7], ['#e8ddc8', '#8b7d69', '#2e261f'], { grain: 0, line: 0.6 }));
      vol(c, path([[8, -2], [17, -3], [14, 1 + b], [16, 5 + b], [9, 5]]), [8, -3, 9, 9], ['#3b0d18', '#22060e', '#0c0205'], { grain: 0 });
      glow(c, 13, 1, 6, '150,255,60', 0.55);
      for (let x = 10; x < 16; x += 2) { line(c, [[x, -2.4], [x + 0.4, 0]], '#e8ddc8', 0.8); line(c, [[x, 4.6 + b * 0.5], [x + 0.4, 2.4 + b * 0.5]], '#e8ddc8', 0.8); }
      eye(c, 7, -7, 1.5, k); eye(c, 11.5, -6.5, 1.1, k); eye(c, 9, -9.5, 0.8, k);
      if (a > 0) glow(c, 16, 2, 4 + a * 8, '190,255,70', a);
      c.restore();
    },
    // Rulers: tall armoured sovereign; horn/crown style differs per variant
    boss(c, t, k, v, a = 0) {
      const s = Math.sin(t * TAU), s2 = Math.sin(t * TAU - 1.2), rim = `rgba(${k},0.85)`, iron = ['#8f8ca0', '#3f3a4e', '#14111c'];
      const robe = v === 1 ? ['#3f7288', '#1b3a4d', '#08141e'] : v === 2 ? ['#8a5a26', '#4a2a10', '#190c04'] : v === 3 ? ['#5b3a8c', '#2a184a', '#0c0618'] : ['#7c1f37', '#430c1f', '#17040b'];
      vol(c, poly([[-15, -22], [15, -22], [28 + s2 * 3 + a * 5, 16 + s * 3 - a * 6], [21 + s2 * 2, 33], [15, 25 + s2 * 2], [8, 36 + s * 3], [1, 27], [-7, 35 - s2 * 3], [-14, 26 - s * 2], [-23 - s * 2, 33], [-30 - s * 3 - a * 5, 14 - s2 * 3 - a * 6]]), [-36, -28, 72, 66], robe, { grain: 220, rim, line: 1.3 });
      [-16, -7, 9, 18].forEach(x => line(c, [[x * 0.6, -8], [x + s, 24]], 'rgba(0,0,0,0.45)', 2.2));
      vol(c, path([[-13, -20], [0, -23], [13, -20], [9, -3], [11, 12], [0, 17], [-11, 12], [-9, -3]]), [-13, -23, 26, 40], iron, { grain: 60, rim });
      [-4, 1, 6].forEach(y => line(c, [[-9, y], [0, y + 3], [9, y]], 'rgba(0,0,0,0.6)', 1.2));
      glow(c, 0, -11, 14, k, 0.7); vol(c, poly([[0, -17], [4.5, -11], [0, -4], [-4.5, -11]]), [-5, -17, 10, 13], ['#ffffff', `rgb(${k})`, '#220a14'], { grain: 0 });
      [-1, 1].forEach(d => {
        const hy = lerp(9 + s * d * 3, -30, a), hx = d * lerp(24, 27, a), dir = a > 0.5 ? -1 : 1;
        limb(c, [[d * 17, -18], [d * lerp(25, 29, a), lerp(-4, -13, a)], [hx, hy]], 6, '#332e42', '#8f8ca0');
        [0, 2.6, 5.2].forEach(o => line(c, [[hx + d * (o * 0.7 - 2), hy + dir], [hx + d * (o - 1), hy + 8 * dir]], '#b9b5c8', 1.1));
        if (a > 0) glow(c, hx, hy + 4 * dir, 6 + a * 9, k, a);
        vol(c, path([[d * 9, -23], [d * 20, -28], [d * 28, -19], [d * 25, -11], [d * 13, -13]]), [d < 0 ? -28 : 9, -28, 19, 17], iron, { rim });
        vol(c, poly([[d * 18, -26], [d * 30, -38 - (v === 1 ? 5 : 0)], [d * 25, -23]]), [d < 0 ? -30 : 18, -43, 12, 20], v === 1 ? ['#ffffff', '#8fd8ee', '#2a6680'] : STEEL, { grain: 8 });
      });
      if (v === 3) { c.strokeStyle = `rgba(${k},0.8)`; c.lineWidth = 1.4; c.beginPath(); c.arc(0, -34, 17 + s, 0, TAU); c.stroke(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * TAU / 8; eye(c, Math.cos(a) * (17 + s), -34 + Math.sin(a) * (17 + s), 1.2, k); } }
      vol(c, path([[-10, -38], [0, -42], [10, -38], [11, -27], [0, -18], [-11, -27]]), [-11, -42, 22, 24], iron, { rim });
      vol(c, path([[-6.5, -35], [0, -37], [6.5, -35], [4.5, -26], [0, -20], [-4.5, -26]]), [-7, -37, 14, 17], ['#ece2ce', '#9c8e76', '#3c3328'], { grain: 30 });
      line(c, [[-5, -31.5], [-1.5, -29.5]], INK, 2.6); line(c, [[5, -31.5], [1.5, -29.5]], INK, 2.6);
      eye(c, -3, -30.5, 1.4, k); eye(c, 3, -30.5, 1.4, k); line(c, [[0, -29], [0, -23]], '#5a5043', 0.8);
      const crown = v === 2 ? [[-10, -38], [-18, -53], [-6, -43], [0, -46], [6, -43], [18, -53], [10, -38]]
        : [[-10, -38], [-13, -49], [-6, -43], [-4, -53], [0, -45], [4, -53], [6, -43], [13, -49], [10, -38]];
      vol(c, poly(crown), [-18, -53, 36, 16], v === 1 ? ['#ffffff', '#8fd8ee', '#2a6680'] : BRONZE, { grain: 20, rim });
      eye(c, 0, -41, 1.6 + a, k);
      if (a > 0) for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + t * TAU; eye(c, Math.cos(q) * 24 * a, -10 + Math.sin(q) * 9 * a, 1 + a, k); }
    }
  };

  // ---------- sprite cache ----------
  const BASE = { bat: 11, stalker: 14, brute: 21, spitter: 15, boss: 34 };
  const SIZE = { bat: 58, stalker: 66, brute: 76, spitter: 60, boss: 122 };
  // Least-recently-used cache with a memory budget (it used to grow without limit).
  const cache = new Map();
  const CACHE_PIXELS = (navigator.deviceMemory || 4) <= 4 ? 14e6 : 24e6; // about 56 / 96 MB
  let cachePixels = 0;
  function canvas2d(size, scale = SS) { const cv = document.createElement('canvas'); cv.width = cv.height = size * scale; return cv; }
  function tint(src, color) {
    const cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height;
    const c = cv.getContext('2d'); c.drawImage(src, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = color; c.fillRect(0, 0, cv.width, cv.height); return cv;
  }
  const LEVELS = 5; // attack intensity steps
  function sprite(type, key, variant, frame, level, state) {
    const id = `${type}|${key}|${variant}|${frame}|${level}|${state}`;
    let cv = cache.get(id);
    if (cv) { cache.delete(id); cache.set(id, cv); return cv; }
    if (state) cv = tint(sprite(type, key, variant, frame, level, ''), state === 'flash' ? 'rgba(255,255,255,0.82)' : 'rgba(110,205,245,0.45)');
    else {
      cv = canvas2d(SIZE[type]); const c = cv.getContext('2d');
      c.scale(SS, SS); c.translate(SIZE[type] / 2, SIZE[type] / 2);
      ENEMY[type](c, frame / FRAMES, key, variant, level / LEVELS);
      // thin coloured outline so creatures stay readable on the dark floor
      const edge = tint(cv, `rgb(${key})`), out = canvas2d(SIZE[type]), o = out.getContext('2d');
      o.globalAlpha = 0.3;
      for (let i = 0; i < 8; i++) o.drawImage(edge, Math.cos(i * TAU / 8) * SS * 1.1, Math.sin(i * TAU / 8) * SS * 1.1);
      o.globalAlpha = 1; o.filter = 'brightness(1.18)'; o.drawImage(cv, 0, 0);
      cv = out;
    }
    cache.set(id, cv); cachePixels += cv.width * cv.height;
    while (cachePixels > CACHE_PIXELS && cache.size > 1) {
      const [oldId, old] = cache.entries().next().value;
      cache.delete(oldId); cachePixels -= old.width * old.height;
    }
    return cv;
  }

  function shadow(c, x, y, rx) {
    const alpha = c.globalAlpha;
    c.globalAlpha = alpha * 0.65;
    c.drawImage(dot('0,0,0'), x - rx, y - rx * 0.38, rx * 2, rx * 0.76);
    c.globalAlpha = alpha;
  }

  const keyOf = (e, type, variant) => type === 'boss'
    ? (e.isFinalBoss ? ['255,46,99', '123,223,242', '245,185,66', '179,136,255'][variant] : '255,150,50')
    : { bat: '255,107,119', stalker: '255,86,100', brute: '255,140,60', spitter: '214,255,80' }[type];

  // Visual state lives outside the enemy objects, so game logic is untouched.
  const looks = new WeakMap();
  let corpses = [], lastTime = 0;

  function attackAmount(e, type, look, now) {
    const dt = Math.min(0.05, Math.max(0, now - look.seen)); look.seen = now;
    if (!player) return 0;
    const dx = player.x - e.x, dy = player.y - e.y, dist = Math.hypot(dx, dy);
    if (type === 'boss') {
      const goal = e.bossState === 'dash_windup' || e.bossState === 'dash' || e.bossPause > 0 ? 1 : 0;
      look.boss += Math.max(-dt * 4, Math.min(dt * 5, goal - look.boss));
      return look.boss;
    }
    if (type === 'spitter') {
      if (e.shootTimer > 2.45) return Math.min(1, (e.shootTimer - 2.45) / 0.35);   // recoil after spit
      return e.shootTimer < 0.7 && dist < 420 ? Math.min(1, (0.7 - e.shootTimer) / 0.6) : 0;
    }
    const near = dist < player.r + e.r + (type === 'brute' ? 34 : 46);
    if (look.atk < 0 && near && now >= look.next) look.atk = 0;
    if (look.atk < 0) return 0;
    look.atk += dt / (type === 'brute' ? 0.85 : 0.45);
    if (look.atk >= 1) { look.atk = -1; look.next = now + 0.25; return 0; }
    return type === 'brute' ? look.atk : Math.sin(look.atk * Math.PI);
  }

  drawEnemy = function (c, e, tNow) {
    const type = ENEMY[e.type] ? e.type : 'stalker';
    const boss = type === 'boss';
    const variant = boss && e.isFinalBoss ? Math.max(0, Math.min(3, (e.bossChapter || 1) - 1)) : 0;
    const key = keyOf(e, type, variant);
    const scale = e.r / BASE[type] * (boss ? 1.05 : 1.12);
    let look = looks.get(e);
    if (!look) { look = { born: tNow, seen: tNow, atk: -1, next: 0, boss: 0, face: player && e.x > player.x ? -1 : 1 }; looks.set(e, look); }
    const reach = boss ? 180 : 90;
    if (Math.abs(e.x - cam.x) > viewW / 2 + reach || Math.abs(e.y - cam.y) > viewH / 2 + reach) return;
    const dt = Math.min(0.05, Math.max(0, tNow - look.seen));
    const attack = attackAmount(e, type, look, tNow);
    const level = Math.round(Math.max(0, Math.min(1, attack)) * LEVELS);
    const rate = type === 'bat' ? 2 : boss ? 0.45 : type === 'stalker' ? 1.15 : type === 'brute' ? 0.7 : 1;
    let frame = Math.floor((((e.phase || 0) * rate / TAU) % 1) * FRAMES) % FRAMES;
    if (level) frame -= frame % 3; // fewer frames while attacking keeps the cache small
    const state0 = e.hitFlash > 0 || e.slowTimer > 0;
    if (state0) frame -= frame % 3; // tinted copies reuse fewer frames (saves memory on phones)
    const state = e.hitFlash > 0 ? 'flash' : e.slowTimer > 0 ? 'chill' : '';
    const img = sprite(type, key, variant, frame, level, state);
    const phase = e.phase || 0;
    const hover = type === 'bat' ? -6 + Math.sin(phase * 0.8) * 3 : boss ? Math.sin(tNow * 2.2) * 1.5 : 0;
    const want = type === 'brute' || type === 'bat' || boss ? 1 : (player && e.x > player.x ? -1 : 1);
    look.face += Math.max(-dt * 12, Math.min(dt * 12, want - look.face)); // smooth turn-around
    const face = Math.abs(look.face) < 0.2 ? 0.2 * want : look.face;
    const shake = boss && e.bossState === 'dash_windup' ? (Math.random() - 0.5) * 4 : 0;
    const hit = e.hitFlash > 0 ? Math.min(1, e.hitFlash / 0.09) : 0;
    // lunge toward the hero while attacking
    let lx = 0, ly = 0;
    if (player && attack > 0 && (type === 'bat' || type === 'stalker')) {
      const d = Math.hypot(player.x - e.x, player.y - e.y) || 1;
      lx = (player.x - e.x) / d * attack * 7; ly = (player.y - e.y) / d * attack * 7;
    }
    // rise out of the ground on spawn
    const born = Math.min(1, (tNow - look.born) / (boss ? 1.1 : 0.45)), grow = ease(born);
    shadow(c, e.x, e.y + e.r * 0.95, e.r * (boss ? 1.5 : 1.3) * (0.4 + grow * 0.6));
    if (born < 1) {
      c.save(); c.translate(e.x, e.y + e.r * 0.95); c.scale(1, 0.38); c.strokeStyle = `rgba(${key},${1 - born})`; c.lineWidth = 3;
      c.beginPath(); c.arc(0, 0, e.r * (0.6 + born * 1.3), 0, TAU); c.stroke(); c.restore();
      for (let i = 0; i < 4; i++) { c.fillStyle = `rgba(${key},${1 - born})`; c.fillRect(e.x + Math.sin(i * 2.4) * e.r, e.y + e.r - born * (14 + i * 7), 2.5, 2.5); }
    }
    const size = SIZE[type], sy = scale * (1 - hit * 0.1) * (0.15 + grow * 0.85), foot = e.r * 0.95;
    c.save();
    c.globalAlpha *= 0.25 + grow * 0.75;
    c.translate(e.x + shake + lx, e.y + hover + ly + foot);
    c.rotate((e.kbX || 0) * 0.0007);
    c.scale(face * scale * (1 + hit * 0.14) * (1.25 - grow * 0.25), sy);
    c.drawImage(img, -size / 2, -size / 2 - foot / scale, size, size);
    c.restore();
  };

  // ---------- death: the body breaks into shards and a soul rises ----------
  const baseDamage = damageEnemy;
  damageEnemy = function (e, ...args) {
    const alive = e && e.hp > 0;
    const out = baseDamage.call(this, e, ...args);
    if (alive && e.hp <= 0) {
      const type = ENEMY[e.type] ? e.type : 'stalker';
      const variant = type === 'boss' && e.isFinalBoss ? Math.max(0, Math.min(3, (e.bossChapter || 1) - 1)) : 0;
      const look = looks.get(e), key = keyOf(e, type, variant);
      if (corpses.length >= 28) corpses.shift();
      corpses.push({
        img: sprite(type, key, variant, 0, 0, 'flash'), body: sprite(type, key, variant, 0, 0, ''), key, x: e.x, y: e.y, r: e.r,
        size: SIZE[type] * e.r / BASE[type] * 1.1, face: look && look.face < 0 ? -1 : 1, born: runTime, dur: type === 'boss' ? 1.6 : 0.6
      });
    }
    return out;
  };

  function drawCorpses(c, now) {
    if (now < lastTime) corpses = []; // new run
    lastTime = now;
    corpses = corpses.filter(d => now - d.born < d.dur);
    for (const d of corpses) {
      const p = (now - d.born) / d.dur, img = p < 0.14 ? d.img : d.body;
      const cell = img.width / 3, part = d.size / 3;
      c.save(); c.translate(d.x, d.y); c.scale(d.face, 1);
      for (let i = 0; i < 9; i++) {
        const gx = (i % 3) - 1, gy = Math.floor(i / 3) - 1, spread = ease(Math.min(1, p * 1.5)) * d.size * 0.3;
        c.save(); c.globalAlpha = Math.max(0, 1 - p * p);
        c.translate(gx * (part + spread) + (rnd(i) - 0.5) * spread, gy * part + gy * spread * 0.4 + p * p * d.size * 0.55);
        c.rotate((rnd(i + 3) - 0.5) * p * 4);
        const k = 1 - p * 0.45;
        c.drawImage(img, (i % 3) * cell, Math.floor(i / 3) * cell, cell, cell, -part / 2 * k, -part / 2 * k, part * k, part * k);
        c.restore();
      }
      c.restore();
      const sy = d.y - p * (34 + d.r);
      glow(c, d.x + Math.sin(p * 9) * 4, sy, d.r * (0.9 - p * 0.5) + 2, d.key, 0.85 * (1 - p));
    }
  }

  // ---------- player ----------
  const HS = 96, HERO_SCALE = 1.38, buffer = canvas2d(HS, HSS), ghostBuffer = canvas2d(HS, HSS);
  const outlined = canvas2d(HS, HSS);
  const heroId = () => HERO[saveData.selectedHero] ? saveData.selectedHero : 'hunter';

  // Առանձին անիմացիոն վիճակ յուրաքանչյուր հերոսի/բոտի համար
  const motions = new WeakMap();
  function getMotion(entity) {
    let m = motions.get(entity);
    if (!m) {
      m = { mv: 0, last: 0, paintedAt: 0 };
      motions.set(entity, m);
    }
    return m;
  }

  function paintHero(anim, state, target = buffer) {
    const c = target.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, target.width, target.height);
    c.setTransform(HSS, 0, 0, HSS, HS / 2 * HSS, HS / 2 * HSS);
    hero(c, heroId(), anim);
    if (state) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = state; c.fillRect(-HS / 2, -HS / 2, HS, HS); c.globalCompositeOperation = 'source-over'; }
    return target;
  }
  function placeHero(c, img, x, y, facing, tilt) {
    c.save(); c.translate(x, y + 15); c.rotate(tilt); c.scale(facing * HERO_SCALE, HERO_SCALE);
    c.drawImage(img, -HS / 2, -HS / 2 - 15, HS, HS); c.restore();
  }
  function outline(rgb) {
    const o = outlined.getContext('2d'), d = 1.8 * HSS;
    o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1;
    o.clearRect(0, 0, outlined.width, outlined.height);
    for (const [x, y] of [[-d, 0], [d, 0], [0, -d], [0, d]]) o.drawImage(buffer, x, y);
    o.globalCompositeOperation = 'source-in'; o.fillStyle = `rgba(${rgb},0.55)`; o.fillRect(0, 0, outlined.width, outlined.height);
    o.globalCompositeOperation = 'source-over'; o.drawImage(buffer, 0, 0);
  }
  let paintedEntity = null, paintedKey = '';
  const progress = (start, len) => { const p = (runTime - start) / len; return p >= 0 && p < 1 ? p : -1; };

  drawPlayer = function (c) {
    if (!player) return;
    const p = HERO[heroId()];
    const isAlly = !!player._ref;
    const entity = isAlly ? player._ref : player;
    const m = getMotion(entity);
    const dt = Math.min(0.05, Math.max(0, runTime - m.last));
    if (runTime < m.last) {
      m.mv = 0;
      m.paintedAt = 0;
      if (entity.lastAtkTime !== undefined) entity.lastAtkTime = -9;
      if (entity.lastCastTime !== undefined) entity.lastCastTime = -9;
    }
    m.last = runTime;
    m.mv += Math.max(-dt * 8, Math.min(dt * 8, (player.moving ? 1 : 0) - m.mv)); // ease in and out of running
    const hurt = player.hurtFlash > 0;
    const dashing = !isAlly && dashTimer > 0;
    const isOverdrive = !isAlly && overdriveTimer > 0;
    const atk = progress(entity.lastAtkTime === undefined ? -9 : entity.lastAtkTime, 0.3);
    const cast = progress(entity.lastCastTime === undefined ? -9 : entity.lastCastTime, 0.55);
    const anim = { ph: player.bob, mv: m.mv, t: runTime, atk, cast, hurt: hurt ? Math.min(1, player.hurtFlash / 0.2) : 0, dash: dashing };
    shadow(c, player.x, player.y + 15, 22);
    glow(c, player.x, player.y + 12, isOverdrive ? 40 : 28, isOverdrive ? '245,185,66' : p.rgb, isOverdrive ? 0.38 : 0.16);
    if (cast >= 0) { // rune circle under the feet
      const a = Math.sin(cast * Math.PI);
      c.save(); c.translate(player.x, player.y + 17); c.scale(1, 0.42); c.rotate(cast * 2.5); c.strokeStyle = `rgba(${p.rgb},${a})`;
      [[20 + cast * 16, 2], [13 + cast * 10, 1]].forEach(([r, w]) => { c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); });
      for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); c.beginPath(); c.moveTo(14 + cast * 10, 0); c.lineTo(20 + cast * 16, 0); c.stroke(); }
      c.restore();
    }
    c.save();
    if (player.invuln > 0 && !hurt && !dashing && Math.floor(player.invuln * 16) % 2 === 0) c.globalAlpha = 0.5;
    const tint = hurt && player.hurtFlash > 0.1 ? 'rgba(255,255,255,0.85)' : dashing ? `rgba(${p.rgb},0.5)` : null;
    const paintKey = `${heroId()}|${tint}`, now = performance.now();
    if (entity !== paintedEntity || paintKey !== paintedKey || now - m.paintedAt >= 30) {
      paintedEntity = entity;
      paintedKey = paintKey;
      m.paintedAt = now;
      paintHero(anim, tint);
      outline(p.rgb); // light outline so the hero never disappears into bright floor runes
    }
    placeHero(c, outlined, player.x, player.y, player.facing || 1, player.tilt || 0);
    c.restore();
  };


  // Called by render() between enemies and hero: death effects, then dash afterimages.
  drawDashGhosts = function (c) {
    drawCorpses(c, runTime);
    if (!dashGhosts.length) return;
    const img = paintHero({ ph: 1.2, mv: 1, t: runTime, dash: true }, `rgb(${HERO[heroId()].rgb})`, ghostBuffer);
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const g of dashGhosts) { c.globalAlpha = Math.max(0, g.life / g.maxLife) * 0.35; placeHero(c, img, g.x, g.y, g.facing || 1, g.tilt || 0); }
    c.restore();
  };

  window.NWArt = { hero, ENEMY, HERO };
})();
