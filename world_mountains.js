(function () {
  'use strict';

  // =========================================================================
  // ԿԱՐԳԱՎՈՐՈՒՄՆԵՐ
  // =========================================================================
  const MOUNTAIN_CONFIG = {
    enabled: true,

    // Ստանդարտ քարտեզների սահմանները
    fallbackBounds: { minX: -2600, maxX: 2600, minY: -2200, maxY: 2200 },

    // Ազատ տարածություն գյուղի/անտառների/սունդուկների ծայրից մինչև արտաքին լեռներ
    villagePadding: 560,

    // Հորիզոնական բալոտաների դեպքում՝ կողային սարի մուտքը բալոտայի եզրից ներս
    swampOverlap: 48,

    // Ուղղահայաց լեռնաշղթայի բազային լայնությունը
    ridgeWidth: 260,

    // Քարտեզի նման սահուն կորություն
    ridgeCurve: true,

    // Կամրջի կես բարձրությունը (null = ավտոմատ հաշվարկ)
    bridgePassHalfHeight: null,

    // Ավտոմատ բալոտա sanctuary-ի և village-ի մեջտեղում, եթե զոնան չի գտնվում
    autoInferSwampBetweenSanctuaryAndVillage: true,

    // Կենդանի դետալներ
    showPines: true,
    showFloorBlendDetails: true,
    showAtmosphere: true,
    mistIntensity: 1.0,

    // Արտաքին ժայռերի խորությունը սահմանից դուրս
    backdropDepth: 1200,

    // Թշնամիների և նետերի արգելափակում
    blockEnemiesOnSwampWalls: true,
    blockProjectilesOnSwampWalls: true,

    // Debug կոլլիզիայի գծեր
    debugHitboxes: false,

    // Ձեռքով նշվող բալոտաներ
    manualSwamps: []
  };

  const SWAMP_KEY_RE = /swamp|bog|marsh|balota|mire|bridge|crossing|ford|ճահիճ|բալոտա|կամուրջ/i;

  // =========================================================================
  // ՆԵՐՔԻՆ ՎԻՃԱԿ
  // =========================================================================
  const state = {
    mapId: '',
    zonesSig: '',
    chestCount: -1,
    lastChestCheck: 0,
    lastTick: 0,
    bounds: { ...MOUNTAIN_CONFIG.fallbackBounds },
    swamps: [],
    walls: [],
    branches: [],       // հարթ ուղղահայաց լեռնաշղթաներ
    hBranches: [],      // հարթ հորիզոնական լեռնաշղթաներ
    outerPeaks: [],     // արտաքին պարագծի սարեր
    floorDetails: [],   // խոտի փնջեր, ճյուղեր, քարեր, մամուռի բծեր հիմքի մոտ
    boulders: [],       // միջին քարեր և գլաքարեր
    mistPuffs: [],      // հոսող մշուշի փնջեր
    spores: [],         // թեթև շնչող մասնիկներ
    initialized: false,
    manualOverrideBounds: null,
    extraSwamps: []
  };

  const mistSpriteCache = Object.create(null);
  let hookedUpdate = false;
  let hookedDrawFloor = false;
  let hookedDrawMotes = false;

  // =========================================================================
  // ՕԺԱՆԴԱԿ ՄԱԹԵՄԱՏԻԿԱԿԱՆ ՖՈՒՆԿՑԻԱՆԵՐ
  // =========================================================================
  function hash(a, b, s) {
    let n = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(s | 0, 1442695041);
    n = (n ^ (n >>> 13)) | 0;
    n = Math.imul(n, 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function getPlayer() {
    if (typeof player !== 'undefined' && player) return player;
    return window.player || null;
  }

  function getPlayerRadius(p) {
    return (p && (p.r || p.radius)) ? Number(p.r || p.radius) : 15;
  }

  function getCam(p) {
    if (typeof cam !== 'undefined' && cam && typeof cam.x === 'number') return cam;
    if (window.cam && typeof window.cam.x === 'number') return window.cam;
    return p ? { x: p.x, y: p.y } : { x: 0, y: 0 };
  }

  function getView(c) {
    const w = (typeof viewW === 'number' && viewW > 0)
      ? viewW
      : (c && c.canvas ? c.canvas.clientWidth || window.innerWidth : window.innerWidth);
    const h = (typeof viewH === 'number' && viewH > 0)
      ? viewH
      : (c && c.canvas ? c.canvas.clientHeight || window.innerHeight : window.innerHeight);
    return { w, h };
  }

  function getGameState() {
    return typeof gameState !== 'undefined' ? gameState : window.gameState;
  }

  function getMapId() {
    if (typeof window.getNightwardMap === 'function') {
      try {
        return String(window.getNightwardMap() || 'default');
      } catch {
        return 'default';
      }
    }
    return 'default';
  }

  function getBiomeKind() {
    const mapId = getMapId();
    const slateA = (typeof CONFIG !== 'undefined' && CONFIG.COLORS && CONFIG.COLORS.slateA)
      ? String(CONFIG.COLORS.slateA).toLowerCase()
      : '';
    if (slateA === '#142336') return 'frost';
    if (slateA === '#27152c') return 'citadel';
    if (mapId === 'village') return 'village';
    return 'courtyard';
  }

  function isVillageActive(mapId, Z) {
    if (mapId === 'village') return true;
    if (typeof window.getNightwardMap !== 'function' && Z && Z.village && Z.sanctuary) {
      const bk = getBiomeKind();
      return bk === 'courtyard' || bk === 'village';
    }
    return false;
  }

  // Գունապնակները հարմարեցված են հենց գետնի մուգ տեքստուրային ու լուսավորությանը
  function getPalette(kind) {
    if (kind === 'frost') {
      return {
        backdrop: '#0b1523',
        soilRgb: '18, 30, 46',
        distantRgb: '34, 58, 86',
        mistRgb: '122, 178, 214',
        shadowRgb: '5, 11, 20',
        rockDeep: '#101d2d',
        rockShadow: '#16283d',
        rockMid: '#213852',
        rockLit: '#325173',
        rockEdge: 'rgba(6, 14, 24, 0.42)',
        crack: 'rgba(8, 16, 28, 0.48)',
        rim: 'rgba(182, 228, 255, 0.25)',
        mossDark: '#1c3b4c',
        mossMid: '#2f5a70',
        mossLit: '#86c4e2',
        capColor: 'rgba(196, 232, 250, 0.5)',
        grassBase: '#284a5c',
        grassTip: '#4d8299',
        twig: '#2c3d4c',
        pebbleLit: '#4b6884',
        pebbleDark: '#1b2c3f',
        pineDark: '#132630',
        pineLit: '#224150',
        sporeRgb: '150, 222, 255'
      };
    }
    if (kind === 'citadel') {
      return {
        backdrop: '#120a18',
        soilRgb: '28, 16, 32',
        distantRgb: '58, 26, 48',
        mistRgb: '152, 62, 86',
        shadowRgb: '7, 3, 12',
        rockDeep: '#160d1c',
        rockShadow: '#211328',
        rockMid: '#311c36',
        rockLit: '#462849',
        rockEdge: 'rgba(9, 4, 12, 0.45)',
        crack: 'rgba(220, 92, 62, 0.22)',
        rim: 'rgba(240, 176, 86, 0.2)',
        mossDark: '#2c182a',
        mossMid: '#48243a',
        mossLit: '#6c344a',
        capColor: 'rgba(128, 56, 78, 0.26)',
        grassBase: '#3a2232',
        grassTip: '#5f3448',
        twig: '#4a2626',
        pebbleLit: '#5c3b52',
        pebbleDark: '#251524',
        pineDark: '#211320',
        pineLit: '#3a2136',
        sporeRgb: '245, 138, 92'
      };
    }
    if (kind === 'village') {
      // Հարմարեցված է մուգ մանուշակագույն-ինդիգո հողին ու զեյթունի խոտի փնջերին
      return {
        backdrop: '#14101e',
        soilRgb: '28, 23, 39',
        distantRgb: '42, 41, 64',
        mistRgb: '74, 86, 118',
        shadowRgb: '8, 6, 14',
        rockDeep: '#13101d',
        rockShadow: '#1b1829',
        rockMid: '#262336',
        rockLit: '#35324a',
        rockEdge: 'rgba(10, 8, 17, 0.38)',
        crack: 'rgba(8, 6, 15, 0.5)',
        rim: 'rgba(132, 144, 182, 0.22)',
        mossDark: '#233621',
        mossMid: '#33502b',
        mossLit: '#486e34',
        capColor: 'rgba(66, 98, 56, 0.22)',
        grassBase: '#385729',
        grassTip: '#58823e',
        twig: '#4d2f34',
        pebbleLit: '#565a69',
        pebbleDark: '#282936',
        pineDark: '#15241e',
        pineLit: '#223a2c',
        sporeRgb: '112, 212, 192'
      };
    }
    // Courtyard / default (մուգ ինդիգո-սլեյթ գետնի հետ նույն ներդաշնակությամբ)
    return {
      backdrop: '#110e1c',
      soilRgb: '24, 21, 36',
      distantRgb: '36, 40, 62',
      mistRgb: '64, 82, 110',
      shadowRgb: '7, 6, 14',
      rockDeep: '#12101d',
      rockShadow: '#1a1828',
      rockMid: '#252337',
      rockLit: '#34334d',
      rockEdge: 'rgba(9, 8, 16, 0.38)',
      crack: 'rgba(7, 6, 14, 0.5)',
      rim: 'rgba(116, 168, 188, 0.2)',
      mossDark: '#1f3326',
      mossMid: '#2d4b34',
      mossLit: '#426a42',
      capColor: 'rgba(68, 92, 118, 0.2)',
      grassBase: '#2f4e32',
      grassTip: '#4d7747',
      twig: '#442b33',
      pebbleLit: '#505568',
      pebbleDark: '#232534',
      pineDark: '#142322',
      pineLit: '#223a36',
      sporeRgb: '104, 208, 196'
    };
  }

  function getMistSprite(rgb) {
    if (mistSpriteCache[rgb]) return mistSpriteCache[rgb];
    try {
      const cv = document.createElement('canvas');
      cv.width = 160;
      cv.height = 160;
      const gctx = cv.getContext('2d');
      const grad = gctx.createRadialGradient(80, 80, 6, 80, 80, 78);
      grad.addColorStop(0, `rgba(${rgb}, 0.55)`);
      grad.addColorStop(0.42, `rgba(${rgb}, 0.24)`);
      grad.addColorStop(0.76, `rgba(${rgb}, 0.06)`);
      grad.addColorStop(1, `rgba(${rgb}, 0)`);
      gctx.fillStyle = grad;
      gctx.fillRect(0, 0, 160, 160);
      mistSpriteCache[rgb] = cv;
      return cv;
    } catch {
      return null;
    }
  }

  // =========================================================================
  // ԲԱԼՈՏԱՆԵՐԻ ԵՎ ԱՇԽԱՐՀԻ ՍԱՀՄԱՆՆԵՐԻ ՀԱՇՎԱՐԿ
  // =========================================================================
  function getZonesSignature(Z) {
    if (!Z || typeof Z !== 'object') return 'none';
    const parts = [];
    for (const key of Object.keys(Z).sort()) {
      const val = Z[key];
      if (!val || typeof val !== 'object') continue;
      if (Array.isArray(val)) {
        parts.push(`${key}[${val.length}]`);
        val.forEach(item => {
          if (item && typeof item === 'object') {
            parts.push(`${item.x},${item.y},${item.w},${item.h},${item.rx},${item.ry},${item.left},${item.right},${item.top},${item.bottom},${item.orientation},${item.blocked}`);
          }
        });
      } else {
        parts.push(`${key}:${val.x},${val.y},${val.w},${val.h},${val.rx},${val.ry},${val.r},${val.left},${val.right},${val.top},${val.bottom},${val.orientation},${val.blocked}`);
      }
    }
    return parts.join('|');
  }

  function inferOrientation(centerX, centerY, Z) {
    if (Z && Z.sanctuary && Z.village &&
        typeof Z.sanctuary.x === 'number' && typeof Z.village.x === 'number') {
      const dx = Math.abs(Z.village.x - Z.sanctuary.x);
      const dy = Math.abs(Z.village.y - Z.sanctuary.y);
      return dx >= dy ? 'vertical' : 'horizontal';
    }
    if (Z && Z.sanctuary && typeof Z.sanctuary.x === 'number') {
      const dx = Math.abs(centerX - Z.sanctuary.x);
      const dy = Math.abs(centerY - Z.sanctuary.y);
      return dx >= dy ? 'vertical' : 'horizontal';
    }
    return 'vertical';
  }

  function normalizeSwamp(s, Z) {
    if (!s || typeof s !== 'object') return null;
    let left, right, top, bottom;

    if (typeof s.left === 'number' && typeof s.right === 'number' && typeof s.top === 'number' && typeof s.bottom === 'number') {
      left = Math.min(s.left, s.right);
      right = Math.max(s.left, s.right);
      top = Math.min(s.top, s.bottom);
      bottom = Math.max(s.top, s.bottom);
    } else if (typeof s.w === 'number' && typeof s.h === 'number' && typeof s.x === 'number' && typeof s.y === 'number') {
      if (s.centered === true) {
        left = s.x - s.w / 2;
        right = s.x + s.w / 2;
        top = s.y - s.h / 2;
        bottom = s.y + s.h / 2;
      } else {
        left = s.x;
        right = s.x + s.w;
        top = s.y;
        bottom = s.y + s.h;
      }
    } else if (typeof s.x === 'number' && typeof s.y === 'number') {
      const rx = Number(s.rx || s.r || 260);
      const ry = Number(s.ry || s.r || 180);
      left = s.x - rx;
      right = s.x + rx;
      top = s.y - ry;
      bottom = s.y + ry;
    } else {
      return null;
    }

    if (!(right > left && bottom > top)) return null;

    const cx = (left + right) / 2;
    const cy = (top + bottom) / 2;
    const orientation = (s.orientation === 'vertical' || s.orientation === 'horizontal')
      ? s.orientation
      : inferOrientation(cx, cy, Z);

    const passHalfHeight = (typeof s.passHalfHeight === 'number' && s.passHalfHeight > 0)
      ? s.passHalfHeight
      : ((typeof s.bridgeHalfHeight === 'number' && s.bridgeHalfHeight > 0) ? s.bridgeHalfHeight : null);

    return {
      left,
      right,
      top,
      bottom,
      orientation,
      blocked: Boolean(s.blocked),
      ridgeWidth: (typeof s.ridgeWidth === 'number' && s.ridgeWidth > 60) ? s.ridgeWidth : null,
      passHalfHeight
    };
  }

  function detectSwampsFromZones(Z) {
    const out = [];
    if (!Z || typeof Z !== 'object') return out;

    for (const key of Object.keys(Z)) {
      if (!SWAMP_KEY_RE.test(key)) continue;
      const val = Z[key];
      if (Array.isArray(val)) {
        val.forEach(item => {
          const n = normalizeSwamp(item, Z);
          if (n) out.push(n);
        });
      } else {
        const n = normalizeSwamp(val, Z);
        if (n) out.push(n);
      }
    }

    if (out.length === 0 &&
        MOUNTAIN_CONFIG.autoInferSwampBetweenSanctuaryAndVillage &&
        Z.sanctuary && Z.village &&
        typeof Z.sanctuary.x === 'number' && typeof Z.village.x === 'number') {
      const mx = (Z.sanctuary.x + Z.village.x) / 2;
      const my = (Z.sanctuary.y + Z.village.y) / 2;
      const orient = inferOrientation(mx, my, Z);
      out.push(normalizeSwamp({
        x: mx,
        y: my,
        rx: 280,
        ry: 190,
        orientation: orient,
        blocked: false
      }, Z));
    }

    return out.filter(Boolean);
  }

  function expandBox(box, x0, y0, x1, y1) {
    if (x0 < box.minX) box.minX = x0;
    if (x1 > box.maxX) box.maxX = x1;
    if (y0 < box.minY) box.minY = y0;
    if (y1 > box.maxY) box.maxY = y1;
  }

  function computeWorldBounds(isVillage, Z, swamps) {
    if (state.manualOverrideBounds) {
      return { ...state.manualOverrideBounds };
    }

    if (!isVillage || !Z || typeof Z !== 'object') {
      const fb = MOUNTAIN_CONFIG.fallbackBounds;
      const box = { minX: fb.minX, maxX: fb.maxX, minY: fb.minY, maxY: fb.maxY };
      swamps.forEach(sw => expandBox(box, sw.left - 360, sw.top - 360, sw.right + 360, sw.bottom + 360));
      return box;
    }

    const box = { minX: -700, maxX: 700, minY: -700, maxY: 700 };
    const pad = MOUNTAIN_CONFIG.villagePadding;

    const expandZone = (z, defRx, defRy) => {
      if (!z || typeof z.x !== 'number' || typeof z.y !== 'number') return;
      const rx = Number(z.rx || z.r || defRx);
      const ry = Number(z.ry || z.r || defRy);
      expandBox(box, z.x - rx, z.y - ry, z.x + rx, z.y + ry);
    };

    if (Z.sanctuary) expandZone(Z.sanctuary, 640, 540);
    if (Z.village) expandZone(Z.village, 1320, 880);
    if (Z.forest1) expandZone(Z.forest1, 1050, 740);
    if (Z.forest2) expandZone(Z.forest2, 1050, 740);

    for (const key of Object.keys(Z)) {
      if (['sanctuary', 'village', 'forest1', 'forest2'].includes(key)) continue;
      const item = Z[key];
      if (item && typeof item === 'object' && typeof item.x === 'number' && typeof item.y === 'number') {
        expandZone(item, 420, 320);
      }
    }

    swamps.forEach(sw => expandBox(box, sw.left, sw.top, sw.right, sw.bottom));

    if (typeof window.getNightwardForestChests === 'function') {
      try {
        const list = window.getNightwardForestChests();
        if (Array.isArray(list)) {
          for (const ch of list) {
            if (ch && typeof ch.x === 'number' && typeof ch.y === 'number') {
              expandBox(box, ch.x - 240, ch.y - 240, ch.x + 240, ch.y + 240);
            }
          }
        }
      } catch { }
    }

    box.minX = Math.floor(box.minX - pad);
    box.maxX = Math.ceil(box.maxX + pad);
    box.minY = Math.floor(box.minY - pad);
    box.maxY = Math.ceil(box.maxY + pad);

    if (box.maxX - box.minX < 2800) {
      const mid = (box.minX + box.maxX) / 2;
      box.minX = mid - 1400;
      box.maxX = mid + 1400;
    }
    if (box.maxY - box.minY < 2400) {
      const mid = (box.minY + box.maxY) / 2;
      box.minY = mid - 1200;
      box.maxY = mid + 1200;
    }
    return box;
  }

  // =========================================================================
  // ՀԱՐԹ ԿՈՐ ԼԵՌՆԱՇՂԹԱՆԵՐԻ ԵՎ ԿՈԼԼԻԶԻԱՅԻ ՍՏԵՂԾՈՒՄ
  // =========================================================================
  function sampleBranchCenterX(br, y) {
    if (!MOUNTAIN_CONFIG.ridgeCurve || br.maxSafeX - br.minSafeX < br.ridgeW + 50) {
      return br.cxBase;
    }
    const span = Math.max(1, br.yEnd - br.yStart);
    const leftLim = br.minSafeX + br.ridgeW * 0.5;
    const rightLim = br.maxSafeX - br.ridgeW * 0.5;
    let raw;

    if (br.capTop && br.capBottom) {
      const t = clamp((y - br.yStart) / span, 0, 1);
      raw = br.cxBase + Math.sin(t * Math.PI) * Math.sin(t * Math.PI * 2.0) * 38;
    } else if (br.dirToNorth) {
      const t = clamp((br.yEnd - y) / span, 0, 1);
      const s = t * t * (3 - 2 * t);
      raw = br.cxBase + s * Math.min(165, span * 0.1) + s * Math.sin(t * Math.PI * 1.9) * 34;
    } else {
      const t = clamp((y - br.yStart) / span, 0, 1);
      const s = t * t * (3 - 2 * t);
      raw = br.cxBase - s * Math.min(180, span * 0.11) - s * Math.sin(t * Math.PI * 1.75) * 36;
    }

    return clamp(raw, leftLim, rightLim);
  }

  function branchEndTaper(br, y) {
    let factor = 1;
    const taperLen = 135;
    if (br.capTop) {
      const d = y - br.yStart;
      if (d < taperLen) factor = Math.min(factor, 0.38 + 0.62 * Math.pow(clamp(d / taperLen, 0, 1), 0.62));
    }
    if (br.capBottom) {
      const d = br.yEnd - y;
      if (d < taperLen) factor = Math.min(factor, 0.38 + 0.62 * Math.pow(clamp(d / taperLen, 0, 1), 0.62));
    }
    return factor;
  }

  function branchOrganicNoise(seed, y, side) {
    return (
      Math.sin(y * 0.011 + seed * 1.7 + side * 2.1) * 14 +
      Math.sin(y * 0.027 + seed * 3.1 - side * 1.4) * 8 +
      Math.cos(y * 0.051 + side * 0.9 + seed) * 4
    );
  }

  function createVerticalBranch(br, walls) {
    const totalH = br.yEnd - br.yStart;
    if (totalH <= 24) return br;

    // 1. Կոլլիզիայի հարթ իրար վրա նստող սեկցիաներ (նույն կորությամբ)
    const segStep = 100;
    const overlapY = 26;
    const count = Math.max(1, Math.ceil(totalH / segStep));
    const stepY = totalH / count;

    for (let i = 0; i < count; i++) {
      const sy0 = br.yStart + i * stepY - (i === 0 ? 0 : overlapY * 0.5);
      const sy1 = br.yStart + (i + 1) * stepY + (i === count - 1 ? 0 : overlapY * 0.5);
      const midY = (sy0 + sy1) * 0.5;
      const cx = sampleBranchCenterX(br, midY);
      const w = Math.max(84, br.ridgeW * branchEndTaper(br, midY) - 6);
      walls.push({
        x: Math.round(cx - w * 0.5),
        y: Math.round(sy0),
        w: Math.round(w),
        h: Math.round(sy1 - sy0),
        kind: 'wing',
        dir: 'v'
      });
    }

    // 2. Նկարելու հարթ պոլիգոնային կետերը
    const pts = [];
    const sampleStep = 44;
    let minX = Infinity;
    let maxX = -Infinity;
    for (let y = br.yStart; y <= br.yEnd + sampleStep * 0.5; y += sampleStep) {
      const cy = Math.min(br.yEnd, y);
      const cx = sampleBranchCenterX(br, cy);
      const tap = branchEndTaper(br, cy);
      const halfBase = br.ridgeW * 0.5 * tap;
      const nL = branchOrganicNoise(br.seed, cy, -1) * (0.45 + 0.55 * tap);
      const nR = branchOrganicNoise(br.seed, cy, 1) * (0.45 + 0.55 * tap);
      const lx = cx - halfBase + Math.min(8, nL * 0.72);
      const rx = cx + halfBase + Math.max(-8, nR * 0.72);
      const spineX = cx + Math.sin(cy * 0.009 + br.seed) * 18 * tap;
      if (lx < minX) minX = lx;
      if (rx > maxX) maxX = rx;
      pts.push({ y: cy, cx, spineX, lx, rx, halfBase, tap });
    }

    br.pts = pts;
    br.minX = minX - 160;
    br.maxX = maxX + 160;
    br.peaks = [];
    br.spurs = [];
    br.moss = [];
    br.pines = [];
    return br;
  }

  function buildSwampWallsAndBranches(bounds, swamps, Z) {
    const walls = [];
    const branches = [];
    const hBranches = [];
    const baseOverlap = Math.max(8, Number(MOUNTAIN_CONFIG.swampOverlap) || 48);
    const overshoot = 220;

    // 1. Ամբողջությամբ փակ բալոտաներ
    swamps.forEach((sw, i) => {
      if (!sw.blocked) return;
      const rect = {
        x: sw.left,
        y: sw.top,
        w: sw.right - sw.left,
        h: sw.bottom - sw.top,
        kind: 'blocked',
        dir: sw.orientation
      };
      walls.push(rect);
      hBranches.push({ ...rect, seed: 300 + i * 37, capLeft: true, capRight: true, peaks: [], moss: [] });
    });

    // 2. Հորիզոնական բալոտաներ
    const horiz = swamps
      .filter(sw => !sw.blocked && sw.orientation === 'horizontal')
      .sort((a, b) => a.top - b.top);

    const hBands = [];
    for (const sw of horiz) {
      const existing = hBands.find(b => sw.top < b.bottom && sw.bottom > b.top);
      if (existing) {
        existing.top = Math.min(existing.top, sw.top);
        existing.bottom = Math.max(existing.bottom, sw.bottom);
        existing.items.push(sw);
      } else {
        hBands.push({ top: sw.top, bottom: sw.bottom, items: [sw] });
      }
    }

    hBands.forEach((band, bi) => {
      band.items.sort((a, b) => a.left - b.left);
      let cursorX = bounds.minX - overshoot;
      const bandH = band.bottom - band.top;

      band.items.forEach((sw, si) => {
        const effOv = Math.min(baseOverlap, Math.max(8, (sw.right - sw.left) * 0.25));
        const endX = sw.left + effOv;
        if (endX - cursorX > 20) {
          const rect = { x: cursorX, y: band.top, w: endX - cursorX, h: bandH, kind: 'wing', dir: 'h' };
          walls.push(rect);
          hBranches.push({ ...rect, seed: 500 + bi * 53 + si * 19, capLeft: si > 0, capRight: true, peaks: [], moss: [] });
        }
        cursorX = Math.max(cursorX, sw.right - effOv);
      });

      const rightEnd = bounds.maxX + overshoot;
      if (rightEnd - cursorX > 20) {
        const rect = { x: cursorX, y: band.top, w: rightEnd - cursorX, h: bandH, kind: 'wing', dir: 'h' };
        walls.push(rect);
        hBranches.push({ ...rect, seed: 620 + bi * 53, capLeft: true, capRight: false, peaks: [], moss: [] });
      }
    });

    // 3. Ուղղահայաց բալոտաներ (քարտեզի հիմնական լեռնաշղթա)
    const vert = swamps
      .filter(sw => !sw.blocked && sw.orientation !== 'horizontal')
      .sort((a, b) => a.left - b.left);

    const vBands = [];
    for (const sw of vert) {
      const existing = vBands.find(b => sw.left < b.right && sw.right > b.left);
      if (existing) {
        existing.left = Math.min(existing.left, sw.left);
        existing.right = Math.max(existing.right, sw.right);
        existing.items.push(sw);
      } else {
        vBands.push({ left: sw.left, right: sw.right, items: [sw] });
      }
    }

    vBands.forEach((band, bi) => {
      band.items.sort((a, b) => a.top - b.top);
      const bandW = band.right - band.left;
      const bandCx = (band.left + band.right) * 0.5;
      const customRidge = band.items.find(it => it.ridgeWidth)?.ridgeWidth || null;
      const ridgeW = customRidge || clamp(bandW * 0.5, 225, Math.min(340, Math.max(225, MOUNTAIN_CONFIG.ridgeWidth + 40)));

      let minSafeX = bounds.minX + 340;
      let maxSafeX = bounds.maxX - 340;
      if (Z) {
        if (Z.sanctuary && typeof Z.sanctuary.x === 'number' && Z.sanctuary.x < bandCx) {
          const sr = Number(Z.sanctuary.rx || Z.sanctuary.r || 640);
          minSafeX = Math.max(minSafeX, Z.sanctuary.x + sr + 140);
        }
        if (Z.village && typeof Z.village.x === 'number' && Z.village.x > bandCx) {
          const vr = Number(Z.village.rx || Z.village.r || 1320);
          maxSafeX = Math.min(maxSafeX, Z.village.x - vr - 140);
        }
      }

      let cursorY = bounds.minY - overshoot;
      band.items.forEach((sw, si) => {
        const swH = sw.bottom - sw.top;
        const swCx = (sw.left + sw.right) * 0.5;
        const swCy = (sw.top + sw.bottom) * 0.5;
        const passHalfH = sw.passHalfHeight ||
          ((typeof MOUNTAIN_CONFIG.bridgePassHalfHeight === 'number' && MOUNTAIN_CONFIG.bridgePassHalfHeight > 0)
            ? MOUNTAIN_CONFIG.bridgePassHalfHeight
            : clamp(swH * 0.25, 84, 142));

        const upperEndY = swCy - passHalfH;
        if (upperEndY - cursorY > 24) {
          branches.push(createVerticalBranch({
            id: `v_${bi}_${si}_top`,
            yStart: cursorY,
            yEnd: upperEndY,
            cxBase: swCx,
            ridgeW,
            dirToNorth: si === 0,
            minSafeX,
            maxSafeX,
            capTop: si > 0,
            capBottom: true,
            seed: 17 + bi * 31 + si * 13
          }, walls));
        }
        cursorY = Math.max(cursorY, swCy + passHalfH);
      });

      const botEnd = bounds.maxY + overshoot;
      if (botEnd - cursorY > 24) {
        const lastSw = band.items[band.items.length - 1];
        const lastCx = (lastSw.left + lastSw.right) * 0.5;
        branches.push(createVerticalBranch({
          id: `v_${bi}_bot`,
          yStart: cursorY,
          yEnd: botEnd,
          cxBase: lastCx,
          ridgeW,
          dirToNorth: false,
          minSafeX,
          maxSafeX,
          capTop: true,
          capBottom: false,
          seed: 91 + bi * 43
        }, walls));
      }
    });

    return { walls, branches, hBranches };
  }

  // =========================================================================
  // ՕՐԳԱՆԱԿԱՆ ԳԱԳԱԹՆԵՐԻ, ՄԱՄՈՒՌԻ, ԳԵՏՆԻ ԴԵՏԱԼՆԵՐԻ ԵՎ ՄՇՈՒՇԻ ԳԵՆԵՐԱՑԻԱ
  // =========================================================================
  function makeSculptedPeak(cx, baseY, halfW, height, row, seed, distant) {
    const lean = (hash(seed, 3, row) - 0.5) * halfW * 0.44;
    const kink1 = (hash(seed, 7, row) - 0.5) * halfW * 0.22;
    const kink2 = (hash(seed, 11, row) - 0.5) * halfW * 0.26;
    const shoulder = hash(seed, 13, row) > 0.45;
    const shoulderSide = hash(seed, 17, row) > 0.5 ? 1 : -1;
    const shoulderH = height * (0.48 + hash(seed, 19, row) * 0.24);
    const hasMoss = hash(seed, 23, row) > 0.28;
    const mossSide = hash(seed, 29, row) > 0.5 ? -1 : 1;
    const mossSize = 0.55 + hash(seed, 31, row) * 0.65;
    const capAlpha = hash(seed, 37, row) > 0.52 ? 0.55 + hash(seed, 41, row) * 0.35 : 0;
    const baseBulge = 12 + hash(seed, 43, row) * 18;
    const cragL = 0.2 + hash(seed, 47, row) * 0.16;
    const cragR = 0.2 + hash(seed, 53, row) * 0.16;
    return {
      cx, baseY, halfW, height, row, lean, kink1, kink2,
      shoulder, shoulderSide, shoulderH,
      hasMoss, mossSide, mossSize, capAlpha,
      baseBulge, cragL, cragR,
      distant: clamp(distant || 0, 0, 1),
      seed
    };
  }

  function addFloorDetailsAlongPoint(details, boulders, x, y, nx, ny, seed, spread) {
    const r0 = hash(seed, 1, 0);
    // 1. Մուգ մամուռի հարթ բիծ հենց ժայռի տակ
    if (r0 > 0.3) {
      const dist = 12 + hash(seed, 2, 0) * spread * 0.65;
      details.push({
        type: 'moss',
        x: x + nx * dist + (hash(seed, 3, 0) - 0.5) * 20,
        y: y + ny * dist + (hash(seed, 4, 0) - 0.5) * 18,
        rx: 18 + hash(seed, 5, 0) * 28,
        ry: 10 + hash(seed, 6, 0) * 14,
        rot: (hash(seed, 7, 0) - 0.5) * 0.7,
        alpha: 0.24 + hash(seed, 8, 0) * 0.2
      });
    }
    // 2. Գետնին համապատասխան զեյթունագույն խոտի փնջեր
    if (hash(seed, 11, 0) > 0.26) {
      const dist = 8 + hash(seed, 12, 0) * spread;
      details.push({
        type: 'grass',
        x: x + nx * dist + (hash(seed, 13, 0) - 0.5) * 22,
        y: y + ny * dist + (hash(seed, 14, 0) - 0.5) * 20,
        scale: 0.72 + hash(seed, 15, 0) * 0.68,
        blades: 3 + Math.floor(hash(seed, 16, 0) * 3),
        phase: hash(seed, 17, 0) * Math.PI * 2
      });
    }
    // 3. Կարմրավուն չոր ճյուղեր (ինչպես սքրինշոթի գետնի վրա)
    if (hash(seed, 21, 0) > 0.68) {
      const dist = 16 + hash(seed, 22, 0) * spread * 0.9;
      details.push({
        type: 'twig',
        x: x + nx * dist + (hash(seed, 23, 0) - 0.5) * 24,
        y: y + ny * dist + (hash(seed, 24, 0) - 0.5) * 20,
        len: 12 + hash(seed, 25, 0) * 16,
        rot: hash(seed, 26, 0) * Math.PI * 2,
        bend: (hash(seed, 27, 0) - 0.5) * 9
      });
    }
    // 4. Փոքր հարթ քարեր ու գլաքարեր
    if (hash(seed, 31, 0) > 0.44) {
      const dist = 4 + hash(seed, 32, 0) * spread * 0.58;
      boulders.push({
        x: x + nx * dist + (hash(seed, 33, 0) - 0.5) * 14,
        y: y + ny * dist + (hash(seed, 34, 0) - 0.5) * 12,
        rx: 7 + hash(seed, 35, 0) * 12,
        ry: 4.5 + hash(seed, 36, 0) * 7,
        tilt: (hash(seed, 37, 0) - 0.5) * 0.5
      });
    }
  }

  function buildAllVisuals(bounds, branches, hBranches) {
    const outerPeaks = [];
    const floorDetails = [];
    const boulders = [];
    const mistPuffs = [];
    const spores = [];
    const D = MOUNTAIN_CONFIG.backdropDepth;

    // -----------------------------------------------------------------------
    // 1. ՈՒՂՂԱՀԱՅԱՑ ԼԵՌՆԱՇՂԹԱՆԵՐԻ ՕՐԳԱՆԱԿԱՆ ՔԱՆԴԱԿՆԵՐ, ՄԱՄՈՒՌ, ԵՂԵՎՆԻՆԵՐ, ՄՇՈՒՇ
    // -----------------------------------------------------------------------
    branches.forEach((br, bi) => {
      const pts = br.pts;
      if (!pts || pts.length < 2) return;

      // Ա. Երկկողմ գետնի անցումային դետալներ (խոտ, քար, ճյուղ, մամուռ)
      pts.forEach((pt, pi) => {
        const sBase = 4000 + bi * 500 + pi * 17;
        addFloorDetailsAlongPoint(floorDetails, boulders, pt.lx, pt.y, -1, 0, sBase, 58);
        addFloorDetailsAlongPoint(floorDetails, boulders, pt.rx, pt.y, 1, 0, sBase + 9, 58);
        if (pi % 2 === 0 && pi > 0) {
          addFloorDetailsAlongPoint(floorDetails, boulders, pt.lx + 10, pt.y + 18, -1, 0.25, sBase + 21, 36);
          addFloorDetailsAlongPoint(floorDetails, boulders, pt.rx - 10, pt.y + 18, 1, 0.25, sBase + 33, 36);
        }
      });

      // Կամրջի եզրերի բնական կլորացող քարեր
      const capEnds = [];
      if (br.capTop) capEnds.push({ pt: pts[0], ny: -1, s: 4900 + bi * 97 });
      if (br.capBottom) capEnds.push({ pt: pts[pts.length - 1], ny: 1, s: 4950 + bi * 97 });
      capEnds.forEach(({ pt, ny, s }) => {
        for (let a = -0.8; a <= 0.85; a += 0.38) {
          const sx = pt.cx + a * pt.halfBase * 1.1;
          addFloorDetailsAlongPoint(floorDetails, boulders, sx, pt.y, a * 0.6, ny, s + Math.round(a * 50), 42);
        }
      });

      // Բ. Ժայռի թևեր / կողային սանդղափուլեր (խզված բնական մակերևույթ)
      for (let y = br.yStart + 36; y <= br.yEnd - 30; y += 64) {
        const s = 6100 + bi * 313 + Math.round(y);
        const cx = sampleBranchCenterX(br, y);
        const tap = branchEndTaper(br, y);
        const hw = br.ridgeW * 0.5 * tap;
        const side = hash(s, 1, 0) > 0.5 ? 1 : -1;
        br.spurs.push({
          cx: cx + side * hw * (0.18 + hash(s, 2, 0) * 0.35),
          cy: y,
          edgeX: cx + side * (hw * 0.94),
          edgeY: y + 18 + hash(s, 3, 0) * 26,
          w: (32 + hash(s, 4, 0) * 32) * tap,
          side,
          lit: side < 0,
          seed: s
        });
      }

      // Գ. Լեռնագագաթներ՝ ոչ թե հավասար ցանցով, այլ կենդանի խմբերով ըստ ողնաշարի
      const peakStep = 66;
      let pIdx = 0;
      for (let y = br.yStart + 58; y <= br.yEnd - 12; y += peakStep) {
        const s = 7200 + bi * 701 + pIdx * 29;
        const tap = branchEndTaper(br, y);
        const cx = sampleBranchCenterX(br, y);
        const hwBase = br.ridgeW * 0.5 * tap;

        // 1. Կենտրոնական բարձր, հեռավոր գագաթ (խորություն է տալիս)
        const maxSafeH = Math.max(46, Math.min(132, (y - br.yStart) * 0.72 + 24));
        const spineOff = (hash(s, 1, 2) - 0.5) * hwBase * 0.48;
        const centerW = clamp(hwBase * (0.58 + hash(s, 2, 2) * 0.28), 34, Math.max(38, hwBase * 0.96));
        const centerH = clamp((68 + hash(s, 3, 2) * 62) * (0.55 + 0.45 * tap), 36, maxSafeH);
        br.peaks.push(makeSculptedPeak(
          cx + spineOff,
          y + (hash(s, 4, 2) - 0.5) * 18,
          centerW,
          centerH,
          2,
          s,
          0.32 + hash(s, 5, 2) * 0.28
        ));

        // 2. Ավելի ցածր կողային ուսեր, որ լեռնաշղթան չերևա ուղիղ ցանկապատ
        if (hash(s, 9, 1) > 0.22 && tap > 0.46) {
          const sSide = hash(s, 10, 1) > 0.5 ? 1 : -1;
          const sw = clamp(hwBase * (0.4 + hash(s, 11, 1) * 0.24), 26, hwBase * 0.72);
          const sh = clamp((42 + hash(s, 12, 1) * 44) * tap, 26, Math.min(82, maxSafeH * 0.78));
          const sx = cx + sSide * (hwBase - sw * 0.88);
          br.peaks.push(makeSculptedPeak(
            sx,
            y + 18 + (hash(s, 13, 1) - 0.5) * 16,
            sw,
            sh,
            1,
            s + 13,
            0.12
          ));
        }

        // 3. Քամուց թեթև օրորվող մուգ եղևնիներ լանջերի վրա
        if (MOUNTAIN_CONFIG.showPines && hash(s, 19, 0) > 0.56 && tap > 0.5) {
          const pSide = hash(s, 20, 0) > 0.5 ? 1 : -1;
          br.pines.push({
            x: cx + pSide * hwBase * (0.48 + hash(s, 21, 0) * 0.36),
            y: y + (hash(s, 22, 0) - 0.5) * 26,
            size: 8.5 + hash(s, 23, 0) * 5.5,
            phase: hash(s, 24, 0) * Math.PI * 2
          });
        }

        // 4. Մամուռի փոքր բծեր լանջերի ճեղքերում
        if (hash(s, 31, 0) > 0.35) {
          const mSide = hash(s, 32, 0) > 0.5 ? 1 : -1;
          br.moss.push({
            x: cx + mSide * hwBase * (0.28 + hash(s, 33, 0) * 0.48),
            y: y + (hash(s, 34, 0) - 0.5) * 28,
            rx: 12 + hash(s, 35, 0) * 16,
            ry: 6 + hash(s, 36, 0) * 8,
            rot: (hash(s, 37, 0) - 0.5) * 0.65
          });
        }

        // 5. Մշուշի փափուկ փնջեր և շնչող մանր սպորներ
        if (pIdx % 2 === 0 && hash(s, 41, 0) > 0.25) {
          const mSide = (pIdx % 4 === 0) ? -0.45 : 0.45;
          mistPuffs.push({
            x: cx + mSide * hwBase * 0.9,
            y: y + (hash(s, 42, 0) - 0.5) * 30,
            r: 86 + hash(s, 43, 0) * 78,
            speed: 0.28 + hash(s, 44, 0) * 0.26,
            ampX: 18 + hash(s, 45, 0) * 22,
            phase: hash(s, 46, 0) * Math.PI * 2,
            alpha: 0.14 + hash(s, 47, 0) * 0.14
          });
        }
        if (hash(s, 51, 0) > 0.45) {
          spores.push({
            x: cx + (hash(s, 52, 0) - 0.5) * hwBase * 2.2,
            y: y + (hash(s, 53, 0) - 0.5) * 50,
            r: 1.4 + hash(s, 54, 0) * 1.4,
            phase: hash(s, 55, 0) * Math.PI * 2,
            speed: 0.6 + hash(s, 56, 0) * 0.6
          });
        }
        pIdx++;
      }

      br.peaks.sort((a, b) => a.baseY - b.baseY);
    });

    // -----------------------------------------------------------------------
    // 2. ՀՈՐԻԶՈՆԱԿԱՆ ԲԱԼՈՏԱՆԵՐԻ ԴԵՊՔՈՒՄ
    // -----------------------------------------------------------------------
    hBranches.forEach((hb, hi) => {
      const startX = Math.max(bounds.minX - 60, hb.x);
      const endX = Math.min(bounds.maxX + 60, hb.x + hb.w);
      for (let x = startX + 36; x <= endX - 24; x += 68) {
        const s = 8100 + hi * 257 + Math.round(x);
        const cy = hb.y + hb.h * (0.45 + hash(s, 1, 0) * 0.35);
        const hw = 44 + hash(s, 2, 0) * 32;
        const hh = clamp(hb.h * (0.45 + hash(s, 3, 0) * 0.38), 38, 128);
        hb.peaks.push(makeSculptedPeak(x, cy, hw, hh, 1, s, 0.2));
        addFloorDetailsAlongPoint(floorDetails, boulders, x, hb.y, 0, -1, s + 5, 42);
        addFloorDetailsAlongPoint(floorDetails, boulders, x, hb.y + hb.h, 0, 1, s + 11, 42);
      }
      hb.peaks.sort((a, b) => a.baseY - b.baseY);
    });

    // -----------------------------------------------------------------------
    // 3. ԱՐՏԱՔԻՆ ՊԱՐԱԳԾԻ ԼԵՌՆԵՐԸ (հեռու մթնող 3 շերտով + հողային անցումով)
    // -----------------------------------------------------------------------
    const pushOuterH = (x0, x1, yBase, step, hwMin, hwMax, hMin, hMax, row, seedOff) => {
      let idx = 0;
      for (let x = x0; x <= x1; x += step) {
        const s = seedOff + idx * 17 + row * 101;
        outerPeaks.push(makeSculptedPeak(
          x + (hash(s, 1, row) - 0.5) * step * 0.38,
          yBase + (hash(s, 2, row) - 0.5) * 36,
          hwMin + hash(s, 3, row) * (hwMax - hwMin),
          hMin + hash(s, 4, row) * (hMax - hMin),
          row,
          s,
          row === 2 ? 0.65 : (row === 1 ? 0.38 : 0.14)
        ));
        idx++;
      }
    };

    const pushOuterV = (xBase, y0, y1, step, hwMin, hwMax, hMin, hMax, row, seedOff) => {
      let idx = 0;
      for (let y = y0; y <= y1; y += step) {
        const s = seedOff + idx * 19 + row * 131;
        outerPeaks.push(makeSculptedPeak(
          xBase + (hash(s, 1, row) - 0.5) * 44,
          y + (hash(s, 2, row) - 0.5) * step * 0.25,
          hwMin + hash(s, 3, row) * (hwMax - hwMin),
          hMin + hash(s, 4, row) * (hMax - hMin),
          row,
          s,
          row === 2 ? 0.65 : (row === 1 ? 0.38 : 0.14)
        ));
        idx++;
      }
    };

    // Հյուսիս
    pushOuterH(bounds.minX - D, bounds.maxX + D, bounds.minY - 330, 220, 165, 260, 250, 390, 2, 100);
    pushOuterH(bounds.minX - D, bounds.maxX + D, bounds.minY - 150, 170, 128, 198, 188, 285, 1, 500);
    pushOuterH(bounds.minX - 240, bounds.maxX + 240, bounds.minY + 14, 126, 86, 134, 118, 180, 0, 900);

    // Հարավ
    pushOuterH(bounds.minX - 240, bounds.maxX + 240, bounds.maxY + 132, 126, 86, 138, 112, 146, 0, 1300);
    pushOuterH(bounds.minX - D, bounds.maxX + D, bounds.maxY + 295, 170, 128, 200, 184, 265, 1, 1700);
    pushOuterH(bounds.minX - D, bounds.maxX + D, bounds.maxY + 485, 220, 165, 260, 240, 370, 2, 2100);

    // Արևմուտք / Արևելք
    pushOuterV(bounds.minX - 380, bounds.minY - 80, bounds.maxY + 260, 170, 165, 245, 240, 360, 2, 2500);
    pushOuterV(bounds.minX - 205, bounds.minY - 30, bounds.maxY + 210, 132, 126, 182, 170, 255, 1, 2900);
    pushOuterV(bounds.minX - 88, bounds.minY + 30, bounds.maxY + 110, 102, 82, 118, 116, 174, 0, 3300);

    pushOuterV(bounds.maxX + 380, bounds.minY - 80, bounds.maxY + 260, 170, 165, 245, 240, 360, 2, 3700);
    pushOuterV(bounds.maxX + 205, bounds.minY - 30, bounds.maxY + 210, 132, 126, 182, 170, 255, 1, 4100);
    pushOuterV(bounds.maxX + 88, bounds.minY + 30, bounds.maxY + 110, 102, 82, 118, 116, 174, 0, 4500);

    // Արտաքին պարագծի գետնի խոտ, մամուռ ու քարեր
    for (let x = bounds.minX; x <= bounds.maxX; x += 96) {
      const s = 11000 + Math.round(x);
      addFloorDetailsAlongPoint(floorDetails, boulders, x, bounds.minY, 0, 1, s, 60);
      addFloorDetailsAlongPoint(floorDetails, boulders, x, bounds.maxY, 0, -1, s + 17, 56);
    }
    for (let y = bounds.minY; y <= bounds.maxY; y += 96) {
      const s = 13000 + Math.round(y);
      addFloorDetailsAlongPoint(floorDetails, boulders, bounds.minX, y, 1, 0, s, 60);
      addFloorDetailsAlongPoint(floorDetails, boulders, bounds.maxX, y, -1, 0, s + 19, 60);
    }

    outerPeaks.sort((a, b) => (b.row - a.row) || (a.baseY - b.baseY));

    state.outerPeaks = outerPeaks;
    state.floorDetails = floorDetails;
    state.boulders = boulders;
    state.mistPuffs = mistPuffs;
    state.spores = spores;
  }

  function ensureWorldState(force = false) {
    const mapId = getMapId();
    const Z = window.NightwardVillageZones || null;
    const zonesSig = getZonesSignature(Z);
    const now = performance.now();
    const villageMode = isVillageActive(mapId, Z);

    let chestCount = state.chestCount;
    if (villageMode && typeof window.getNightwardForestChests === 'function' && (force || now - state.lastChestCheck > 900 || state.chestCount <= 0)) {
      state.lastChestCheck = now;
      try {
        const list = window.getNightwardForestChests();
        chestCount = Array.isArray(list) ? list.length : 0;
      } catch {
        chestCount = 0;
      }
    }

    const changed = force || !state.initialized || mapId !== state.mapId || zonesSig !== state.zonesSig || chestCount !== state.chestCount;
    if (!changed) return;

    const autoSwamps = villageMode ? detectSwampsFromZones(Z) : [];
    const manualList = [...MOUNTAIN_CONFIG.manualSwamps, ...state.extraSwamps]
      .map(item => normalizeSwamp(item, Z))
      .filter(Boolean);
    const swamps = [...autoSwamps, ...manualList];

    const bounds = computeWorldBounds(villageMode, Z, swamps);
    const built = buildSwampWallsAndBranches(bounds, swamps, Z);

    state.mapId = mapId;
    state.zonesSig = zonesSig;
    state.chestCount = chestCount;
    state.swamps = swamps;
    state.bounds = bounds;
    state.walls = built.walls;
    state.branches = built.branches;
    state.hBranches = built.hBranches;
    state.initialized = true;

    buildAllVisuals(bounds, built.branches, built.hBranches);
  }

  // =========================================================================
  // ԿՈԼԼԻԶԻԱ
  // =========================================================================
  function resolveCircleRect(pos, r, rect) {
    const cx = clamp(pos.x, rect.x, rect.x + rect.w);
    const cy = clamp(pos.y, rect.y, rect.y + rect.h);
    const dx = pos.x - cx;
    const dy = pos.y - cy;
    const d2 = dx * dx + dy * dy;

    if (d2 >= r * r) return false;

    if (d2 > 0.0001) {
      const d = Math.sqrt(d2);
      const push = r - d;
      pos.x += (dx / d) * push;
      pos.y += (dy / d) * push;
    } else {
      const dLeft = pos.x - rect.x;
      const dRight = (rect.x + rect.w) - pos.x;
      const dTop = pos.y - rect.y;
      const dBottom = (rect.y + rect.h) - pos.y;
      const m = Math.min(dLeft, dRight, dTop, dBottom);
      if (m === dLeft) pos.x = rect.x - r;
      else if (m === dRight) pos.x = rect.x + rect.w + r;
      else if (m === dTop) pos.y = rect.y - r;
      else pos.y = rect.y + rect.h + r;
    }
    return true;
  }

  function clampToBounds(pos, r, bounds) {
    let hit = false;
    if (pos.x < bounds.minX + r) { pos.x = bounds.minX + r; hit = true; }
    if (pos.x > bounds.maxX - r) { pos.x = bounds.maxX - r; hit = true; }
    if (pos.y < bounds.minY + r) { pos.y = bounds.minY + r; hit = true; }
    if (pos.y > bounds.maxY - r) { pos.y = bounds.maxY - r; hit = true; }
    return hit;
  }

  function resolveCircleAllWalls(pos, r, includeBounds = true) {
    let hit = false;
    for (let pass = 0; pass < 2; pass++) {
      let passHit = false;
      for (let i = 0; i < state.walls.length; i++) {
        if (resolveCircleRect(pos, r, state.walls[i])) passHit = true;
      }
      if (includeBounds && clampToBounds(pos, r, state.bounds)) passHit = true;
      if (passHit) hit = true;
      else break;
    }
    return hit;
  }

  function moveCircleWithCollision(pos, dx, dy, r, includeBounds = true) {
    const dist = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.ceil(dist / Math.max(4, r * 0.45)));
    const sx = dx / steps;
    const sy = dy / steps;
    let hitAny = false;

    for (let i = 0; i < steps; i++) {
      pos.x += sx;
      pos.y += sy;
      if (resolveCircleAllWalls(pos, r, includeBounds)) hitAny = true;
    }
    return hitAny;
  }

  function handleEnemiesCollision(dt) {
    if (typeof enemies === 'undefined' || !Array.isArray(enemies)) return;
    const b = state.bounds;
    const blockSwamp = MOUNTAIN_CONFIG.blockEnemiesOnSwampWalls;

    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e || e.hp <= 0) continue;
      const er = e.r || 12;

      if (blockSwamp && state.walls.length > 0) {
        resolveCircleAllWalls(e, er, false);
      }

      const inside = e.x >= b.minX + er && e.x <= b.maxX - er && e.y >= b.minY + er && e.y <= b.maxY - er;
      if (inside) {
        e._nwInBounds = true;
      } else if (e._nwInBounds) {
        clampToBounds(e, er, b);
      } else {
        const speed = 155 * dt;
        if (e.x < b.minX + er) e.x = Math.min(b.minX + er, e.x + speed);
        else if (e.x > b.maxX - er) e.x = Math.max(b.maxX - er, e.x - speed);
        if (e.y < b.minY + er) e.y = Math.min(b.minY + er, e.y + speed);
        else if (e.y > b.maxY - er) e.y = Math.max(b.maxY - er, e.y - speed);
      }
    }
  }

  function handlePropsAndPickups() {
    if (typeof props !== 'undefined' && Array.isArray(props)) {
      for (let i = 0; i < props.length; i++) {
        resolveCircleAllWalls(props[i], (props[i].r || 13) + 12, true);
      }
    }
    if (typeof pickups !== 'undefined' && Array.isArray(pickups)) {
      for (let i = 0; i < pickups.length; i++) {
        if (!pickups[i].magnetized) {
          resolveCircleAllWalls(pickups[i], (pickups[i].r || 7) + 6, true);
        }
      }
    }
  }

  function handleProjectilesCollision() {
    if (!MOUNTAIN_CONFIG.blockProjectilesOnSwampWalls || state.walls.length === 0) return;

    const hitAnyWall = (x, y, r) => {
      for (let i = 0; i < state.walls.length; i++) {
        const w = state.walls[i];
        if (x + r >= w.x && x - r <= w.x + w.w && y + r >= w.y && y - r <= w.y + w.h) {
          return true;
        }
      }
      return false;
    };

    if (typeof projectiles !== 'undefined' && Array.isArray(projectiles)) {
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const pr = projectiles[i];
        if (hitAnyWall(pr.x, pr.y, pr.r || 5)) projectiles.splice(i, 1);
      }
    }
    if (typeof enemyProjectiles !== 'undefined' && Array.isArray(enemyProjectiles)) {
      for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
        const pr = enemyProjectiles[i];
        if (hitAnyWall(pr.x, pr.y, pr.r || 6)) enemyProjectiles.splice(i, 1);
      }
    }
  }

  // =========================================================================
  // ՆԿԱՐՄԱՆ ՀԱՄԱԿԱՐԳ (ՀՈՂԻՆ ԿՊԱԾ, ՇՆՉՈՂ, ՄՇՈՒՇՈՎ 2.5D ՍԱՐԵՐ)
  // =========================================================================
  function traceClosedBranchPoly(c, pts, expandLeft, expandRight, padTop, padBottom) {
    const n = pts.length;
    if (n < 2) return;

    const topP = pts[0];
    const botP = pts[n - 1];
    c.beginPath();
    c.moveTo(topP.cx, topP.y - padTop);

    // Աջ եզրը հարթ կորով
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const next = pts[Math.min(n - 1, i + 1)];
      const rx = p.rx + expandRight;
      const mx = (rx + (next.rx + expandRight)) * 0.5;
      const my = (p.y + next.y) * 0.5;
      if (i === 0) c.quadraticCurveTo(rx, p.y, mx, my);
      else if (i < n - 1) c.quadraticCurveTo(rx, p.y, mx, my);
      else c.quadraticCurveTo(rx, p.y, botP.cx, botP.y + padBottom);
    }

    // Ձախ եզրը հարթ կորով հետ դեպի վերև
    for (let i = n - 1; i >= 0; i--) {
      const p = pts[i];
      const prev = pts[Math.max(0, i - 1)];
      const lx = p.lx - expandLeft;
      const mx = (lx + (prev.lx - expandLeft)) * 0.5;
      const my = (p.y + prev.y) * 0.5;
      if (i === n - 1) c.quadraticCurveTo(lx, p.y, mx, my);
      else if (i > 0) c.quadraticCurveTo(lx, p.y, mx, my);
      else c.quadraticCurveTo(lx, p.y, topP.cx, topP.y - padTop);
    }
    c.closePath();
  }

  function drawMossPatch(c, m, pal, alphaScale = 1) {
    c.save();
    c.translate(m.x, m.y);
    c.rotate(m.rot || 0);
    c.globalAlpha = (m.alpha || 0.34) * alphaScale;
    c.fillStyle = pal.mossDark;
    c.beginPath();
    c.ellipse(0, 0, m.rx, m.ry, 0, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = pal.mossMid;
    c.globalAlpha = (m.alpha || 0.34) * 0.72 * alphaScale;
    c.beginPath();
    c.ellipse(-m.rx * 0.16, -m.ry * 0.18, m.rx * 0.65, m.ry * 0.62, 0.15, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function drawGrassTuft(c, g, pal, nowSec) {
    const sway = Math.sin(nowSec * 1.65 + g.phase) * 1.5;
    const s = g.scale;
    c.save();
    c.translate(g.x, g.y);
    c.lineCap = 'round';

    for (let i = 0; i < g.blades; i++) {
      const ratio = (i / Math.max(1, g.blades - 1)) - 0.5;
      const bx = ratio * 8 * s;
      const h = (8 + (i % 2) * 3.5) * s;
      const tipX = bx + ratio * 11 * s + sway;
      c.strokeStyle = i % 2 === 0 ? pal.grassBase : pal.grassTip;
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(bx, 0);
      c.quadraticCurveTo(bx + ratio * 3 * s, -h * 0.55, tipX, -h);
      c.stroke();
    }
    c.restore();
  }

  function drawTwig(c, t, pal) {
    c.save();
    c.translate(t.x, t.y);
    c.rotate(t.rot);
    c.strokeStyle = pal.twig;
    c.lineWidth = 2.1;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-t.len * 0.5, 0);
    c.quadraticCurveTo(0, t.bend * 0.5, t.len * 0.5, 0);
    c.stroke();
    c.beginPath();
    c.moveTo(t.len * 0.08, t.bend * 0.25);
    c.lineTo(t.len * 0.28, t.bend * 0.25 - 4.5);
    c.stroke();
    c.restore();
  }

  function drawBoulder(c, b, pal) {
    c.save();
    c.translate(b.x, b.y);
    c.rotate(b.tilt);

    c.fillStyle = `rgba(${pal.shadowRgb}, 0.52)`;
    c.beginPath();
    c.ellipse(0, b.ry * 0.45, b.rx * 1.18, b.ry * 0.62, 0, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = pal.pebbleDark;
    c.strokeStyle = pal.rockEdge;
    c.lineWidth = 1;
    c.beginPath();
    c.ellipse(0, 0, b.rx, b.ry, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    c.fillStyle = pal.pebbleLit;
    c.globalAlpha = 0.72;
    c.beginPath();
    c.ellipse(-b.rx * 0.22, -b.ry * 0.22, b.rx * 0.62, b.ry * 0.46, -0.2, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function drawSwayingPine(c, pn, pal, nowSec) {
    const sway = Math.sin(nowSec * 1.25 + pn.phase) * 1.6;
    const s = pn.size;
    c.save();
    c.translate(pn.x, pn.y);
    c.globalAlpha = 0.9;

    // Փափուկ ստվեր լանջին
    c.fillStyle = `rgba(${pal.shadowRgb}, 0.45)`;
    c.beginPath();
    c.ellipse(2, 3, s * 0.9, s * 0.35, 0, 0, Math.PI * 2);
    c.fill();

    // Ստվերային հատված
    c.fillStyle = pal.pineDark;
    c.beginPath();
    c.moveTo(sway, -s * 2.15);
    c.lineTo(s * 0.65 + sway * 0.5, -s * 0.55);
    c.lineTo(s * 0.25, -s * 0.55);
    c.lineTo(s * 0.88, s * 0.4);
    c.lineTo(-s * 0.88, s * 0.4);
    c.lineTo(-s * 0.25, -s * 0.55);
    c.lineTo(-s * 0.65 + sway * 0.5, -s * 0.55);
    c.closePath();
    c.fill();

    // Թույլ լուսնային եզր ձախից
    c.fillStyle = pal.pineLit;
    c.beginPath();
    c.moveTo(sway, -s * 2.05);
    c.lineTo(-s * 0.58 + sway * 0.5, -s * 0.55);
    c.lineTo(sway * 0.15, -s * 0.55);
    c.closePath();
    c.fill();

    c.restore();
  }

  // Օրգանական լեռնագագաթ՝ կոր լանջերով, ճեղքերով, մամուռով և մշուշային խորությամբ
  function drawSculptedPeak(c, pk, pal) {
    const {
      cx, baseY, halfW, height, lean, kink1, kink2,
      shoulder, shoulderSide, shoulderH,
      hasMoss, mossSide, mossSize, capAlpha,
      baseBulge, cragL, cragR, distant, row
    } = pk;

    const apexX = cx + lean;
    const apexY = baseY - height;
    const leftX = cx - halfW;
    const rightX = cx + halfW;

    // 1. Կողային երկրորդական ուս (եթե կա)
    if (shoulder) {
      const sx = cx + shoulderSide * halfW * 0.44;
      const sy = baseY - shoulderH;
      c.fillStyle = row === 2 ? pal.rockDeep : pal.rockShadow;
      c.beginPath();
      c.moveTo(sx - halfW * 0.48, baseY + 6);
      c.quadraticCurveTo(sx - halfW * 0.22, baseY - shoulderH * 0.42, sx, sy);
      c.quadraticCurveTo(sx + halfW * 0.22, baseY - shoulderH * 0.42, sx + halfW * 0.48, baseY + 6);
      c.closePath();
      c.fill();
    }

    // 2. Հիմնական լեռան կոր (concave) ուրվագիծ — առանց սուր սթիքերային եռանկյունու
    const traceMountain = () => {
      c.beginPath();
      c.moveTo(leftX, baseY + 4);
      c.quadraticCurveTo(
        leftX + halfW * (0.42 - cragL * 0.35),
        baseY - height * 0.36,
        leftX + halfW * 0.62,
        baseY - height * 0.66
      );
      c.quadraticCurveTo(
        (leftX + halfW * 0.62 + apexX) * 0.52,
        baseY - height * 0.88,
        apexX,
        apexY
      );
      c.quadraticCurveTo(
        (rightX - halfW * 0.56 + apexX) * 0.48,
        baseY - height * 0.86,
        rightX - halfW * 0.56,
        baseY - height * 0.62
      );
      c.quadraticCurveTo(
        rightX - halfW * (0.38 - cragR * 0.35),
        baseY - height * 0.32,
        rightX,
        baseY + 4
      );
      c.quadraticCurveTo(cx, baseY + baseBulge, leftX, baseY + 4);
      c.closePath();
    };

    const rMidX = apexX + kink1 * 0.65;
    const rMidY = baseY - height * 0.46;
    const rBotX = cx + kink2 * 0.7;
    const rBotY = baseY + baseBulge * 0.55;

    // 3. Գրադիենտով քարե մարմին՝ լույսից դեպի խոր ստվեր
    traceMountain();
    c.fillStyle = row >= 2 ? pal.rockDeep : pal.rockMid;
    c.fill();

    c.save();
    traceMountain();
    c.clip();

    // Ձախ լուսնային լանջ
    const gLit = c.createLinearGradient(leftX, apexY, rBotX, baseY);
    gLit.addColorStop(0, row >= 2 ? pal.rockMid : pal.rockLit);
    gLit.addColorStop(0.65, pal.rockMid);
    gLit.addColorStop(1, pal.rockShadow);
    c.fillStyle = gLit;
    c.beginPath();
    c.moveTo(apexX, apexY - 2);
    c.lineTo(rMidX, rMidY);
    c.lineTo(rBotX, rBotY + 8);
    c.lineTo(leftX - 8, baseY + 10);
    c.closePath();
    c.fill();

    // Աջ ստվերային լանջ
    const gDark = c.createLinearGradient(apexX, apexY, rightX, baseY);
    gDark.addColorStop(0, pal.rockShadow);
    gDark.addColorStop(1, pal.rockDeep);
    c.fillStyle = gDark;
    c.beginPath();
    c.moveTo(apexX, apexY - 2);
    c.lineTo(rightX + 8, baseY + 10);
    c.lineTo(rBotX, rBotY + 8);
    c.lineTo(rMidX, rMidY);
    c.closePath();
    c.fill();

    // Կարճ քարե սանդղակ-ստվեր ձախ կողմի բնականության համար
    c.fillStyle = `rgba(${pal.shadowRgb}, 0.25)`;
    c.beginPath();
    c.moveTo(rMidX, rMidY);
    c.lineTo(leftX + halfW * 0.3, baseY - height * 0.16);
    c.lineTo(rBotX - halfW * 0.14, baseY + 8);
    c.closePath();
    c.fill();

    // Նուրբ բնական մամուռի բծեր լանջի ճեղքերում (ոչ թե վառ կանաչ եռանկյուն գլխարկ)
    if (hasMoss && row <= 1) {
      const mx = cx + mossSide * halfW * 0.28 + lean * 0.2;
      const my = baseY - height * (0.28 + (mossSize % 0.28));
      c.fillStyle = pal.mossDark;
      c.globalAlpha = 0.42;
      c.beginPath();
      c.ellipse(mx, my, halfW * 0.22 * mossSize, height * 0.11 * mossSize, mossSide * 0.38, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = pal.mossMid;
      c.globalAlpha = 0.36;
      c.beginPath();
      c.ellipse(mx - mossSide * 4, my - 3, halfW * 0.14 * mossSize, height * 0.065 * mossSize, mossSide * 0.34, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 1;
    }

    // Շատ թույլ մթնոլորտային/սառնավուն ծածկույթ միայն բարձր գագաթներին
    if (capAlpha > 0 && row <= 1) {
      const gCap = c.createLinearGradient(0, apexY, 0, apexY + height * 0.36);
      gCap.addColorStop(0, pal.capColor);
      gCap.addColorStop(1, 'rgba(0, 0, 0, 0)');
      c.fillStyle = gCap;
      c.globalAlpha = capAlpha;
      c.fillRect(leftX, apexY - 2, halfW * 2, height * 0.38);
      c.globalAlpha = 1;
    }

    // Քարե կենտրոնական ճեղք և շատ նուրբ լուսային շող ձախ եզրին
    if (row <= 1) {
      c.strokeStyle = pal.crack;
      c.lineWidth = 1.25;
      c.beginPath();
      c.moveTo(apexX, apexY + 3);
      c.lineTo(rMidX, rMidY);
      c.lineTo(rBotX, rBotY);
      c.stroke();

      c.strokeStyle = pal.rim;
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(leftX + halfW * 0.44, baseY - height * 0.46);
      c.quadraticCurveTo(leftX + halfW * 0.66, baseY - height * 0.72, apexX - 1, apexY + 2);
      c.stroke();
    }

    // Հեռավորության մթնոլորտային մշուշ (որ բարձր սարերը «հեռու» թվան)
    if (distant > 0.02) {
      const gFog = c.createLinearGradient(0, apexY - 4, 0, baseY + 10);
      gFog.addColorStop(0, `rgba(${pal.distantRgb}, ${distant * 0.85})`);
      gFog.addColorStop(0.55, `rgba(${pal.distantRgb}, ${distant * 0.35})`);
      gFog.addColorStop(1, `rgba(${pal.soilRgb}, 0)`);
      c.fillStyle = gFog;
      c.fillRect(leftX - 8, apexY - 6, halfW * 2 + 16, height + 24);
    }

    // Հիմքի փափուկ մթնում՝ գետնին միաձուլվելու համար
    const gBase = c.createLinearGradient(0, baseY - height * 0.24, 0, baseY + baseBulge + 6);
    gBase.addColorStop(0, `rgba(${pal.soilRgb}, 0)`);
    gBase.addColorStop(1, `rgba(${pal.soilRgb}, ${row === 0 ? 0.56 : 0.42})`);
    c.fillStyle = gBase;
    c.fillRect(leftX - 8, baseY - height * 0.24, halfW * 2 + 16, height * 0.24 + baseBulge + 8);

    c.restore();

    // Շատ թույլ, բնական եզրագիծ (ոչ թե հաստ սև մուլտֆիլմային կոնտուր)
    traceMountain();
    c.strokeStyle = pal.rockEdge;
    c.lineWidth = row === 0 ? 1.15 : 0.85;
    c.lineJoin = 'round';
    c.stroke();
  }

  // -------------------------------------------------------------------------
  // ՀԱՏԱԿԻ ՇԵՐՏԸ (խաղացողի տակ). հողի փափուկ անցում, խոտ, մամուռ, ճյուղ, քար
  // -------------------------------------------------------------------------
  function drawFloorShadowsAndBoulders(c) {
    if (!MOUNTAIN_CONFIG.enabled) return;
    ensureWorldState(false);

    const p = getPlayer();
    const cm = getCam(p);
    const { w, h } = getView(c);
    const pal = getPalette(getBiomeKind());
    const b = state.bounds;
    const nowSec = performance.now() * 0.001;

    const x0 = cm.x - w * 0.5 - 120;
    const x1 = cm.x + w * 0.5 + 120;
    const y0 = cm.y - h * 0.5 - 120;
    const y1 = cm.y + h * 0.5 + 120;

    c.save();

    // 1. Արտաքին պարագծի փափուկ ստվերային գրադիենտ (ոչ թե կտրուկ ուղղանկյուն գիծ)
    if (y0 < b.minY + 95) {
      const g = c.createLinearGradient(0, b.minY - 12, 0, b.minY + 92);
      g.addColorStop(0, `rgba(${pal.shadowRgb}, 0.72)`);
      g.addColorStop(1, `rgba(${pal.shadowRgb}, 0)`);
      c.fillStyle = g;
      c.fillRect(b.minX - 60, b.minY - 12, (b.maxX - b.minX) + 120, 104);
    }
    if (y1 > b.maxY - 95) {
      const g = c.createLinearGradient(0, b.maxY + 12, 0, b.maxY - 92);
      g.addColorStop(0, `rgba(${pal.shadowRgb}, 0.72)`);
      g.addColorStop(1, `rgba(${pal.shadowRgb}, 0)`);
      c.fillStyle = g;
      c.fillRect(b.minX - 60, b.maxY - 92, (b.maxX - b.minX) + 120, 104);
    }
    if (x0 < b.minX + 95) {
      const g = c.createLinearGradient(b.minX - 12, 0, b.minX + 92, 0);
      g.addColorStop(0, `rgba(${pal.shadowRgb}, 0.72)`);
      g.addColorStop(1, `rgba(${pal.shadowRgb}, 0)`);
      c.fillStyle = g;
      c.fillRect(b.minX - 12, b.minY - 40, 104, (b.maxY - b.minY) + 80);
    }
    if (x1 > b.maxX - 95) {
      const g = c.createLinearGradient(b.maxX + 12, 0, b.maxX - 92, 0);
      g.addColorStop(0, `rgba(${pal.shadowRgb}, 0.72)`);
      g.addColorStop(1, `rgba(${pal.shadowRgb}, 0)`);
      c.fillStyle = g;
      c.fillRect(b.maxX - 92, b.minY - 40, 104, (b.maxY - b.minY) + 80);
    }

    // 2. Ուղղահայաց լեռնաշղթայի փափուկ, լայն հողային/ստվերային հիմքը
    for (let i = 0; i < state.branches.length; i++) {
      const br = state.branches[i];
      if (br.maxX < x0 || br.minX > x1 || br.yEnd + 90 < y0 || br.yStart - 90 > y1) continue;

      // Արտաքին լայն փափուկ ստվեր
      c.fillStyle = `rgba(${pal.shadowRgb}, 0.24)`;
      traceClosedBranchPoly(c, br.pts, 64, 68, 42, 46);
      c.fill();

      // Միջին հողային-մուգ անցում (սարը հողին կպցնող «փեշը»)
      c.fillStyle = `rgba(${pal.soilRgb}, 0.45)`;
      traceClosedBranchPoly(c, br.pts, 36, 40, 26, 28);
      c.fill();

      c.fillStyle = `rgba(${pal.shadowRgb}, 0.42)`;
      traceClosedBranchPoly(c, br.pts, 18, 22, 14, 16);
      c.fill();
    }

    // 3. Գետնի բնական դետալները (մամուռ → ճյուղեր → խոտ → քարեր)
    if (MOUNTAIN_CONFIG.showFloorBlendDetails) {
      for (let i = 0; i < state.floorDetails.length; i++) {
        const d = state.floorDetails[i];
        if (d.x + 50 < x0 || d.x - 50 > x1 || d.y + 50 < y0 || d.y - 50 > y1) continue;
        if (d.type === 'moss') drawMossPatch(c, d, pal, 1);
      }
      for (let i = 0; i < state.floorDetails.length; i++) {
        const d = state.floorDetails[i];
        if (d.x + 40 < x0 || d.x - 40 > x1 || d.y + 40 < y0 || d.y - 40 > y1) continue;
        if (d.type === 'twig') drawTwig(c, d, pal);
        else if (d.type === 'grass') drawGrassTuft(c, d, pal, nowSec);
      }
    }

    for (let i = 0; i < state.boulders.length; i++) {
      const bl = state.boulders[i];
      if (bl.x + bl.rx < x0 || bl.x - bl.rx > x1 || bl.y + bl.ry < y0 || bl.y - bl.ry > y1) continue;
      drawBoulder(c, bl, pal);
    }

    c.restore();
  }

  // -------------------------------------------------------------------------
  // ՎԵՐԻՆ ՇԵՐՏԸ. Օրգանական ժայռային զանգված, գագաթներ, մամուռ, մշուշ, սպորներ
  // -------------------------------------------------------------------------
  function drawVerticalBranchBody(c, br, pal, nowSec, mistSprite) {
    const pts = br.pts;
    if (!pts || pts.length < 2) return;

    // 1. Անընդհատ հարթ ժայռային հիմքը՝ առանց սեկցիոն կտրվածքների
    const gBody = c.createLinearGradient(br.minX + 150, 0, br.maxX - 150, 0);
    gBody.addColorStop(0, pal.rockLit);
    gBody.addColorStop(0.32, pal.rockMid);
    gBody.addColorStop(0.68, pal.rockShadow);
    gBody.addColorStop(1, pal.rockDeep);

    traceClosedBranchPoly(c, pts, 4, 4, 14, 14);
    c.fillStyle = gBody;
    c.fill();

    // Շատ նուրբ բնական ստվերագիծ եզրի շուրջ
    c.strokeStyle = pal.rockEdge;
    c.lineWidth = 1.4;
    c.stroke();

    // 2. Ներսի լանջային քարե թևեր ու խորշեր (ծավալի համար)
    for (let i = 0; i < br.spurs.length; i++) {
      const sp = br.spurs[i];
      c.fillStyle = sp.lit ? `rgba(110, 122, 160, 0.08)` : `rgba(${pal.shadowRgb}, 0.28)`;
      c.beginPath();
      c.moveTo(sp.cx, sp.cy - sp.w * 0.45);
      c.lineTo(sp.edgeX, sp.edgeY - sp.w * 0.2);
      c.lineTo(sp.edgeX, sp.edgeY + sp.w * 0.25);
      c.lineTo(sp.cx, sp.cy + sp.w * 0.42);
      c.closePath();
      c.fill();
    }

    // 3. Օրգանական լեռնագագաթներ՝ դասավորված ըստ խորության (առանց որևէ clip-ի!)
    for (let i = 0; i < br.peaks.length; i++) {
      drawSculptedPeak(c, br.peaks[i], pal);
    }

    // 4. Մամուռի հարթ բծեր ժայռերի ծալքերում
    for (let i = 0; i < br.moss.length; i++) {
      drawMossPatch(c, br.moss[i], pal, 0.85);
    }

    // 5. Քամուց թեթև օրորվող մուգ եղևնիներ
    if (MOUNTAIN_CONFIG.showPines) {
      for (let i = 0; i < br.pines.length; i++) {
        drawSwayingPine(c, br.pines[i], pal, nowSec);
      }
    }

    // 6. Կենդանի մշուշի փնջեր՝ սարերի մեջով դանդաղ սահող (սարերը շնչող դարձնելու համար)
    if (MOUNTAIN_CONFIG.showAtmosphere && mistSprite) {
      const mScale = clamp(Number(MOUNTAIN_CONFIG.mistIntensity) || 1, 0, 2);
      if (mScale > 0.02) {
        c.save();
        for (let i = 0; i < state.mistPuffs.length; i++) {
          const mp = state.mistPuffs[i];
          if (mp.y < br.yStart - 160 || mp.y > br.yEnd + 160) continue;
          if (mp.x < br.minX - 100 || mp.x > br.maxX + 100) continue;
          const dx = Math.sin(nowSec * mp.speed + mp.phase) * mp.ampX;
          const dy = Math.cos(nowSec * (mp.speed * 0.6) + mp.phase) * 9;
          const pulse = 0.72 + 0.28 * Math.sin(nowSec * 0.6 + mp.phase);
          c.globalAlpha = mp.alpha * pulse * mScale;
          c.drawImage(mistSprite, mp.x + dx - mp.r, mp.y + dy - mp.r * 0.68, mp.r * 2, mp.r * 1.36);
        }
        c.restore();
      }
    }
  }

  function drawHorizontalBranchBody(c, hb, pal) {
    const rad = Math.min(48, hb.h * 0.42);
    c.save();
    c.fillStyle = pal.rockShadow;
    c.beginPath();
    c.roundRect(hb.x, hb.y, hb.w, hb.h, rad);
    c.fill();
    c.strokeStyle = pal.rockEdge;
    c.lineWidth = 1.3;
    c.stroke();
    c.restore();

    for (let i = 0; i < hb.peaks.length; i++) {
      drawSculptedPeak(c, hb.peaks[i], pal);
    }
  }

  function drawOuterBackdropAndMist(c, b, pal, cm, vw, vh) {
    const D = MOUNTAIN_CONFIG.backdropDepth;
    const x0 = cm.x - vw * 0.5 - 40;
    const x1 = cm.x + vw * 0.5 + 40;
    const y0 = cm.y - vh * 0.5 - 40;
    const y1 = cm.y + vh * 0.5 + 40;

    c.fillStyle = pal.backdrop;
    if (y0 < b.minY) c.fillRect(b.minX - D, b.minY - D, (b.maxX - b.minX) + D * 2, D);
    if (y1 > b.maxY) c.fillRect(b.minX - D, b.maxY, (b.maxX - b.minX) + D * 2, D);
    if (x0 < b.minX) c.fillRect(b.minX - D, b.minY, D, b.maxY - b.minY);
    if (x1 > b.maxX) c.fillRect(b.maxX, b.minY, D, b.maxY - b.minY);
  }

  function drawOuterMistOverlay(c, b, pal, cm, vw, vh) {
    const x0 = cm.x - vw * 0.5 - 20;
    const x1 = cm.x + vw * 0.5 + 20;
    const y0 = cm.y - vh * 0.5 - 20;
    const y1 = cm.y + vh * 0.5 + 20;

    if (y0 < b.minY) {
      const g = c.createLinearGradient(0, b.minY, 0, b.minY - 380);
      g.addColorStop(0, `rgba(${pal.mistRgb}, 0)`);
      g.addColorStop(1, `rgba(${pal.mistRgb}, 0.32)`);
      c.fillStyle = g;
      c.fillRect(Math.max(x0, b.minX - 900), b.minY - 600, Math.min(x1, b.maxX + 900) - Math.max(x0, b.minX - 900), 600);
    }
    if (y1 > b.maxY) {
      const g = c.createLinearGradient(0, b.maxY, 0, b.maxY + 380);
      g.addColorStop(0, `rgba(${pal.mistRgb}, 0)`);
      g.addColorStop(1, `rgba(${pal.mistRgb}, 0.3)`);
      c.fillStyle = g;
      c.fillRect(Math.max(x0, b.minX - 900), b.maxY, Math.min(x1, b.maxX + 900) - Math.max(x0, b.minX - 900), 600);
    }
    if (x0 < b.minX) {
      const g = c.createLinearGradient(b.minX, 0, b.minX - 380, 0);
      g.addColorStop(0, `rgba(${pal.mistRgb}, 0)`);
      g.addColorStop(1, `rgba(${pal.mistRgb}, 0.3)`);
      c.fillStyle = g;
      c.fillRect(b.minX - 600, Math.max(y0, b.minY - 900), 600, Math.min(y1, b.maxY + 900) - Math.max(y0, b.minY - 900));
    }
    if (x1 > b.maxX) {
      const g = c.createLinearGradient(b.maxX, 0, b.maxX + 380, 0);
      g.addColorStop(0, `rgba(${pal.mistRgb}, 0)`);
      g.addColorStop(1, `rgba(${pal.mistRgb}, 0.3)`);
      c.fillStyle = g;
      c.fillRect(b.maxX, Math.max(y0, b.minY - 900), 600, Math.min(y1, b.maxY + 900) - Math.max(y0, b.minY - 900));
    }
  }

  function drawMountainWalls(c) {
    if (!MOUNTAIN_CONFIG.enabled) return;
    ensureWorldState(false);

    const p = getPlayer();
    const cm = getCam(p);
    const { w, h } = getView(c);
    const b = state.bounds;
    const x0 = cm.x - w * 0.5 - 100;
    const x1 = cm.x + w * 0.5 + 100;
    const y0 = cm.y - h * 0.5 - 140;
    const y1 = cm.y + h * 0.5 + 140;

    let anyOuter = (y0 < b.minY + 40 || y1 > b.maxY - 40 || x0 < b.minX + 40 || x1 > b.maxX - 40);
    let anyBranch = false;
    for (let i = 0; i < state.branches.length; i++) {
      const br = state.branches[i];
      if (br.maxX >= x0 && br.minX <= x1 && br.yEnd + 60 >= y0 && br.yStart - 60 <= y1) {
        anyBranch = true;
        break;
      }
    }
    let anyH = false;
    for (let i = 0; i < state.hBranches.length; i++) {
      const hb = state.hBranches[i];
      if (hb.x + hb.w + 40 >= x0 && hb.x - 40 <= x1 && hb.y + hb.h + 120 >= y0 && hb.y - 120 <= y1) {
        anyH = true;
        break;
      }
    }
    if (!anyOuter && !anyBranch && !anyH && !MOUNTAIN_CONFIG.debugHitboxes) return;

    const pal = getPalette(getBiomeKind());
    const nowSec = performance.now() * 0.001;
    const mistSprite = getMistSprite(pal.mistRgb);

    c.save();

    if (anyOuter) {
      drawOuterBackdropAndMist(c, b, pal, cm, w, h);
      for (let i = 0; i < state.outerPeaks.length; i++) {
        const pk = state.outerPeaks[i];
        if (pk.cx + pk.halfW + 18 < x0 || pk.cx - pk.halfW - 18 > x1) continue;
        if (pk.baseY + pk.baseBulge + 18 < y0 || pk.baseY - pk.height - 18 > y1) continue;
        drawSculptedPeak(c, pk, pal);
      }
      drawOuterMistOverlay(c, b, pal, cm, w, h);
    }

    if (anyH) {
      for (let i = 0; i < state.hBranches.length; i++) {
        const hb = state.hBranches[i];
        if (hb.x + hb.w + 60 < x0 || hb.x - 60 > x1 || hb.y + hb.h + 140 < y0 || hb.y - 140 > y1) continue;
        drawHorizontalBranchBody(c, hb, pal);
      }
    }

    if (anyBranch) {
      for (let i = 0; i < state.branches.length; i++) {
        const br = state.branches[i];
        if (br.maxX < x0 || br.minX > x1 || br.yEnd + 60 < y0 || br.yStart - 60 > y1) continue;
        drawVerticalBranchBody(c, br, pal, nowSec, mistSprite);
      }
    }

    // Լանջերի շուրջ հանդարտ շողացող մանր սպորներ
    if (MOUNTAIN_CONFIG.showAtmosphere && state.spores.length > 0) {
      c.fillStyle = `rgb(${pal.sporeRgb})`;
      for (let i = 0; i < state.spores.length; i++) {
        const sp = state.spores[i];
        if (sp.x < x0 || sp.x > x1 || sp.y < y0 || sp.y > y1) continue;
        const driftX = Math.sin(nowSec * sp.speed + sp.phase) * 14;
        const driftY = Math.cos(nowSec * sp.speed * 0.7 + sp.phase) * 12;
        const pulse = 0.15 + 0.35 * (0.5 + 0.5 * Math.sin(nowSec * 1.4 + sp.phase));
        c.globalAlpha = pulse;
        c.beginPath();
        c.arc(sp.x + driftX, sp.y + driftY, sp.r, 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;
    }

    if (MOUNTAIN_CONFIG.debugHitboxes) {
      c.strokeStyle = 'rgba(255, 77, 109, 0.9)';
      c.fillStyle = 'rgba(255, 77, 109, 0.14)';
      c.lineWidth = 2.5;
      c.strokeRect(b.minX, b.minY, b.maxX - b.minX, b.maxY - b.minY);
      for (const wl of state.walls) {
        c.fillRect(wl.x, wl.y, wl.w, wl.h);
        c.strokeRect(wl.x, wl.y, wl.w, wl.h);
      }
    }

    c.restore();
  }

  // =========================================================================
  // ՄԻԱՑՈՒՄ game_3.js-ԻՆ (անկախ սկրիպտների բեռնման կարգից)
  // =========================================================================
  function installHooks() {
    if (!hookedUpdate && typeof window.update === 'function') {
      hookedUpdate = true;
      const prevUpdate = window.update;
      window.update = function (dt) {
        if (!MOUNTAIN_CONFIG.enabled) {
          return prevUpdate.apply(this, arguments);
        }

        ensureWorldState(false);
        const now = performance.now();
        const safeDt = typeof dt === 'number' && dt > 0
          ? Math.min(0.06, dt)
          : (state.lastTick ? Math.min(0.06, (now - state.lastTick) / 1000) : 0.016);
        state.lastTick = now;

        const p = getPlayer();
        const prevX = p ? p.x : 0;
        const prevY = p ? p.y : 0;
        const prevGhostLen = (typeof dashGhosts !== 'undefined' && Array.isArray(dashGhosts))
          ? dashGhosts.length
          : -1;

        const res = prevUpdate.apply(this, arguments);

        if (p && getGameState() === 'playing') {
          const dx = p.x - prevX;
          const dy = p.y - prevY;
          const r = getPlayerRadius(p);

          if (Math.hypot(dx, dy) < 220) {
            const invalid = resolveCircleAllWalls({ x: p.x, y: p.y }, r, true);
            if (invalid || Math.hypot(dx, dy) > r * 1.4) {
              p.x = prevX;
              p.y = prevY;
              moveCircleWithCollision(p, dx, dy, r, true);
            }
          } else {
            resolveCircleAllWalls(p, r, true);
          }

          if (prevGhostLen >= 0 && dashGhosts.length > prevGhostLen) {
            const g = dashGhosts[dashGhosts.length - 1];
            if (g) {
              g.x = p.x;
              g.y = p.y;
            }
          }

          handleEnemiesCollision(safeDt);
          handleProjectilesCollision();
          handlePropsAndPickups();
        }

        return res;
      };
    }

    if (!hookedDrawFloor && typeof window.drawFloor === 'function') {
      hookedDrawFloor = true;
      const prevDrawFloor = window.drawFloor;
      window.drawFloor = function (c) {
        prevDrawFloor.apply(this, arguments);
        if (c) drawFloorShadowsAndBoulders(c);
      };
    }

    if (!hookedDrawMotes && typeof window.drawAmbientMotes === 'function') {
      hookedDrawMotes = true;
      const prevDrawMotes = window.drawAmbientMotes;
      window.drawAmbientMotes = function (c) {
        if (c) drawMountainWalls(c);
        prevDrawMotes.apply(this, arguments);
      };
    }
  }

  installHooks();
  document.addEventListener('DOMContentLoaded', installHooks);
  window.addEventListener('load', installHooks);

  // =========================================================================
  // ԿԱՌԱՎԱՐՄԱՆ API
  // =========================================================================
  function resolveCircleApi(pos, r = 15) {
    ensureWorldState(false);
    return resolveCircleAllWalls(pos, r, true);
  }

  window.NightwardMountains = {
    setEnabled(val) { MOUNTAIN_CONFIG.enabled = Boolean(val); },
    setDebug(val) { MOUNTAIN_CONFIG.debugHitboxes = Boolean(val); },
    setMistIntensity(val) { MOUNTAIN_CONFIG.mistIntensity = clamp(Number(val) || 0, 0, 2); },
    setBounds(b) {
      if (b && typeof b.minX === 'number' && typeof b.maxX === 'number' && typeof b.minY === 'number' && typeof b.maxY === 'number') {
        state.manualOverrideBounds = { minX: b.minX, maxX: b.maxX, minY: b.minY, maxY: b.maxY };
        ensureWorldState(true);
      }
    },
    setSwamps(list) {
      state.extraSwamps = Array.isArray(list) ? list : [];
      ensureWorldState(true);
    },
    setBridgePassHalfHeight(val) {
      MOUNTAIN_CONFIG.bridgePassHalfHeight = (typeof val === 'number' && val > 0) ? val : null;
      ensureWorldState(true);
    },
    setRidgeWidth(val) {
      if (typeof val === 'number' && val > 80) {
        MOUNTAIN_CONFIG.ridgeWidth = val;
        ensureWorldState(true);
      }
    },
    getBounds() { ensureWorldState(false); return { ...state.bounds }; },
    getWalls() { ensureWorldState(false); return state.walls.map(w => ({ ...w })); },
    getMapLayout() {
      ensureWorldState(false);
      return {
        mapId: state.mapId,
        bounds: { ...state.bounds },
        swamps: state.swamps.map(s => ({ ...s })),
        walls: state.walls.map(w => ({ ...w }))
      };
    },
    isPointBlocked(x, y, r = 15) {
      ensureWorldState(false);
      const tmp = { x, y };
      return resolveCircleAllWalls(tmp, r, true);
    },
    resolveCircle: resolveCircleApi,
    resolveCollision: resolveCircleApi,
    moveWithCollision(pos, dx, dy, r = 15) {
      ensureWorldState(false);
      return moveCircleWithCollision(pos, dx, dy, r, true);
    },
    rebuild() { ensureWorldState(true); }
  };
})();
