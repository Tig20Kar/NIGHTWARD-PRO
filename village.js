/* NIGHTWARD — Ռունական Կենտրոն, Գիշերային Գյուղ և Երկու Առանձին Անտառ */
(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const CH = 512, MAX_CHUNKS = 18, BKT = 512;
  const SS = 1; // 1.5-ի փոխարեն 1՝ 2.25x քիչ VRAM ծախս, վերացնում է սև էկրանները
  const INK = '#15121d';

  // ================= աշխարհի եզակի գոտիները =================
  const ZONES = {
    sanctuary: { id: 'sanctuary', x: 0, y: 0, r: 245, rx: 560, ry: 460 },
    village: { id: 'village', x: 5300, y: 0, rx: 1120, ry: 760 },
    forest1: { id: 'forest1', x: -3800, y: -500, rx: 2160, ry: 1520, tone: 'cyan' },
    forest2: { id: 'forest2', x: -400, y: 3200, rx: 2160, ry: 1520, tone: 'purple' }
  };

  window.NightwardVillageZones = ZONES;

  const hash = (x, y = 0, s = 0) => {
    let h = (Math.floor(x) * 374761393 + Math.floor(y) * 668265263 + Math.floor(s) * 1442695041) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  let seedState = 7;
  const rnd = (a = 0, b = 1) => {
    seedState = (Math.imul(seedState, 48271) % 2147483647 + 2147483647) % 2147483647 || 1;
    return a + (seedState / 2147483647) * (b - a);
  };
  const pick = arr => arr[Math.floor(rnd(0, arr.length - 0.0001))];

  function zoneAt(wx, wy) {
    if (Math.hypot(wx - ZONES.sanctuary.x, (wy - ZONES.sanctuary.y) / 0.82) < 340) return 's';
    if (Math.hypot((wx - ZONES.village.x) / 1080, (wy - ZONES.village.y) / 720) < 1) return 'v';
    if (Math.hypot((wx - ZONES.forest1.x) / 2080, (wy - ZONES.forest1.y) / 1440) < 1) return 'f1';
    if (Math.hypot((wx - ZONES.forest2.x) / 2080, (wy - ZONES.forest2.y) / 1440) < 1) return 'f2';
    return 'w';
  }


  // ================= հիմնական նկարչական գործիքներ =================
  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return [c, c.getContext('2d')];
  }
  function sprite(w, h, ax, ay) {
    const [cv, c] = canvas(w * SS, h * SS);
    c.scale(SS, SS); c.translate(ax, ay); c.lineJoin = c.lineCap = 'round';
    return { cv, c, w, h, ax, ay };
  }
  const put = (c, s, x, y) => c.drawImage(s.cv, x - s.ax, y - s.ay, s.w, s.h);
  function path(c, pts) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }
  function poly(c, pts, fill, ink = INK, lw = 2.2) { path(c, pts); if (fill) { c.fillStyle = fill; c.fill(); } if (ink) { c.strokeStyle = ink; c.lineWidth = lw; c.stroke(); } }
  function ell(c, x, y, rx, ry, fill, ink, lw = 2.2, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (ink) { c.strokeStyle = ink; c.lineWidth = lw; c.stroke(); } }
  function line(c, x1, y1, x2, y2, col, w) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  function beam(c, x1, y1, x2, y2, w, col = '#54402f') { line(c, x1, y1, x2, y2, INK, w + 3); line(c, x1, y1, x2, y2, col, w); line(c, x1, y1 - w * 0.2, x2, y2 - w * 0.2, 'rgba(255,225,185,0.16)', w * 0.25); }
  function shadow(c, x, y, rx, ry, a = 0.55) {
    c.save(); c.translate(x, y); c.scale(1, ry / rx);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, `rgba(5,4,12,${a})`); g.addColorStop(0.7, `rgba(5,4,12,${a * 0.6})`); g.addColorStop(1, 'rgba(5,4,12,0)');
    c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore();
  }
  function stone(c, x, y, rx, ry, fill, rot = 0) {
    const pts = [], n = 8, cs = Math.cos(rot), sn = Math.sin(rot);
    for (let k = 0; k < n; k++) {
      const a = (k + 0.5) / n * TAU, ca = Math.cos(a), sa = Math.sin(a);
      const dx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.55) * rx * rnd(0.86, 1.08);
      const dy = Math.sign(sa) * Math.pow(Math.abs(sa), 0.55) * ry * rnd(0.86, 1.08);
      pts.push([x + dx * cs - dy * sn, y + dx * sn + dy * cs]);
    }
    poly(c, pts, fill, INK, 1.7);
    c.strokeStyle = 'rgba(205,212,235,0.28)'; c.lineWidth = 1.5; c.beginPath();
    c.moveTo(pts[4][0] + 2, pts[4][1] + 2); c.lineTo(pts[5][0] + 1, pts[5][1] + 2); c.lineTo(pts[6][0] - 1, pts[6][1] + 2.5); c.stroke();
  }
  const rune = (c, x, y, s, col, w) => {
    const k = Math.floor(rnd(0, 4));
    line(c, x, y - s, x, y + s, col, w);
    if (k === 0) { line(c, x, y - s, x + s * 0.6, y - s * 0.4, col, w); line(c, x, y, x + s * 0.6, y - s * 0.4, col, w); }
    else if (k === 1) { line(c, x - s * 0.6, y - s * 0.5, x + s * 0.6, y + s * 0.3, col, w); }
    else if (k === 2) { line(c, x, y - s * 0.3, x - s * 0.6, y - s, col, w); line(c, x, y - s * 0.3, x + s * 0.6, y - s, col, w); }
    else { line(c, x, y - s * 0.6, x + s * 0.6, y, col, w); line(c, x + s * 0.6, y, x, y + s * 0.6, col, w); }
  };

  // ================= 3D տներ =================
  const KY = 0.82, KZ = 0.74;
  function houseSprite(o) {
    const { L, D, yaw, wall = 78, rise = 68, roofType = 'plank', plaster = true, chimney = true, seed = 1 } = o;
    seedState = seed * 977 + 13;
    const ov = 20, cs = Math.cos(yaw), sn = Math.sin(yaw);
    const rot = (x, y) => [x * cs - y * sn, x * sn + y * cs];
    const P = (x, y, z) => { const [X, Y] = rot(x, y); return [X, Y * KY - z * KZ]; };
    const R = Math.hypot(L + ov * 2, D + ov * 2) / 2;
    const top = (wall + rise + 60) * KZ + R * KY;
    const s = sprite(R * 2 + 80, top + R * KY + 40, R + 40, top + 10), c = s.c;

    const foot = [[-L / 2 - 8, -D / 2 - 8], [L / 2 + 8, -D / 2 - 8], [L / 2 + 8, D / 2 + 8], [-L / 2 - 8, D / 2 + 8]].map(p => { const q = P(p[0], p[1], 0); return [q[0] + 18, q[1] + 8]; });
    c.save(); c.shadowColor = 'rgba(5,4,12,0.75)'; c.shadowBlur = 26 * SS; poly(c, foot, 'rgba(8,6,14,0.6)', null); c.restore();

    const face = (O, U, V, fn) => {
      const o0 = P(...O), pu = P(O[0] + U[0], O[1] + U[1], O[2] + U[2]), pv = P(O[0] + V[0], O[1] + V[1], O[2] + V[2]);
      c.save(); c.transform(pu[0] - o0[0], pu[1] - o0[1], pv[0] - o0[0], pv[1] - o0[1], o0[0], o0[1]); fn(); c.restore();
    };
    const facing = (nx, ny) => rot(nx, ny)[1];
    const shade = (nx, ny) => { const [X, Y] = rot(nx, ny); return Math.max(0, -X * 0.7 - Y * 0.2 + 0.45); };
    const lights = [];

    function wallFace(O, U, len, gable, n, hasDoor) {
      face(O, U, [0, 0, -1], () => {
        const pts = gable ? [[0, 0], [len, 0], [len, -wall], [len / 2, -wall - rise], [0, -wall]] : [[0, 0], [len, 0], [len, -wall], [0, -wall]];
        const lit = shade(...n);
        path(c, pts); c.fillStyle = plaster ? `rgb(${96 + lit * 70},${92 + lit * 66},${90 + lit * 56})` : `rgb(${52 + lit * 34},${39 + lit * 24},${32 + lit * 18})`; c.fill();
        c.save(); c.clip();
        for (let k = 0; k < 90; k++) { c.fillStyle = k % 2 ? 'rgba(25,18,28,0.12)' : 'rgba(255,240,220,0.08)'; c.beginPath(); c.ellipse(rnd(0, len), rnd(-wall - rise, 0), rnd(2, 9), rnd(1, 4), 0, 0, TAU); c.fill(); }
        if (!plaster) for (let x = 0; x < len; x += 17) { line(c, x, 0, x + rnd(-2, 2), -wall - rise, INK, 1.6); line(c, x + 4, -rnd(8, 40), x + 4, -rnd(45, 90), 'rgba(0,0,0,0.3)', 1); }
        const g = c.createLinearGradient(0, -wall, 0, -wall + 36); g.addColorStop(0, 'rgba(8,5,14,0.6)'); g.addColorStop(1, 'rgba(8,5,14,0)');
        c.fillStyle = g; c.fillRect(0, -wall, len, 36);
        c.restore();
        poly(c, pts, null, INK, 2.6);
        for (let x = 0; x < len;) { const w = Math.min(rnd(16, 30), len - x); stone(c, x + w / 2, -8, w / 2, 8, pick(['#62626c', '#565661', '#6d6b73'])); x += w; }
        if (plaster) {
          [4, len - 4].forEach(x => beam(c, x, -16, x, -wall + 3, 8));
          beam(c, 2, -wall, len - 2, -wall, 8); beam(c, 2, -17, len - 2, -17, 6);
          if (gable) { beam(c, len / 2, -wall, len / 2, -wall - rise + 8, 6); beam(c, len * 0.22, -wall - 3, len / 2, -wall - rise * 0.62, 5); beam(c, len * 0.78, -wall - 3, len / 2, -wall - rise * 0.62, 5); }
          beam(c, 8, -wall + 8, len * 0.17, -18, 4);
          beam(c, len - 8, -wall + 8, len * 0.83, -18, 4);
        }
        const doorX = hasDoor ? len * 0.5 : -999;
        if (hasDoor) {
          poly(c, [[doorX - 24, -1], [doorX - 24, -58], [doorX + 24, -58], [doorX + 24, -1]], '#4b3424', INK, 3);
          for (let x = doorX - 14; x < doorX + 20; x += 10) line(c, x, -56, x, -3, INK, 1.4);
          beam(c, doorX - 29, -61, doorX + 29, -61, 7); beam(c, doorX - 27, -2, doorX - 27, -58, 5); beam(c, doorX + 27, -2, doorX + 27, -58, 5);
          line(c, doorX - 22, -44, doorX - 4, -44, '#1d1a22', 4); line(c, doorX - 22, -16, doorX - 4, -16, '#1d1a22', 4);
          ell(c, doorX + 13, -29, 3, 3, '#b8924a', INK, 1);
          stone(c, doorX, 5, 30, 6, '#70707c'); stone(c, doorX + 2, 14, 36, 5, '#5c5c68');
        }
        const spots = hasDoor ? [len * 0.19, len * 0.81] : len > 170 ? [len * 0.27, len * 0.73] : [len * 0.5];
        spots.forEach(x => {
          const warm = rnd() < 0.55, y = -52;
          poly(c, [[x - 13, y], [x + 13, y], [x + 13, y + 26], [x - 13, y + 26]], warm ? '#e9a24a' : '#1b2030', INK, 2);
          if (warm) {
            ell(c, x, y + 17, 7, 9, '#ffe2a0');
            const u = [O[0] + U[0] * x, O[1] + U[1] * x, -y - 13]; lights.push(P(...u));
          } else line(c, x - 8, y + 19, x + 5, y + 5, 'rgba(165,190,235,0.35)', 3);
          line(c, x, y, x, y + 26, '#2a1d17', 3); line(c, x - 13, y + 13, x + 13, y + 13, '#2a1d17', 3);
          beam(c, x - 17, y - 2, x + 17, y - 2, 5); beam(c, x - 17, y + 28, x + 17, y + 28, 6);
          beam(c, x - 15, y + 1, x - 15, y + 26, 3); beam(c, x + 15, y + 1, x + 15, y + 26, 3);
        });
      });
    }

    const slant = Math.hypot(D / 2 + ov, rise * (1 + ov / (D / 2)));
    const eaveZ = wall - ov * rise / (D / 2), ridgeZ = wall + rise;
    function roofFace(side) {
      const O = [-L / 2 - ov, 0, ridgeZ], U = [1, 0, 0], V = [0, side * (D / 2 + ov) / slant, (eaveZ - ridgeZ) / slant], len = L + ov * 2;
      face(O, U, V, () => {
        const lit = shade(0, side);
        const col = (m, moss) => moss ? `rgb(${58 * m},${74 * m},${50 * m})` : `rgb(${(70 + lit * 40) * m},${(54 + lit * 34) * m},${(50 + lit * 32) * m})`;
        const edge = [[0, 0], [len, 0]];
        for (let x = len; x >= 0; x -= 14) edge.push([x, slant + rnd(-7, 5)]);
        path(c, edge); c.fillStyle = col(0.5); c.fill(); c.save(); c.clip();
        if (roofType === 'plank') {
          for (let y = 0; y < slant + 10; y += 21)
            for (let x = -rnd(0, 20); x < len;) {
              const w = rnd(13, 26), m = rnd(0.78, 1.22), drop = rnd(0, 6);
              poly(c, [[x, y - 3], [x + w, y - 3], [x + w - rnd(0, 2), y + 21 + drop], [x + rnd(0, 2), y + 21 + drop + rnd(-3, 3)]], col(m), INK, 1.7);
              line(c, x + 3, y, x + 3, y + 16, 'rgba(255,225,200,0.13)', 1.6);
              line(c, x + w * 0.6, y + rnd(2, 8), x + w * 0.6, y + rnd(11, 18), 'rgba(10,6,12,0.4)', 1.1);
              if (rnd() < 0.3) ell(c, x + w / 2, y + 3, 1.3, 1.3, INK);
              x += w;
            }
        } else {
          for (let y = -6; y < slant + 10; y += 17) {
            const pts = [[-4, y - 8], [len + 4, y - 8]];
            for (let x = len + 4; x >= -4; x -= 7) pts.push([x, y + 17 + rnd(-6, 7)]);
            poly(c, pts, col(rnd(0.82, 1.12)), INK, 1.5);
            for (let x = 0; x < len; x += 6) line(c, x + rnd(-2, 2), y + rnd(-2, 4), x + rnd(-4, 4), y + rnd(9, 17), rnd() < 0.5 ? 'rgba(205,180,140,0.2)' : 'rgba(10,6,10,0.32)', 1.3);
          }
        }
        for (let k = 0; k < 5; k++) {
          const mx = rnd(10, len - 10), my = rnd(10, slant - 6);
          for (let m = 0; m < 22; m++) ell(c, mx + rnd(-20, 20), my + rnd(-9, 9), rnd(2, 6), rnd(1.5, 4), rnd() < 0.5 ? 'rgba(84,104,66,0.6)' : 'rgba(112,130,78,0.4)');
        }
        if (rnd() < 0.55) {
          const hx = rnd(30, len - 60), hyy = rnd(20, slant - 40);
          poly(c, [[hx, hyy], [hx + 14, hyy - 5], [hx + 29, hyy + 4], [hx + 25, hyy + 22], [hx + 12, hyy + 16], [hx + 3, hyy + 25]], '#0b0810', INK, 2);
          beam(c, hx + 4, hyy + 9, hx + 28, hyy + 8, 3);
        }
        const g = c.createLinearGradient(0, 0, 0, slant); g.addColorStop(0, 'rgba(190,200,255,0.12)'); g.addColorStop(1, 'rgba(5,3,12,0.34)');
        c.fillStyle = g; c.fillRect(0, 0, len, slant + 10);
        c.restore();
        path(c, edge); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
        beam(c, 3, 0, 3, slant - 4, 9, '#5d4634'); beam(c, len - 3, 0, len - 3, slant - 4, 9, '#5d4634');
      });
    }

    const slopes = [-1, 1].sort((a, b) => facing(0, a) - facing(0, b));
    const walls = [
      { O: [-L / 2, D / 2, 0], U: [1, 0, 0], len: L, gable: false, n: [0, 1] },
      { O: [L / 2, -D / 2, 0], U: [-1, 0, 0], len: L, gable: false, n: [0, -1] },
      { O: [L / 2, D / 2, 0], U: [0, -1, 0], len: D, gable: true, n: [1, 0] },
      { O: [-L / 2, -D / 2, 0], U: [0, 1, 0], len: D, gable: true, n: [-1, 0] }
    ].filter(w => facing(...w.n) > 0.08).sort((a, b) => facing(...a.n) - facing(...b.n));
    roofFace(slopes[0]);
    walls.forEach((w, i) => wallFace(w.O, w.U, w.len, w.gable, w.n, i === walls.length - 1));
    roofFace(slopes[1]);

    const A = P(-L / 2 - ov - 4, 0, ridgeZ + 3), B = P(L / 2 + ov + 4, 0, ridgeZ + 3);
    beam(c, A[0], A[1], B[0], B[1], 11, '#634a37');
    walls.filter(w => w.gable).forEach(w => {
      const x = w.n[0] * (L / 2 + ov), apex = P(x, 0, ridgeZ);
      [-1, 1].forEach(sd => { const e = P(x, sd * (D / 2 + ov), eaveZ); beam(c, apex[0], apex[1], e[0], e[1], 9, '#5d4634'); });
    });

    let smoke = null;
    if (chimney) {
      const cx = L * 0.22, cy = slopes[1] * -D * 0.14, z0 = ridgeZ - 26, z1 = ridgeZ + 34, a = 14;
      const sides = [[[cx - a, cy + a], [1, 0], [0, 1]], [[cx + a, cy - a], [-1, 0], [0, -1]], [[cx + a, cy + a], [0, -1], [1, 0]], [[cx - a, cy - a], [0, 1], [-1, 0]]];
      sides.filter(q => facing(...q[2]) > 0.05).forEach(([o0, u, n]) => face([o0[0], o0[1], z0], [u[0], u[1], 0], [0, 0, -1], () => {
        const lit = shade(...n);
        poly(c, [[0, 0], [a * 2, 0], [a * 2, -(z1 - z0)], [0, -(z1 - z0)]], `rgb(${78 + lit * 70},${80 + lit * 70},${92 + lit * 70})`);
        for (let y = -10, r = 0; y > -(z1 - z0); y -= 11, r++) { line(c, 0, y, a * 2, y, INK, 1.4); line(c, r % 2 ? a : a * 0.55, y, r % 2 ? a : a * 0.55, y + 11, INK, 1.4); }
      }));
      const q = [[-a - 4, -a - 4], [a + 4, -a - 4], [a + 4, a + 4], [-a - 4, a + 4]].map(p => P(cx + p[0], cy + p[1], z1));
      poly(c, q, '#8b8e9e');
      poly(c, [[-7, -7], [7, -7], [7, 7], [-7, 7]].map(p => P(cx + p[0], cy + p[1], z1)), '#0c0a12');
      smoke = P(cx, cy, z1 + 6);
    }
    s.lights = lights; s.smoke = smoke; s.kind = 'house';
    s.box = { hw: L / 2 + 6, hd: D / 2 + 6, yaw };
    const ys = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => rot(i * L / 2, j * D / 2)[1] * KY);
    s.sort = Math.max(...ys) * 0.55;
    return s;
  }

  // ================= ծառեր =================
  const LEAF = {
    teal: ['#163632', '#1f4c45', '#2b6456', '#3a7e66', '#51996f'],
    blue: ['#18203a', '#232f50', '#2f4266', '#3c567c', '#4f7092'],
    moss: ['#17291f', '#213a2a', '#2d4d36', '#3d6343', '#557c4f'],
    violet: ['#1d1430', '#2c1e48', '#3e2a63', '#543a82', '#7456a8']
  };
  function clump(c, x, y, r, col) {
    const n = Math.max(8, Math.round(r / 3.2));
    c.beginPath();
    for (let k = 0; k <= n; k++) {
      const a = k / n * TAU, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.82;
      if (!k) { c.moveTo(px, py); continue; }
      const m = (k - 0.5) / n * TAU;
      c.quadraticCurveTo(x + Math.cos(m) * r * 1.24, y + Math.sin(m) * r * 1.03, px, py);
    }
    c.fillStyle = col; c.fill();
  }
  function canopy(r, tone, seed) {
    seedState = seed * 331 + 5;
    const col = LEAF[tone], s = sprite(r * 3, r * 2.5, r * 1.5, r * 1.3), c = s.c;
    const blobs = [[0, 0, r * 0.74]];
    for (let k = 0; k < 11; k++) { const a = k / 11 * TAU + rnd(-0.2, 0.2); blobs.push([Math.cos(a) * r * 0.74, Math.sin(a) * r * 0.54, r * rnd(0.3, 0.43)]); }
    blobs.forEach(([x, y, br]) => clump(c, x, y, br + 4, INK));
    blobs.forEach(([x, y, br]) => clump(c, x, y, br, col[0]));
    blobs.sort((a, b) => a[1] - b[1]).forEach(([x, y, br]) => {
      clump(c, x - br * 0.06, y - br * 0.1, br * 0.86, col[1]);
      clump(c, x - br * 0.18, y - br * 0.25, br * 0.58, col[2]);
      clump(c, x - br * 0.28, y - br * 0.38, br * 0.3, col[3]);
    });
    for (let k = 0; k < r * 5.5; k++) {
      const a = rnd(0, TAU), d = Math.sqrt(rnd()) * r * 0.96, x = Math.cos(a) * d, y = Math.sin(a) * d * 0.76;
      const lit = -x * 0.5 - y > 0;
      c.strokeStyle = lit ? col[rnd() < 0.4 ? 4 : 3] : col[0]; c.lineWidth = 1.7;
      c.beginPath(); c.arc(x, y, rnd(2.5, 6), Math.PI * 1.05, Math.PI * 1.85); c.stroke();
    }
    return s;
  }
  function limb(c, x0, y0, cx, cy, x1, y1, w0, w1, col, lite) {
    const n = 18, L = [], Rr = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t, x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1;
      const dx = 2 * u * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * u * (cy - y0) + 2 * t * (y1 - cy), l = Math.hypot(dx, dy) || 1;
      const w = (w0 + (w1 - w0) * t) / 2;
      L.push([x - dy / l * w, y + dx / l * w]); Rr.push([x + dy / l * w, y - dx / l * w]);
    }
    poly(c, L.concat(Rr.reverse()), col, INK, 2.4);
    c.strokeStyle = lite; c.lineWidth = Math.max(1, w0 * 0.1); c.beginPath(); c.moveTo(x0 - w0 * 0.16, y0 - 2); c.quadraticCurveTo(cx - w0 * 0.14, cy - 2, x1, y1); c.stroke();
  }
  function oakSprite(k, tone, seed) {
    seedState = seed * 71 + 3;
    const tw = 46 * k, th = 120 * k, s = sprite(330 * k, th + 110 * k, 165 * k, th + 30 * k), c = s.c;
    shadow(c, 14 * k, 8, 120 * k, 46 * k, 0.6);
    for (let i = 0; i < 7; i++) {
      const a = -0.25 + i / 6 * (Math.PI + 0.5) + rnd(-0.15, 0.15), len = rnd(75, 135) * k;
      limb(c, Math.cos(a) * tw * 0.3, -14 * k, Math.cos(a) * len * 0.45, rnd(-6, 24) * k, Math.cos(a) * len, Math.sin(a) * len * 0.38 + 4, rnd(19, 28) * k, 2, '#3f2b38', '#705064');
    }
    limb(c, 0, -4, -8 * k, -th * 0.5, 2 * k, -th, tw * 1.15, tw * 0.62, '#443040', '#76566a');
    for (let i = 0; i < 9; i++) { const x = rnd(-tw * 0.35, tw * 0.35), y = rnd(-th * 0.8, -8); line(c, x, y, x + rnd(-4, 4), y - rnd(14, 34) * k, '#221721', 2.2); }
    [[-1, 74], [1, 70], [0, 45]].forEach(([d, l]) => limb(c, 0, -th * 0.7, d * 20 * k, -th * 0.95, d * l * k, -th - 24 * k, 24 * k, 7 * k, '#3f2b38', '#6b4c60'));
    s.crown = canopy(116 * k, tone, seed + 9); s.crownY = -th - 36 * k; s.r = 24 * k; s.kind = 'tree'; s.sort = 0;
    return s;
  }
  function bushSprite(r, tone, seed) { const s = canopy(r, tone, seed); s.kind = 'bush'; s.sort = 0; return s; }
  function deadSprite(k, seed, thorns) {
    seedState = seed * 19 + 11;
    const s = sprite(320 * k, 260 * k, 160 * k, 190 * k), c = s.c;
    shadow(c, 0, 6, 80 * k, 26 * k, 0.45);
    const grow = (x, y, a, len, w, d) => {
      const x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len;
      limb(c, x, y, (x + x1) / 2 + rnd(-14, 14) * k, (y + y1) / 2 + rnd(-14, 14) * k, x1, y1, w, w * 0.55, '#33252e', '#64505c');
      if (thorns) for (let i = 1; i < 4; i++) { const px = x + (x1 - x) * i / 4, py = y + (y1 - y) * i / 4, na = a + (i % 2 ? 1.5 : -1.5); poly(c, [[px - 3, py], [px + Math.cos(na) * 11, py + Math.sin(na) * 11], [px + 3, py]], '#2a1e27', INK, 1); }
      if (d > 0) { grow(x1, y1, a - rnd(0.35, 0.9), len * 0.72, w * 0.55, d - 1); grow(x1, y1, a + rnd(0.3, 0.9), len * 0.66, w * 0.55, d - 1); }
    };
    if (thorns) for (let i = 0; i < 4; i++) grow(rnd(-20, 20), rnd(-6, 6), Math.PI + i * 1.04 + rnd(-0.3, 0.3), 62 * k, 13 * k, 2);
    else {
      limb(c, 0, 0, 8 * k, -40 * k, 0, -72 * k, 34 * k, 20 * k, '#33252e', '#64505c');
      [-2.6, -1.8, -1.2, -0.5].forEach(a => grow(0, -68 * k, a, rnd(40, 62) * k, 15 * k, 2));
      for (let i = 0; i < 4; i++) limb(c, 0, -10, rnd(-40, 40) * k, 0, (i - 1.5) * 46 * k, rnd(2, 20) * k, 18 * k, 2, '#33252e', '#64505c');
    }
    s.r = thorns ? 0 : 16 * k; s.kind = 'dead'; s.sort = 0;
    return s;
  }

  // ================= առարկաներ =================
  function wellSprite(roof) {
    seedState = 41;
    const s = sprite(230, 210, 115, 140), c = s.c;
    shadow(c, 14, 14, 108, 56, 0.6);
    for (let k = 0; k < 18; k++) { const a = k / 18 * TAU; stone(c, Math.cos(a) * 88, Math.sin(a) * 50 + 6, 17, 10, pick(['#5f6374', '#545868', '#6a6d7e']), a + Math.PI / 2); }
    poly(c, [[-68, -26], [-68, 4], ...Array.from({ length: 11 }, (_, k) => { const a = Math.PI - k / 10 * Math.PI; return [Math.cos(a) * 68, Math.sin(a) * 40 + 4]; }), [68, -26]], '#4d5160');
    for (let row = 0; row < 2; row++) for (let k = 0; k < 8; k++) { const a = (k + 0.5 + row * 0.5) / 8.5 * Math.PI; stone(c, Math.cos(a) * 66, Math.sin(a) * 39 - 17 + row * 16, 4 + Math.sin(a) * 11, 8, pick(['#73778a', '#656a7c', '#7d8092'])); }
    ell(c, 0, -26, 70, 40, '#6a6f82', INK, 2.6);
    for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; stone(c, Math.cos(a) * 59, Math.sin(a) * 33 - 26, 11, 7, pick(['#8a8fa2', '#7a7f92']), Math.atan2(Math.cos(a) * 33, -Math.sin(a) * 59)); }
    ell(c, 0, -26, 47, 26, '#05060c', INK, 2.6);
    ell(c, 0, -18, 37, 15, '#0d1c2e');
    [-78, 78].forEach(x => { beam(c, x, 4, x, -82, 12); });
    beam(c, -90, -70, 98, -70, 10, '#6b5038'); beam(c, 98, -70, 98, -54, 4); beam(c, 98, -54, 110, -54, 4);
    for (let x = -12; x <= 12; x += 4) line(c, x, -77, x + 3, -63, '#b39a6c', 2.6);
    if (roof) { poly(c, [[-100, -78], [0, -134], [100, -78]], '#4a3430'); for (let y = -122; y < -80; y += 12) line(c, -(y + 134) * 1.7, y, (y + 134) * 1.7, y, INK, 1.8); beam(c, -100, -78, 0, -134, 8); beam(c, 0, -134, 100, -78, 8); }
    s.r = 80; s.kind = 'well'; s.sort = 26;
    return s;
  }
  function bellParts() {
    seedState = 52;
    const frame = sprite(280, 250, 140, 200), f = frame.c;
    shadow(f, 16, 20, 112, 44, 0.6);
    beam(f, -92, -148, -66, -10, 13); beam(f, -92, -148, -118, 14, 13); beam(f, 92, -108, 68, 30, 13); beam(f, 92, -108, 118, 46, 13);
    beam(f, -108, -54, -76, -46, 8); beam(f, 80, -2, 108, 8, 8);
    beam(f, -112, -168, 112, -106, 22, '#6b5038');
    [-20, 14].forEach(x => beam(f, x, -152, x, -120, 6, '#4a4650'));
    const bell = sprite(160, 160, 80, 14), b = bell.c;
    beam(b, 0, -8, 0, 22, 10, '#4a4650');
    const shape = () => { b.beginPath(); b.moveTo(-24, 24); b.bezierCurveTo(-52, 32, -40, 92, -66, 114); b.quadraticCurveTo(0, 142, 66, 114); b.bezierCurveTo(40, 92, 52, 32, 24, 24); b.quadraticCurveTo(0, 12, -24, 24); };
    shape(); const g = b.createLinearGradient(-60, 0, 60, 0);
    g.addColorStop(0, '#a98a68'); g.addColorStop(0.28, '#c2a47a'); g.addColorStop(0.6, '#7b5f49'); g.addColorStop(1, '#3d2e2c');
    b.fillStyle = g; b.fill(); b.save(); b.clip();
    for (let k = 0; k < 80; k++) ell(b, rnd(-55, 60), rnd(30, 125), rnd(2, 10), rnd(1, 6), rnd() < 0.6 ? 'rgba(150,78,40,0.45)' : 'rgba(80,120,105,0.35)');
    [50, 96, 104].forEach(y => { b.strokeStyle = INK; b.lineWidth = 2; b.beginPath(); b.moveTo(-70, y); b.quadraticCurveTo(0, y + 18, 70, y); b.stroke(); b.strokeStyle = 'rgba(255,230,190,0.3)'; b.beginPath(); b.moveTo(-70, y + 3); b.quadraticCurveTo(0, y + 21, 70, y + 3); b.stroke(); });
    b.restore(); shape(); b.strokeStyle = INK; b.lineWidth = 3; b.stroke();
    b.strokeStyle = 'rgba(255,240,210,0.45)'; b.lineWidth = 5; b.beginPath(); b.moveTo(-24, 40); b.quadraticCurveTo(-30, 70, -40, 98); b.stroke();
    frame.bell = bell; frame.r = 64; frame.kind = 'bell'; frame.sort = 14;
    return frame;
  }
  function barrelsSprite(n) {
    seedState = n * 13;
    const s = sprite(150, 130, 75, 90), c = s.c;
    const one = (x, y) => {
      shadow(c, x + 8, y + 4, 34, 17, 0.6);
      c.beginPath(); c.moveTo(x - 19, y - 40); c.quadraticCurveTo(x - 28, y - 18, x - 19, y); c.quadraticCurveTo(x, y + 13, x + 19, y); c.quadraticCurveTo(x + 28, y - 18, x + 19, y - 40); c.closePath();
      const g = c.createLinearGradient(x - 25, 0, x + 25, 0); g.addColorStop(0, '#7c5b40'); g.addColorStop(1, '#2f211c'); c.fillStyle = g; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
      [-13, -4, 6, 15].forEach(d => line(c, x + d, y - 36, x + d * 1.15, y + 5, 'rgba(10,6,10,0.55)', 1.4));
      [-30, -9].forEach(d => { c.strokeStyle = '#23232d'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(x - 23, y + d); c.quadraticCurveTo(x, y + d + 11, x + 23, y + d); c.stroke(); });
      ell(c, x, y - 40, 19, 10, '#8a6848', INK, 2.5); ell(c, x, y - 40, 13, 6.5, null, '#3b291f', 1.5); line(c, x - 4, y - 46, x - 4, y - 34, '#3b291f', 1.2);
    };
    one(-12, -12); if (n > 1) one(24, 6); if (n > 2) one(-22, 26);
    s.r = 34; s.kind = 'prop'; s.sort = 8;
    return s;
  }
  function cartSprite(flip) {
    seedState = 77;
    const s = sprite(230, 160, 115, 100), c = s.c;
    c.scale(flip ? -1 : 1, 1);
    shadow(c, 8, 8, 100, 46, 0.55);
    beam(c, 30, -8, 100, 30, 7); beam(c, 52, -32, 108, -2, 7);
    poly(c, [[-72, -62], [10, -88], [66, -28], [-14, 2]], '#2c2024');
    for (let k = 1; k < 6; k++) line(c, -72 + k * 14, -62 - k * 4.4, -14 + k * 13.5, 2 - k * 5, INK, 1.6);
    [[-72, -62, 10, -88], [10, -88, 66, -28], [-72, -62, -14, 2], [-14, 2, 66, -28]].forEach(q => beam(c, ...q, 10, '#6b5038'));
    poly(c, [[-14, 6], [66, -24], [66, -6], [-14, 24]], '#4a3428');
    ell(c, -40, 4, 27, 33, '#2e211c', INK, 3, -0.35); ell(c, -40, 4, 19, 24, '#17101a', INK, 2, -0.35);
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; line(c, -40, 4, -40 + Math.cos(a) * 20, 4 + Math.sin(a) * 24, '#6b5038', 4); }
    ell(c, -40, 4, 6, 7, '#8a6848', INK, 2);
    s.r = 56; s.kind = 'prop'; s.sort = 8;
    return s;
  }
  function fenceSprite(dx, dy) {
    seedState = Math.round(dx + dy * 3) + 9;
    const s = sprite(Math.abs(dx) + 60, Math.abs(dy) + 90, Math.abs(dx) / 2 + 30, Math.abs(dy) / 2 + 60), c = s.c;
    shadow(c, 4, 6, Math.abs(dx) / 2 + 16, 14, 0.35);
    [-20, -36].forEach(h => beam(c, -dx / 2, -dy / 2 + h, dx / 2, dy / 2 + h + rnd(-4, 4), 6));
    for (let k = 0; k <= 4; k++) { const x = -dx / 2 + dx * k / 4, y = -dy / 2 + dy * k / 4; beam(c, x, y, x + rnd(-3, 3), y - rnd(40, 48), 9, '#5c4533'); }
    s.kind = 'fence'; s.sort = Math.abs(dy) / 4;
    return s;
  }
  function obelisk(seed, glow, hgt, glowCol = 'cool') {
    seedState = seed * 29 + 1;
    const isPurple = glowCol === 'purple';
    const halo = isPurple ? 'rgba(170,115,250,0.38)' : 'rgba(70,235,230,0.35)';
    const core = isPurple ? '#f0d8ff' : '#c8fffa';
    const s = sprite(110, hgt + 70, 55, hgt + 30), c = s.c;
    shadow(c, 12, 6, 52, 22, 0.6);
    poly(c, [[-31, -6], [0, -18], [31, -6], [31, 8], [0, 20], [-31, 8]], '#565d68');
    poly(c, [[-31, -6], [0, -18], [31, -6], [0, 6]], '#77808a');
    const lean = rnd(-6, 6);
    poly(c, [[-21, 0], [-16 + lean, -hgt + 14], [-2 + lean, -hgt - 6], [3, 6]], '#8a929c');
    poly(c, [[3, 6], [-2 + lean, -hgt - 6], [19 + lean, -hgt + 12], [23, -2]], '#565d6c');
    for (let k = 0; k < 40; k++) ell(c, rnd(-16, 18), rnd(-hgt + 14, -2), rnd(1, 4), rnd(1, 3), rnd() < 0.5 ? 'rgba(20,18,32,0.25)' : 'rgba(225,235,245,0.14)');
    line(c, -8, -hgt * 0.75, -3, -hgt * 0.62, INK, 1.4); line(c, -3, -hgt * 0.62, -9, -hgt * 0.5, INK, 1.4);
    if (glow) for (let k = 0; k < 16; k++) ell(c, rnd(-19, 20), rnd(-12, 4), rnd(3, 7), rnd(2, 4), isPurple ? (rnd() < 0.5 ? '#4c3f63' : '#654f7a') : (rnd() < 0.5 ? '#4d6b3e' : '#678448'));
    const marks = sprite(60, hgt, 30, hgt - 10), m = marks.c;
    for (let k = 0; k < 3; k++) {
      const st = seedState;
      if (glow) { rune(m, -8 + lean * 0.5, -hgt * (0.68 - k * 0.19), 8, halo, 7); seedState = st; }
      rune(m, -8 + lean * 0.5, -hgt * (0.68 - k * 0.19), 8, glow ? core : '#3a3f4e', 2.2);
    }
    put(c, marks, 0, 0);
    s.glowMarks = glow ? marks : null; s.glowY = -hgt * 0.5; s.glowCol = glowCol;
    s.r = 24; s.kind = 'prop'; s.sort = 4;
    return s;
  }
  function archSprite() {
    seedState = 63;
    const s = sprite(230, 260, 115, 205), c = s.c;
    shadow(c, 14, 12, 104, 36, 0.6);
    [-58, 58].forEach((x, i) => {
      const by = i ? 22 : 0;
      stone(c, x, by, 27, 14, '#5c6470');
      for (let k = 0; k < 4; k++) stone(c, x, by - 22 - k * 26, 18, 14, pick(['#7d8792', '#6c7582', '#8a939c']));
      stone(c, x, by - 126, 25, 8, '#8d969f');
    });
    for (let k = 0; k <= 7; k++) { const a = Math.PI + k / 7 * Math.PI; stone(c, Math.cos(a) * 58, Math.sin(a) * 56 - 130 + 22 * k / 7, 18, 14, pick(['#7d8792', '#6c7582']), a + Math.PI / 2); }
    for (let k = 0; k < 60; k++) { const a = rnd(Math.PI, TAU); ell(c, Math.cos(a) * rnd(54, 68), Math.sin(a) * rnd(52, 66) - 130 + rnd(0, 22), rnd(2, 6), rnd(2, 4), rnd() < 0.5 ? '#4d6b3e' : '#63824a'); }
    s.r = 0; s.posts = [[-58, 0], [58, 22]]; s.kind = 'arch'; s.sort = 16;
    return s;
  }
  function stumpSprite() {
    seedState = 91;
    const s = sprite(190, 150, 95, 105), c = s.c;
    shadow(c, 10, 8, 80, 34, 0.55);
    for (let i = 0; i < 6; i++) { const a = -0.2 + i / 5 * (Math.PI + 0.4); limb(c, Math.cos(a) * 12, -16, Math.cos(a) * 34, 8, Math.cos(a) * rnd(55, 85), Math.sin(a) * 30 + 4, 20, 2, '#43303a', '#735463'); }
    poly(c, [[-32, -2], [-27, -50], [-16, -44], [-8, -62], [4, -46], [20, -58], [28, -42], [33, -2], [0, 10]], '#4a3540');
    ell(c, 0, -44, 25, 11, '#8b6a52', INK, 2); ell(c, 0, -44, 15, 6, '#0f0912', INK, 1.5);
    for (let x = -22; x < 26; x += 9) line(c, x, -36, x + rnd(-3, 3), -4, '#22171f', 2);
    s.r = 32; s.kind = 'prop'; s.sort = 6;
    return s;
  }
  function pillarSprite() {
    seedState = 17;
    const s = sprite(210, 110, 105, 70), c = s.c;
    shadow(c, 8, 14, 96, 28, 0.55);
    [[-62, 12], [-14, -2], [36, -18]].forEach(([x, y]) => {
      poly(c, [[x - 27, y - 12], [x + 21, y - 27], [x + 29, y - 9], [x - 19, y + 8]], '#848d98');
      poly(c, [[x - 19, y + 8], [x + 29, y - 9], [x + 29, y + 8], [x - 19, y + 26]], '#59606e');
      poly(c, [[x - 27, y - 12], [x - 19, y + 8], [x - 19, y + 26], [x - 27, y + 6]], '#6a7280');
      rune(c, x + 2, y - 9, 6, '#6fe6e0', 2);
    });
    stone(c, 80, -34, 14, 22, '#737c89');
    s.r = 40; s.kind = 'prop'; s.sort = 4;
    return s;
  }
  function mushroomSprite(col, lite, seed) {
    seedState = seed * 7 + 2;
    const s = sprite(100, 90, 50, 62), c = s.c;
    [[-20, 8, 0.7], [20, 12, 0.6], [0, 0, 1.15]].forEach(([x, y, k]) => {
      shadow(c, x + 4, y + 2, 16 * k, 7 * k, 0.5);
      poly(c, [[x - 5 * k, y], [x - 3 * k, y - 22 * k], [x + 4 * k, y - 22 * k], [x + 6 * k, y]], '#d9d4e8', INK, 1.8);
      c.beginPath(); c.moveTo(x - 17 * k, y - 19 * k); c.bezierCurveTo(x - 16 * k, y - 46 * k, x + 16 * k, y - 46 * k, x + 17 * k, y - 19 * k); c.quadraticCurveTo(x, y - 12 * k, x - 17 * k, y - 19 * k);
      c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
      [[-7, -30], [5, -34], [8, -23], [-2, -21]].forEach(([dx, dy]) => ell(c, x + dx * k, y + dy * k, 2.6 * k, 2 * k, lite));
    });
    s.kind = 'shroom'; s.sort = -10;
    return s;
  }
  function lanternPost(mode) {
    const tone = mode === true ? 'cool' : mode === false ? 'warm' : (mode || 'warm');
    const glass = tone === 'cool' ? '#8ff5ee' : tone === 'purple' ? '#cfa0ff' : '#ffc466';
    const core = tone === 'cool' ? '#eaffff' : tone === 'purple' ? '#f6e8ff' : '#fff0c0';
    const s = sprite(80, 140, 30, 122), c = s.c;
    shadow(c, 6, 3, 20, 8, 0.55);
    beam(c, 0, 0, 0, -100, 8, '#4a3a32'); beam(c, 0, -98, 27, -98, 5, '#4a3a32'); line(c, 0, -80, 18, -97, INK, 3);
    const lamp = sprite(40, 46, 20, 4), l = lamp.c;
    line(l, 0, -2, 0, 6, INK, 2);
    poly(l, [[-11, 10], [0, 3], [11, 10]], '#35323c');
    poly(l, [[-9, 10], [9, 10], [7, 30], [-7, 30]], glass);
    ell(l, 0, 20, 4, 7, core);
    line(l, 0, 10, 0, 30, INK, 1.6);
    poly(l, [[-9, 30], [9, 30], [6, 35], [-6, 35]], '#35323c');
    s.lamp = lamp; s.tone = tone; s.r = 8; s.kind = 'lantern'; s.sort = 0;
    return s;
  }

  // ================= կառուցում մեկ անգամ =================
  let S = null, ALL_OBJECTS = null, buckets = null;
  const V = (px, py) => [(px - 935) * 0.87, (py - 615) * 0.87];
  const F = (px, py) => [(px - 1000) * 1.74, (py - 585) * 1.74]; // 0.87 * 2 = 1.74

  function build() {
    if (S) return;
    const house = (L, D, deg, extra = {}) => houseSprite({ L, D, yaw: deg * Math.PI / 180, ...extra });
    S = {
      h: [
        house(200, 138, -38, { seed: 1, roofType: 'thatch' }),
        house(190, 162, 84, { seed: 2 }),
        house(204, 140, 38, { seed: 3, roofType: 'thatch' }),
        house(190, 132, 32, { seed: 4 }),
        house(200, 130, -4, { seed: 5, plaster: false }),
        house(190, 132, -34, { seed: 6 }),
        house(130, 105, 8, { seed: 7, chimney: false, wall: 66, rise: 48 }),
        house(160, 115, -24, { seed: 8, plaster: false, chimney: false, wall: 70, rise: 54 })
      ],
      well: wellSprite(false), bell: bellParts(),
      barrels: [barrelsSprite(1), barrelsSprite(2), barrelsSprite(3)],
      cart: [cartSprite(false), cartSprite(true)],
      fence: [fenceSprite(120, -36), fenceSprite(130, 18)],
      oldStone: [obelisk(1, false, 82), obelisk(2, false, 100)],
      rstone: [obelisk(3, true, 80, 'cool'), obelisk(4, true, 112, 'cool'), obelisk(5, true, 140, 'cool')],
      rstoneP: [obelisk(6, true, 84, 'purple'), obelisk(7, true, 116, 'purple'), obelisk(8, true, 142, 'purple')],
      oaks: [oakSprite(1, 'teal', 1), oakSprite(1, 'blue', 2), oakSprite(1.32, 'teal', 3)],
      oaksP: [oakSprite(1.04, 'violet', 6), oakSprite(0.95, 'moss', 7), oakSprite(1.32, 'violet', 8)],
      oakV: [oakSprite(0.95, 'moss', 4), oakSprite(1.1, 'blue', 5)],
      bush: [bushSprite(52, 'moss', 1), bushSprite(70, 'teal', 2), bushSprite(62, 'blue', 3), bushSprite(60, 'violet', 4)],
      dead: [deadSprite(1, 1, false), deadSprite(1.25, 2, false)],
      thorn: [deadSprite(1, 3, true), deadSprite(1.3, 4, true)],
      arch: archSprite(), stump: stumpSprite(), pillar: pillarSprite(), forestWell: wellSprite(false),
      shroomC: mushroomSprite('#4fd6e8', '#e6fdff', 1),
      shroomP: mushroomSprite('#9a6fe0', '#eadbff', 2),
      lantern: [lanternPost('warm'), lanternPost('cool'), lanternPost('purple')]
    };

    ALL_OBJECTS = [
      ...sanctuaryLayout(),
      ...villageLayout(ZONES.village.x, ZONES.village.y),
      ...forest1Layout(ZONES.forest1.x, ZONES.forest1.y),
      ...forest2Layout(ZONES.forest2.x, ZONES.forest2.y),
      ...outskirtsLayout()
    ];

    buckets = new Map();
    for (const o of ALL_OBJECTS) {
      const k = Math.floor(o.x / BKT) + ',' + Math.floor(o.y / BKT);
      let list = buckets.get(k);
      if (!list) { list = []; buckets.set(k, list); }
      list.push(o);
    }
  }

  // Ռունական կենտրոն՝ բաց տարածք հերոսի համար (0, 0) + 3 ելք դեպի գյուղ և 2 անտառ
  function sanctuaryLayout() {
    const o = [], add = (spr, x, y) => o.push({ spr, x, y });
    // Եզրային ռունաքարեր (կենտրոնից հեռու, ելքերը չփակող)
    add(S.rstone[2], 0, -245);
    add(S.rstone[1], -155, -210);
    add(S.rstone[1], 160, -208);
    add(S.rstone[0], -220, 145);
    add(S.rstoneP[0], 220, 145);
    // 3 ուղղորդող լապտերներ՝ դեպի Գյուղ (տաք), Անտառ 1 (կապտալույս), Անտառ 2 (ծիրանագույն)
    add(S.lantern[0], 255, -84);
    add(S.lantern[0], 255, 88);
    add(S.lantern[1], -265, -94);
    add(S.lantern[2], -102, 235);
    // Դեկորատիվ թփեր և ծառեր շրջանի հետևում
    add(S.oakV[0], -230, -310);
    add(S.oakV[1], 195, -310);
    add(S.bush[1], -315, -210);
    add(S.bush[0], 305, -200);
    add(S.bush[2], -335, 130);
    add(S.bush[3], 325, 170);
    add(S.shroomC, -255, -175);
    add(S.shroomP, 175, 225);
    return o;
  }

  function villageLayout(ox, oy) {
    const o = [], add = (spr, px, py) => { const [x, y] = V(px, py); o.push({ spr, x: x + ox, y: y + oy }); };
    [[400, 380], [835, 205], [1420, 370], [440, 880], [1045, 1125], [1445, 880], [35, 405], [175, 135]].forEach((p, i) => add(S.h[i], ...p));
    add(S.well, 795, 648); add(S.bell, 1070, 608);
    [[175, 540], [210, 775], [1645, 535], [1292, 105]].forEach((p, i) => add(S.oldStone[i % 2], ...p));
    add(S.oldStone[0], 1210, 885);
    add(S.barrels[1], 590, 405); add(S.barrels[2], 1205, 370); add(S.barrels[1], 1560, 915); add(S.barrels[0], 370, 575);
    add(S.cart[0], 140, 885); add(S.cart[1], 1800, 440); add(S.cart[0], 320, 1010);
    add(S.fence[0], 375, 115); add(S.fence[0], 180, 265); add(S.fence[1], 75, 745);
    add(S.lantern[0], 660, 470); add(S.lantern[0], 1270, 700); add(S.lantern[0], 610, 800); add(S.lantern[0], 1190, 265);
    [[1590, 140], [1830, 300], [1940, 450], [1560, 60]].forEach((p, i) => add(S.oakV[i % 2], ...p));
    [[1850, 960], [1780, 830], [1700, 1080], [1900, 1020], [1600, 320], [50, 190]].forEach((p, i) => add(S.thorn[i % 2], ...p));
    [[1870, 760], [1960, 900], [1650, 30], [60, 1150], [190, 1150], [1920, 1150], [2010, 270]].forEach((p, i) => add(S.bush[i % 3], ...p));
    add(S.dead[0], 190, 1060); add(S.dead[1], 1900, 190); add(S.dead[0], 560, 60);
    [[-190, 300], [-170, 880], [-150, 1000], [2180, 380], [2150, 80], [620, -90], [2150, 1190], [-160, -60]].forEach((p, i) => add(i % 3 ? S.bush[i % 3] : S.dead[1], ...p));
    return o;
  }

  // Անտառ 1՝ Կապտալույս/Զմրուխտյա հին անտառ
  function forest1Layout(ox, oy) {
    const o = [], add = (spr, px, py) => { const [x, y] = F(px, py); o.push({ spr, x: x + ox, y: y + oy }); };
    add(S.oaks[2], 995, 430);
    [[420, 655, 1], [1640, 615, 1], [950, 1085, 0], [1945, 850, 0], [715, 190, 1], [1215, 150, 0], [1560, 165, 1], [330, 85, 0], [1590, 1215, 0], [640, 1220, 1], [60, 930, 0], [2030, 330, 1], [-40, 200, 1], [2080, 1150, 1], [900, -60, 1]].forEach(([x, y, t]) => add(S.oaks[t], x, y));
    add(S.arch, 130, 375); add(S.forestWell, 1345, 262); add(S.stump, 1600, 990); add(S.pillar, 1040, 728);
    [[535, 270, 0], [710, 545, 2], [668, 745, 1], [862, 812, 0], [1150, 818, 1], [1318, 610, 2], [1392, 480, 1], [1502, 722, 0], [205, 860, 0], [480, 1018, 1], [1852, 360, 1], [1765, 828, 0]].forEach(([x, y, k]) => add(S.rstone[k], x, y));
    [[235, 375], [455, 728], [1050, 485], [1108, 432], [1448, 452], [1078, 1095], [1930, 935]].forEach(p => add(S.shroomC, ...p));
    [[300, 752], [1592, 742]].forEach(p => add(S.shroomP, ...p));
    [[365, 232], [745, 620], [1765, 335], [392, 1022]].forEach(p => add(S.lantern[1], ...p));
    [[120, 1070], [350, 1140], [1420, 1130], [1900, 90], [130, 40], [1780, 1090]].forEach((p, i) => add(S.bush[i % 3], ...p));
    return o;
  }

  // Անտառ 2՝ Մութ Ծիրանագույն անտառ (լրիվ տարբեր դասավորություն և գույն)
  function forest2Layout(ox, oy) {
    const o = [], add = (spr, x, y) => o.push({ spr, x: x * 2 + ox, y: y * 2 + oy });
    // Հյուսիսային քարե կամարը՝ դեպի ռունական կենտրոն տանող արահետի մուտքին
    add(S.arch, 0, -455);
    // Կենտրոնական հսկա մանուշակագույն կաղնի
    add(S.oaksP[2], 40, -140);
    // Շրջակա կաղնիներ
    [
      [-620, -290, 0], [-360, -430, 1], [340, -400, 0], [620, -220, 1],
      [-760, 40, 0], [720, 120, 0], [-640, 380, 1], [560, 410, 0],
      [-260, 470, 0], [240, 480, 1], [-830, -220, 1], [840, -350, 1],
      [820, 350, 0], [-810, 360, 0]
    ].forEach(([x, y, t]) => add(S.oaksP[t], x, y));
    // Հնագույն կառույցներ և ծիրանագույն ռունաքարեր (շրջանի կենտրոնը՝ (0, 180))
    add(S.stump, 470, 160);
    add(S.pillar, -240, -120);
    [[-170, 110, 2], [175, 115, 1], [-145, 290, 0], [155, 285, 2],
    [-505, -200, 1], [-305, -45, 0], [385, -165, 1], [295, -280, 0]].forEach(([x, y, k]) => add(S.rstoneP[k], x, y));
    // Լապտերներ, սնկեր, փշեր, չոր ծառեր և թփեր
    add(S.lantern[2], -95, -365);
    add(S.lantern[2], 125, -355);
    add(S.lantern[2], -260, 190);
    add(S.lantern[2], 265, 180);
    [[-475, -135], [-195, 220], [185, 235], [405, 65], [-340, 290], [95, -25], [320, -220]].forEach(p => add(S.shroomP, ...p));
    [[-560, 120], [520, -60]].forEach(p => add(S.shroomC, ...p));
    add(S.dead[1], -520, 240); add(S.dead[0], 490, -250);
    add(S.thorn[0], -360, 130); add(S.thorn[1], 370, 285); add(S.thorn[0], 195, -415);
    [[-420, -340], [450, -360], [-690, 220], [660, 250], [-120, 460], [115, 465]].forEach((p, i) => add(S.bush[i % 2 ? 3 : 0], ...p));
    return o;
  }

  // Կապող ճանապարհների շրջակա դեկոր
  function outskirtsLayout() {
    const o = [], add = (spr, x, y) => o.push({ spr, x, y });
    // Դեպի գյուղ
    add(S.bush[0], 520, -185); add(S.dead[0], 680, 175); add(S.oldStone[0], 860, -165);
    add(S.bush[2], 430, 195); add(S.bush[0], 780, 190);
    add(S.dead[0], 1690, -180); add(S.bush[0], 1720, 185);
    // Դեպի Անտառ 1
    add(S.bush[1], -540, -245); add(S.oakV[1], -740, -320); add(S.dead[0], -620, 95);
    add(S.bush[2], -850, -30); add(S.oldStone[1], -460, 120);
    // Դեպի Անտառ 2
    add(S.bush[3], -245, 520); add(S.dead[0], 135, 490); add(S.oldStone[1], -230, 770);
    add(S.bush[3], 140, 780); add(S.thorn[0], 195, 630); add(S.thorn[1], -295, 690);
    return o;
  }

  // ================= ճանապարհներ =================
  const spline = pts => {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      for (let k = 0; k < 14; k++) {
        const t = k / 14, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(d => 0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3)));
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  };
  const makeRoad = (type, w, pts, ox = 0, oy = 0) => {
    const sp = spline(pts).map(([x, y]) => [x + ox, y + oy]);
    let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    for (const [x, y] of sp) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
    const pad = w + 64;
    return { type, w, pts: sp, bbox: [minX - pad, minY - pad, maxX + pad, maxY + pad] };
  };

  const ALL_ROADS = [
    // Կապող ճանապարհներ ռունական կենտրոնից (0, 0)
    makeRoad('s_v', 44, [[200, 0], [800, -18], [1400, 16], [2050, -12], [2650, 0], [3280, 14], [3850, -12], [4400, 0]]),
    makeRoad('s_f1', 36, [[-200, -18], [-440, -65], [-690, -145], [-880, -225], [-1000, -250]]),
    makeRoad('s_f2', 36, [[0, 180], [-20, 410], [-75, 650], [-85, 860], [-100, 1060]]),
    // Գյուղի ճանապարհները
    makeRoad('v', 66, [[-900, 0], [-640, -18], [-380, -5], [0, 0], [380, 0], [640, -25], [900, 0]], ZONES.village.x, ZONES.village.y),
    makeRoad('v', 52, [[0, 0], [60, -210], [210, -360], [215, -480], [150, -560]], ZONES.village.x, ZONES.village.y),
    makeRoad('v', 52, [[0, 0], [-200, 230], [-175, 420], [0, 500], [150, 520]], ZONES.village.x, ZONES.village.y),
    makeRoad('v', 42, [[0, 0], [-240, -210], [-300, -420], [-470, -520]], ZONES.village.x, ZONES.village.y),
    // Անտառ 1-ի արահետները
    makeRoad('f1', 40, [[-850, 0], [-760, -360], [-520, -250], [-290, -190], [-130, 0], [30, 30], [250, 170], [430, 230], [640, 300], [900, 0]], ZONES.forest1.x, ZONES.forest1.y),
    makeRoad('f1', 40, [[-850, 0], [-700, 320], [-430, 200], [-220, 170], [-60, 10], [90, -40], [230, -220], [450, -270], [720, -380], [900, 0]], ZONES.forest1.x, ZONES.forest1.y),
    makeRoad('f1', 30, [[180, -480], [160, -360], [90, -250], [90, -40]], ZONES.forest1.x, ZONES.forest1.y),
    makeRoad('f1', 30, [[-30, 30], [-40, 230], [120, 430], [130, 480]], ZONES.forest1.x, ZONES.forest1.y),
    // Անտառ 2-ի արահետները
    makeRoad('f2', 38, [[0, -540], [-30, -380], [-140, -280], [-120, -80], [-30, 40], [0, 180]], ZONES.forest2.x, ZONES.forest2.y),
    makeRoad('f2', 34, [[0, -540], [90, -390], [220, -320], [340, -40], [190, 210], [0, 180]], ZONES.forest2.x, ZONES.forest2.y),
    makeRoad('f2', 30, [[-140, -280], [-420, -100], [-460, 220], [-220, 340], [0, 180]], ZONES.forest2.x, ZONES.forest2.y),
    makeRoad('f2', 28, [[0, 180], [40, 440]], ZONES.forest2.x, ZONES.forest2.y)
  ];

  const ROAD_LAYERS = {
    v: [[26, 'rgba(48,66,58,0.75)'], [8, '#1d1b25'], [0, '#3b3842'], [-30, 'rgba(92,80,86,0.3)']],
    f1: [[44, '#263c32'], [26, '#3a5238'], [8, '#1b2320'], [0, '#514c3c'], [-28, '#62593f'], [-54, 'rgba(120,104,70,0.45)']],
    f2: [[44, '#2c223c'], [26, '#3b2b50'], [8, '#1b1624'], [0, '#4c424d'], [-28, '#62535c'], [-54, 'rgba(124,102,130,0.38)']],
    s_v: [[26, 'rgba(48,66,58,0.65)'], [8, '#1d1b25'], [0, '#3f3a40'], [-24, 'rgba(105,94,88,0.35)']],
    s_f1: [[32, '#243a34'], [12, '#1b2320'], [0, '#4e4b3d'], [-22, 'rgba(110,102,74,0.4)']],
    s_f2: [[32, '#2b203a'], [12, '#1a1522'], [0, '#4a404b'], [-22, 'rgba(118,98,122,0.36)']]
  };

  let cobbles = null;
  function makeCobbles() {
    seedState = 4242;
    const list = [];
    const free = (x, y, d) => !list.some(q => (q.x - x) ** 2 + (q.y - y) ** 2 < d * d);
    const add = (x, y, rot, rx, ry) => { if (free(x, y, 25)) list.push({ x, y, rot, rx, ry, seed: Math.floor(rnd(1, 1e6)) }); };

    // Գյուղի հրապարակի սալաքարերը
    const vx = ZONES.village.x, vy = ZONES.village.y;
    [[135, 17], [180, 24], [228, 32], [280, 38]].forEach(([r, n], ring) => {
      for (let k = 0; k < n; k++) {
        const a = (k + ring * 0.4) / n * TAU;
        if (ring === 3 && rnd() < 0.25) continue;
        add(vx + Math.cos(a) * r, vy + Math.sin(a) * r * 0.8, Math.atan2(Math.cos(a) * 0.8, -Math.sin(a)), rnd(15, 21), rnd(10, 13));
      }
    });
    ALL_ROADS.filter(r => r.type === 'v').forEach(r => {
      let acc = 0, col = 0;
      for (let i = 1; i < r.pts.length; i++) {
        const [x0, y0] = r.pts[i - 1], [x1, y1] = r.pts[i];
        acc += Math.hypot(x1 - x0, y1 - y0);
        if (acc < 37) continue;
        acc = 0; col++;
        const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
        for (let off = -r.w + 14; off <= r.w - 10; off += 28) {
          const o = off + (col % 2) * 7 + rnd(-3, 3), x = x1 + nx * o, y = y1 + ny * o;
          if (Math.hypot(x - vx, (y - vy) / 0.8) < 300 || rnd() < 0.07) continue;
          add(x, y, a + rnd(-0.12, 0.12), rnd(14, 20), rnd(10, 13));
        }
      }
    });
    // Նոսր սալաքարեր սրբավայրից դեպի գյուղ տանող ճանապարհին
    ALL_ROADS.filter(r => r.type === 's_v').forEach(r => {
      let acc = 0;
      for (let i = 1; i < r.pts.length; i++) {
        const [x0, y0] = r.pts[i - 1], [x1, y1] = r.pts[i];
        acc += Math.hypot(x1 - x0, y1 - y0);
        if (acc < 52) continue;
        acc = 0;
        if (rnd() < 0.3) continue;
        const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a), off = rnd(-24, 24);
        add(x1 + nx * off, y1 + ny * off, a + rnd(-0.2, 0.2), rnd(13, 18), rnd(9, 12));
      }
    });
    return list;
  }

  function roadDist(x, y) {
    let best = 999;
    for (const r of ALL_ROADS) {
      const b = r.bbox;
      if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue;
      for (let i = 3; i < r.pts.length; i += 3) {
        const [ax, ay] = r.pts[i - 3], [bx, by] = r.pts[i], dx = bx - ax, dy = by - ay;
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
        best = Math.min(best, Math.hypot(x - ax - dx * t, y - ay - dy * t) - r.w);
      }
    }
    best = Math.min(best, Math.hypot(x - ZONES.village.x, (y - ZONES.village.y) / 0.8) - 300);
    best = Math.min(best, Math.hypot(x - ZONES.sanctuary.x, (y - ZONES.sanctuary.y) / 0.82) - 245);
    return best;
  }

  // ================= գետին =================
  const chunks = new Map();
  const rectHits = (x0, y0, x1, y1, b) => x1 >= b[0] && x0 <= b[2] && y1 >= b[1] && y0 <= b[3];

  function paintWash(c, x, y, rx, ry, col) {
    c.save(); c.translate(x, y); c.scale(1, ry / rx);
    const g = c.createRadialGradient(0, 0, rx * 0.15, 0, 0, rx);
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(28,30,42,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore();
  }

  function buildGround(gx, gy) {
    const [cv, c] = canvas(CH * SS, CH * SS), ox = gx * CH, oy = gy * CH;
    const cx0 = ox - 120, cy0 = oy - 120, cx1 = ox + CH + 120, cy1 = oy + CH + 120;
    c.scale(SS, SS); c.translate(-ox, -oy); c.lineJoin = c.lineCap = 'round';

    // Անկար գիշերային վայրի հիմք + գոտիների սահուն գունային անցումներ
    c.fillStyle = '#1c1e2a';
    c.fillRect(ox, oy, CH, CH);
    paintWash(c, ZONES.sanctuary.x, ZONES.sanctuary.y, ZONES.sanctuary.rx, ZONES.sanctuary.ry, 'rgba(34,44,62,0.95)');
    paintWash(c, ZONES.village.x, ZONES.village.y, ZONES.village.rx, ZONES.village.ry, 'rgba(40,48,56,0.96)');
    paintWash(c, ZONES.forest1.x, ZONES.forest1.y, ZONES.forest1.rx, ZONES.forest1.ry, 'rgba(32,37,62,0.96)');
    paintWash(c, ZONES.forest2.x, ZONES.forest2.y, ZONES.forest2.rx, ZONES.forest2.ry, 'rgba(42,26,59,0.96)');

    const scatter = (step, seed, margin, fn) => {
      for (let i = Math.floor((ox - margin) / step); i <= Math.floor((ox + CH + margin) / step); i++)
        for (let j = Math.floor((oy - margin) / step); j <= Math.floor((oy + CH + margin) / step); j++) {
          const x = (i + hash(i, j, seed)) * step, y = (j + hash(i, j, seed + 1)) * step;
          seedState = Math.floor(hash(i, j, seed + 2) * 1e8) + 1;
          fn(x, y, zoneAt(x, y));
        }
    };

    scatter(60, 100, 96, (x, y, t) => {
      const col = t === 'v' ? pick(['#2e3d40', '#232b35', '#34464a', '#2b2f3a'])
        : t === 'f1' ? pick(['#2f2647', '#1f1b33', '#263a3c', '#22303a'])
          : t === 'f2' ? pick(['#35204d', '#241536', '#2f1e42', '#1f1930'])
            : t === 's' ? pick(['#273145', '#20293b', '#2c3d4d'])
              : pick(['#202230', '#1a1e2b', '#232938', '#1e1c2e']);
      c.globalAlpha = 0.58; c.fillStyle = col;
      for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + rnd(-28, 28), y + rnd(-22, 22), rnd(20, 44), rnd(12, 25), rnd(0, 3), 0, TAU); c.fill(); }
      c.globalAlpha = 1;
    });
    scatter(10, 110, 10, (x, y) => { c.fillStyle = rnd() < 0.5 ? 'rgba(10,6,20,0.3)' : 'rgba(150,170,190,0.08)'; c.fillRect(x, y, rnd(1, 4), rnd(1, 3)); });

    // Ճանապարհներ
    const nearRoads = ALL_ROADS.filter(r => rectHits(cx0, cy0, cx1, cy1, r.bbox));
    const stroke = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach((p, n) => n ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
    const hitVillage = rectHits(cx0, cy0, cx1, cy1, [ZONES.village.x - 360, ZONES.village.y - 300, ZONES.village.x + 360, ZONES.village.y + 300]);
    for (let n = 0; n < 6; n++) {
      for (const r of nearRoads) {
        const L = ROAD_LAYERS[r.type][n]; if (!L) continue;
        stroke(r.pts, Math.max(8, r.w * 2 + L[0]), L[1]);
      }
      if (hitVillage && ROAD_LAYERS.v[n]) {
        const L = ROAD_LAYERS.v[n];
        c.fillStyle = L[1]; c.beginPath(); c.ellipse(ZONES.village.x, ZONES.village.y, 305 + L[0] / 2, 244 + L[0] / 2, 0, 0, TAU); c.fill();
      }
    }

    // Ռունական կենտրոնի քարե հրապարակը՝ (0, 0)
    if (rectHits(cx0, cy0, cx1, cy1, [-320, -280, 320, 280])) {
      const sx = ZONES.sanctuary.x, sy = ZONES.sanctuary.y;
      ell(c, sx, sy, 255, 210, '#222b38', INK, 3);
      seedState = 9001;
      for (let k = 0; k < 28; k++) {
        const a = k / 28 * TAU;
        // Թողնում ենք 3 մուտքի բացվածք (Արևելք, Արևմուտք, Հարավ)
        if (Math.abs(Math.sin(a)) < 0.24 && Math.cos(a) > 0.7) continue;
        if (Math.abs(a - Math.PI) < 0.28 || Math.abs(a + Math.PI) < 0.28) continue;
        if (Math.abs(a - Math.PI / 2) < 0.26) continue;
        stone(c, sx + Math.cos(a) * 234, sy + Math.sin(a) * 192, 21, 12, pick(['#646d7e', '#586071', '#6f7688']), a + Math.PI / 2);
      }
      ell(c, sx, sy, 210, 172, '#2d3445', INK, 2.4);
      ell(c, sx, sy, 172, 141, '#333b4e', '#4f6d78', 2);
      ell(c, sx, sy, 120, 98, null, '#5ba9a6', 1.8);
      ell(c, sx, sy, 68, 56, '#272f40', '#7fe0d6', 2);
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * TAU;
        line(c, sx + Math.cos(a) * 70, sy + Math.sin(a) * 57, sx + Math.cos(a) * 170, sy + Math.sin(a) * 139, 'rgba(127,224,214,0.2)', 1.5);
      }
    }

    // Ճանապարհի մանր քարեր
    scatter(14, 120, 20, (x, y, t) => {
      if (t === 's' || roadDist(x, y) > -5) return;
      const r = rnd();
      if (r < 0.3) ell(c, x, y, rnd(1.5, 5), rnd(1, 3), t === 'v' ? pick(['#2b2833', '#4d4852']) : t === 'f2' ? pick(['#3d3345', '#68596f']) : pick(['#4a4430', '#776a48', '#3f3a2c']));
      else if (r > 0.96) stone(c, x, y, rnd(4, 8), rnd(3, 5), t === 'v' ? '#565a68' : '#6d7068');
    });

    // Սալաքարեր
    for (const q of cobbles) {
      if (q.x < ox - 30 || q.x > ox + CH + 30 || q.y < oy - 30 || q.y > oy + CH + 30) continue;
      seedState = q.seed;
      stone(c, q.x, q.y, q.rx, q.ry, pick(['#5c6070', '#646879', '#545766', '#6b6e7c', '#585e68']), q.rot);
      if (rnd() < 0.5) line(c, q.x + rnd(-8, 8), q.y + rnd(-4, 4), q.x + rnd(-8, 8), q.y + rnd(-4, 4), 'rgba(20,18,30,0.45)', 1.1);
      if (rnd() < 0.05) rune(c, q.x, q.y, 6, '#343746', 1.8);
      if (rnd() < 0.14) for (let m = 0; m < 9; m++) ell(c, q.x + rnd(-18, 18), q.y + rnd(5, 13), rnd(2, 5), rnd(1, 3), '#4a5e48');
    }

    // Անտառ 1՝ քարե սալեր և կապտալույս ռունական շրջանակներ
    if (rectHits(cx0, cy0, cx1, cy1, [ZONES.forest1.x - 1050, ZONES.forest1.y - 680, ZONES.forest1.x + 1050, ZONES.forest1.y + 680])) {
      const fx = ZONES.forest1.x, fy = ZONES.forest1.y;
      const slabs = (px, py, n, seed) => { seedState = seed; const [x, y] = F(px, py); for (let a = 0; a < n; a++) stone(c, fx + x + (a % 4) * 36 - 54 + rnd(-6, 6) + Math.floor(a / 4) * 14, fy + y + Math.floor(a / 4) * 25 - 24 + (a % 4) * 8, rnd(13, 19), rnd(9, 13), pick(['#6b7474', '#5f6a6c', '#76807a']), 0.22 + rnd(-0.1, 0.1)); };
      slabs(330, 300, 6, 3); slabs(720, 850, 12, 4); slabs(1350, 350, 5, 5); slabs(1680, 870, 8, 6); slabs(260, 205, 4, 7);
      [[592, 355, 46], [1430, 812, 82]].forEach(([px, py, r], n) => {
        seedState = 90 + n; const [x, y] = F(px, py), X = fx + x, Y = fy + y;
        ell(c, X, Y, r + 6, (r + 6) * 0.68, '#3c4440', INK, 3);
        for (let a = 0; a < 14; a++) { const g = a / 14 * TAU; stone(c, X + Math.cos(g) * r * 0.82, Y + Math.sin(g) * r * 0.56, r * 0.17, r * 0.12, pick(['#6b7474', '#76807a']), g + 1.57); }
        ell(c, X, Y, r * 0.55, r * 0.37, '#4a6664', INK, 2); ell(c, X, Y, r * 0.42, r * 0.28, null, '#7fe0d6', 2);
      });
    }

    // Անտառ 2՝ ծիրանագույն ռունական շրջանակներ և սալեր
    if (rectHits(cx0, cy0, cx1, cy1, [ZONES.forest2.x - 1050, ZONES.forest2.y - 680, ZONES.forest2.x + 1050, ZONES.forest2.y + 680])) {
      const fx = ZONES.forest2.x, fy = ZONES.forest2.y;
      const slabs = (dx, dy, n, seed) => { seedState = seed; for (let a = 0; a < n; a++) stone(c, fx + dx + (a % 4) * 34 - 50 + rnd(-6, 6), fy + dy + Math.floor(a / 4) * 24 - 16, rnd(13, 19), rnd(9, 13), pick(['#655f73', '#565066', '#726a82']), -0.18 + rnd(-0.1, 0.1)); };
      slabs(-20, -290, 8, 12); slabs(360, 80, 6, 13); slabs(-310, 210, 8, 14);
      [[0, 180, 92], [-420, -100, 52]].forEach(([dx, dy, r], n) => {
        seedState = 140 + n; const X = fx + dx, Y = fy + dy;
        ell(c, X, Y, r + 6, (r + 6) * 0.68, '#382d46', INK, 3);
        for (let a = 0; a < 14; a++) { const g = a / 14 * TAU; stone(c, X + Math.cos(g) * r * 0.82, Y + Math.sin(g) * r * 0.56, r * 0.17, r * 0.12, pick(['#6f6880', '#605770']), g + 1.57); }
        ell(c, X, Y, r * 0.55, r * 0.37, '#4d3b66', INK, 2); ell(c, X, Y, r * 0.42, r * 0.28, null, '#cc9bff', 2);
      });
    }

    // Խոտի փնջեր
    scatter(15, 130, 40, (x, y, t) => {
      if (t === 's') return;
      const d = roadDist(x, y), edge = d > -4 && d < 30;
      if (d < -4 || rnd() > (edge ? 0.78 : 0.12)) return;
      const cols = t === 'v' ? ['#3b5049', '#4b6353', '#607a61']
        : t === 'f2' ? ['#3e3054', '#513c6b', '#665080']
          : ['#35573a', '#487043', '#5f8a4c'];
      const col = pick(cols), n = edge ? 7 : 5, k = edge ? 1 : 0.8;
      for (let a = 0; a < n; a++) {
        const bx = x + (a - n / 2) * 2.6, len = rnd(7, 18) * k, lean = (a - n / 2) * 2 + rnd(-3, 3);
        poly(c, [[bx - 2, y], [bx + lean, y - len], [bx + 2.4, y]], col, 'rgba(18,14,26,0.75)', 1);
      }
    });

    scatter(64, 140, 30, (x, y, t) => {
      if (t === 's' || roadDist(x, y) < 16) return;
      const r = rnd();
      if (r < 0.18) { shadow(c, x + 4, y + 5, 18, 9, 0.5); stone(c, x, y, rnd(9, 15), rnd(6, 9), t === 'v' ? '#575d6c' : t === 'f2' ? '#5b526a' : '#55605e'); }
      else if ((t === 'f1' || t === 'f2') && r < 0.45) {
        const col = t === 'f2' ? pick(['#4d316b', '#3a2b57', '#613c7d']) : pick(['#2f5a50', '#4a3a70', '#2d5058']);
        for (let a = 0; a < 6; a++) { const g = -Math.PI * (a + 0.5) / 6; ell(c, x + Math.cos(g) * 9, y + Math.sin(g) * 9, 10, 3.6, col, INK, 1.2, g); }
      } else if ((t === 'f1' || t === 'f2') && r < 0.62) {
        for (let a = 0; a < 5; a++) ell(c, x + rnd(-16, 16), y + rnd(-10, 10), 2.2, 2.2, t === 'f2' ? pick(['#d5a6ff', '#b786f0', '#f0c7ff']) : pick(['#b79af0', '#7fe8e0', '#d6f08a']), INK, 0.8);
      } else if (r > 0.84) {
        let px = x, py = y;
        for (let a = 0; a < 4; a++) { const nx = px + rnd(-18, 18), ny = py + rnd(-9, 9); line(c, px, py, nx, ny, '#1d1620', 4); line(c, px, py, nx, ny, '#4a3846', 2); px = nx; py = ny; }
      }
    });
    return cv;
  }

  // ================= կենդանի շերտեր =================
  let glowWarm, glowCool, glowPurple, fogSpr, vignette;
  function glowSprite(rgb) {
    const [cv, c] = canvas(128, 128), g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, `rgba(${rgb},0.85)`); g.addColorStop(0.4, `rgba(${rgb},0.26)`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.fillRect(0, 0, 128, 128); return cv;
  }
  function makeFx() {
    glowWarm = glowSprite('255,165,70'); glowCool = glowSprite('80,235,225'); glowPurple = glowSprite('175,115,250');
    seedState = 5;
    const [cv, c] = canvas(480, 160), puff = glowSprite('185,195,220');
    for (let k = 0; k < 60; k++) { const x = rnd(70, 410), w = rnd(60, 130); c.globalAlpha = rnd(0.08, 0.2); c.drawImage(puff, x - w / 2, 80 + Math.sin(x / 50) * 22 + rnd(-18, 18) - w * 0.16, w, w * 0.32); }
    fogSpr = cv;
  }
  const glow = (c, img, x, y, r, a) => { c.globalAlpha = a; c.drawImage(img, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };
  const clock = () => (typeof gameState !== 'undefined' && gameState === 'menu' ? performance.now() * 0.001 : (typeof runTime !== 'undefined' ? runTime : performance.now() * 0.001));

  // ================= քամու համակարգ (շարժում + Web Audio ձայն) =================
  let windVal = 0.35;       // ընթացիկ քամու ուժգնությունը (~0.2 - 1.15)
  let windDir = 0.8;        // սահուն ուղղություն (հիմնականում ձախից աջ)
  let windPhase = 0;        // սահուն կուտակվող ֆազ՝ առանց թռիչքների
  let lastWindT = null;
  let windAudio = null;
  let windMasterVol = 0.45; // 0-ից 1՝ քամու ձայնի բարձրությունը
  let windMuted = false;

  // Տեղային քամի (ալիքները սահուն անցնում են քարտեզով)
  function sampleWind(t, x = 0, y = 0) {
    const wave = 0.5 + 0.5 * Math.sin(t * 0.42 - x * 0.00055 - y * 0.00025);
    const gust = Math.pow(Math.max(0, Math.sin(t * 0.17 - x * 0.00028)), 3);
    return Math.min(1.25, windVal * 0.55 + wave * 0.25 + gust * 0.55);
  }

  function initWindAudio() {
    if (windAudio) return windAudio;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();

    // Մեկանգամյա վարդագույն աղմուկի ցիկլային բուֆեր
    const sr = ctx.sampleRate;
    const len = sr * 3;
    const buf = ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.04) * 1.4;
    }
    const fade = Math.floor(sr * 0.2);
    for (let i = 0; i < fade; i++) {
      const k = i / fade;
      data[i] = data[i] * k + data[len - fade + i] * (1 - k);
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.loopStart = 0;
    src.loopEnd = (len - fade) / sr;

    // 1) Քամու շվշվոց
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 320;
    bp.Q.value = 1.6;
    const gainMain = ctx.createGain();
    gainMain.gain.value = 0;

    // 2) Խորը փչոց
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;
    const gainLow = ctx.createGain();
    gainLow.gain.value = 0;

    // 3) Տերևների խշշոց (ավելի լսելի անտառներում)
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 1550;
    hp.Q.value = 0.9;
    const gainRustle = ctx.createGain();
    gainRustle.gain.value = 0;

    src.connect(bp); bp.connect(gainMain); gainMain.connect(ctx.destination);
    src.connect(lp); lp.connect(gainLow); gainLow.connect(ctx.destination);
    src.connect(hp); hp.connect(gainRustle); gainRustle.connect(ctx.destination);
    src.start();

    windAudio = { ctx, bp, lp, hp, gainMain, gainLow, gainRustle };
    return windAudio;
  }

  function updateWindAudio(t) {
    if (!windAudio) return;
    const { ctx, bp, lp, gainMain, gainLow, gainRustle } = windAudio;
    if (ctx.state === 'suspended') return;
    const p = typeof player !== 'undefined' ? player : null;
    const z = p ? zoneAt(p.x, p.y) : 'w';
    const gs = typeof gameState !== 'undefined' ? gameState : '';
    const isOn = active() && !document.hidden && !windMuted && windMasterVol > 0 && gs === 'playing';
    const now = ctx.currentTime;
    if (!isOn) {
      gainMain.gain.cancelScheduledValues(now);
      gainLow.gain.cancelScheduledValues(now);
      gainRustle.gain.cancelScheduledValues(now);
      gainMain.gain.setValueAtTime(0, now);
      gainLow.gain.setValueAtTime(0, now);
      gainRustle.gain.setValueAtTime(0, now);
      return;
    }

    const inForest = z === 'f1' || z === 'f2';
    const zMult = inForest ? 1.25 : z === 'v' ? 0.78 : z === 's' ? 0.62 : 1.0;
    const w = windVal;
    const vol = windMasterVol * zMult;

    bp.frequency.setTargetAtTime(210 + w * 460 + Math.sin(t * 0.7) * 45, now, 0.14);
    bp.Q.setTargetAtTime(1.2 + w * 1.4, now, 0.16);
    lp.frequency.setTargetAtTime(250 + w * 360, now, 0.16);

    gainMain.gain.setTargetAtTime((0.025 + w * 0.11) * vol, now, 0.14);
    gainLow.gain.setTargetAtTime((0.035 + w * 0.10) * vol, now, 0.16);
    gainRustle.gain.setTargetAtTime((inForest ? 0.06 : 0.015) * Math.max(0, w - 0.15) * vol, now, 0.14);
  }

  function stepWind(t) {
    const rawDt = lastWindT === null ? 0.016 : t - lastWindT;
    const dt = (rawDt < 0 || rawDt > 0.5) ? 0.016 : Math.min(0.08, rawDt);
    lastWindT = t;
    const target = 0.22 + 0.30 * (0.5 + 0.5 * Math.sin(t * 0.36)) + 0.58 * Math.pow(Math.max(0, Math.sin(t * 0.15)), 3);
    windVal += (target - windVal) * Math.min(1, dt * 1.6);
    windDir = 0.62 + 0.38 * Math.sin(t * 0.09);
    windPhase += dt * (0.6 + windVal * 1.35);
    updateWindAudio(t);
  }

  const unlockWind = () => {
    const gs = typeof gameState !== 'undefined' ? gameState : '';
    if (!active() || gs !== 'playing') return;
    const a = initWindAudio();
    if (a && a.ctx.state === 'suspended') a.ctx.resume().catch(() => { });
  };

  window.addEventListener('pointerdown', unlockWind, { passive: true });
  window.addEventListener('click', unlockWind, { passive: true });
  window.addEventListener('keydown', unlockWind, { passive: true });

  // Կառավարում՝ եթե ուզես կապել քո ձայնի slider-ին կամ mute կոճակին
  window.setNightwardWindVolume = v => { windMasterVol = Math.max(0, Math.min(1, Number(v) || 0)); };
  window.setNightwardWindMuted = m => { windMuted = Boolean(m); };


  function drawObject(c, o, t, alpha) {
    const s = o.spr, x = o.x, y = o.y;
    c.globalAlpha = alpha;
    if (s.kind === 'tree') {
      put(c, s, x, y);
      const a = Math.sin(t * 0.8 + x * 0.01) * 0.016 + Math.sin(t * 2.1 + y * 0.02) * 0.005;
      c.save(); c.translate(x, y + s.crownY + 60); c.rotate(a); put(c, s.crown, Math.sin(t * 1.3 + x) * 1.5, -60); c.restore();
    } else if (s.kind === 'bush') {
      c.save(); c.translate(x, y); c.transform(1, 0, Math.sin(t * 1.1 + x * 0.02) * 0.025, 1, 0, 0); put(c, s, 0, -10); c.restore();
    } else {
      put(c, s, x, y);
      if (s.kind === 'bell') { c.save(); c.translate(x - 2, y - 126); c.rotate(Math.sin(t * 1.25) * 0.075 + Math.sin(t * 2.9) * 0.012); put(c, s.bell, 0, 0); c.restore(); }
      if (s.kind === 'well') {
        const sw = Math.sin(t * 1.7 + x) * 0.11;
        c.save(); c.translate(x, y - 66); c.rotate(sw); line(c, 0, 0, 0, 40, '#b39a6c', 2.6);
        poly(c, [[-11, 38], [11, 38], [8, 56], [-8, 56]], '#6b4c34'); ell(c, 0, 38, 11, 4, '#1a2438', INK, 2); c.restore();
      }
      if (s.kind === 'lantern') {
        const sw = Math.sin(t * 1.9 + x * 0.3) * 0.16, lx = x + 26, ly = y - 98;
        c.save(); c.translate(lx, ly); c.rotate(sw); put(c, s.lamp, 0, 0); c.restore();
        c.globalCompositeOperation = 'lighter';
        const f = 1 + Math.sin(t * 9 + x) * 0.04 + Math.sin(t * 23) * 0.02;
        const img = s.tone === 'cool' ? glowCool : s.tone === 'purple' ? glowPurple : glowWarm;
        glow(c, img, lx - sw * 20, ly + 20, 82 * f, 0.55 * alpha);
        c.globalAlpha = 0.2 * alpha; c.drawImage(img, lx - 110 * f, y - 50 * f, 220 * f, 110 * f);
        c.globalCompositeOperation = 'source-over';
      }
      if (s.glowMarks) {
        c.globalCompositeOperation = 'lighter';
        const p = 0.5 + 0.5 * Math.sin(t * 1.6 + x * 0.05);
        const gImg = s.glowCol === 'purple' ? glowPurple : glowCool;
        c.globalAlpha = (0.25 + p * 0.6) * alpha; put(c, s.glowMarks, x, y);
        glow(c, gImg, x - 6, y + s.glowY, 66, (0.14 + p * 0.2) * alpha);
        c.globalCompositeOperation = 'source-over';
      }
      if (s.kind === 'shroom') {
        const p = 0.5 + 0.5 * Math.sin(t * 2.2 + x * 0.07), img = s === S.shroomC ? glowCool : glowPurple;
        c.globalCompositeOperation = 'lighter'; glow(c, img, x, y - 20, 56 + p * 12, (0.28 + p * 0.24) * alpha);
        for (let k = 0; k < 4; k++) { const q = (t * 0.22 + k * 0.25 + x * 0.001) % 1; glow(c, img, x + Math.sin(t + k * 2) * 26, y - 20 - q * 70, 6, Math.sin(q * Math.PI)); }
        c.globalCompositeOperation = 'source-over';
      }
      if (s.kind === 'house') {
        c.globalCompositeOperation = 'lighter';
        s.lights.forEach(([dx, dy], n) => glow(c, glowWarm, x + dx, y + dy, 52, (0.34 + Math.sin(t * 6 + x + n * 3) * 0.04) * alpha));
        c.globalCompositeOperation = 'source-over';
        if (s.smoke) for (let k = 0; k < 7; k++) {
          const q = (t * 0.13 + k / 7 + x * 0.001) % 1, r = 9 + q * 30;
          c.globalAlpha = 0.4 * Math.sin(q * Math.PI) * alpha;
          c.drawImage(fogSpr, x + s.smoke[0] + q * q * 60 + Math.sin(t * 1.4 + k) * 5 - r * 1.3, y + s.smoke[1] - q * 100 - r * 0.6, r * 2.6, r * 1.2);
        }
      }
    }
    c.globalAlpha = 1;
  }

  const wildBuckets = new Map();
  const MAX_WILD_BUCKETS = 80;

  function isWildClear(x, y, pad) {
    if (Math.hypot((x - ZONES.sanctuary.x) / 520, (y - ZONES.sanctuary.y) / 440) < 1) return false;
    if (Math.hypot((x - ZONES.village.x) / 1180, (y - ZONES.village.y) / 760) < 1) return false;
    if (Math.hypot((x - ZONES.forest1.x) / 2160, (y - ZONES.forest1.y) / 1520) < 1) return false;
    if (Math.hypot((x - ZONES.forest2.x) / 2160, (y - ZONES.forest2.y) / 1520) < 1) return false;
    if (roadDist(x, y) < 62) return false;
    const bbx = Math.floor(x / BKT), bby = Math.floor(y / BKT);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const st = buckets.get((bbx + dx) + ',' + (bby + dy));
        if (!st) continue;
        for (const o of st) {
          const minD = o.spr.kind === 'house' ? 240 : pad;
          if ((o.x - x) ** 2 + (o.y - y) ** 2 < minD * minD) return false;
        }
      }
    }
    return true;
  }

  function getWildBucket(bx, by) {
    if (!S || !buckets) return [];
    const key = bx + ',' + by;
    const cached = wildBuckets.get(key);
    if (cached) {
      wildBuckets.delete(key);
      wildBuckets.set(key, cached);
      return cached;
    }

    const list = [];
    const roll = hash(bx, by, 701);

    // ~45% դատարկ, ~37% մեկ տարր, ~18% երկու տարր (մենակյաց ծառ + փոքր ուղեկցող էլեմենտ)
    if (roll < 0.55) {
      const m = 96;
      const x = bx * BKT + m + hash(bx, by, 702) * (BKT - m * 2);
      const y = by * BKT + m + hash(bx, by, 703) * (BKT - m * 2);

      if (isWildClear(x, y, 210)) {
        const dF2 = Math.hypot(x - ZONES.forest2.x, y - ZONES.forest2.y);
        const dF1 = Math.hypot(x - ZONES.forest1.x, y - ZONES.forest1.y);
        const dV = Math.hypot(x - ZONES.village.x, y - ZONES.village.y);
        const near = (dF2 < dF1 && dF2 < dV) ? 'f2' : (dF1 < dV ? 'f1' : 'v');

        const kindR = hash(bx, by, 704);
        const varR = hash(bx, by, 705);
        let mainSpr;
        if (kindR < 0.72) {
          mainSpr = near === 'f2' ? S.oaksP[varR < 0.6 ? 0 : 1]
            : near === 'f1' ? S.oaks[varR < 0.55 ? 0 : 1]
              : S.oakV[varR < 0.55 ? 0 : 1];
        } else if (kindR < 0.84) {
          mainSpr = S.dead[0];
        } else if (kindR < 0.93) {
          mainSpr = near === 'f2' ? S.bush[varR < 0.6 ? 3 : 0]
            : near === 'f1' ? S.bush[varR < 0.55 ? 1 : 2]
              : S.bush[varR < 0.6 ? 0 : 2];
        } else {
          mainSpr = S.oldStone[varR < 0.5 ? 0 : 1];
        }
        list.push({ spr: mainSpr, x, y });

        if (roll < 0.18) {
          const cx = bx * BKT + BKT / 2, cy = by * BKT + BKT / 2;
          const ang = Math.atan2(cy - y, cx - x) + (hash(bx, by, 706) - 0.5) * 1.4;
          const dist = mainSpr.kind === 'tree' ? 95 + hash(bx, by, 707) * 45 : 80 + hash(bx, by, 707) * 35;
          const x2 = x + Math.cos(ang) * dist;
          const y2 = y + Math.sin(ang) * dist * 0.8;
          if (
            x2 > bx * BKT + 50 && x2 < (bx + 1) * BKT - 50 &&
            y2 > by * BKT + 50 && y2 < (by + 1) * BKT - 50 &&
            isWildClear(x2, y2, 130)
          ) {
            const cR = hash(bx, by, 708);
            const subSpr = cR < 0.45
              ? (near === 'f2' ? S.bush[3] : near === 'f1' ? S.bush[1] : S.bush[0])
              : cR < 0.75
                ? (near === 'f2' ? S.shroomP : S.shroomC)
                : cR < 0.90
                  ? S.thorn[0]
                  : S.oldStone[0];
            list.push({ spr: subSpr, x: x2, y: y2 });
          }
        }
      }
    }

    if (wildBuckets.size >= MAX_WILD_BUCKETS) wildBuckets.delete(wildBuckets.keys().next().value);
    wildBuckets.set(key, list);
    return list;
  }

  let visible = [];
  function collect(x0, y0, x1, y1) {
    visible = [];
    if (!buckets) return;
    const bx0 = Math.floor((x0 - 260) / BKT), bx1 = Math.floor((x1 + 260) / BKT);
    const by0 = Math.floor((y0 - 200) / BKT), by1 = Math.floor((y1 + 420) / BKT);
    for (let bx = bx0; bx <= bx1; bx++) for (let by = by0; by <= by1; by++) {
      const st = buckets.get(bx + ',' + by);
      const wd = getWildBucket(bx, by);
      const list = st && wd.length ? st.concat(wd) : (st || wd);
      if (!list || !list.length) continue;
      for (const o of list) if (o.x > x0 - 230 && o.x < x1 + 230 && o.y > y0 - 180 && o.y < y1 + 380) visible.push(o);
    }
    visible.sort((a, b) => (a.y + a.spr.sort) - (b.y + b.spr.sort));
  }


  function swayGrass(c, x0, y0, x1, y1, t) {
    const step = 58, p = typeof player !== 'undefined' ? player : null;
    for (let i = Math.floor(x0 / step); i <= x1 / step; i++) for (let j = Math.floor(y0 / step); j <= y1 / step; j++) {
      if (hash(i, j, 201) > 0.55) continue;
      const x = (i + hash(i, j, 202)) * step, y = (j + hash(i, j, 203)) * step;
      const z = zoneAt(x, y);
      if (z === 's') continue;
      const d = roadDist(x, y);
      if (d < 4 || d > 40) continue;
      let lean = Math.sin(t * 1.8 + x * 0.018 + y * 0.011) * 4 + Math.sin(t * 4.3 + x * 0.05) * 1;
      if (p) { const dx = x - p.x, dy = y - p.y - 14, q = Math.hypot(dx, dy); if (q < 46) lean += (dx < 0 ? -1 : 1) * (46 - q) * 0.35; }
      const cols = z === 'v' ? ['#4f6a58', '#678268'] : z === 'f2' ? ['#584174', '#745694'] : ['#4c7a46', '#6b9a54'];
      for (let k = -3; k <= 3; k++) {
        const bx = x + k * 3, len = 13 + hash(i, j, 210 + k) * 13;
        poly(c, [[bx - 2, y], [bx + lean + k * 2.2, y - len], [bx + 2.2, y]], cols[(k + 3) % 2], 'rgba(16,12,24,0.8)', 1);
      }
    }
  }

  function drawRuneRing(c, x, y, r, sy, rot, count, col, glowImg, alpha) {
    c.save(); c.globalCompositeOperation = 'lighter';
    c.globalAlpha = alpha * 0.55;
    c.drawImage(glowImg, x - r * 1.5, y - r * sy * 1.5, r * 3, r * sy * 3);
    c.translate(x, y); c.scale(1, sy); c.rotate(rot);
    c.globalAlpha = alpha;
    seedState = 33 + count;
    for (let k = 0; k < count; k++) { c.rotate(TAU / count); rune(c, 0, -r, Math.max(5, r * 0.12), col, 1.9); }
    c.restore();
  }

  const active = () => window.getNightwardMap && window.getNightwardMap() === 'village';
  function ready() { if (!cobbles) { build(); cobbles = makeCobbles(); makeFx(); } }

  const baseFloor = typeof window.drawFloor === 'function' ? window.drawFloor : null;
  window.drawFloor = function (c) {
    if (!active()) return baseFloor ? baseFloor(c) : undefined;
    ready();
    const x0 = cam.x - viewW / 2 - 24, y0 = cam.y - viewH / 2 - 24, x1 = x0 + viewW + 48, y1 = y0 + viewH + 48, t = clock();

    // Էկրանի եզրերից դուրս մնացող հետքերը (trails) վերացնելու համար
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#030208';
    c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.restore();



    // const x0 = cam.x - viewW / 2 - 24, y0 = cam.y - viewH / 2 - 24, x1 = x0 + viewW + 48, y1 = y0 + viewH + 48, t = clock();
    const gx0 = Math.floor(x0 / CH), gx1 = Math.floor(x1 / CH);
    const gy0 = Math.floor(y0 / CH), gy1 = Math.floor(y1 / CH);
    const maxCh = Math.max(MAX_CHUNKS, (gx1 - gx0 + 1) * (gy1 - gy0 + 1) + 4);
    let builtCount = 0;

    const get = (gx, gy) => {
      const key = gx + ',' + gy;
      let cv = chunks.get(key);
      if (cv) {
        chunks.delete(key);
        chunks.set(key, cv);
        return cv;
      }
      if (builtCount >= 1) return null;
      cv = buildGround(gx, gy);
      builtCount++;
      while (chunks.size >= maxCh) chunks.delete(chunks.keys().next().value);
      chunks.set(key, cv);
      return cv;
    };

    for (let gx = gx0; gx <= gx1; gx++) {
      for (let gy = gy0; gy <= gy1; gy++) {
        const cv = get(gx, gy);
        if (cv) {
          c.drawImage(cv, gx * CH, gy * CH, CH, CH);
        } else {
          c.fillStyle = '#1c1e2a';
          c.fillRect(gx * CH, gy * CH, CH, CH);
        }
      }
    }

    // Ռունական կենտրոնի շունչն ու ուղղության լուսային նշանները
    if (rectHits(x0, y0, x1, y1, [-320, -280, 320, 280])) {
      const p = 0.5 + 0.5 * Math.sin(t * 1.4);
      drawRuneRing(c, 0, 0, 145, 0.82, t * 0.14, 12, '#a8fff4', glowCool, 0.34 + p * 0.34);
      drawRuneRing(c, 0, 0, 94, 0.82, -t * 0.22, 8, '#7fe0d6', glowCool, 0.28 + p * 0.26);
      // Նուրբ լուսային նշումներ 3 ելքերի մոտ
      c.save(); c.globalCompositeOperation = 'lighter';
      glow(c, glowWarm, 212, 0, 38, 0.22 + p * 0.1);
      glow(c, glowCool, -212, -16, 38, 0.22 + p * 0.1);
      glow(c, glowPurple, -8, 174, 38, 0.22 + p * 0.1);
      c.restore();
    }

    // Անտառ 1՝ կապտալույս ռունական շրջանակներ
    [[592, 355, 46], [1430, 812, 82]].forEach(([px, py, r], n) => {
      const [lx, ly] = F(px, py), X = ZONES.forest1.x + lx, Y = ZONES.forest1.y + ly;
      if (X < x0 - 150 || X > x1 + 150 || Y < y0 - 150 || Y > y1 + 150) return;
      const p = 0.5 + 0.5 * Math.sin(t * 1.3 + n * 2);
      drawRuneRing(c, X, Y, r * 0.68, 0.68, t * 0.25 * (n ? -1 : 1), 10, '#a8fff4', glowCool, 0.38 + p * 0.42);
    });

    // Անտառ 2՝ ծիրանագույն ռունական շրջանակներ
    [[0, 180, 92], [-420, -100, 52]].forEach(([dx, dy, r], n) => {
      const X = ZONES.forest2.x + dx, Y = ZONES.forest2.y + dy;
      if (X < x0 - 150 || X > x1 + 150 || Y < y0 - 150 || Y > y1 + 150) return;
      const p = 0.5 + 0.5 * Math.sin(t * 1.5 + n * 1.7);
      drawRuneRing(c, X, Y, r * 0.68, 0.68, -t * 0.22 * (n ? -1 : 1), 10, '#ebd0ff', glowPurple, 0.4 + p * 0.42);
    });

    swayGrass(c, x0, y0, x1, y1 + 20, t);
    collect(x0, y0, x1, y1);
    const p = typeof player !== 'undefined' ? player : null;
    const gs = typeof gameState !== 'undefined' ? gameState : '';
    const py = p && gs !== 'menu' ? p.y + 12 : Infinity;
    for (const o of visible) if (o.y + o.spr.sort <= py) { o.fade = 1; drawObject(c, o, t, 1); }
  };

  const baseBlades = typeof window.drawRunicBlades === 'function' ? window.drawRunicBlades : null;
  window.drawRunicBlades = function (c) {
    if (baseBlades) baseBlades(c);
    const p = typeof player !== 'undefined' ? player : null;
    if (!active() || !p) return;
    const t = clock(), py = p.y + 12;
    for (const o of visible) {
      if (o.y + o.spr.sort <= py) continue;
      const s = o.spr, half = s.kind === 'tree' ? s.crown.w / 2.4 : s.w / 2.6, top = s.kind === 'tree' ? o.y + s.crownY - s.crown.ay : o.y - s.ay * 0.85;
      const covers = Math.abs(o.x - p.x) < half && p.y > top;
      o.fade = (o.fade === undefined ? 1 : o.fade) + ((covers ? 0.28 : 1) - (o.fade === undefined ? 1 : o.fade)) * 0.12;
      drawObject(c, o, t, o.fade);
    }
  };

  // ================= մթություն (գյուղն ու անտառները պետք է գտնել) =================
  const FOG = 1024, FK = 8, MAX_SEEN = 96;
  const seen = new Map();
  let lastTime = 0, lastX = null, lastY = null, dark = null, hole = null;
  let villageLit = false;       // true երբ սցենարի անիմացիան սկսվել կամ ավարտվել է
  let villageLitFade = 0;       // 0 = մութ, 1 = լրիվ բաց
  let lastDarkT = null;
  let villageHole = null;
  const lightRadius = () => Math.max(240, Math.min(380, Math.min(viewW, viewH) * 0.55));

  function softHole() {
    const [cv, c] = canvas(256, 256);
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(0.55, 'rgba(0,0,0,0.96)');
    g.addColorStop(0.8, 'rgba(0,0,0,0.5)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    return cv;
  }

  function makeVillageHole() {
    const [cv, c] = canvas(256, 256);
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(0.78, 'rgba(0,0,0,1)');
    g.addColorStop(0.92, 'rgba(0,0,0,0.45)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    return cv;
  }

  window.revealNightwardVillage = function (smooth = true) {
    villageLit = true;
    if (!smooth) villageLitFade = 1;
  };

  window.setNightwardVillageLit = function (lit, instant = true) {
    villageLit = Boolean(lit);
    if (instant) villageLitFade = villageLit ? 1 : 0;
  };

  window.isNightwardVillageLit = function () {
    return villageLit;
  };

  function seenTile(i, j) {
    const key = i + ',' + j;
    let t = seen.get(key);
    if (t) {
      // LRU՝ հաճախ օգտագործվող սալիկները չջնջվեն
      seen.delete(key);
      seen.set(key, t);
      return t;
    }
    if (seen.size >= MAX_SEEN) seen.delete(seen.keys().next().value);
    const [cv, c] = canvas(FOG / FK, FOG / FK);
    c.fillStyle = '#030208';
    c.fillRect(0, 0, cv.width, cv.height);
    seen.set(key, t = { cv, c });
    return t;
  }

  function reveal(x, y, r) {
    for (let i = Math.floor((x - r) / FOG); i <= Math.floor((x + r) / FOG); i++) {
      for (let j = Math.floor((y - r) / FOG); j <= Math.floor((y + r) / FOG); j++) {
        const c = seenTile(i, j).c;
        c.save();
        c.globalCompositeOperation = 'destination-out';
        c.drawImage(hole, (x - r - i * FOG) / FK, (y - r - j * FOG) / FK, (r * 2) / FK, (r * 2) / FK);
        c.restore();
      }
    }
  }

  function drawDarkness(c, t) {
    const p = typeof player !== 'undefined' ? player : null;
    const gs = typeof gameState !== 'undefined' ? gameState : '';
    const rt = typeof runTime !== 'undefined' ? runTime : 0;
    if (!p || gs === 'menu') return;
    if (!hole) hole = softHole();
    if (rt < lastTime) { seen.clear(); lastX = null; lastDarkT = null; }
    lastTime = rt;

    const rawDt = lastDarkT === null ? 0.016 : t - lastDarkT;
    const dDt = (rawDt < 0 || rawDt > 0.5) ? 0.016 : Math.min(0.08, rawDt);
    lastDarkT = t;
    const targetFade = villageLit ? 1 : 0;
    if (villageLitFade !== targetFade) {
      const step = dDt / 1.1; // ~1.1վ-ում սահուն բացվում է zoom-out-ի հետ համընթաց
      villageLitFade = villageLitFade < targetFade
        ? Math.min(targetFade, villageLitFade + step)
        : Math.max(targetFade, villageLitFade - step);
    }

    const r = lightRadius(), px = p.x, py = p.y;
    if (lastX === null) {
      reveal(ZONES.sanctuary.x, ZONES.sanctuary.y, Math.max(r, 380));
      reveal(px, py, r);
      lastX = px; lastY = py;
    } else if (Math.hypot(px - lastX, py - lastY) > 18) {
      reveal(px, py, r);
      lastX = px; lastY = py;
    }

    const cw = c.canvas ? c.canvas.width : viewW;
    const ch = c.canvas ? c.canvas.height : viewH;
    let minX, maxX, minY, maxY;
    const m = typeof c.getTransform === 'function' ? c.getTransform() : null;
    const det = m ? (m.a * m.d - m.b * m.c) : 0;

    if (m && Math.abs(det) > 1e-6) {
      const inv = m.inverse();
      const pt = (sx, sy) => ({
        x: inv.a * sx + inv.c * sy + inv.e,
        y: inv.b * sx + inv.d * sy + inv.f,
      });
      const p0 = pt(0, 0), p1 = pt(cw, 0), p2 = pt(0, ch), p3 = pt(cw, ch);
      minX = Math.min(p0.x, p1.x, p2.x, p3.x);
      maxX = Math.max(p0.x, p1.x, p2.x, p3.x);
      minY = Math.min(p0.y, p1.y, p2.y, p3.y);
      maxY = Math.max(p0.y, p1.y, p2.y, p3.y);
    } else {
      const z = Math.max(0.25, window._villageZoomCurrent || 1);
      const halfVW = viewW / (2 * z), halfVH = viewH / (2 * z);
      minX = cam.x - halfVW;
      maxX = cam.x + halfVW;
      minY = cam.y - halfVH;
      maxY = cam.y + halfVH;
    }

    const pad = 64;
    const rawW = (maxX - minX) + pad * 2;
    const rawH = (maxY - minY) + pad * 2;
    const K = Math.max(4, Math.ceil(Math.max(rawW, rawH) / 1024));
    const x0 = Math.floor((minX - pad) / K) * K;
    const y0 = Math.floor((minY - pad) / K) * K;
    const x1 = Math.ceil((maxX + pad) / K) * K;
    const y1 = Math.ceil((maxY + pad) / K) * K;
    const w = Math.max(1, Math.ceil((x1 - x0) / K));
    const h = Math.max(1, Math.ceil((y1 - y0) / K));
    if (!dark || dark.cv.width !== w || dark.cv.height !== h) {
      const [cv, d] = canvas(w, h);
      dark = { cv, c: d };
    }
    const d = dark.c;
    d.save();
    d.globalCompositeOperation = 'source-over';
    d.clearRect(0, 0, w, h);

    // Հավաքում ենք բոլոր տեսանելի սալիկները՝ առանց արանքում ճեղքի
    const i0 = Math.floor(x0 / FOG), i1 = Math.floor((x0 + w * K) / FOG);
    const j0 = Math.floor(y0 / FOG), j1 = Math.floor((y0 + h * K) / FOG);
    for (let i = i0; i <= i1; i++) {
      for (let j = j0; j <= j1; j++) {
        d.drawImage(
          seenTile(i, j).cv,
          (i * FOG - x0) / K,
          (j * FOG - y0) / K,
          FOG / K + 1,
          FOG / K + 1
        );
      }
    }

    // Թեթև ընդհանուր մթություն՝ միայն խաղացողի լույսի շրջանակից դուրս
    d.fillStyle = 'rgba(3,2,8,0.45)';
    d.fillRect(0, 0, w, h);

    const flick = r * (1.06 + Math.sin(t * 7) * 0.012 + Math.sin(t * 17) * 0.006);
    d.globalCompositeOperation = 'destination-out';
    d.drawImage(hole, (px - flick - x0) / K, (py - flick - y0) / K, (flick * 2) / K, (flick * 2) / K);

    // Անիմացիայից հետո ամբողջ գյուղը մշտապես մնում է առանց մթության
    if (villageLitFade > 0) {
      if (!villageHole) villageHole = makeVillageHole();
      const vx = (ZONES.village.x - x0) / K;
      const vy = (ZONES.village.y - y0) / K;
      const vrx = 1750 / K;
      const vry = 1200 / K;
      d.save();
      d.globalAlpha = villageLitFade;
      d.translate(vx, vy);
      d.scale(1, vry / vrx);
      d.drawImage(villageHole, -vrx, -vrx, vrx * 2, vrx * 2);
      d.restore();
    }
    d.restore();

    c.save();
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
    c.drawImage(dark.cv, x0, y0, w * K, h * K);
    c.restore();
  }


  const baseMotes = typeof window.drawAmbientMotes === 'function' ? window.drawAmbientMotes : null;
  window.drawAmbientMotes = function (c) {
    if (!active()) {
      if (windAudio) updateWindAudio(0);
      return baseMotes ? baseMotes(c) : undefined;
    }
    ready();
    const t = clock(), x0 = cam.x - viewW / 2, y0 = cam.y - viewH / 2;
    stepWind(t);

    const tile = (sw, sh, seed, fn) => {
      for (let i = Math.floor((x0 - 150) / sw); i <= (x0 + viewW + 150) / sw; i++)
        for (let j = Math.floor((y0 - 150) / sh); j <= (y0 + viewH + 150) / sh; j++) fn(i, j, (i + hash(i, j, seed)) * sw, (j + hash(i, j, seed + 1)) * sh);
    };

    // Մառախուղը սահում է քամու ուղղությամբ՝ առանց թռիչքների
    tile(620, 430, 300, (i, j, x, y) => {
      const raw = (windPhase * 0.045 + hash(i, j, 303)) % 1;
      const d = (raw - 0.5) * 620 * windDir;
      const w = 380 + hash(i, j, 302) * 260;
      c.globalAlpha = (0.32 + windVal * 0.1) * Math.sin(raw * Math.PI);
      c.drawImage(fogSpr, x + d - w / 2, y + Math.sin(windPhase * 0.25 + j) * 14 - w / 6, w, w / 3);
    });

    c.globalAlpha = 1; c.globalCompositeOperation = 'lighter';
    tile(190, 170, 310, (i, j, x, y) => {
      const px = x + Math.sin(t * 0.6 + i * 3 + j) * 34 + windVal * windDir * 12, py = y + Math.cos(t * 0.45 + i + j * 2) * 26, z = zoneAt(px, py);
      const p = Math.max(0, Math.sin(t * 1.7 + i * 5 + j * 3));
      const img = z === 'v' ? glowWarm : z === 'f2' ? glowPurple : z === 's' ? (hash(i, j, 312) < 0.35 ? glowWarm : glowCool) : (hash(i, j, 312) < 0.65 ? glowCool : glowPurple);
      glow(c, img, px, py, 5 + p * 9, z === 'v' ? p * 0.55 : z === 'w' ? p * 0.38 : 0.3 + p * 0.65);
    });

    // Քամու տակ պտտվող տերևներ
    c.globalCompositeOperation = 'source-over';
    tile(240, 240, 320, (i, j, x, y) => {
      const q = (windPhase * 0.12 + hash(i, j, 322)) % 1;
      const px = x + (q - 0.5) * (170 + windVal * 260) * windDir + Math.sin(q * 11 + i) * (24 + windVal * 16);
      const py = y + q * 210 - 105 + Math.cos(q * 9 + j) * (14 + windVal * 10);
      const z = zoneAt(px, py);
      c.globalAlpha = Math.sin(q * Math.PI) * 0.92;
      ell(c, px, py, 5.5, 2.6 * Math.abs(Math.sin(windPhase * 3 + i + j)) + 0.6, z === 'v' ? '#6d5a45' : z === 'f2' ? '#7a5296' : '#4f8a6a', INK, 1, windPhase * 1.8 + i);
    });

    // Տեսանելի քամու գծեր (թեթև stroke՝ 0 VRAM ծախս)
    const streakCount = Math.round(5 + windVal * 10);
    c.lineCap = 'round';
    for (let k = 0; k < streakCount; k++) {
      const spd = 0.28 + hash(k, 1, 701) * 0.3;
      const q = (windPhase * spd + hash(k, 2, 702)) % 1;
      const fade = Math.sin(q * Math.PI);
      if (fade < 0.08) continue;
      const len = 70 + windVal * 135 + hash(k, 3, 703) * 65;
      const sx = x0 - len + q * (viewW + len * 2);
      const sy = y0 + hash(k, 4, 704) * viewH;
      const wave = Math.sin(windPhase * 2.2 + k * 1.7 + q * 5) * 14;
      c.strokeStyle = `rgba(195, 225, 240, ${(0.055 + windVal * 0.1) * fade})`;
      c.lineWidth = 1.2 + hash(k, 5, 705) * 1.2;
      c.beginPath();
      c.moveTo(sx, sy + wave);
      c.quadraticCurveTo(sx + len * 0.5, sy - wave * 0.6, sx + len, sy + wave * 0.4);
      c.stroke();
    }

    c.globalAlpha = 1;
    for (let k = 0; k < 3; k++) {
      const q = (t * 0.035 + k * 0.37) % 1, span = viewW + 500, x = x0 - 250 + q * span, y = y0 + 90 + k * 130 + Math.sin(q * 11 + k) * 40, f = Math.sin(t * 8 + k * 2) * 12;
      c.fillStyle = 'rgba(8,6,14,0.3)'; c.beginPath(); c.ellipse(x + 30, y + 110, 14, 4, 0, 0, TAU); c.fill();
      poly(c, [[x - 24, y - f], [x - 8, y - 2], [x, y - 4], [x + 8, y - 2], [x + 24, y - f], [x + 7, y + 5], [x, y + 9], [x - 7, y + 5]], '#100d18', null);
    }
    if (!vignette || vignette.key !== viewW + 'x' + viewH) {
      const [cv, v] = canvas(viewW / 4 + 16, viewH / 4 + 16);
      const g = v.createRadialGradient(cv.width / 2, cv.height / 2, 40, cv.width / 2, cv.height / 2, Math.hypot(viewW, viewH) * 0.15);
      g.addColorStop(0, 'rgba(8,8,22,0)'); g.addColorStop(1, 'rgba(6,5,18,0.55)');
      v.fillStyle = g; v.fillRect(0, 0, cv.width, cv.height);
      vignette = { key: viewW + 'x' + viewH, cv };
    }
    c.drawImage(vignette.cv, x0 - 30, y0 - 30, viewW + 60, viewH + 60);
    drawDarkness(c, t);
  };


  // ================= բախումներ =================
  const baseUpdate = typeof window.update === 'function' ? window.update : null;
  window.update = function (dt, ...args) {
    const res = baseUpdate ? baseUpdate.call(this, dt, ...args) : undefined;
    const p = typeof player !== 'undefined' ? player : null;
    if (!active() || !p || !buckets) return res;
    const circle = (x, y, r) => {
      const dx = p.x - x, dy = p.y + 10 - y, d = Math.hypot(dx, dy), m = r + 9;
      if (d < m) {
        const nx = d > 0.01 ? dx / d : 1, ny = d > 0.01 ? dy / d : 0;
        p.x = x + nx * m;
        p.y = y + ny * m - 10;
      }
    };
    const bx0 = Math.floor((p.x - 280) / BKT), bx1 = Math.floor((p.x + 280) / BKT);
    const by0 = Math.floor((p.y - 280) / BKT), by1 = Math.floor((p.y + 280) / BKT);
    for (let bx = bx0; bx <= bx1; bx++) for (let by = by0; by <= by1; by++) {
      const st = buckets.get(bx + ',' + by);
      const wd = getWildBucket(bx, by);
      const list = st && wd.length ? st.concat(wd) : (st || wd);
      if (!list || !list.length) continue;
      for (const o of list) {
        const s = o.spr;
        if (Math.abs(o.x - p.x) > 260 || Math.abs(o.y - p.y) > 260) continue;
        if (s.box) {
          const { hw, hd, yaw } = s.box, cs = Math.cos(yaw), sn = Math.sin(yaw);
          const hw2 = hw + 9, hd2 = hd + 9;
          const X = p.x - o.x, Y = (p.y + 10 - o.y) / KY;
          let lx = X * cs + Y * sn, ly = -X * sn + Y * cs;
          if (Math.abs(lx) < hw2 && Math.abs(ly) < hd2) {
            if (hw2 - Math.abs(lx) < hd2 - Math.abs(ly)) lx = lx < 0 ? -hw2 : hw2; else ly = ly < 0 ? -hd2 : hd2;
            p.x = o.x + lx * cs - ly * sn;
            p.y = o.y + (lx * sn + ly * cs) * KY - 10;
          }
        } else if (s.posts) s.posts.forEach(([dx, dy]) => circle(o.x + dx, o.y + dy, 22));
        else if (s.r) circle(o.x, o.y, s.r);
      }
    }
    return res;
  };
})();
