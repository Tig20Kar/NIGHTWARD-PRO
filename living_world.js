// living_world.js — NIGHTWARD: սինխրոնացված է village.js-ի գոտիների հետ (60 FPS, chunk-cached)
(() => {
  const STORAGE_KEY = 'nw_discovered_v2';
  const CHUNK_SIZE = 560;
  const MAX_CACHED_CHUNKS = 64;

  // Մշուշի (Fog of Discovery) ցանց՝ 128x128 (ծածկում է ~10240x10240 պիքսել, միայն ոչ-village քարտեզների համար)
  const GRID_SIZE = 128;
  const GRID_HALF = GRID_SIZE >> 1;
  const CELL_SIZE = 80;
  const FOG_RGB = [96, 112, 134];
  const FOG_ALPHA = 0.8;

  const state = {
    originX: 0,
    originY: 0,
    initialized: false,
    fogReady: false,
    revealedBits: new Uint8Array((GRID_SIZE * GRID_SIZE) >> 3),
    discoveredDefault: {},
    discoveredVillage: {},
    dirtySave: false,
    lastSaveTime: 0,
    lastRevealX: Infinity,
    lastRevealY: Infinity,
    fogCanvas: null,
    fogCtx: null,
    mistCanvas: null,
    fogLayerCanvas: null,
    fogLayerCtx: null,
    chunkCache: new Map(),
    toastEl: null,
    toastTimer: null,
    wispPos: { x: 135, y: -30 },
    lastWispTime: null,
  };

  // Պահուստային վայրեր (երբ village.js-ը կամ 'village' քարտեզը ակտիվ չէ)
  const DEFAULT_LANDMARK_DEFS = [
    {
      id: 'sanctuary',
      ox: 0,
      oy: 0,
      radius: 360,
      safe: true,
      color: '#8b6bff',
      name: { hy: 'Ռունական Կենտրոն', en: 'Rune Sanctuary' },
      sub: { hy: '', en: '' },
      startDiscovered: true,
      absolute: false,
      shape: 'circle',
    },
    {
      id: 'lantern_village',
      ox: 1180,
      oy: -520,
      radius: 340,
      safe: false,
      color: '#ff9e4a',
      name: { hy: 'Լապտերների Բնակավայր', en: 'Lantern Settlement' },
      sub: {
        hy: 'Տաք լապտերներ և եռացող ալքիմիկական կաթսաներ',
        en: 'Warm lanterns and bubbling cauldrons',
      },
      absolute: false,
      shape: 'circle',
    },
    {
      id: 'silent_village',
      ox: -1280,
      oy: -400,
      radius: 360,
      safe: false,
      color: '#a8b4cc',
      name: { hy: 'Լռության Գյուղ', en: 'Silent Village' },
      sub: {
        hy: 'Քարե հոր, թեքված տներ և ժանգոտ զանգ',
        en: 'Stone well, crooked huts and rusted bell',
      },
      absolute: false,
      shape: 'circle',
    },
    {
      id: 'forest_obelisk',
      ox: 140,
      oy: 1140,
      radius: 260,
      safe: false,
      color: '#4ef2d2',
      name: { hy: 'Շշնջացող Սրբավայր', en: 'Whispering Shrine' },
      sub: {
        hy: 'Անտառի խորքում քնած հին օբելիսկ',
        en: 'An ancient obelisk sleeping in the woods',
      },
      absolute: false,
      shape: 'circle',
    },
  ];

  // Պահուստային կոր արահետներ (ոչ-village քարտեզների համար)
  const PATH_DEFS = [
    { start: [290, -110], ctrl: [680, -160], end: [980, -430], width: 54 },
    { start: [-290, -90], ctrl: [-730, -340], end: [-1040, -360], width: 54 },
    { start: [20, 290], ctrl: [180, 680], end: [120, 960], width: 48 },
  ];

  // Դինամիկ ստուգում՝ քանի որ index.html-ը բեռնում է living_world.js-ը village.js-ից առաջ
  function isVillageMap() {
    return Boolean(
      typeof window.getNightwardMap === 'function' &&
      window.getNightwardMap() === 'village' &&
      window.NightwardVillageZones
    );
  }

  function getVillageLandmarks() {
    const Z = window.NightwardVillageZones;
    const list = [];
    if (Z.sanctuary) {
      list.push({
        id: 'sanctuary',
        x: Z.sanctuary.x,
        y: Z.sanctuary.y,
        rx: 340,
        ry: 340 * 0.82,
        discoverRx: 340,
        discoverRy: 340 * 0.82,
        safe: true,
        color: '#7fe0d6',
        name: { hy: 'Ռունական Կենտրոն', en: 'Rune Sanctuary' },
        sub: { hy: '', en: '' },
        startDiscovered: true,
        absolute: true,
        shape: 'ellipse',
      });
    }
    if (Z.village) {
      const rx = Z.village.rx || 1120;
      const ry = Z.village.ry || 760;
      list.push({
        id: 'village',
        x: Z.village.x,
        y: Z.village.y,
        rx: 1080,
        ry: 720,
        discoverRx: rx * 0.82,
        discoverRy: ry * 0.82,
        safe: false,
        color: '#ffbe62',
        name: { hy: 'Գիշերային Գյուղ', en: 'Night Village' },
        sub: {
          hy: 'Քարե հոր, թեքված տներ և ժանգոտ զանգ',
          en: 'Stone well, crooked huts and rusted bell',
        },
        absolute: true,
        shape: 'ellipse',
      });
    }
    if (Z.forest1) {
      const rx = Z.forest1.rx || 1080;
      const ry = Z.forest1.ry || 760;
      list.push({
        id: 'forest1',
        x: Z.forest1.x,
        y: Z.forest1.y,
        rx: 1040,
        ry: 720,
        discoverRx: rx * 0.82,
        discoverRy: ry * 0.82,
        safe: false,
        color: '#4ef2d2',
        name: { hy: 'Զմրուխտյա Անտառ', en: 'Emerald Forest' },
        sub: {
          hy: 'Կապտալույս ռունաքարեր և հին քարե կամար',
          en: 'Cyan runestones and an ancient stone arch',
        },
        absolute: true,
        shape: 'ellipse',
      });
    }
    if (Z.forest2) {
      const rx = Z.forest2.rx || 1080;
      const ry = Z.forest2.ry || 760;
      list.push({
        id: 'forest2',
        x: Z.forest2.x,
        y: Z.forest2.y,
        rx: 1040,
        ry: 720,
        discoverRx: rx * 0.80,
        discoverRy: ry * 0.72,
        safe: false,
        color: '#c48aff',
        name: { hy: 'Ծիրանագույն Անտառ', en: 'Amethyst Forest' },
        sub: {
          hy: 'Մութ կաղնիներ և մանուշակագույն ռունաներ',
          en: 'Dark oaks and violet runes',
        },
        absolute: true,
        shape: 'ellipse',
      });
    }
    return list;
  }

  function getActiveLandmarks() {
    return isVillageMap() ? getVillageLandmarks() : DEFAULT_LANDMARK_DEFS;
  }

  function getFoundMap() {
    return isVillageMap() ? state.discoveredVillage : state.discoveredDefault;
  }

  function ensureStartDiscovered() {
    state.discoveredDefault.sanctuary = true;
    state.discoveredVillage.sanctuary = true;
  }

  function getLandmarkCenter(lm) {
    if (lm.absolute) return { x: lm.x, y: lm.y };
    return { x: state.originX + lm.ox, y: state.originY + lm.oy };
  }

  function isInsideLandmark(wx, wy, lm, forDiscovery = false) {
    if (lm.shape === 'ellipse') {
      const rx = forDiscovery ? lm.discoverRx : lm.rx;
      const ry = forDiscovery ? lm.discoverRy : lm.ry;
      return Math.hypot((wx - lm.x) / rx, (wy - lm.y) / ry) <= 1;
    }
    const c = getLandmarkCenter(lm);
    const dx = wx - c.x;
    const dy = wy - c.y;
    return dx * dx + dy * dy <= lm.radius * lm.radius;
  }

  function hexToRgba(hex, alpha) {
    const clean = (hex || '#4ef2d2').replace('#', '');
    const n = clean.length === 6 ? parseInt(clean, 16) : 0x4ef2d2;
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function getLang() {
    try {
      return localStorage.getItem('nw_lang') === 'en' ? 'en' : 'hy';
    } catch {
      return 'hy';
    }
  }

  function hash2(x, y, seed = 0) {
    let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function distToSegmentSq(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return (px - x1) * (px - x1) + (py - y1) * (py - y1);
    let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    const cx = x1 + t * dx;
    const cy = y1 + t * dy;
    return (px - cx) * (px - cx) + (py - cy) * (py - cy);
  }

  function isNearPath(wx, wy, extra = 0) {
    const ox = state.originX;
    const oy = state.originY;
    for (let i = 0; i < PATH_DEFS.length; i++) {
      const p = PATH_DEFS[i];
      const maxD = p.width * 0.72 + extra;
      const maxSq = maxD * maxD;
      const x0 = ox + p.start[0], y0 = oy + p.start[1];
      const xc = ox + p.ctrl[0], yc = oy + p.ctrl[1];
      const x1 = ox + p.end[0], y1 = oy + p.end[1];
      if (
        distToSegmentSq(wx, wy, x0, y0, xc, yc) < maxSq ||
        distToSegmentSq(wx, wy, xc, yc, x1, y1) < maxSq
      ) {
        return true;
      }
    }
    return false;
  }

  function getBit(idx) {
    return (state.revealedBits[idx >> 3] & (1 << (idx & 7))) !== 0;
  }

  function setBit(idx) {
    state.revealedBits[idx >> 3] |= 1 << (idx & 7);
  }

  function encodeBits(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function decodeBits(b64, target) {
    const bin = atob(b64);
    const len = Math.min(bin.length, target.length);
    for (let i = 0; i < len; i++) target[i] = bin.charCodeAt(i);
  }

  function saveProgress() {
    state.dirtySave = false;
    state.lastSaveTime = performance.now();
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          v: 2,
          bits: encodeBits(state.revealedBits),
          foundDefault: state.discoveredDefault,
          foundVillage: state.discoveredVillage,
        })
      );
    } catch {}
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.v === 2) {
        if (typeof parsed.bits === 'string') decodeBits(parsed.bits, state.revealedBits);
        if (parsed.foundDefault && typeof parsed.foundDefault === 'object') {
          state.discoveredDefault = parsed.foundDefault;
        }
        if (parsed.foundVillage && typeof parsed.foundVillage === 'object') {
          state.discoveredVillage = parsed.foundVillage;
        }
      }
    } catch {}
  }

  function ensureFogCanvas() {
    if (!state.fogCanvas) {
      state.fogCanvas = document.createElement('canvas');
      state.fogCanvas.width = GRID_SIZE;
      state.fogCanvas.height = GRID_SIZE;
      state.fogCtx = state.fogCanvas.getContext('2d');
    }
  }

  function rebuildFogCanvas() {
    ensureFogCanvas();
    const ctx = state.fogCtx;
    const total = GRID_SIZE * GRID_SIZE;
    const maxAlpha = Math.round(FOG_ALPHA * 255);
    const raw = new Uint8Array(total);
    for (let i = 0; i < total; i++) {
      raw[i] = getBit(i) ? 0 : maxAlpha;
    }
    const img = ctx.createImageData(GRID_SIZE, GRID_SIZE);
    const d = img.data;
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        let sum = 0;
        let cnt = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= GRID_SIZE) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx;
            if (nx < 0 || nx >= GRID_SIZE) continue;
            sum += raw[ny * GRID_SIZE + nx];
            cnt++;
          }
        }
        const p = (y * GRID_SIZE + x) * 4;
        d[p] = FOG_RGB[0];
        d[p + 1] = FOG_RGB[1];
        d[p + 2] = FOG_RGB[2];
        d[p + 3] = Math.round(sum / cnt);
      }
    }
    ctx.putImageData(img, 0, 0);
    state.fogReady = true;
  }

  function ensureFogReady() {
    if (!state.fogReady) {
      rebuildFogCanvas();
      revealAt(state.originX, state.originY, 390, true);
    }
  }

  function revealAt(wx, wy, worldRadius = 290, force = false) {
    if (!force) {
      const dx = wx - state.lastRevealX;
      const dy = wy - state.lastRevealY;
      if (dx * dx + dy * dy < 576) return;
    }
    state.lastRevealX = wx;
    state.lastRevealY = wy;

    const gx = (wx - state.originX) / CELL_SIZE + GRID_HALF;
    const gy = (wy - state.originY) / CELL_SIZE + GRID_HALF;
    const gr = worldRadius / CELL_SIZE;

    const minX = Math.max(0, Math.floor(gx - gr));
    const maxX = Math.min(GRID_SIZE - 1, Math.ceil(gx + gr));
    const minY = Math.max(0, Math.floor(gy - gr));
    const maxY = Math.min(GRID_SIZE - 1, Math.ceil(gy + gr));
    const markSq = (gr * 0.85) * (gr * 0.85);

    let changed = false;
    for (let iy = minY; iy <= maxY; iy++) {
      const dy = iy + 0.5 - gy;
      for (let ix = minX; ix <= maxX; ix++) {
        const dx = ix + 0.5 - gx;
        if (dx * dx + dy * dy <= markSq) {
          const idx = iy * GRID_SIZE + ix;
          if (!getBit(idx)) {
            setBit(idx);
            changed = true;
          }
        }
      }
    }
    if (changed) state.dirtySave = true;

    const fctx = state.fogCtx;
    if (fctx) {
      fctx.save();
      fctx.globalCompositeOperation = 'destination-out';
      const grad = fctx.createRadialGradient(gx, gy, gr * 0.42, gx, gy, gr);
      grad.addColorStop(0, 'rgba(0,0,0,1)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      fctx.fillStyle = grad;
      fctx.beginPath();
      fctx.arc(gx, gy, gr, 0, Math.PI * 2);
      fctx.fill();
      fctx.restore();
    }
  }

  function ensureMistCanvas() {
    if (state.mistCanvas) return;
    const S = 256;
    const c = document.createElement('canvas');
    c.width = S;
    c.height = S;
    const mctx = c.getContext('2d');

    const drawWrappedPuff = (px, py, r, rgb, alpha) => {
      for (let oy = -S; oy <= S; oy += S) {
        const y = py + oy;
        if (y + r < 0 || y - r > S) continue;
        for (let ox = -S; ox <= S; ox += S) {
          const x = px + ox;
          if (x + r < 0 || x - r > S) continue;
          const g = mctx.createRadialGradient(x, y, r * 0.08, x, y, r);
          g.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`);
          g.addColorStop(0.55, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(alpha * 0.45).toFixed(3)})`);
          g.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
          mctx.fillStyle = g;
          mctx.beginPath();
          mctx.arc(x, y, r, 0, Math.PI * 2);
          mctx.fill();
        }
      }
    };

    // Մառախուղի խորքային մութ կապտամոխրագույն գրպաններ
    for (let i = 0; i < 12; i++) {
      const px = hash2(i, 1, 701) * S;
      const py = hash2(i, 2, 702) * S;
      const r = 44 + hash2(i, 3, 703) * 44;
      const a = 0.14 + hash2(i, 4, 704) * 0.14;
      drawWrappedPuff(px, py, r, [58, 72, 92], a);
    }
    // Մառախուղի փափուկ բաց մոխրակապտավուն ամպեր
    for (let i = 0; i < 18; i++) {
      const px = hash2(i, 5, 801) * S;
      const py = hash2(i, 6, 802) * S;
      const r = 46 + hash2(i, 7, 803) * 52;
      const a = 0.16 + hash2(i, 8, 804) * 0.18;
      drawWrappedPuff(px, py, r, [195, 212, 232], a);
    }

    state.mistCanvas = c;
  }

  function ensureFogLayer(viewW, viewH) {
    const lw = Math.max(1, Math.ceil(viewW * 0.5));
    const lh = Math.max(1, Math.ceil(viewH * 0.5));
    if (!state.fogLayerCanvas) {
      state.fogLayerCanvas = document.createElement('canvas');
      state.fogLayerCtx = state.fogLayerCanvas.getContext('2d');
    }
    if (state.fogLayerCanvas.width !== lw || state.fogLayerCanvas.height !== lh) {
      state.fogLayerCanvas.width = lw;
      state.fogLayerCanvas.height = lh;
    }
  }

  function drawMistLayer(lctx, camX, camY, viewW, viewH, offsetX, offsetY, tileSize, alpha) {
    const startX = -((((camX + offsetX) % tileSize) + tileSize) % tileSize);
    const startY = -((((camY + offsetY) % tileSize) + tileSize) % tileSize);
    lctx.globalAlpha = alpha;
    for (let y = startY; y < viewH; y += tileSize) {
      for (let x = startX; x < viewW; x += tileSize) {
        lctx.drawImage(state.mistCanvas, x, y, tileSize, tileSize);
      }
    }
  }

  function ensureToast() {
    if (state.toastEl) return state.toastEl;
    const el = document.createElement('div');
    el.id = 'nwDiscoveryToast';
    el.style.cssText = [
      'position:fixed',
      'left:50%',
      'top:86px',
      'transform:translateX(-50%) translateY(-10px)',
      'z-index:60',
      'pointer-events:none',
      'opacity:0',
      'transition:opacity .45s ease, transform .45s ease',
      'padding:10px 22px',
      'border-radius:14px',
      'background:linear-gradient(135deg,rgba(19,14,34,.92),rgba(11,20,30,.92))',
      'border:1px solid rgba(78,242,210,.45)',
      'box-shadow:0 10px 30px rgba(0,0,0,.5)',
      'text-align:center',
      'font-family:system-ui,-apple-system,sans-serif',
      'color:#eef4ff',
      'max-width:min(90vw,420px)',
    ].join(';');
    document.body.appendChild(el);
    state.toastEl = el;
    return el;
  }

  function showDiscoveryToast(lm) {
    const lang = getLang();
    const el = ensureToast();
    const color = lm.color || '#4ef2d2';
    el.style.borderColor = color;
    el.textContent = '';

    const badge = document.createElement('div');
    badge.style.cssText = `font-size:10px;letter-spacing:2px;color:${color};font-weight:700;margin-bottom:2px;`;
    badge.textContent = lang === 'en' ? 'DISCOVERED' : 'ՀԱՅՏՆԱԲԵՐՎԱԾ Է';
    el.appendChild(badge);

    const title = document.createElement('div');
    title.style.cssText = 'font-size:18px;font-weight:800;';
    title.textContent = lm.name[lang];
    el.appendChild(title);

    if (lm.sub && lm.sub[lang]) {
      const sub = document.createElement('div');
      sub.style.cssText = 'font-size:12px;opacity:.78;margin-top:2px;';
      sub.textContent = lm.sub[lang];
      el.appendChild(sub);
    }

    el.style.opacity = '1';
    el.style.transform = 'translateX(-50%) translateY(0)';
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(-50%) translateY(-10px)';
    }, 3600);
  }

  function getChunkData(cx, cy) {
    const key = `${cx},${cy}`;
    const existing = state.chunkCache.get(key);
    if (existing) return existing;

    const trees = [];
    const mushrooms = [];
    const stones = [];
    const fireflies = [];
    const baseX = cx * CHUNK_SIZE;
    const baseY = cy * CHUNK_SIZE;

    const isNearDefaultLandmark = (wx, wy, pad) => {
      for (let i = 0; i < DEFAULT_LANDMARK_DEFS.length; i++) {
        const lm = DEFAULT_LANDMARK_DEFS[i];
        const dx = wx - (state.originX + lm.ox);
        const dy = wy - (state.originY + lm.oy);
        const r = lm.radius + pad;
        if (dx * dx + dy * dy < r * r) return true;
      }
      return false;
    };

    for (let i = 0; i < 10; i++) {
      const rx = hash2(cx, cy, i * 13 + 1);
      const ry = hash2(cx, cy, i * 13 + 2);
      const wx = baseX + 40 + rx * (CHUNK_SIZE - 80);
      const wy = baseY + 40 + ry * (CHUNK_SIZE - 80);
      const distOrigin = Math.hypot(wx - state.originX, wy - state.originY);
      if (distOrigin < 440) continue;
      if (isNearDefaultLandmark(wx, wy, 75)) continue;
      if (isNearPath(wx, wy, 48)) continue;
      const density = distOrigin < 680 ? 0.45 : 0.78;
      if (hash2(cx, cy, i * 13 + 3) > density) continue;

      trees.push({
        x: wx,
        y: wy,
        r: 36 + hash2(cx, cy, i * 13 + 4) * 28,
        hue: Math.floor(hash2(cx, cy, i * 13 + 5) * 3),
        seed: hash2(cx, cy, i * 13 + 6) * Math.PI * 2,
      });
    }

    for (let i = 0; i < 6; i++) {
      const wx = baseX + 20 + hash2(cx, cy, 200 + i * 7) * (CHUNK_SIZE - 40);
      const wy = baseY + 20 + hash2(cx, cy, 201 + i * 7) * (CHUNK_SIZE - 40);
      if (isNearDefaultLandmark(wx, wy, 10)) continue;
      if (isNearPath(wx, wy, 10)) continue;
      mushrooms.push({
        x: wx,
        y: wy,
        size: 3.5 + hash2(cx, cy, 202 + i * 7) * 4,
        cyan: hash2(cx, cy, 203 + i * 7) > 0.4,
      });
    }

    for (let i = 0; i < 3; i++) {
      const wx = baseX + 30 + hash2(cx, cy, 300 + i * 5) * (CHUNK_SIZE - 60);
      const wy = baseY + 30 + hash2(cx, cy, 301 + i * 5) * (CHUNK_SIZE - 60);
      if (isNearDefaultLandmark(wx, wy, 40) || isNearPath(wx, wy, 18)) continue;
      stones.push({
        x: wx,
        y: wy,
        r: 10 + hash2(cx, cy, 302 + i * 5) * 14,
        rune: hash2(cx, cy, 303 + i * 5) > 0.55,
      });
    }

    for (let i = 0; i < 4; i++) {
      fireflies.push({
        x: baseX + hash2(cx, cy, 400 + i * 3) * CHUNK_SIZE,
        y: baseY + hash2(cx, cy, 401 + i * 3) * CHUNK_SIZE,
        phase: hash2(cx, cy, 402 + i * 3) * Math.PI * 2,
      });
    }

    const chunk = { trees, mushrooms, stones, fireflies };
    if (state.chunkCache.size >= MAX_CACHED_CHUNKS) {
      const oldestKey = state.chunkCache.keys().next().value;
      state.chunkCache.delete(oldestKey);
    }
    state.chunkCache.set(key, chunk);
    return chunk;
  }

  function getNearestUndiscovered(wx, wy) {
    const list = getActiveLandmarks();
    const found = getFoundMap();
    let best = null;
    let bestSq = Infinity;
    for (let i = 0; i < list.length; i++) {
      const lm = list[i];
      if (lm.startDiscovered || found[lm.id]) continue;
      const c = getLandmarkCenter(lm);
      const dx = c.x - wx;
      const dy = c.y - wy;
      const dSq = dx * dx + dy * dy;
      if (dSq < bestSq) {
        bestSq = dSq;
        best = lm;
      }
    }
    return best;
  }

  // --- Նկարչական օգնականներ (միայն ոչ-village քարտեզների համար) ---

  function drawPaths(ctx) {
    const ox = state.originX;
    const oy = state.originY;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < PATH_DEFS.length; i++) {
      const p = PATH_DEFS[i];
      ctx.beginPath();
      ctx.moveTo(ox + p.start[0], oy + p.start[1]);
      ctx.quadraticCurveTo(ox + p.ctrl[0], oy + p.ctrl[1], ox + p.end[0], oy + p.end[1]);
      ctx.strokeStyle = 'rgba(18, 15, 24, 0.72)';
      ctx.lineWidth = p.width + 16;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(66, 58, 52, 0.62)';
      ctx.lineWidth = p.width;
      ctx.stroke();
      ctx.setLineDash([12, 26]);
      ctx.strokeStyle = 'rgba(130, 125, 145, 0.25)';
      ctx.lineWidth = 14;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  function drawCottage(ctx, x, y, w, h, angle, litWindow) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
    ctx.fillStyle = '#262133';
    ctx.strokeStyle = '#110d1a';
    ctx.lineWidth = 2.5;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = '#383047';
    ctx.fillRect(-w / 2 + 4, -h / 2 + 4, w - 8, h * 0.48);
    ctx.strokeStyle = '#1a1526';
    ctx.beginPath();
    ctx.moveTo(-w / 2, 0);
    ctx.lineTo(w / 2, 0);
    ctx.stroke();
    ctx.fillStyle = litWindow ? 'rgba(255, 178, 72, 0.9)' : '#0c0912';
    ctx.fillRect(-10, h / 2 - 11, 20, 7);
    ctx.restore();
  }

  function drawMushroomHut(ctx, x, y, r, time) {
    const pulse = 0.92 + Math.sin(time * 2 + x) * 0.08;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(6, 10, r * 0.95, r * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    const glow = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 1.45);
    glow.addColorStop(0, `rgba(62, 224, 180, ${0.18 * pulse})`);
    glow.addColorStop(1, 'rgba(62, 224, 180, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2c7d76';
    ctx.strokeStyle = '#10292b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(130, 255, 226, 0.55)';
    ctx.beginPath();
    ctx.arc(-r * 0.36, -r * 0.25, r * 0.2, 0, Math.PI * 2);
    ctx.arc(r * 0.3, -r * 0.35, r * 0.14, 0, Math.PI * 2);
    ctx.arc(r * 0.18, r * 0.32, r * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawVillager(ctx, x, y, hasTorch, time, seed) {
    const bob = Math.sin(time * 2.5 + seed) * 1.2;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(0, 8, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#312c3f';
    ctx.strokeStyle = '#100c18';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -1, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1a1524';
    ctx.beginPath();
    ctx.arc(0, -4, 5, 0, Math.PI * 2);
    ctx.fill();
    if (hasTorch) {
      ctx.fillStyle = '#ffb558';
      ctx.beginPath();
      ctx.arc(9, -3, 3.5 + Math.sin(time * 10 + seed) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawLandmarkGround(ctx, lm, time) {
    const x = state.originX + lm.ox;
    const y = state.originY + lm.oy;
    if (lm.id === 'lantern_village') {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = 'rgba(34, 29, 46, 0.85)';
      ctx.beginPath();
      ctx.arc(0, 0, 260, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(88, 224, 255, ${0.42 + Math.sin(time * 1.5) * 0.1})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 96, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (lm.id === 'silent_village') {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = 'rgba(28, 30, 38, 0.82)';
      ctx.beginPath();
      ctx.arc(0, 0, 285, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(130, 140, 160, 0.18)';
      ctx.lineWidth = 2;
      ctx.setLineDash([14, 10]);
      ctx.beginPath();
      ctx.arc(0, 0, 140, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    } else if (lm.id === 'forest_obelisk') {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = 'rgba(20, 32, 34, 0.78)';
      ctx.beginPath();
      ctx.arc(0, 0, 145, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(78, 242, 210, 0.35)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 88, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawLandmarkTop(ctx, lm, px, py, time) {
    const x = state.originX + lm.ox;
    const y = state.originY + lm.oy;

    if (lm.id === 'lantern_village') {
      drawCottage(ctx, x - 140, y - 135, 92, 62, -0.18, true);
      drawCottage(ctx, x + 135, y - 125, 92, 62, 0.22, true);
      drawCottage(ctx, x + 125, y + 145, 86, 58, -0.12, true);
      drawMushroomHut(ctx, x - 175, y + 95, 42, time);
      drawMushroomHut(ctx, x + 215, y - 15, 36, time);

      const cauldrons = [
        { cx: x - 135, cy: y - 15, col: '#b86bff' },
        { cx: x + 135, cy: y + 35, col: '#4ef29c' },
      ];
      for (const c of cauldrons) {
        const g = ctx.createRadialGradient(c.cx, c.cy, 6, c.cx, c.cy, 52);
        g.addColorStop(0, c.col + '55');
        g.addColorStop(1, c.col + '00');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(c.cx, c.cy, 52, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1b1826';
        ctx.beginPath();
        ctx.arc(c.cx, c.cy, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = c.col;
        ctx.beginPath();
        ctx.arc(c.cx, c.cy, 13 + Math.sin(time * 5 + c.cx) * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = 'rgba(30,22,18,0.8)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x - 140, y - 105);
      ctx.quadraticCurveTo(x, y - 155, x + 135, y - 95);
      ctx.stroke();
      for (let i = 0; i < 9; i++) {
        const t = i / 8;
        const lx = (1 - t) * (1 - t) * (x - 140) + 2 * (1 - t) * t * x + t * t * (x + 135);
        const ly = (1 - t) * (1 - t) * (y - 105) + 2 * (1 - t) * t * (y - 155) + t * t * (y - 95);
        const flk = 0.85 + Math.sin(time * 4 + i) * 0.15;
        const lg = ctx.createRadialGradient(lx, ly, 1, lx, ly, 18);
        lg.addColorStop(0, `rgba(255, 168, 70, ${0.55 * flk})`);
        lg.addColorStop(1, 'rgba(255, 168, 70, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lx, ly, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffbe62';
        ctx.beginPath();
        ctx.arc(lx, ly, 3.8, 0, Math.PI * 2);
        ctx.fill();
      }

      drawVillager(ctx, x - 55, y + 60, true, time, 0.5);
      drawVillager(ctx, x + 68, y - 48, true, time, 2.2);
    } else if (lm.id === 'silent_village') {
      drawCottage(ctx, x - 165, y - 120, 96, 64, 0.14, false);
      drawCottage(ctx, x + 150, y - 115, 96, 64, -0.2, false);
      drawCottage(ctx, x - 145, y + 135, 92, 60, -0.1, false);
      drawCottage(ctx, x + 148, y + 125, 94, 62, 0.17, false);

      ctx.save();
      ctx.translate(x - 36, y + 8);
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.arc(4, 6, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4e5463';
      ctx.strokeStyle = '#181a24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#090b12';
      ctx.beginPath();
      ctx.arc(0, 0, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(x + 48, y + 2);
      const sway = Math.sin(time * 0.9) * 0.04;
      ctx.strokeStyle = '#4e3b2e';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-30, 26);
      ctx.lineTo(-18, -32);
      ctx.lineTo(18, -32);
      ctx.lineTo(30, 26);
      ctx.stroke();
      ctx.rotate(sway);
      ctx.fillStyle = '#75533e';
      ctx.strokeStyle = '#241812';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -10, 15, Math.PI, 0);
      ctx.lineTo(22, 16);
      ctx.lineTo(-22, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      drawVillager(ctx, x - 6, y - 56, false, 0, 0);
      drawVillager(ctx, x - 20, y + 66, false, 0, 1);
      drawVillager(ctx, x + 22, y + 58, false, 0, 2);
    } else if (lm.id === 'forest_obelisk') {
      const dist = Math.hypot(px - x, py - y);
      const near = dist < 240;
      const pulse = 0.65 + Math.sin(time * (near ? 5 : 2)) * 0.35;
      ctx.save();
      ctx.translate(x, y);
      const g = ctx.createRadialGradient(0, -12, 6, 0, -12, near ? 120 : 80);
      g.addColorStop(0, `rgba(78, 242, 210, ${0.42 * pulse})`);
      g.addColorStop(1, 'rgba(78, 242, 210, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -12, near ? 120 : 80, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2b3545';
      ctx.strokeStyle = '#0e141f';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-18, 24);
      ctx.lineTo(-14, -42);
      ctx.lineTo(0, -64);
      ctx.lineTo(14, -42);
      ctx.lineTo(18, 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = `rgba(110, 255, 228, ${pulse})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -38);
      ctx.lineTo(0, 8);
      ctx.moveTo(-7, -22);
      ctx.lineTo(0, -32);
      ctx.lineTo(7, -22);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawTree(ctx, t, px, py, time) {
    const dx = px - t.x;
    const dy = py - t.y;
    const underCanopy = dx * dx + dy * dy < t.r * t.r * 1.3;
    const swayX = Math.sin(time * 0.9 + t.seed) * 2.2;
    const colors = [
      ['#153038', '#224f54', '#2f6e6b'],
      ['#1c1d38', '#2b2d54', '#3d4173'],
      ['#182d3b', '#224659', '#316278'],
    ][t.hue];

    ctx.save();
    ctx.globalAlpha = underCanopy ? 0.4 : 1;
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(t.x + 8, t.y + 12, t.r * 0.95, t.r * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colors[0];
    ctx.beginPath();
    ctx.arc(t.x + swayX * 0.5, t.y, t.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colors[1];
    ctx.beginPath();
    ctx.arc(t.x + swayX * 0.8 - t.r * 0.14, t.y - t.r * 0.16, t.r * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colors[2];
    ctx.beginPath();
    ctx.arc(t.x + swayX - t.r * 0.24, t.y - t.r * 0.28, t.r * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Ուղղորդող լույսիկ՝ ցույց է տալիս մոտակա չբացահայտված գոտին (գյուղ / Անտառ 1 / Անտառ 2)
  function drawGuidingWisp(ctx, px, py, time) {
    if (!Number.isFinite(px) || !Number.isFinite(py)) return;
    const target = getNearestUndiscovered(px, py);
    if (!target) return;

    const c = getLandmarkCenter(target);
    const ang = Math.atan2(c.y - py, c.x - px);
    const orbitDist = 135 + Math.sin(time * 1.4) * 20;
    const goalX = px + Math.cos(ang) * orbitDist + Math.cos(time * 2.1) * 10;
    const goalY = py + Math.sin(ang) * orbitDist + Math.sin(time * 2.6) * 10;

    const dt = state.lastWispTime === null ? 0.016 : Math.max(0, Math.min(0.1, time - state.lastWispTime));
    state.lastWispTime = time;

    if (Math.hypot(goalX - state.wispPos.x, goalY - state.wispPos.y) > 700) {
      state.wispPos.x = goalX;
      state.wispPos.y = goalY;
    } else {
      const k = 1 - Math.exp(-3.4 * dt);
      state.wispPos.x += (goalX - state.wispPos.x) * k;
      state.wispPos.y += (goalY - state.wispPos.y) * k;
    }

    const wx = state.wispPos.x;
    const wy = state.wispPos.y;
    const tint = target.color || '#4ef2d2';
    const g = ctx.createRadialGradient(wx, wy, 1, wx, wy, 24);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    g.addColorStop(0.32, hexToRgba(tint, 0.52));
    g.addColorStop(1, hexToRgba(tint, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(wx, wy, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(wx, wy, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- Հանրային API ---

  const LivingWorld = {
    init(opts = {}) {
      state.originX = typeof opts.originX === 'number' ? opts.originX : 0;
      state.originY = typeof opts.originY === 'number' ? opts.originY : 0;
      state.chunkCache.clear();
      state.lastRevealX = Infinity;
      state.lastRevealY = Infinity;
      state.lastWispTime = null;
      state.fogReady = false;
      state.discoveredDefault = {};
      state.discoveredVillage = {};
      state.revealedBits.fill(0);

      loadProgress();
      ensureStartDiscovered();

      if (!isVillageMap()) {
        rebuildFogCanvas();
        revealAt(state.originX, state.originY, 390, true);
      }

      state.wispPos = { x: state.originX + 135, y: state.originY - 30 };
      state.initialized = true;
    },

    update(dt, px, py) {
      if (!state.initialized) this.init();
      const villageMode = isVillageMap();

      if (!villageMode) {
        ensureFogReady();
        revealAt(px, py, 300, false);
      }

      const list = getActiveLandmarks();
      const found = getFoundMap();
      for (const lm of list) {
        if (found[lm.id] || lm.startDiscovered) continue;
        if (isInsideLandmark(px, py, lm, true)) {
          found[lm.id] = true;
          state.dirtySave = true;
          showDiscoveryToast(lm);
          saveProgress();
        }
      }

      if (state.dirtySave && performance.now() - state.lastSaveTime > 2500) {
        saveProgress();
      }
    },

    // Գետնի շերտ (village քարտեզում բաց է թողնվում՝ չկրկնելու համար village.js-ը)
    drawGround(ctx, camX, camY, viewW, viewH, time = performance.now() * 0.001) {
      if (!state.initialized) this.init();
      if (isVillageMap()) return;

      ctx.save();
      ctx.translate(-camX, -camY);

      drawPaths(ctx);

      for (const lm of DEFAULT_LANDMARK_DEFS) {
        const lx = state.originX + lm.ox;
        const ly = state.originY + lm.oy;
        if (
          lx + 360 < camX ||
          lx - 360 > camX + viewW ||
          ly + 360 < camY ||
          ly - 360 > camY + viewH
        ) {
          continue;
        }
        drawLandmarkGround(ctx, lm, time);
      }

      const cx0 = Math.floor(camX / CHUNK_SIZE);
      const cy0 = Math.floor(camY / CHUNK_SIZE);
      const cx1 = Math.floor((camX + viewW) / CHUNK_SIZE);
      const cy1 = Math.floor((camY + viewH) / CHUNK_SIZE);

      for (let cy = cy0; cy <= cy1; cy++) {
        for (let cx = cx0; cx <= cx1; cx++) {
          const ch = getChunkData(cx, cy);
          for (const st of ch.stones) {
            ctx.fillStyle = '#252636';
            ctx.beginPath();
            ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
            ctx.fill();
            if (st.rune) {
              ctx.fillStyle = 'rgba(78, 242, 210, 0.35)';
              ctx.beginPath();
              ctx.arc(st.x, st.y, st.r * 0.32, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          for (const m of ch.mushrooms) {
            const c = m.cyan ? 'rgba(78, 242, 210,' : 'rgba(176, 118, 255,';
            ctx.fillStyle = `${c} 0.2)`;
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.size * 2.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = `${c} 0.9)`;
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      ctx.restore();
    },

    // Վերևի շերտ (village քարտեզում թողնում է միայն ուղղորդող լույսիկը)
    drawTop(ctx, camX, camY, viewW, viewH, px, py, time = performance.now() * 0.001) {
      if (!state.initialized) this.init();
      ctx.save();
      ctx.translate(-camX, -camY);

      if (isVillageMap()) {
        drawGuidingWisp(ctx, px, py, time);
        ctx.restore();
        return;
      }

      for (const lm of DEFAULT_LANDMARK_DEFS) {
        const lx = state.originX + lm.ox;
        const ly = state.originY + lm.oy;
        if (
          lx + 400 < camX ||
          lx - 400 > camX + viewW ||
          ly + 400 < camY ||
          ly - 400 > camY + viewH
        ) {
          continue;
        }
        drawLandmarkTop(ctx, lm, px, py, time);
      }

      const cx0 = Math.floor((camX - 90) / CHUNK_SIZE);
      const cy0 = Math.floor((camY - 90) / CHUNK_SIZE);
      const cx1 = Math.floor((camX + viewW + 90) / CHUNK_SIZE);
      const cy1 = Math.floor((camY + viewH + 90) / CHUNK_SIZE);

      for (let cy = cy0; cy <= cy1; cy++) {
        for (let cx = cx0; cx <= cx1; cx++) {
          const ch = getChunkData(cx, cy);
          for (const t of ch.trees) {
            drawTree(ctx, t, px, py, time);
          }
          for (const f of ch.fireflies) {
            const fx = f.x + Math.sin(time * 0.9 + f.phase) * 26;
            const fy = f.y + Math.cos(time * 0.7 + f.phase) * 22;
            const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * 2.8 + f.phase));
            ctx.fillStyle = `rgba(170, 255, 225, ${a})`;
            ctx.beginPath();
            ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      drawGuidingWisp(ctx, px, py, time);
      ctx.restore();
    },

    // Մառախուղի շերտ (village քարտեզում բաց է թողնվում, որ չկրկնվի village.js-ի drawDarkness-ը)
    drawFog(ctx, camX, camY, viewW, viewH, time = performance.now() * 0.001) {
      if (!state.initialized || isVillageMap()) return;
      ensureFogReady();
      if (!state.fogCanvas || viewW <= 0 || viewH <= 0) return;
      ensureMistCanvas();
      ensureFogLayer(viewW, viewH);

      const layer = state.fogLayerCanvas;
      const lctx = state.fogLayerCtx;
      const lw = layer.width;
      const lh = layer.height;

      lctx.clearRect(0, 0, lw, lh);
      lctx.save();
      lctx.imageSmoothingEnabled = true;

      const sx = (camX - state.originX) / CELL_SIZE + GRID_HALF;
      const sy = (camY - state.originY) / CELL_SIZE + GRID_HALF;
      const sw = viewW / CELL_SIZE;
      const sh = viewH / CELL_SIZE;

      const cX1 = Math.max(0, sx);
      const cY1 = Math.max(0, sy);
      const cX2 = Math.min(GRID_SIZE, sx + sw);
      const cY2 = Math.min(GRID_SIZE, sy + sh);

      const fogFill = `rgba(${FOG_RGB[0]},${FOG_RGB[1]},${FOG_RGB[2]},${FOG_ALPHA})`;
      if (cX2 > cX1 && cY2 > cY1) {
        const dx = ((cX1 - sx) / sw) * lw;
        const dy = ((cY1 - sy) / sh) * lh;
        const dw = ((cX2 - cX1) / sw) * lw;
        const dh = ((cY2 - cY1) / sh) * lh;
        lctx.drawImage(state.fogCanvas, cX1, cY1, cX2 - cX1, cY2 - cY1, dx, dy, dw, dh);

        lctx.fillStyle = fogFill;
        if (dy > 0) lctx.fillRect(0, 0, lw, dy);
        if (dy + dh < lh) lctx.fillRect(0, dy + dh, lw, lh - (dy + dh));
        if (dx > 0) lctx.fillRect(0, dy, dx, dh);
        if (dx + dw < lw) lctx.fillRect(dx + dw, dy, lw - (dx + dw), dh);
      } else {
        lctx.fillStyle = fogFill;
        lctx.fillRect(0, 0, lw, lh);
      }

      // Շարժվող մառախուղի շերտեր՝ միայն չբացահայտված տարածքի մեջ
      lctx.globalCompositeOperation = 'source-atop';
      lctx.scale(lw / viewW, lh / viewH);
      drawMistLayer(lctx, camX, camY, viewW, viewH, -time * 16, -time * 5, 380, 0.85);
      drawMistLayer(lctx, camX, camY, viewW, viewH, time * 11 + 170, -time * 8 + 90, 520, 0.55);
      lctx.restore();

      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(layer, 0, 0, viewW, viewH);
      ctx.restore();
    },

    // Մինիմապի նշաններ՝ միայն հայտնաբերված գոտիների համար
    drawMinimapMarks(ctx, mapCenterX, mapCenterY, scale, px, py) {
      const list = getActiveLandmarks();
      const found = getFoundMap();
      ctx.save();
      for (const lm of list) {
        if (!found[lm.id] && !lm.startDiscovered) continue;
        const c = getLandmarkCenter(lm);
        const mx = mapCenterX + (c.x - px) * scale;
        const my = mapCenterY + (c.y - py) * scale;
        ctx.fillStyle = lm.color;
        ctx.beginPath();
        ctx.arc(mx, my, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },

    getZoneAt(wx, wy) {
      const list = getActiveLandmarks();
      const found = getFoundMap();
      for (const lm of list) {
        if (isInsideLandmark(wx, wy, lm, false)) {
          return { ...lm, discovered: Boolean(found[lm.id] || lm.startDiscovered) };
        }
      }
      return isVillageMap()
        ? { id: 'wilderness', safe: false, discovered: true, name: { hy: 'Գիշերային Անտառ', en: 'Night Woods' } }
        : { id: 'forest', safe: false, discovered: true, name: { hy: 'Շշնջացող Անտառ', en: 'Whispering Forest' } };
    },

    resetDiscovery() {
      state.revealedBits.fill(0);
      state.discoveredDefault = {};
      state.discoveredVillage = {};
      state.lastRevealX = Infinity;
      state.lastRevealY = Infinity;
      state.lastWispTime = null;
      state.fogReady = false;
      ensureStartDiscovered();
      try { localStorage.removeItem(STORAGE_KEY); } catch {}
      if (!isVillageMap()) {
        rebuildFogCanvas();
        revealAt(state.originX, state.originY, 390, true);
      }
    },
  };

  window.LivingWorld = LivingWorld;
})();
