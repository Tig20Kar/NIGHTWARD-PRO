/* NIGHTWARD — Անանցանելի մուգ-ֆենտեզի սարաշղթաներ (արտաքին սահման + Բալոտայի փակուղի) */
(() => {
  'use strict';

  const CONFIG = {
    outerMarginX: 760,       // Ազատ տարածք գոտիներից մինչև արտաքին ժայռերը
    outerMarginY: 740,
    ridgeHalfWidth: 145,     // Բալոտայի սարաշղթայի կոլիզիայի կիսալայնությունը
    // Ճահճի կենտրոնից մինչև սարերի սկիզբը (0.68 × ry):
    // Եթե խաղացողը կարողանում է կամրջի կողքով ճահճի մեջով անցնել, փոքրացրու մինչև 0.28–0.32
    swampGapRatio: 0.68,
    minBridgeClearance: 135  // Կամրջի համար երաշխավորված նվազագույն բացվածք (կենտրոնից)
  };

  let state = null;
  let lastSig = '';

  function createRng(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function readZones() {
    const Z = window.NightwardVillageZones || {
      sanctuary: { x: 0, y: 0, r: 450 },
      village: { x: 5300, y: 0, rx: 1120, ry: 760 },
      forest1: { x: -3800, y: -500, r: 850 },
      forest2: { x: -400, y: 3200, r: 850 }
    };
    const SW =
      window.NightwardSwampZone ||
      (window.getNightwardSwampZone && window.getNightwardSwampZone()) ||
      null;

    return {
      sanctuary: Z.sanctuary || { x: 0, y: 0, r: 450 },
      village:   Z.village   || { x: 5300, y: 0, rx: 1120, ry: 760 },
      forest1:   Z.forest1   || { x: -3800, y: -500, r: 850 },
      forest2:   Z.forest2   || { x: -400, y: 3200, r: 850 },
      swamp: SW ? {
        x: SW.x ?? SW.cx ?? 2650,
        y: SW.y ?? SW.cy ?? 0,
        rx: SW.rx || SW.r || 720,
        ry: SW.ry || SW.r || 500
      } : null
    };
  }

  function getSig(z) {
    return JSON.stringify([
      z.sanctuary.x, z.sanctuary.y,
      z.forest1.x, z.forest1.y, z.forest1.r,
      z.forest2.x, z.forest2.y, z.forest2.r,
      z.village.x, z.village.y, z.village.rx, z.village.ry,
      z.swamp ? [z.swamp.x, z.swamp.y, z.swamp.rx, z.swamp.ry] : null
    ]);
  }

  function pickStonePalette(x, y, z) {
    if (Math.hypot(x - z.forest2.x, y - z.forest2.y) < 1750) {
      return { lit: '#494063', mid: '#2d263f', dark: '#171324', rim: '#7b6ea3', pine: '#2d2444', snow: false };
    }
    if (Math.hypot(x - z.forest1.x, y - z.forest1.y) < 1750) {
      return { lit: '#3f5a69', mid: '#263945', dark: '#131f27', rim: '#6f96aa', pine: '#1c3e3f', snow: true };
    }
    if (z.swamp && Math.hypot(x - z.swamp.x, y - z.swamp.y) < 1500) {
      return { lit: '#3c554c', mid: '#24352f', dark: '#131e1a', rim: '#688d7c', pine: '#1d3c2b', snow: false };
    }
    if (Math.hypot(x - z.village.x, y - z.village.y) < 1850) {
      return { lit: '#534a41', mid: '#342e28', dark: '#1a1714', rim: '#87796a', pine: '#283623', snow: false };
    }
    return { lit: '#435266', mid: '#273140', dark: '#131823', rim: '#7289a6', pine: '#1e352b', snow: y < z.sanctuary.y - 600 };
  }

  function makePeak(x, y, w, h, z, rand) {
    const pal = pickStonePalette(x, y, z);
    return {
      x,
      y,
      w,
      h,
      apexX: x + (rand() - 0.5) * w * 0.22,
      apexY: y - h,
      shoulderL: 0.28 + rand() * 0.14,
      shoulderLY: 0.44 + rand() * 0.16,
      shoulderR: 0.26 + rand() * 0.14,
      shoulderRY: 0.42 + rand() * 0.18,
      crackX: (rand() - 0.5) * w * 0.14,
      hasSnow: pal.snow && h > 235 && rand() > 0.35,
      pal,
      pines: Array.from({ length: rand() > 0.35 ? 2 : 1 }, () => ({
        ox: (rand() - 0.5) * w * 0.72,
        oy: 6 + rand() * 26,
        s: 26 + rand() * 20
      }))
    };
  }

  function buildLinePeaks(peaks, points, spacing, minW, maxW, minH, maxH, spreadPerp, z, rand) {
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy);
      if (len < 1) continue;
      const nx = -dy / len;
      const ny = dx / len;
      const steps = Math.max(1, Math.round(len / spacing));

      for (let s = 0; s <= steps; s++) {
        if (i > 0 && s === 0) continue;
        const t = s / steps;
        const off = (rand() - 0.5) * spreadPerp;
        const px = a.x + dx * t + nx * off;
        const py = a.y + dy * t + ny * off;
        const w = minW + rand() * (maxW - minW);
        const h = minH + rand() * (maxH - minH);
        peaks.push(makePeak(px, py, w, h, z, rand));
      }
    }
  }

  function build() {
    const z = readZones();
    const sig = getSig(z);
    if (state && sig === lastSig) return;
    lastSig = sig;

    const r1 = z.forest1.rx || z.forest1.r || 850;
    const ry1 = z.forest1.ry || z.forest1.r || 850;
    const r2 = z.forest2.rx || z.forest2.r || 850;
    const ry2 = z.forest2.ry || z.forest2.r || 850;
    const rs = z.sanctuary.rx || z.sanctuary.r || 450;
    const rys = z.sanctuary.ry || z.sanctuary.r || 450;

    let minX = Math.min(z.forest1.x - r1, z.forest2.x - r2, z.sanctuary.x - rs);
    let maxX = Math.max(z.village.x + (z.village.rx || 1120), z.sanctuary.x + rs);
    let minY = Math.min(z.forest1.y - ry1, z.sanctuary.y - rys, z.village.y - (z.village.ry || 760));
    let maxY = Math.max(z.forest2.y + ry2, z.sanctuary.y + rys, z.village.y + (z.village.ry || 760));

    if (z.swamp) {
      minY = Math.min(minY, z.swamp.y - z.swamp.ry);
      maxY = Math.max(maxY, z.swamp.y + z.swamp.ry);
    }

    const bounds = {
      minX: minX - CONFIG.outerMarginX,
      maxX: maxX + CONFIG.outerMarginX,
      minY: minY - CONFIG.outerMarginY,
      maxY: maxY + CONFIG.outerMarginY
    };

    const rand = createRng(7742026);
    const ridges = [];

    if (z.swamp) {
      const sx = z.swamp.x;
      const sy = z.swamp.y;
      const gap = Math.max(CONFIG.minBridgeClearance, Math.round(z.swamp.ry * CONFIG.swampGapRatio));

      // Հյուսիսային սարաշղթա՝ արտաքին պատից մինչև Բալոտայի վերին եզր
      const northTopY = bounds.minY - 120;
      const northEndY = sy - gap;
      if (northEndY > northTopY + 120) {
        const span = northEndY - northTopY;
        ridges.push({
          id: 'swamp-north',
          halfWidth: CONFIG.ridgeHalfWidth,
          points: [
            { x: sx + 85,  y: northTopY },
            { x: sx - 110, y: northTopY + span * 0.28 },
            { x: sx + 95,  y: northTopY + span * 0.62 },
            { x: sx - 25,  y: northTopY + span * 0.85 },
            { x: sx,       y: northEndY }
          ]
        });
      }

      // Հարավային սարաշղթա՝ Բալոտայի ստորին եզրից մինչև հարավային պատ
      const southStartY = sy + gap;
      const southEndY = bounds.maxY + 120;
      if (southEndY > southStartY + 120) {
        const span = southEndY - southStartY;
        ridges.push({
          id: 'swamp-south',
          halfWidth: CONFIG.ridgeHalfWidth,
          points: [
            { x: sx,       y: southStartY },
            { x: sx - 115, y: southStartY + span * 0.24 },
            { x: sx + 75,  y: southStartY + span * 0.56 },
            { x: sx - 45,  y: southStartY + span * 0.82 },
            { x: sx + 60,  y: southEndY }
          ]
        });
      }
    }

    const peaks = [];

    // 1. Արտաքին 4 պատերի սարերը (երկշերտ՝ խորության համար)
    buildLinePeaks(peaks, [{ x: bounds.minX - 240, y: bounds.minY - 60 }, { x: bounds.maxX + 240, y: bounds.minY - 60 }], 165, 290, 420, 220, 340, 80, z, rand);
    buildLinePeaks(peaks, [{ x: bounds.minX - 180, y: bounds.minY + 35 }, { x: bounds.maxX + 180, y: bounds.minY + 35 }], 190, 230, 340, 145, 230, 50, z, rand);

    buildLinePeaks(peaks, [{ x: bounds.minX - 240, y: bounds.maxY + 90 }, { x: bounds.maxX + 240, y: bounds.maxY + 90 }], 165, 290, 420, 210, 320, 75, z, rand);
    buildLinePeaks(peaks, [{ x: bounds.minX - 180, y: bounds.maxY + 185 }, { x: bounds.maxX + 180, y: bounds.maxY + 185 }], 190, 260, 380, 175, 270, 50, z, rand);

    buildLinePeaks(peaks, [{ x: bounds.minX - 70, y: bounds.minY - 120 }, { x: bounds.minX - 70, y: bounds.maxY + 180 }], 150, 280, 410, 200, 310, 95, z, rand);
    buildLinePeaks(peaks, [{ x: bounds.maxX + 70, y: bounds.minY - 120 }, { x: bounds.maxX + 70, y: bounds.maxY + 180 }], 150, 280, 410, 200, 310, 95, z, rand);

    // 2. Բալոտայի վերևի ու ներքևի արգելապատնեշ սարերը (երկշերտ կիպ պատ)
    for (const ridge of ridges) {
      buildLinePeaks(peaks, ridge.points, 125, 265, 365, 195, 300, 105, z, rand);
      buildLinePeaks(peaks, ridge.points, 140, 200, 280, 130, 205, 165, z, rand);
    }

    // Տեսակավորում՝ վերևից ներքև նկարելու համար
    peaks.sort((a, b) => a.y - b.y);

    state = { bounds, ridges, peaks };
  }

  function ensureBuilt() {
    build();
  }

  function drawPineCluster(ctx, x, y, s, color) {
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(x, y + 3, s * 0.42, s * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.44, y);
    ctx.lineTo(x, y - s * 1.15);
    ctx.lineTo(x + s * 0.44, y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.beginPath();
    ctx.moveTo(x - s * 0.44, y);
    ctx.lineTo(x, y - s * 1.15);
    ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
  }

  function drawPeak(ctx, p) {
    const hw = p.w * 0.5;
    const lx = p.x - hw;
    const rx = p.x + hw;
    const slx = p.x - hw * p.shoulderL;
    const sly = p.y - p.h * p.shoulderLY;
    const srx = p.x + hw * p.shoulderR;
    const sry = p.y - p.h * p.shoulderRY;
    const midX = p.apexX + p.crackX;

    // Փափուկ ստվեր հողի վրա
    ctx.fillStyle = 'rgba(4, 6, 12, 0.52)';
    ctx.beginPath();
    ctx.ellipse(p.x + 10, p.y + 8, hw * 1.08, Math.max(18, p.h * 0.12), 0, 0, Math.PI * 2);
    ctx.fill();

    // Լեռան լուսավոր ձախ լանջ
    ctx.fillStyle = p.pal.lit;
    ctx.beginPath();
    ctx.moveTo(lx, p.y);
    ctx.lineTo(slx, sly);
    ctx.lineTo(p.apexX, p.apexY);
    ctx.lineTo(midX, p.y + 4);
    ctx.closePath();
    ctx.fill();

    // Լեռան միջին քարե մարմինը
    ctx.fillStyle = p.pal.mid;
    ctx.beginPath();
    ctx.moveTo(slx, sly);
    ctx.lineTo(p.apexX, p.apexY);
    ctx.lineTo(midX, p.y + 4);
    ctx.lineTo(p.x - hw * 0.25, p.y + 6);
    ctx.closePath();
    ctx.fill();

    // Լեռան խորը ստվերված աջ լանջ
    ctx.fillStyle = p.pal.dark;
    ctx.beginPath();
    ctx.moveTo(p.apexX, p.apexY);
    ctx.lineTo(srx, sry);
    ctx.lineTo(rx, p.y);
    ctx.lineTo(midX, p.y + 4);
    ctx.closePath();
    ctx.fill();

    // Լուսնային բարակ եզրագիծ ձախ վերին եզրով
    ctx.strokeStyle = p.pal.rim + '55';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx + hw * 0.08, p.y - p.h * 0.08);
    ctx.lineTo(slx, sly);
    ctx.lineTo(p.apexX, p.apexY);
    ctx.stroke();

    // Թեթև սառցե/ձյան գագաթ հյուսիսային բարձր ժայռերին
    if (p.hasSnow) {
      ctx.fillStyle = 'rgba(182, 206, 228, 0.22)';
      ctx.beginPath();
      ctx.moveTo(p.apexX, p.apexY);
      ctx.lineTo(p.apexX - hw * 0.22, p.apexY + p.h * 0.26);
      ctx.lineTo(p.apexX - hw * 0.04, p.apexY + p.h * 0.2);
      ctx.lineTo(p.apexX + hw * 0.14, p.apexY + p.h * 0.25);
      ctx.closePath();
      ctx.fill();
    }

    // Մուգ սոճիներ ժայռի ստորոտին
    for (const pine of p.pines) {
      drawPineCluster(ctx, p.x + pine.ox, p.y + pine.oy, pine.s, p.pal.pine);
    }
  }

  function drawAbyssOutside(ctx, left, right, top, bottom) {
    const B = state.bounds;
    const pad = 65;
    ctx.fillStyle = '#070a12';

    if (top < B.minY - pad) {
      ctx.fillRect(left, top, right - left, (B.minY - pad) - top);
    }
    if (bottom > B.maxY + pad) {
      ctx.fillRect(left, B.maxY + pad, right - left, bottom - (B.maxY + pad));
    }
    if (left < B.minX - pad) {
      ctx.fillRect(left, top, (B.minX - pad) - left, bottom - top);
    }
    if (right > B.maxX + pad) {
      ctx.fillRect(B.maxX + pad, top, right - (B.maxX + pad), bottom - top);
    }
  }

  // Նկարում է միայն տեսախցիկի տեսադաշտում գտնվող ժայռերը (աշխարհի կոորդինատներով)
  function draw(ctx, camObj, optVW, optVH) {
    if (!ctx) return;
    ensureBuilt();

    const c = camObj || (typeof cam !== 'undefined' ? cam : window.cam) || { x: 0, y: 0 };
    const vw = optVW || (typeof window.viewW !== 'undefined' ? window.viewW : window.innerWidth * 1.4);
    const vh = optVH || (typeof window.viewH !== 'undefined' ? window.viewH : window.innerHeight * 1.4);

    const left = c.x - vw * 0.5 - 380;
    const right = c.x + vw * 0.5 + 380;
    const top = c.y - vh * 0.5 - 420;
    const bottom = c.y + vh * 0.5 + 320;

    ctx.save();
    drawAbyssOutside(ctx, left, right, top, bottom);

    // Թեթև մութ ստորոտի շերտ Բալոտայի սարաշղթայի տակ
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const ridge of state.ridges) {
      ctx.beginPath();
      ridge.points.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.strokeStyle = 'rgba(5, 8, 15, 0.58)';
      ctx.lineWidth = ridge.halfWidth * 2.15;
      ctx.stroke();
    }

    for (const p of state.peaks) {
      if (p.x + p.w * 0.6 < left || p.x - p.w * 0.6 > right) continue;
      if (p.y + 40 < top || p.apexY - 20 > bottom) continue;
      drawPeak(ctx, p);
    }
    ctx.restore();
  }

  // Կոլիզիա խաղացողի և թշնամիների համար (վերադարձնում է true, եթե դիրքը շտկվել է)
  function resolveCollision(entity, radiusOverride) {
    if (!entity) return false;
    ensureBuilt();
    const er = radiusOverride ?? entity.r ?? entity.radius ?? 18;
    let moved = false;

    for (let pass = 0; pass < 2; pass++) {
      for (const ridge of state.ridges) {
        const pts = ridge.points;
        const hw = ridge.halfWidth;
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          const abx = b.x - a.x;
          const aby = b.y - a.y;
          const lenSq = abx * abx + aby * aby;
          let t = 0;
          if (lenSq > 1e-6) {
            t = Math.max(0, Math.min(1, ((entity.x - a.x) * abx + (entity.y - a.y) * aby) / lenSq));
          }
          const cx = a.x + abx * t;
          const cy = a.y + aby * t;
          const dx = entity.x - cx;
          const dy = entity.y - cy;
          const distSq = dx * dx + dy * dy;
          const minDist = hw + er;
          if (distSq < minDist * minDist) {
            const dist = Math.sqrt(distSq);
            if (dist > 1e-4) {
              const push = minDist - dist;
              entity.x += (dx / dist) * push;
              entity.y += (dy / dist) * push;
            } else {
              entity.x += entity.x <= cx ? -minDist : minDist;
            }
            moved = true;
          }
        }
      }
    }

    const B = state.bounds;
    if (entity.x < B.minX + er) { entity.x = B.minX + er; moved = true; }
    if (entity.x > B.maxX - er) { entity.x = B.maxX - er; moved = true; }
    if (entity.y < B.minY + er) { entity.y = B.minY + er; moved = true; }
    if (entity.y > B.maxY - er) { entity.y = B.maxY - er; moved = true; }

    return moved;
  }

  function isBlocked(x, y, radius = 18) {
    ensureBuilt();
    const B = state.bounds;
    if (x < B.minX + radius || x > B.maxX - radius || y < B.minY + radius || y > B.maxY - radius) {
      return true;
    }
    for (const ridge of state.ridges) {
      const pts = ridge.points;
      const minDist = ridge.halfWidth + radius;
      const minSq = minDist * minDist;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const abx = b.x - a.x;
        const aby = b.y - a.y;
        const lenSq = abx * abx + aby * aby;
        const t = lenSq > 1e-6 ? Math.max(0, Math.min(1, ((x - a.x) * abx + (y - a.y) * aby) / lenSq)) : 0;
        const dx = x - (a.x + abx * t);
        const dy = y - (a.y + aby * t);
        if (dx * dx + dy * dy < minSq) return true;
      }
    }
    return false;
  }

  window.NightwardMountains = {
    CONFIG,
    rebuild: () => { lastSig = ''; build(); },
    getBounds: () => { ensureBuilt(); return { ...state.bounds }; },
    draw,
    resolveCollision,
    isBlocked
  };
})();
