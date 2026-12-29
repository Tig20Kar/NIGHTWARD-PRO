/* NIGHTWARD — Հին մագաղաթյա RPG աշխարհի քարտեզ (ամբողջական սարաշղթայով և Բալոտայի արգելապատնեշով) */
(() => {
  'use strict';

  let isOpen = false;
  let wasPlaying = false;
  let overlay = null;
  let stageEl = null;
  let mapCanvas = null;
  let routeSvg = null;
  let pinsLayer = null;
  let playerPin = null;
  let statusEl = null;
  let hintEl = null;
  let footerBar = null;

  let cachedCanvas = null;
  let cacheKey = '';
  let stageW = 0;
  let stageH = 0;
  let activeZones = [];
  let activeEdges = [];
  let selectedZoneId = null;

  // Հավասարակշռված դիրքեր հովտի ներսում՝ արտաքին սարերից հեռու
  const MAP_POS = {
    forest1:   { x: 0.19,  y: 0.385, labelDy: 0.145, note: 'Մշուշոտ կապույտ անտառ' },
    sanctuary: { x: 0.39,  y: 0.44,  labelDy: -0.145, note: 'Ծնվելու խաղաղ սրբավայր' },
    forest2:   { x: 0.39,  y: 0.675, labelDy: 0.115, note: 'Խորը մանուշակագույն անտառ' },
    swamp:     { x: 0.62,  y: 0.445, labelDy: -0.115, note: 'Ճահիճ և միակ կամուրջը դեպի գյուղ' },
    village:   { x: 0.815, y: 0.43,  labelDy: 0.145, note: 'Գյուղ և զանգակատուն' }
  };

  function getPlayer() {
    if (typeof player !== 'undefined' && player) return player;
    return window.player || null;
  }

  function isGamePlaying() {
    return typeof gameState !== 'undefined' && gameState === 'playing';
  }

  function isInMenu() {
    return typeof gameState !== 'undefined' && gameState === 'menu';
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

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

  function evalQuad(p0, cp, p1, t) {
    const mt = 1 - t;
    return {
      x: mt * mt * p0.x + 2 * mt * t * cp.x + t * t * p1.x,
      y: mt * mt * p0.y + 2 * mt * t * cp.y + t * t * p1.y
    };
  }

  function evalQuadTangent(p0, cp, p1, t) {
    return {
      x: 2 * (1 - t) * (cp.x - p0.x) + 2 * t * (p1.x - cp.x),
      y: 2 * (1 - t) * (cp.y - p0.y) + 2 * t * (p1.y - cp.y)
    };
  }

  function getZones() {
    const Z = window.NightwardVillageZones || {
      sanctuary: { x: 0, y: 0, r: 450 },
      village: { x: 5300, y: 0, rx: 1120, ry: 760 },
      forest1: { x: -3800, y: -500, r: 850 },
      forest2: { x: -400, y: 3200, r: 850 }
    };
    const SW =
      window.NightwardSwampZone ||
      (window.getNightwardSwampZone && window.getNightwardSwampZone());

    const make = (id, label, accent, raw) => ({
      id,
      label,
      accent,
      note: MAP_POS[id].note,
      mx: MAP_POS[id].x,
      my: MAP_POS[id].y,
      labelDy: MAP_POS[id].labelDy,
      wx: raw.x ?? raw.cx ?? 0,
      wy: raw.y ?? raw.cy ?? 0,
      rx: raw.rx || raw.r || 450,
      ry: raw.ry || raw.r || 450
    });

    const list = [
      make('forest1',   'Անտառ 1',          '#2c6f73', Z.forest1 || { x: -3800, y: -500, r: 850 }),
      make('sanctuary', 'Ռունական կենտրոն', '#1f7068', Z.sanctuary || { x: 0, y: 0, r: 450 }),
      make('forest2',   'Անտառ 2',          '#5f437e', Z.forest2 || { x: -400, y: 3200, r: 850 }),
      make('village',   'Գյուղ',            '#8a5520', Z.village || { x: 5300, y: 0, rx: 1120, ry: 760 })
    ];
    if (SW) {
      list.push(
        make('swamp', 'Բալոտա', '#2f6a45', {
          x: SW.x ?? SW.cx ?? 2650,
          y: SW.y ?? SW.cy ?? 0,
          rx: SW.rx || SW.r || 720,
          ry: SW.ry || SW.r || 500
        })
      );
    }
    return list;
  }

  function buildEdges(zones) {
    const byId = Object.fromEntries(zones.map((z) => [z.id, z]));
    const edges = [];
    const add = (aId, bId, cp) => {
      if (byId[aId] && byId[bId]) {
        edges.push({ a: byId[aId], b: byId[bId], cp });
      }
    };
    add('sanctuary', 'forest1', { x: 0.285, y: 0.385 });
    add('sanctuary', 'forest2', { x: 0.402, y: 0.565 });
    if (byId.swamp) {
      add('sanctuary', 'swamp', { x: 0.505, y: 0.44 });
      add('swamp', 'village', { x: 0.72, y: 0.445 });
    } else {
      add('sanctuary', 'village', { x: 0.605, y: 0.42 });
    }
    return edges;
  }

  function getDirectionArm(dx, dy) {
    const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (deg >= -22.5 && deg < 22.5) return '→ Արլ';
    if (deg >= 22.5 && deg < 67.5) return '↘ Հվ-Արլ';
    if (deg >= 67.5 && deg < 112.5) return '↓ Հվ';
    if (deg >= 112.5 && deg < 157.5) return '↙ Հվ-Արմ';
    if (deg >= 157.5 || deg < -157.5) return '← Արմ';
    if (deg >= -157.5 && deg < -112.5) return '↖ Հս-Արմ';
    if (deg >= -112.5 && deg < -67.5) return '↑ Հս';
    return '↗ Հս-Արլ';
  }

  function formatMeters(worldDist) {
    const m = Math.round(worldDist / 10);
    return `${m} մ`;
  }

  function projectPlayerToMap(p, cw, ch) {
    if (!p || !activeEdges.length) return { x: 0.39, y: 0.44 };

    let bestEdge = null;
    let bestDist = Infinity;
    let bestT = 0;
    let bestPerp = 0;

    for (const e of activeEdges) {
      const vx = e.b.wx - e.a.wx;
      const vy = e.b.wy - e.a.wy;
      const lenSq = vx * vx + vy * vy;
      if (lenSq < 1e-4) continue;
      const len = Math.sqrt(lenSq);
      const t = clamp(((p.x - e.a.wx) * vx + (p.y - e.a.wy) * vy) / lenSq, 0, 1);
      const qx = e.a.wx + t * vx;
      const qy = e.a.wy + t * vy;
      const dist = Math.hypot(p.x - qx, p.y - qy);
      if (dist < bestDist) {
        bestDist = dist;
        bestEdge = e;
        bestT = t;
        bestPerp = (p.x - qx) * (-vy / len) + (p.y - qy) * (vx / len);
      }
    }

    if (!bestEdge) return { x: 0.39, y: 0.44 };

    const base = evalQuad(
      { x: bestEdge.a.mx, y: bestEdge.a.my },
      bestEdge.cp,
      { x: bestEdge.b.mx, y: bestEdge.b.my },
      bestT
    );

    const tan = evalQuadTangent(
      { x: bestEdge.a.mx * cw, y: bestEdge.a.my * ch },
      { x: bestEdge.cp.x * cw, y: bestEdge.cp.y * ch },
      { x: bestEdge.b.mx * cw, y: bestEdge.b.my * ch },
      bestT
    );
    const tLen = Math.hypot(tan.x, tan.y) || 1;
    const nx = -tan.y / tLen;
    const ny = tan.x / tLen;

    const shiftPx = Math.tanh(bestPerp / 1350) * Math.min(cw, ch) * 0.2;
    return {
      x: clamp(base.x + (nx * shiftPx) / Math.max(1, cw), 0.11, 0.89),
      y: clamp(base.y + (ny * shiftPx) / Math.max(1, ch), 0.17, 0.84)
    };
  }

  function injectStyles() {
    if (document.getElementById('nw-antique-map-styles')) return;
    const style = document.createElement('style');
    style.id = 'nw-antique-map-styles';
    style.textContent = `
      #nw-fullmap-overlay {
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 18px;
        background: radial-gradient(circle at 50% 45%, rgba(28, 22, 16, 0.96) 0%, rgba(10, 8, 6, 0.99) 70%, #050403 100%);
        font-family: "Noto Serif Armenian", "Noto Sans Armenian", Georgia, serif;
        user-select: none;
        opacity: 0;
        transition: opacity 0.15s ease;
      }
      #nw-fullmap-overlay.is-open { opacity: 1; }

      .nw-atlas-card {
        position: relative;
        width: min(90vw, 1020px);
        background: #23180f;
        border: 2px solid #8c6939;
        border-radius: 16px;
        box-shadow:
          0 30px 90px rgba(0, 0, 0, 0.9),
          0 0 0 4px #18100a,
          0 0 0 5px rgba(212, 174, 106, 0.35),
          inset 0 0 24px rgba(0, 0, 0, 0.55);
        overflow: hidden;
        transform: scale(0.97);
        transition: transform 0.18s cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      #nw-fullmap-overlay.is-open .nw-atlas-card { transform: scale(1); }

      .nw-atlas-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 11px 18px;
        background: linear-gradient(180deg, #2f2014 0%, #1e140c 100%);
        border-bottom: 1px solid rgba(209, 168, 98, 0.38);
      }
      .nw-atlas-title-row {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }
      .nw-atlas-diamond {
        width: 8px;
        height: 8px;
        background: #d8ae63;
        transform: rotate(45deg);
        box-shadow: 0 0 8px rgba(216, 174, 99, 0.7);
        flex-shrink: 0;
      }
      .nw-atlas-title {
        font-size: 14.5px;
        font-weight: 800;
        letter-spacing: 0.08em;
        color: #f0d7a6;
        white-space: nowrap;
      }
      .nw-atlas-status {
        font-family: "Noto Sans Armenian", system-ui, sans-serif;
        font-size: 11.5px;
        font-weight: 600;
        color: #e8cfa0;
        background: rgba(216, 174, 99, 0.12);
        border: 1px solid rgba(216, 174, 99, 0.3);
        border-radius: 999px;
        padding: 3px 10px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .nw-atlas-close {
        font-family: "Noto Sans Armenian", system-ui, sans-serif;
        background: rgba(255, 232, 185, 0.08);
        color: #f1dec0;
        border: 1px solid rgba(216, 174, 99, 0.38);
        border-radius: 9px;
        padding: 6px 13px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.15s, border-color 0.15s;
      }
      .nw-atlas-close:hover {
        background: rgba(216, 174, 99, 0.2);
        border-color: #e6c178;
      }

      .nw-atlas-stage {
        position: relative;
        width: 100%;
        aspect-ratio: 2.08 / 1;
        max-height: 64vh;
        min-height: 260px;
        background: #b89662;
        overflow: hidden;
      }
      .nw-atlas-canvas {
        width: 100%;
        height: 100%;
        display: block;
      }
      .nw-route-svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 2;
      }
      .nw-atlas-pins {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 3;
      }

      .nw-map-label {
        position: absolute;
        transform: translate(-50%, -50%);
        background: rgba(238, 219, 181, 0.92);
        border: 1px solid rgba(72, 46, 22, 0.62);
        border-radius: 6px;
        padding: 2px 9px;
        color: #2f1d0e;
        font-size: 12px;
        font-weight: 800;
        letter-spacing: 0.02em;
        white-space: nowrap;
        box-shadow: 0 2px 7px rgba(35, 22, 9, 0.34);
        pointer-events: auto;
        cursor: pointer;
        transition: transform 0.14s ease, background 0.14s ease, border-color 0.14s ease;
      }
      .nw-map-label:hover,
      .nw-map-label.is-selected {
        transform: translate(-50%, -55%) scale(1.06);
        background: rgba(248, 232, 198, 0.98);
        border-color: #8f2318;
        color: #5b140d;
      }
      .nw-map-label.is-current {
        box-shadow: 0 0 0 2px rgba(143, 35, 24, 0.48), 0 3px 8px rgba(45, 28, 12, 0.38);
      }

      .nw-player-pin {
        position: absolute;
        width: 14px;
        height: 14px;
        transform: translate(-50%, -50%);
        border-radius: 50%;
        background: radial-gradient(circle at 35% 32%, #e04736 0%, #a51e14 68%, #630f09 100%);
        border: 2px solid #f6e6c3;
        box-shadow: 0 2px 8px rgba(40, 12, 8, 0.72);
        z-index: 4;
        pointer-events: none;
      }
      .nw-player-pin::before {
        content: '';
        position: absolute;
        inset: -7px;
        border-radius: 50%;
        border: 2px solid rgba(175, 32, 22, 0.75);
        animation: nwSealPulse 1.7s ease-out infinite;
      }
      .nw-player-tag {
        position: absolute;
        top: -19px;
        left: 50%;
        transform: translateX(-50%);
        font-family: "Noto Sans Armenian", system-ui, sans-serif;
        font-size: 9.5px;
        font-weight: 800;
        color: #fff6e5;
        background: #8f2017;
        padding: 1px 5px;
        border-radius: 4px;
        white-space: nowrap;
        box-shadow: 0 1px 4px rgba(0,0,0,0.45);
      }
      @keyframes nwSealPulse {
        0%   { transform: scale(0.55); opacity: 0.95; }
        100% { transform: scale(1.7); opacity: 0; }
      }

      .nw-mini-hint {
        position: absolute;
        right: 22px;
        bottom: 18px;
        z-index: 4;
        font-family: "Noto Sans Armenian", system-ui, sans-serif;
        font-size: 11px;
        font-weight: 700;
        color: #2f1d0e;
        background: rgba(242, 224, 187, 0.94);
        border: 1px solid rgba(80, 50, 24, 0.6);
        border-radius: 8px;
        padding: 5px 10px;
        box-shadow: 0 3px 12px rgba(28, 17, 7, 0.45);
        max-width: 65%;
        pointer-events: none;
      }

      .nw-atlas-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 6px 12px;
        padding: 9px 18px;
        background: #1b120b;
        border-top: 1px solid rgba(209, 168, 98, 0.25);
        font-family: "Noto Sans Armenian", system-ui, sans-serif;
      }
      .nw-dist-list {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px 10px;
      }
      .nw-dist-chip {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 11px;
        color: #e4cfa6;
        background: rgba(216, 174, 99, 0.08);
        border: 1px solid rgba(216, 174, 99, 0.2);
        border-radius: 999px;
        padding: 2px 9px;
        cursor: pointer;
        transition: background 0.14s, border-color 0.14s;
      }
      .nw-dist-chip:hover,
      .nw-dist-chip.is-selected {
        background: rgba(216, 174, 99, 0.22);
        border-color: rgba(236, 198, 128, 0.65);
        color: #fff2d6;
      }
      .nw-dist-chip b { color: #f6d590; font-weight: 700; }
      .nw-scale-note {
        font-size: 10.5px;
        color: rgba(224, 200, 155, 0.62);
        white-space: nowrap;
      }

      @media (max-width: 720px) {
        #nw-fullmap-overlay { padding: 10px; }
        .nw-atlas-header { padding: 9px 12px; }
        .nw-atlas-title { font-size: 12.5px; }
        .nw-atlas-status { display: none; }
        .nw-atlas-stage { aspect-ratio: 1.52 / 1; max-height: 60vh; }
        .nw-map-label { font-size: 10px; padding: 2px 6px; }
        .nw-mini-hint { font-size: 10px; right: 10px; bottom: 10px; padding: 4px 8px; }
        .nw-atlas-footer { padding: 8px 12px; }
        .nw-scale-note { display: none; }
      }
    `;
    document.head.appendChild(style);
  }

  function createOverlay() {
    if (overlay) return;
    injectStyles();

    overlay = document.createElement('div');
    overlay.id = 'nw-fullmap-overlay';
    overlay.innerHTML = `
      <div class="nw-atlas-card" role="dialog" aria-label="Աշխարհի քարտեզ">
        <div class="nw-atlas-header">
          <div class="nw-atlas-title-row">
            <span class="nw-atlas-diamond"></span>
            <span class="nw-atlas-title">ԱՇԽԱՐՀԻ ՔԱՐՏԵԶ</span>
            <span class="nw-atlas-status" id="nw-atlas-status">Բաց տարածք</span>
          </div>
          <button class="nw-atlas-close" id="nw-fullmap-close" type="button">✕ Փակել · ESC / M</button>
        </div>

        <div class="nw-atlas-stage" id="nw-atlas-stage">
          <canvas class="nw-atlas-canvas" id="nw-atlas-canvas"></canvas>
          <svg class="nw-route-svg" id="nw-route-svg"></svg>
          <div class="nw-atlas-pins" id="nw-atlas-pins">
            <div class="nw-player-pin" id="nw-player-pin"><span class="nw-player-tag">Դու</span></div>
          </div>
          <div class="nw-mini-hint" id="nw-mini-hint">Սեղմիր վայրի վրա՝ ուղղությունն ու հեռավորությունը տեսնելու համար</div>
        </div>

        <div class="nw-atlas-footer">
          <div class="nw-dist-list" id="nw-dist-list"></div>
          <div class="nw-scale-note">Սխեմատիկ քարտեզ · հեռավորությունները՝ իրական</div>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    stageEl = overlay.querySelector('#nw-atlas-stage');
    mapCanvas = overlay.querySelector('#nw-atlas-canvas');
    routeSvg = overlay.querySelector('#nw-route-svg');
    pinsLayer = overlay.querySelector('#nw-atlas-pins');
    playerPin = overlay.querySelector('#nw-player-pin');
    statusEl = overlay.querySelector('#nw-atlas-status');
    hintEl = overlay.querySelector('#nw-mini-hint');
    footerBar = overlay.querySelector('#nw-dist-list');

    overlay.querySelector('#nw-fullmap-close').addEventListener('click', closeMap);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeMap();
    });
  }

  // --- Հին ձեռագիր քարտեզի նկարչություն ---

  function drawMountain(ctx, x, y, w, h, dpr, tone = 0) {
    ctx.save();
    const peakOffset = (tone - 0.5) * w * 0.14;
    const px = x + peakOffset;
    const py = y - h;

    // Փափուկ ստվեր ստորոտին
    ctx.fillStyle = 'rgba(72, 46, 20, 0.22)';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.04, y + h * 0.04, w * 0.56, Math.max(2 * dpr, h * 0.12), 0, 0, Math.PI * 2);
    ctx.fill();

    // Լեռան լուսավոր ձախ և հիմքային մարմինը
    ctx.beginPath();
    ctx.moveTo(x - w * 0.52, y);
    ctx.lineTo(x - w * 0.2, y - h * 0.58);
    ctx.lineTo(px, py);
    ctx.lineTo(x + w * 0.22, y - h * 0.52);
    ctx.lineTo(x + w * 0.52, y);
    ctx.closePath();

    const g = ctx.createLinearGradient(x - w * 0.4, py, x + w * 0.45, y);
    g.addColorStop(0, '#c8a774');
    g.addColorStop(0.55, '#ad8855');
    g.addColorStop(1, '#7a5933');
    ctx.fillStyle = g;
    ctx.fill();

    // Ստվերված աջ կողմ (դասական ատլասային ստվերագծում)
    ctx.fillStyle = 'rgba(66, 40, 18, 0.42)';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(x + w * 0.22, y - h * 0.52);
    ctx.lineTo(x + w * 0.52, y);
    ctx.lineTo(x + w * 0.05, y);
    ctx.lineTo(x - w * 0.06, y - h * 0.34);
    ctx.lineTo(px + w * 0.02, y - h * 0.62);
    ctx.closePath();
    ctx.fill();

    // Թեթև լուսավոր ձյուն/գագաթ բարձր լեռների վրա
    if (h > 22 * dpr) {
      ctx.fillStyle = 'rgba(244, 232, 206, 0.42)';
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - w * 0.14, py + h * 0.28);
      ctx.lineTo(px - w * 0.02, py + h * 0.21);
      ctx.lineTo(px + w * 0.11, py + h * 0.27);
      ctx.closePath();
      ctx.fill();
    }

    // Մելանի եզրագիծ և լեռնաշղթայի կոտրվածք
    ctx.strokeStyle = 'rgba(54, 33, 15, 0.8)';
    ctx.lineWidth = 1.2 * dpr;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x - w * 0.52, y);
    ctx.lineTo(x - w * 0.2, y - h * 0.58);
    ctx.lineTo(px, py);
    ctx.lineTo(x + w * 0.22, y - h * 0.52);
    ctx.lineTo(x + w * 0.52, y);
    ctx.stroke();

    ctx.lineWidth = 0.85 * dpr;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(x - w * 0.05, y - h * 0.36);
    ctx.lineTo(x + w * 0.04, y - h * 0.08);
    ctx.stroke();

    // Փոքրիկ ստվերագծեր աջ լանջին
    ctx.strokeStyle = 'rgba(48, 28, 12, 0.38)';
    ctx.lineWidth = 0.75 * dpr;
    for (let k = 1; k <= 2; k++) {
      const sy = y - h * (0.18 + k * 0.22);
      ctx.beginPath();
      ctx.moveTo(x + w * (0.04 + k * 0.02), sy);
      ctx.lineTo(x + w * (0.28 - k * 0.04), sy + h * 0.1);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawMountainChain(ctx, bw, bh, dpr, pts, opt, rand) {
    const stepPx = (opt.step || 0.04) * Math.min(bw, bh);
    const items = [];

    for (let i = 0; i < pts.length - 1; i++) {
      const ax = pts[i][0] * bw;
      const ay = pts[i][1] * bh;
      const bx = pts[i + 1][0] * bw;
      const by = pts[i + 1][1] * bh;
      const segLen = Math.hypot(bx - ax, by - ay);
      const steps = Math.max(1, Math.round(segLen / Math.max(12, stepPx)));

      for (let s = 0; s <= steps; s++) {
        if (i > 0 && s === 0) continue;
        const t = s / steps;
        const jx = (rand() - 0.5) * (opt.jitterX || 0.012) * bw;
        const jy = (rand() - 0.5) * (opt.jitterY || 0.012) * bh;
        const w = (opt.minW + rand() * (opt.maxW - opt.minW)) * Math.min(bw, bh);
        const h = (opt.minH + rand() * (opt.maxH - opt.minH)) * Math.min(bw, bh);
        items.push({ x: ax + (bx - ax) * t + jx, y: ay + (by - ay) * t + jy, w, h, tone: rand() });
      }
    }

    // Թողնում ենք վերևից ներքև կարգով՝ իրական խորության համար
    items.sort((a, b) => a.y - b.y);
    for (const m of items) {
      drawMountain(ctx, m.x, m.y, m.w, m.h, dpr, m.tone);
    }

    if (opt.withPines) {
      for (const m of items) {
        if (rand() > 0.48) {
          const px = m.x + (rand() - 0.5) * m.w * 0.72;
          const py = m.y + (0.04 + rand() * 0.14) * m.h;
          drawPine(ctx, px, py, (0.019 + rand() * 0.008) * Math.min(bw, bh), dpr);
        }
      }
    }
  }

  function drawPine(ctx, x, y, s, dpr) {
    ctx.save();
    ctx.fillStyle = '#4a321b';
    ctx.fillRect(x - s * 0.1, y - s * 0.25, s * 0.2, s * 0.34);

    ctx.fillStyle = 'rgba(46, 78, 56, 0.8)';
    ctx.strokeStyle = 'rgba(34, 24, 12, 0.72)';
    ctx.lineWidth = 0.85 * dpr;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.42, y - s * 0.14);
    ctx.lineTo(x, y - s * 0.96);
    ctx.lineTo(x + s * 0.42, y - s * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawHill(ctx, x, y, r, dpr) {
    ctx.save();
    ctx.strokeStyle = 'rgba(86, 56, 28, 0.32)';
    ctx.lineWidth = 1.1 * dpr;
    ctx.beginPath();
    ctx.arc(x, y + r * 0.55, r, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
    ctx.restore();
  }

  function drawInkTree(ctx, x, y, s, tint, dpr) {
    ctx.save();
    ctx.fillStyle = '#4e351e';
    ctx.fillRect(x - s * 0.12, y - s * 0.25, s * 0.24, s * 0.42);

    ctx.fillStyle = tint;
    ctx.strokeStyle = '#382412';
    ctx.lineWidth = 1.05 * dpr;
    ctx.beginPath();
    ctx.arc(x, y - s * 0.62, s * 0.52, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 240, 200, 0.16)';
    ctx.beginPath();
    ctx.arc(x - s * 0.14, y - s * 0.74, s * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCottage(ctx, x, y, s, dpr) {
    ctx.save();
    ctx.fillStyle = '#d4b482';
    ctx.strokeStyle = '#382210';
    ctx.lineWidth = 1.2 * dpr;
    ctx.fillRect(x - s * 0.55, y - s * 0.25, s * 1.1, s * 0.65);
    ctx.strokeRect(x - s * 0.55, y - s * 0.25, s * 1.1, s * 0.65);

    ctx.fillStyle = '#7e4024';
    ctx.beginPath();
    ctx.moveTo(x - s * 0.72, y - s * 0.22);
    ctx.lineTo(x, y - s * 0.85);
    ctx.lineTo(x + s * 0.72, y - s * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#3b2412';
    ctx.fillRect(x - s * 0.14, y + s * 0.05, s * 0.28, s * 0.35);
    ctx.restore();
  }

  function drawAntiqueCompass(ctx, cx, cy, r, dpr) {
    ctx.save();
    ctx.translate(cx, cy);

    ctx.fillStyle = 'rgba(232, 208, 162, 0.62)';
    ctx.strokeStyle = 'rgba(66, 42, 20, 0.78)';
    ctx.lineWidth = 1.4 * dpr;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.setLineDash([2 * dpr, 3 * dpr]);
    ctx.lineWidth = 0.9 * dpr;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(92, 60, 30, 0.35)';
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate(Math.PI / 4 + (i * Math.PI) / 2);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.56);
      ctx.lineTo(r * 0.12, 0);
      ctx.lineTo(-r * 0.12, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.74);
      ctx.lineTo(r * 0.17, 0);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = i === 0 ? '#942218' : '#3c2512';
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, -r * 0.74);
      ctx.lineTo(-r * 0.17, 0);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = '#e7d1a7';
      ctx.fill();
      ctx.strokeStyle = '#3c2512';
      ctx.lineWidth = 0.85 * dpr;
      ctx.stroke();
      ctx.restore();
    }

    ctx.font = `800 ${Math.round(r * 0.31)}px "Noto Sans Armenian", serif`;
    ctx.fillStyle = '#5e1a12';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('Հս', 0, -r - 2 * dpr);
    ctx.fillStyle = '#3e2713';
    ctx.textBaseline = 'top';
    ctx.fillText('Հվ', 0, r + 2 * dpr);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Արլ', r + 4 * dpr, 0);
    ctx.textAlign = 'right';
    ctx.fillText('Արմ', -r - 4 * dpr, 0);
    ctx.restore();
  }

  function bakeParchmentMap(force) {
    const rect = stageEl.getBoundingClientRect();
    const cssW = Math.max(320, Math.round(rect.width || Math.min(window.innerWidth * 0.9, 1000)));
    const cssH = Math.max(220, Math.round(rect.height || cssW / 2.08));
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const bw = Math.round(cssW * dpr);
    const bh = Math.round(cssH * dpr);
    stageW = cssW;
    stageH = cssH;

    activeZones = getZones();
    activeEdges = buildEdges(activeZones);

    const key = `${activeZones.some((z) => z.id === 'swamp') ? 'sw' : 'ns'}|${bw}x${bh}`;
    if (!force && cachedCanvas && cacheKey === key) {
      mapCanvas.width = bw;
      mapCanvas.height = bh;
      mapCanvas.getContext('2d').drawImage(cachedCanvas, 0, 0);
      return;
    }

    if (!cachedCanvas) cachedCanvas = document.createElement('canvas');
    cachedCanvas.width = bw;
    cachedCanvas.height = bh;
    const ctx = cachedCanvas.getContext('2d');
    const rand = createRng(1692);
    const sScale = Math.min(bw, bh);
    const m = 11 * dpr;
    const m2 = 17 * dpr;

    // 1. Մագաղաթի տաք ֆոն
    const base = ctx.createRadialGradient(bw * 0.5, bh * 0.48, bw * 0.08, bw * 0.5, bh * 0.5, bw * 0.68);
    base.addColorStop(0, '#ead6ae');
    base.addColorStop(0.58, '#d5b47f');
    base.addColorStop(0.86, '#b0874e');
    base.addColorStop(1, '#79542b');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, bw, bh);

    // Թեթև թեյագույն բծեր ու հատիկներ
    for (let i = 0; i < 16; i++) {
      const sx = rand() * bw;
      const sy = rand() * bh;
      const sr = (0.08 + rand() * 0.2) * bw;
      const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr);
      sg.addColorStop(0, rand() > 0.5 ? 'rgba(128, 86, 40, 0.09)' : 'rgba(255, 244, 214, 0.14)');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(72, 46, 20, 0.08)' : 'rgba(255, 244, 218, 0.10)';
      ctx.fillRect(rand() * bw, rand() * bh, dpr * (0.9 + rand() * 1.4), dpr * 0.9);
    }

    // Ծալված թղթի նուրբ գծեր
    ctx.save();
    ctx.strokeStyle = 'rgba(92, 58, 26, 0.11)';
    ctx.lineWidth = 1.2 * dpr;
    ctx.beginPath();
    ctx.moveTo(bw * 0.33, 0); ctx.lineTo(bw * 0.33, bh);
    ctx.moveTo(bw * 0.67, 0); ctx.lineTo(bw * 0.67, bh);
    ctx.moveTo(0, bh * 0.5);  ctx.lineTo(bw, bh * 0.5);
    ctx.stroke();
    ctx.restore();

    // Ներքին քարտեզի դաշտը կտրում ենք շրջանակով, որ սարերը կոկիկ մնան ներսում
    ctx.save();
    ctx.beginPath();
    ctx.rect(m2, m2, bw - m2 * 2, bh - m2 * 2);
    ctx.clip();

    // 2. Ներքին բլուրներ դատարկ տարածքներում
    const hills = [
      [0.29, 0.25, 0.028], [0.49, 0.26, 0.032], [0.73, 0.26, 0.028],
      [0.50, 0.65, 0.034], [0.74, 0.69, 0.032], [0.80, 0.74, 0.028],
      [0.25, 0.64, 0.027], [0.75, 0.59, 0.024]
    ];
    for (const [x, y, r] of hills) {
      drawHill(ctx, x * bw, y * bh, r * bw, dpr);
    }

    // 3. Գոտիների գունային ֆոն և ճանապարհներ
    for (const e of activeEdges) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(e.a.mx * bw, e.a.my * bh);
      ctx.quadraticCurveTo(e.cp.x * bw, e.cp.y * bh, e.b.mx * bw, e.b.my * bh);
      ctx.strokeStyle = 'rgba(130, 92, 48, 0.34)';
      ctx.lineWidth = 10 * dpr;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(66, 42, 20, 0.72)';
      ctx.lineWidth = 2.1 * dpr;
      ctx.setLineDash([7 * dpr, 5 * dpr]);
      ctx.stroke();
      ctx.restore();
    }

    // 4. ՀՅՈՒՍԻՍԱՅԻՆ արտաքին սարաշղթա (ետևի շերտ)
    drawMountainChain(ctx, bw, bh, dpr, [[0.03, 0.115], [0.5, 0.105], [0.97, 0.115]], {
      step: 0.068, jitterX: 0.008, jitterY: 0.012,
      minW: 0.095, maxW: 0.14, minH: 0.075, maxH: 0.115, withPines: true
    }, rand);
    drawMountainChain(ctx, bw, bh, dpr, [[0.05, 0.145], [0.35, 0.138], [0.62, 0.142], [0.95, 0.145]], {
      step: 0.072, jitterX: 0.008, jitterY: 0.01,
      minW: 0.078, maxW: 0.115, minH: 0.052, maxH: 0.088, withPines: true
    }, rand);

    // 5. ԱՐԵՎՄՏՅԱՆ և ԱՐԵՎԵԼՅԱՆ արտաքին սարաշղթաներ
    drawMountainChain(ctx, bw, bh, dpr, [[0.055, 0.16], [0.062, 0.52], [0.055, 0.90]], {
      step: 0.055, jitterX: 0.012, jitterY: 0.008,
      minW: 0.095, maxW: 0.135, minH: 0.068, maxH: 0.108, withPines: true
    }, rand);
    drawMountainChain(ctx, bw, bh, dpr, [[0.945, 0.16], [0.938, 0.52], [0.945, 0.90]], {
      step: 0.055, jitterX: 0.012, jitterY: 0.008,
      minW: 0.095, maxW: 0.135, minH: 0.068, maxH: 0.108, withPines: true
    }, rand);

    // 6. Գոտիների նշանները
    const swZone = activeZones.find((z) => z.id === 'swamp');
    for (const z of activeZones) {
      const cx = z.mx * bw;
      const cy = z.my * bh;

      if (z.id === 'forest1') {
        const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, sScale * 0.19);
        g.addColorStop(0, 'rgba(60, 128, 122, 0.28)');
        g.addColorStop(1, 'rgba(60, 128, 122, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(cx, cy, sScale * 0.19, 0, Math.PI * 2); ctx.fill();

        const trees = [
          [-0.044, -0.02, 0.036], [-0.02, -0.048, 0.042], [0.012, -0.04, 0.038],
          [0.04, -0.012, 0.035], [-0.03, 0.028, 0.04], [0.018, 0.022, 0.044],
          [-0.005, -0.004, 0.034]
        ];
        for (const [ox, oy, ts] of trees) {
          drawInkTree(ctx, cx + ox * bw, cy + oy * bh, ts * sScale, 'rgba(54, 108, 102, 0.85)', dpr);
        }
      } else if (z.id === 'sanctuary') {
        const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, sScale * 0.14);
        g.addColorStop(0, 'rgba(44, 152, 138, 0.32)');
        g.addColorStop(1, 'rgba(44, 152, 138, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(cx, cy, sScale * 0.14, 0, Math.PI * 2); ctx.fill();

        ctx.save();
        ctx.strokeStyle = '#2d4b46';
        ctx.lineWidth = 2.0 * dpr;
        ctx.beginPath();
        ctx.arc(cx, cy, sScale * 0.066, 0, Math.PI * 2);
        ctx.stroke();

        ctx.setLineDash([4 * dpr, 3 * dpr]);
        ctx.lineWidth = 1.2 * dpr;
        ctx.beginPath();
        ctx.arc(cx, cy, sScale * 0.046, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#2c5a54';
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
          const rx = cx + Math.cos(a) * sScale * 0.066;
          const ry = cy + Math.sin(a) * sScale * 0.066;
          ctx.fillRect(rx - 2.6 * dpr, ry - 4.2 * dpr, 5.2 * dpr, 8.4 * dpr);
        }

        ctx.fillStyle = '#227a72';
        ctx.beginPath();
        ctx.arc(cx, cy, sScale * 0.017, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (z.id === 'forest2') {
        const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, sScale * 0.17);
        g.addColorStop(0, 'rgba(98, 66, 134, 0.28)');
        g.addColorStop(1, 'rgba(98, 66, 134, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(cx, cy, sScale * 0.17, 0, Math.PI * 2); ctx.fill();

        const trees = [
          [-0.04, -0.02, 0.036], [0.002, -0.042, 0.038], [0.042, -0.012, 0.035],
          [-0.025, 0.022, 0.04], [0.024, 0.024, 0.036], [0.002, 0.002, 0.033]
        ];
        for (const [ox, oy, ts] of trees) {
          drawInkTree(ctx, cx + ox * bw, cy + oy * bh, ts * sScale, 'rgba(96, 68, 128, 0.85)', dpr);
        }
      } else if (z.id === 'village') {
        const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, sScale * 0.16);
        g.addColorStop(0, 'rgba(182, 122, 52, 0.25)');
        g.addColorStop(1, 'rgba(182, 122, 52, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(cx, cy, sScale * 0.16, 0, Math.PI * 2); ctx.fill();

        drawCottage(ctx, cx - sScale * 0.048, cy - sScale * 0.015, sScale * 0.05, dpr);
        drawCottage(ctx, cx + sScale * 0.04, cy - sScale * 0.022, sScale * 0.054, dpr);
        drawCottage(ctx, cx - sScale * 0.002, cy + sScale * 0.03, sScale * 0.055, dpr);

        ctx.strokeStyle = '#3c2410';
        ctx.lineWidth = 1.6 * dpr;
        ctx.beginPath();
        ctx.moveTo(cx + sScale * 0.07, cy + sScale * 0.058);
        ctx.lineTo(cx + sScale * 0.07, cy + sScale * 0.016);
        ctx.lineTo(cx + sScale * 0.095, cy + sScale * 0.016);
        ctx.lineTo(cx + sScale * 0.095, cy + sScale * 0.058);
        ctx.stroke();
        ctx.fillStyle = '#9c6e24';
        ctx.beginPath();
        ctx.arc(cx + sScale * 0.0825, cy + sScale * 0.032, sScale * 0.01, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 7. ԲԱԼՈՏԱՅԻ ՎԵՐԵՎԻ ԱՐԳԵԼԱՊԱՏՆԵՇ ՍԱՐԱՇՂԹԱՆ (մինչև ճահճի վերևի եզր)
    if (swZone) {
      drawMountainChain(ctx, bw, bh, dpr, [
        [0.635, 0.14],
        [0.608, 0.225],
        [0.628, 0.305],
        [0.62,  0.39]
      ], {
        step: 0.052, jitterX: 0.006, jitterY: 0.005,
        minW: 0.085, maxW: 0.118, minH: 0.064, maxH: 0.096, withPines: true
      }, rand);
    }

    // 8. Բալոտան և փայտե կամուրջը (սարաշղթայի կիրճի մեջ՝ միակ անցումը)
    if (swZone) {
      const cx = swZone.mx * bw;
      const cy = swZone.my * bh;
      ctx.save();
      ctx.fillStyle = 'rgba(62, 112, 70, 0.52)';
      ctx.strokeStyle = 'rgba(38, 66, 38, 0.78)';
      ctx.lineWidth = 1.4 * dpr;
      ctx.beginPath();
      ctx.ellipse(cx, cy, sScale * 0.105, sScale * 0.062, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(220, 232, 198, 0.45)';
      ctx.lineWidth = 1.0 * dpr;
      for (const [ox, oy, w] of [[-0.024, -0.018, 0.03], [0.02, 0.016, 0.028], [-0.01, 0.024, 0.024]]) {
        ctx.beginPath();
        ctx.moveTo(cx + ox * bw - w * bw * 0.5, cy + oy * bh);
        ctx.lineTo(cx + ox * bw + w * bw * 0.5, cy + oy * bh);
        ctx.stroke();
      }

      const brW = sScale * 0.19;
      const brH = sScale * 0.032;
      ctx.fillStyle = '#8b5c30';
      ctx.strokeStyle = '#3c2410';
      ctx.lineWidth = 1.3 * dpr;
      ctx.fillRect(cx - brW * 0.5, cy - brH * 0.5, brW, brH);
      ctx.strokeRect(cx - brW * 0.5, cy - brH * 0.5, brW, brH);
      for (let i = 1; i < 8; i++) {
        const px = cx - brW * 0.5 + (brW * i) / 8;
        ctx.beginPath();
        ctx.moveTo(px, cy - brH * 0.5);
        ctx.lineTo(px, cy + brH * 0.5);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 9. ԲԱԼՈՏԱՅԻ ՆԵՐՔԵՎԻ ԱՐԳԵԼԱՊԱՏՆԵՇ ՍԱՐԱՇՂԹԱՆ (ճահճի ստորին եզրից մինչև հարավային պատ)
    if (swZone) {
      drawMountainChain(ctx, bw, bh, dpr, [
        [0.62,  0.545],
        [0.594, 0.64],
        [0.616, 0.76],
        [0.635, 0.90]
      ], {
        step: 0.052, jitterX: 0.006, jitterY: 0.005,
        minW: 0.088, maxW: 0.122, minH: 0.068, maxH: 0.10, withPines: true
      }, rand);
    }

    // 10. ՀԱՐԱՎԱՅԻՆ արտաքին սարաշղթա (առջևի շերտ՝ ամբողջ ներքևի եզրը փակելու համար)
    drawMountainChain(ctx, bw, bh, dpr, [[0.03, 0.955], [0.5, 0.945], [0.97, 0.955]], {
      step: 0.068, jitterX: 0.008, jitterY: 0.01,
      minW: 0.095, maxW: 0.138, minH: 0.068, maxH: 0.104, withPines: true
    }, rand);
    drawMountainChain(ctx, bw, bh, dpr, [[0.05, 0.985], [0.38, 0.982], [0.7, 0.985], [0.96, 0.985]], {
      step: 0.072, jitterX: 0.008, jitterY: 0.008,
      minW: 0.085, maxW: 0.125, minH: 0.058, maxH: 0.092, withPines: false
    }, rand);

    // 11. Կողմնացույց (հովտի ձախ ներքևում՝ սարերից ազատ)
    drawAntiqueCompass(
      ctx,
      bw * 0.175,
      bh * 0.725,
      Math.min(28 * dpr, sScale * 0.068),
      dpr
    );

    ctx.restore(); // clip ավարտ

    // 12. Երկակի դեկորատիվ շրջանակ
    ctx.strokeStyle = 'rgba(58, 36, 16, 0.78)';
    ctx.lineWidth = 1.6 * dpr;
    ctx.strokeRect(m, m, bw - m * 2, bh - m * 2);
    ctx.lineWidth = 1.0 * dpr;
    ctx.strokeRect(m2, m2, bw - m2 * 2, bh - m2 * 2);

    const ticks = 18;
    ctx.fillStyle = 'rgba(58, 36, 16, 0.45)';
    for (let i = 0; i < ticks; i += 2) {
      const tx0 = m + ((bw - m * 2) * i) / ticks;
      const tw = (bw - m * 2) / ticks;
      ctx.fillRect(tx0, m, tw, m2 - m);
      ctx.fillRect(tx0, bh - m2, tw, m2 - m);
    }

    // 13. Մաշված եզրերի ստվեր
    const vig = ctx.createRadialGradient(bw * 0.5, bh * 0.5, Math.min(bw, bh) * 0.38, bw * 0.5, bh * 0.5, Math.max(bw, bh) * 0.68);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(54, 34, 14, 0.46)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, bw, bh);

    mapCanvas.width = bw;
    mapCanvas.height = bh;
    mapCanvas.getContext('2d').drawImage(cachedCanvas, 0, 0);
    cacheKey = key;
  }

  function updateRouteAndHint(playerPosPct) {
    const p = getPlayer();
    const target = activeZones.find((z) => z.id === selectedZoneId);

    pinsLayer.querySelectorAll('.nw-map-label').forEach((el) => {
      el.classList.toggle('is-selected', el.dataset.zoneId === selectedZoneId);
    });
    footerBar.querySelectorAll('.nw-dist-chip').forEach((el) => {
      el.classList.toggle('is-selected', el.dataset.zoneId === selectedZoneId);
    });

    if (!target || !p) {
      routeSvg.innerHTML = '';
      if (p) {
        let nearest = null;
        let nearDist = Infinity;
        for (const z of activeZones) {
          const d = Math.hypot(z.wx - p.x, z.wy - p.y);
          if (d < nearDist) {
            nearDist = d;
            nearest = z;
          }
        }
        if (nearest && nearDist <= Math.max(nearest.rx, nearest.ry) * 1.05) {
          hintEl.textContent = `${nearest.label} · ${nearest.note}`;
        } else if (nearest) {
          hintEl.textContent = `Ամենամոտը՝ ${nearest.label} (${getDirectionArm(nearest.wx - p.x, nearest.wy - p.y)} · ${formatMeters(nearDist)})`;
        }
      } else {
        hintEl.textContent = 'Սեղմիր վայրի վրա՝ ուղղությունն ու հեռավորությունը տեսնելու համար';
      }
      return;
    }

    const dx = target.wx - p.x;
    const dy = target.wy - p.y;
    const dist = Math.hypot(dx, dy);
    const inside =
      (dx / Math.max(1, target.rx * 1.05)) ** 2 +
      (dy / Math.max(1, target.ry * 1.05)) ** 2 <= 1;

    if (inside) {
      routeSvg.innerHTML = '';
      hintEl.textContent = `${target.label} · Դու հիմա այստեղ ես`;
      return;
    }

    const x1 = playerPosPct.x * stageW;
    const y1 = playerPosPct.y * stageH;
    const x2 = target.mx * stageW;
    const y2 = target.my * stageH;

    routeSvg.setAttribute('viewBox', `0 0 ${stageW} ${stageH}`);
    routeSvg.innerHTML = `
      <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"
        stroke="#8f2017" stroke-width="2.4" stroke-dasharray="6 5" stroke-linecap="round" opacity="0.82"/>
      <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="5" fill="none" stroke="#8f2017" stroke-width="2" opacity="0.85"/>
    `;

    hintEl.textContent = `${target.label} · ${getDirectionArm(dx, dy)} · ${formatMeters(dist)}`;
  }

  function renderUI() {
    pinsLayer.querySelectorAll('.nw-map-label').forEach((el) => el.remove());
    footerBar.innerHTML = '';

    const p = getPlayer();
    let currentId = null;
    let currentName = 'Բաց տարածք';

    if (p) {
      for (const z of activeZones) {
        const dx = (p.x - z.wx) / Math.max(1, z.rx * 1.06);
        const dy = (p.y - z.wy) / Math.max(1, z.ry * 1.06);
        if (dx * dx + dy * dy <= 1) {
          currentId = z.id;
          currentName = z.label;
          break;
        }
      }
    }

    statusEl.textContent = `Գտնվում ես՝ ${currentName}`;

    const playerPosPct = projectPlayerToMap(p, stageW, stageH);
    if (p) {
      playerPin.style.display = 'block';
      playerPin.style.left = `${playerPosPct.x * 100}%`;
      playerPin.style.top = `${playerPosPct.y * 100}%`;
    } else {
      playerPin.style.display = 'none';
    }

    for (const z of activeZones) {
      const lbl = document.createElement('button');
      lbl.type = 'button';
      lbl.className = 'nw-map-label' + (z.id === currentId ? ' is-current' : '');
      lbl.dataset.zoneId = z.id;
      lbl.textContent = z.label;
      lbl.style.left = `${clamp(z.mx * 100, 12, 88)}%`;
      lbl.style.top = `${clamp((z.my + z.labelDy) * 100, 14, 86)}%`;

      const select = () => {
        selectedZoneId = selectedZoneId === z.id ? null : z.id;
        updateRouteAndHint(playerPosPct);
      };
      lbl.addEventListener('click', select);
      lbl.addEventListener('mouseenter', () => {
        if (!selectedZoneId) {
          const prev = selectedZoneId;
          selectedZoneId = z.id;
          updateRouteAndHint(playerPosPct);
          selectedZoneId = prev;
        }
      });
      lbl.addEventListener('mouseleave', () => {
        if (!selectedZoneId) updateRouteAndHint(playerPosPct);
      });
      pinsLayer.appendChild(lbl);

      const chip = document.createElement('span');
      chip.className = 'nw-dist-chip';
      chip.dataset.zoneId = z.id;
      if (p) {
        const d = Math.hypot(z.wx - p.x, z.wy - p.y);
        const inside = z.id === currentId;
        chip.innerHTML = `${z.label} · <b>${inside ? 'այստեղ' : formatMeters(d)}</b>`;
      } else {
        chip.innerHTML = `${z.label}`;
      }
      chip.addEventListener('click', select);
      footerBar.appendChild(chip);
    }

    updateRouteAndHint(playerPosPct);
  }

  function openMap() {
    if (isOpen || isInMenu()) return;
    createOverlay();
    wasPlaying = isGamePlaying();
    isOpen = true;
    selectedZoneId = null;

    if (typeof gameState !== 'undefined' && wasPlaying) {
      gameState = 'paused';
    }
    overlay.style.display = 'flex';
    requestAnimationFrame(() => {
      overlay.classList.add('is-open');
      bakeParchmentMap(false);
      renderUI();
    });
  }

  function closeMap() {
    if (!isOpen) return;
    isOpen = false;
    if (overlay) {
      overlay.classList.remove('is-open');
      overlay.style.display = 'none';
    }
    if (typeof gameState !== 'undefined' && wasPlaying) {
      gameState = 'playing';
      if (typeof lastFrameTime !== 'undefined') lastFrameTime = performance.now();
    }
    wasPlaying = false;
  }

  window.toggleWorldMap = () => (isOpen ? closeMap() : openMap());
  window.invalidateWorldMapCache = () => {
    cacheKey = '';
  };

  document.addEventListener(
    'click',
    (e) => {
      if (overlay && overlay.contains(e.target)) return;
      const btn = e.target.closest('button');
      if (btn && btn.textContent.includes('🗺')) {
        e.preventDefault();
        e.stopPropagation();
        window.toggleWorldMap();
      }
    },
    true
  );

  window.addEventListener('keydown', (e) => {
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (e.code === 'KeyM' || e.key === 'm' || e.key === 'M' || e.key === 'մ' || e.key === 'Մ') {
      if (isGamePlaying() || isOpen) {
        e.preventDefault();
        window.toggleWorldMap();
      }
    } else if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      closeMap();
    }
  });

  window.addEventListener('resize', () => {
    if (isOpen) {
      bakeParchmentMap(true);
      renderUI();
    } else {
      cacheKey = '';
    }
  });
})();
