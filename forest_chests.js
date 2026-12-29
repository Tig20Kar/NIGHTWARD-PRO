(function () {
  'use strict';

  const STORAGE_KEY = 'nw_forest_chests_v2';
  const MIN_CHEST_DIST = 1100; // իրարից նվազագույն հեռավորությունը
  const REVEAL_DIST = 140;     // մոտենալիս թփերը բացվում են և ռունան ավելի է պայծառանում
  const INTERACT_DIST = 80;    // [E] / կլիկով բացելու հեռավորություն
  const AUTO_OPEN_DIST = 42;   // ուղիղ վրան մտնելիս ավտոմատ բացվում է

  const TIER_CFG = {
    small: {
      gold: 100, scale: 0.9,
      woodTop: '#966338', woodMid: '#6e4526', woodBot: '#462a16', woodLine: '#2d190c', woodHi: 'rgba(255, 210, 155, 0.22)',
      inner: '#1e120d',
      trimTop: '#aeb9c9', trimMid: '#737d8e', trimBot: '#3c4350', trimDark: '#1c2028',
      glow: 'rgba(255, 204, 112, 0.65)', gem: '#ffcf66', gemCore: '#fff3c4',
      rune: null,
      label: 'Փոքր սունդուկ'
    },
    medium: {
      gold: 250, scale: 1.1,
      woodTop: '#784c82', woodMid: '#51315a', woodBot: '#301c37', woodLine: '#1d1022', woodHi: 'rgba(230, 185, 245, 0.24)',
      inner: '#191022',
      trimTop: '#e3ecf7', trimMid: '#9aa8bf', trimBot: '#4d586e', trimDark: '#202634',
      glow: 'rgba(98, 242, 214, 0.72)', gem: '#58f2d4', gemCore: '#dcfff8',
      rune: '#6ef7dc',
      label: 'Միջին սունդուկ'
    },
    large: {
      gold: 500, scale: 1.36,
      woodTop: '#563140', woodMid: '#371e2a', woodBot: '#1f1018', woodLine: '#12080d', woodHi: 'rgba(255, 196, 150, 0.22)',
      inner: '#4a1120',
      trimTop: '#ffe794', trimMid: '#e0a52c', trimBot: '#87550c', trimDark: '#361f04',
      glow: 'rgba(255, 202, 74, 0.82)', gem: '#ffd24d', gemCore: '#fff9d6',
      rune: '#ffcf5c',
      label: 'Մեծ գանձասունդուկ'
    }
  };

  // Յուրաքանչյուր սունդուկի տակի կապույտ ռունական շրջանի չափերը
  const RUNE_CFG = {
    small: { rx: 36, ry: 17, glyphs: 8, rgb: '56, 189, 248', core: '190, 240, 255', rings: 1, motes: 3 },
    medium: { rx: 44, ry: 21, glyphs: 10, rgb: '42, 200, 255', core: '205, 246, 255', rings: 1, motes: 4 },
    large: { rx: 54, ry: 25, glyphs: 12, rgb: '74, 216, 255', core: '220, 250, 255', rings: 2, motes: 5 }
  };

  // Ամեն անտառում՝ 1 մեծ (500), 3 միջին (250), 4 փոքր (100) = 16 սունդուկ ընդհանուր
  const PLAN = [
    { tier: 'large', count: 1, rMin: 0.84, rMax: 1.38 },
    { tier: 'medium', count: 3, rMin: 0.68, rMax: 1.56 },
    { tier: 'small', count: 4, rMin: 0.56, rMax: 1.72 }
  ];

  let chests = null;
  let opened = loadOpened();
  let particles = [];
  let popups = [];
  let lastTick = 0;
  let chestAudio = null;
  let chestVol = 0.6;
  let chestMuted = false;

  function hash(a, b, s) {
    let n = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(s | 0, 1442695041);
    n = (n ^ (n >>> 13)) | 0;
    n = Math.imul(n, 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function loadOpened() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return raw && typeof raw === 'object' ? raw : {};
    } catch {
      return {};
    }
  }

  function saveOpened() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(opened));
    } catch { }
  }

  function isVillageActive() {
    return (
      typeof window.getNightwardMap === 'function' &&
      window.getNightwardMap() === 'village' &&
      Boolean(window.NightwardVillageZones)
    );
  }

  function getPlayer() {
    if (typeof player !== 'undefined' && player) return player;
    return window.player || null;
  }

  function getCam(p) {
    if (typeof cam !== 'undefined' && cam && typeof cam.x === 'number') return cam;
    if (window.cam && typeof window.cam.x === 'number') return window.cam;
    return p ? { x: p.x, y: p.y } : { x: 0, y: 0 };
  }

  function getView(c) {
    const w = (typeof viewW === 'number' && viewW > 0) ? viewW : (c && c.canvas ? c.canvas.clientWidth || window.innerWidth : window.innerWidth);
    const h = (typeof viewH === 'number' && viewH > 0) ? viewH : (c && c.canvas ? c.canvas.clientHeight || window.innerHeight : window.innerHeight);
    return { w, h };
  }

  function isMenuState() {
    const gs = typeof gameState !== 'undefined' ? gameState : window.gameState;
    return gs === 'menu';
  }

  function isClearOfLandmarks(x, y, ownForestId, Z) {
    if (Z.sanctuary && Math.hypot((x - Z.sanctuary.x) / 640, (y - Z.sanctuary.y) / 540) < 1) return false;
    if (Z.village && Math.hypot((x - Z.village.x) / 1320, (y - Z.village.y) / 880) < 1) return false;

    for (const key of Object.keys(Z)) {
      if ((key === 'forest1' || key === 'forest2') && key !== ownForestId && Z[key]) {
        const oz = Z[key];
        const orx = (oz.rx || oz.r || 960) * 0.9;
        const ory = (oz.ry || oz.r || 660) * 0.9;
        if (Math.hypot((x - oz.x) / orx, (y - oz.y) / ory) < 1) return false;
      }
    }
    return true;
  }

  function ensureChests() {
    if (chests) return chests;
    const Z = window.NightwardVillageZones;
    if (!Z) return [];

    const out = [];
    const forestIds = ['forest1', 'forest2'].filter(id => Z[id]);

    forestIds.forEach((fid, fi) => {
      const f = Z[fid];
      const rx = f.rx || f.r || 960;
      const ry = f.ry || f.r || 660;
      let slot = 0;

      for (const grp of PLAN) {
        for (let i = 0; i < grp.count; i++) {
          let placed = null;

          const passes = [
            { rMin: grp.rMin, rMax: grp.rMax, minDist: MIN_CHEST_DIST, tries: 80 },
            { rMin: 0.72, rMax: 1.90, minDist: MIN_CHEST_DIST, tries: 120 },
            { rMin: 0.75, rMax: 2.35, minDist: 920, tries: 120 },
            { rMin: 0.65, rMax: 2.85, minDist: 720, tries: 100 }
          ];

          for (const pass of passes) {
            if (placed) break;
            for (let attempt = 0; attempt < pass.tries; attempt++) {
              const ang = fi * 1.9 + slot * 2.399963 + attempt * 0.47 + (hash(fi, slot, 10 + attempt) - 0.5) * 0.9;
              const rf = pass.rMin + hash(fi, slot, 160 + attempt) * (pass.rMax - pass.rMin);
              const x = f.x + Math.cos(ang) * rx * rf;
              const y = f.y + Math.sin(ang) * ry * rf;

              if (!isClearOfLandmarks(x, y, fid, Z)) continue;

              let tooClose = false;
              for (const ex of out) {
                if (Math.hypot(ex.x - x, ex.y - y) < pass.minDist) {
                  tooClose = true;
                  break;
                }
              }
              if (!tooClose) {
                placed = { x, y };
                break;
              }
            }
          }

          if (placed) {
            const id = `${fid}_${grp.tier}_${i}`;
            const isDone = Boolean(opened[id]);
            out.push({
              id,
              forest: fid,
              tier: grp.tier,
              gold: TIER_CFG[grp.tier].gold,
              x: placed.x,
              y: placed.y,
              opened: isDone,
              openAnim: isDone ? 1 : 0,
              reveal: isDone ? 1 : 0,
              phase: hash(fi, slot, 99) * Math.PI * 2
            });
          }
          slot++;
        }
      }
    });

    chests = out;
    return chests;
  }

  // ===== Ոսկու տրամադրում (միանում է game.js-ի իրական ոսկուն) =====
  function grantGold(amount, ch) {
    if (typeof window.nightwardAddGold === 'function') {
      window.nightwardAddGold(amount, { source: 'chest', tier: ch.tier, id: ch.id });
    } else {
      window.dispatchEvent(new CustomEvent('nightward:chest-gold', {
        detail: { amount, tier: ch.tier, id: ch.id }
      }));
      console.info(`[ForestChest] +${amount} gold (${ch.id}). Միացրու window.nightwardAddGold-ը game.js-ին՝ HUD-ում ավելացնելու համար:`);
    }
  }

  // ===== Սունդուկի բացման Web Audio ձայն =====
  function playOpenSound(tier) {
    if (chestMuted || chestVol <= 0) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      if (!chestAudio) chestAudio = new AC();
      if (chestAudio.state === 'suspended') chestAudio.resume().catch(() => { });
      const ctx = chestAudio;
      const now = ctx.currentTime;

      const thud = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thud.type = 'triangle';
      thud.frequency.setValueAtTime(145, now);
      thud.frequency.exponentialRampToValueAtTime(52, now + 0.16);
      thudGain.gain.setValueAtTime(0.24 * chestVol, now);
      thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      thud.connect(thudGain);
      thudGain.connect(ctx.destination);
      thud.start(now);
      thud.stop(now + 0.19);

      const notes = tier === 'large'
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
        : tier === 'medium'
          ? [523.25, 659.25, 783.99, 1046.5]
          : [587.33, 783.99, 1046.5];

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const st = now + 0.08 + idx * 0.065;
        osc.type = idx === notes.length - 1 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, st);
        g.gain.setValueAtTime(0.001, st);
        g.gain.linearRampToValueAtTime(0.14 * chestVol, st + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, st + (tier === 'large' ? 0.55 : 0.34));
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(st);
        osc.stop(st + 0.58);
      });
    } catch { }
  }

  function spawnBurst(ch) {
    const count = ch.tier === 'large' ? 28 : ch.tier === 'medium' ? 18 : 12;
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI + Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * (ch.tier === 'large' ? 140 : 95);
      particles.push({
        x: ch.x,
        y: ch.y - 12,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd * 0.55 - 85 - Math.random() * 60,
        life: 0.75 + Math.random() * 0.45,
        age: 0,
        size: 2.5 + Math.random() * 2.8,
        color: i % 3 === 0 ? '#fff4b8' : TIER_CFG[ch.tier].gem
      });
    }
    popups.push({
      x: ch.x,
      y: ch.y - 34,
      text: `+${ch.gold}`,
      tier: ch.tier,
      age: 0,
      life: 1.45
    });
  }

  function openChest(ch) {
    if (!ch || ch.opened) return;
    ch.opened = true;
    ch.reveal = 1;
    opened[ch.id] = true;
    saveOpened();
    playOpenSound(ch.tier);
    spawnBurst(ch);
    grantGold(ch.gold, ch);
  }

  function nearestClosed(px, py, maxDist) {
    const list = ensureChests();
    let best = null, bestD = maxDist;
    for (const ch of list) {
      if (ch.opened) continue;
      const d = Math.hypot(px - ch.x, py - ch.y);
      if (d <= bestD) { best = ch; bestD = d; }
    }
    return best;
  }

  function isPlayingState() {
    const gs = typeof gameState !== 'undefined' ? gameState : window.gameState;
    return gs === 'playing';
  }

  function tickChests() {
    const now = performance.now();
    const dt = lastTick ? Math.min(0.06, Math.max(0, (now - lastTick) / 1000)) : 0.016;
    lastTick = now;
    if (!isVillageActive() || !isPlayingState()) return;

    const list = ensureChests();
    const p = getPlayer();

    if (p) {
      const auto = nearestClosed(p.x, p.y, AUTO_OPEN_DIST);
      if (auto) openChest(auto);
    }

    for (const ch of list) {
      if (ch.opened && ch.openAnim < 1) {
        ch.openAnim = Math.min(1, ch.openAnim + dt * 3.8);
      }

      const near = p ? Math.hypot(p.x - ch.x, p.y - ch.y) <= REVEAL_DIST : false;
      const targetReveal = (ch.opened || near) ? 1 : 0;
      const revealRate = targetReveal > ch.reveal ? 4.4 : 2.3;
      ch.reveal += (targetReveal - ch.reveal) * Math.min(1, dt * revealRate);
      if (Math.abs(targetReveal - ch.reveal) < 0.005) ch.reveal = targetReveal;
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.age += dt;
      if (pt.age >= pt.life) { particles.splice(i, 1); continue; }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 220 * dt;
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const pp = popups[i];
      pp.age += dt;
      if (pp.age >= pp.life) { popups.splice(i, 1); continue; }
      pp.y -= 32 * dt;
    }
  }

  // ===== Ինտերակցիա՝ E ստեղն և մոտից հպում/կլիկ =====
    // ===== Ինտերակցիա՝ E ստեղն և մոտից հպում/կլիկ =====
  window.addEventListener('keydown', e => {
    if (e.code !== 'KeyE' || !isVillageActive() || !isPlayingState()) return;
    const p = getPlayer();
    if (!p) return;
    const target = nearestClosed(p.x, p.y, INTERACT_DIST);
    if (target) openChest(target);
  });

  window.addEventListener('pointerdown', e => {
    if (!isVillageActive() || !isPlayingState()) return;
    const p = getPlayer();
    if (!p) return;
    const cv = document.getElementById('gameCanvas') || document.querySelector('canvas');
    if (!cv) return;
    const r = cv.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const vw = (typeof viewW === 'number' && viewW > 0) ? viewW : r.width;
    const vh = (typeof viewH === 'number' && viewH > 0) ? viewH : r.height;
    const cm = getCam(p);
    const wx = (cm.x - vw / 2) + ((e.clientX - r.left) / r.width) * vw;
    const wy = (cm.y - vh / 2) + ((e.clientY - r.top) / r.height) * vh;

    for (const ch of ensureChests()) {
      if (ch.opened) continue;
      if (Math.hypot(p.x - ch.x, p.y - ch.y) <= INTERACT_DIST && Math.hypot(wx - ch.x, wy - (ch.y - 10)) <= 48) {
        openChest(ch);
        break;
      }
    }
  }, { passive: true });

  // ===== Օժանդակ նկարման ֆունկցիաներ =====
  function rrPath(c, x, y, w, h, r) {
    const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    c.beginPath();
    c.moveTo(x + rad, y);
    c.lineTo(x + w - rad, y);
    c.quadraticCurveTo(x + w, y, x + w, y + rad);
    c.lineTo(x + w, y + h - rad);
    c.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    c.lineTo(x + rad, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - rad);
    c.lineTo(x, y + rad);
    c.quadraticCurveTo(x, y, x + rad, y);
    c.closePath();
  }

  function drawRivet(c, x, y, r, cfg) {
    c.fillStyle = cfg.trimDark;
    c.beginPath();
    c.arc(x, y + 0.5 * r, r * 1.15, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = cfg.trimMid;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = cfg.trimTop;
    c.beginPath();
    c.arc(x - r * 0.28, y - r * 0.28, r * 0.45, 0, Math.PI * 2);
    c.fill();
  }

  function drawSparkleStar(c, x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x, y - r);
    c.lineTo(x + r * 0.24, y - r * 0.24);
    c.lineTo(x + r, y);
    c.lineTo(x + r * 0.24, y + r * 0.24);
    c.lineTo(x, y + r);
    c.lineTo(x - r * 0.24, y + r * 0.24);
    c.lineTo(x - r, y);
    c.lineTo(x - r * 0.24, y - r * 0.24);
    c.closePath();
    c.fill();
  }

  // Պարզ ռունաներ (չեն կախված տառատեսակից)
  function drawRuneGlyph(c, x, y, s, idx) {
    const k = Math.abs(idx | 0) % 7;
    c.moveTo(x, y - s);
    c.lineTo(x, y + s);
    switch (k) {
      case 0:
        c.moveTo(x, y - s); c.lineTo(x + s * 0.65, y - s * 0.35);
        c.moveTo(x, y - s * 0.1); c.lineTo(x + s * 0.65, y + s * 0.45);
        break;
      case 1:
        c.moveTo(x, y - s); c.lineTo(x + s * 0.68, y - s * 0.38); c.lineTo(x, y + s * 0.25);
        break;
      case 2:
        c.moveTo(x - s * 0.6, y - s * 0.65); c.lineTo(x, y); c.lineTo(x + s * 0.6, y - s * 0.65);
        break;
      case 3:
        c.moveTo(x - s * 0.55, y - s * 0.2); c.lineTo(x + s * 0.55, y + s * 0.5);
        c.moveTo(x - s * 0.55, y + s * 0.5); c.lineTo(x + s * 0.55, y - s * 0.2);
        break;
      case 4:
        c.moveTo(x, y - s * 0.72); c.lineTo(x + s * 0.62, y); c.lineTo(x, y + s * 0.72);
        c.lineTo(x - s * 0.62, y); c.lineTo(x, y - s * 0.72);
        break;
      case 5:
        c.moveTo(x - s * 0.6, y - s * 0.55); c.lineTo(x, y + s * 0.15); c.lineTo(x + s * 0.6, y - s * 0.55);
        break;
      default:
        c.moveTo(x - s * 0.55, y - s * 0.35); c.lineTo(x + s * 0.55, y - s * 0.35);
        c.moveTo(x - s * 0.55, y + s * 0.35); c.lineTo(x + s * 0.55, y + s * 0.35);
        break;
    }
  }

  // Կապույտ ռունական շրջան՝ թաքնված սունդուկը հեշտ գտնելու համար
  function drawBlueRuneCircle(c, ch, t, pass) {
    if (ch.opened && ch.openAnim >= 1) return;

    const cfg = TIER_CFG[ch.tier];
    const rc = RUNE_CFG[ch.tier];
    const s = cfg.scale;
    const rev = ch.reveal;
    const fade = ch.opened ? Math.max(0, 1 - ch.openAnim) : 1;
    const pulse = 0.5 + 0.5 * Math.sin(t * (2.2 + rev * 1.4) + ch.phase);
    const expand = 1 + rev * 0.08 + pulse * 0.035;
    const rx = rc.rx * expand;
    const ry = rc.ry * expand;

    c.save();
    c.translate(ch.x, ch.y + 4 * s);

    if (pass === 'floor') {
      // Գետնին նստող մուգ կապույտ հիմնաշրջանը
      c.fillStyle = `rgba(10, 38, 66, ${(0.28 + rev * 0.16) * fade})`;
      c.beginPath();
      c.ellipse(0, 0, rx * 1.08, ry * 1.08, 0, 0, Math.PI * 2);
      c.fill();

      c.strokeStyle = `rgba(28, 128, 200, ${(0.48 + rev * 0.28) * fade})`;
      c.lineWidth = 2.6;
      c.beginPath();
      c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      c.stroke();

      c.restore();
      return;
    }

    // Լուսավոր շերտ՝ մթությունից վերև (պարզ երևում է անգամ թաքնված ժամանակ)
    c.globalCompositeOperation = 'lighter';

    const glowStrength = (0.46 + pulse * 0.2 + rev * 0.3) * fade;
    const ringAlpha = Math.min(0.95, (0.44 + pulse * 0.16 + rev * 0.32) * fade);
    const glyphAlpha = Math.min(1, (0.52 + pulse * 0.18 + rev * 0.3) * fade);

    // 1. Փափուկ կապույտ հիմնական փայլ
    c.save();
    c.scale(1, ry / rx);
    const g = c.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx * 1.52);
    g.addColorStop(0, `rgba(${rc.rgb}, ${glowStrength * 0.38})`);
    g.addColorStop(0.55, `rgba(${rc.rgb}, ${glowStrength * 0.18})`);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, rx * 1.52, 0, Math.PI * 2);
    c.fill();
    c.restore();

    // 2. Երկակի լուսավոր օղակներ
    c.strokeStyle = `rgba(${rc.rgb}, ${ringAlpha})`;
    c.lineWidth = 2.0 + rev * 0.8;
    c.beginPath();
    c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    c.stroke();

    c.strokeStyle = `rgba(${rc.core}, ${ringAlpha * 0.78})`;
    c.lineWidth = 1.15;
    c.beginPath();
    c.ellipse(0, 0, rx * 0.74, ry * 0.74, 0, 0, Math.PI * 2);
    c.stroke();

    // 3. Պտտվող կետագծային արտաքին օղակ և ներքին երկրաչափական աստղ
    c.save();
    c.scale(1, ry / rx);
    c.rotate(t * (0.34 + rev * 0.9) + ch.phase);
    c.setLineDash([7, 9]);
    c.strokeStyle = `rgba(${rc.core}, ${ringAlpha * 0.82})`;
    c.lineWidth = 1.8;
    c.beginPath();
    c.arc(0, 0, rx * 1.12, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);

    if (rc.rings === 2) {
      // Մեծ սունդուկ՝ 8-թև սրբազան աստղ (step = 3՝ բոլոր 8 գագաթները)
      c.strokeStyle = `rgba(${rc.rgb}, ${(0.24 + rev * 0.34) * fade})`;
      c.lineWidth = 1.4;
      c.beginPath();
      for (let i = 0; i <= 8; i++) {
        const a = (i * 3 / 8) * Math.PI * 2;
        const px = Math.cos(a) * rx * 0.7;
        const py = Math.sin(a) * rx * 0.7;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();

      c.setLineDash([4, 7]);
      c.strokeStyle = `rgba(${rc.core}, ${ringAlpha * 0.55})`;
      c.lineWidth = 1.2;
      c.beginPath();
      c.arc(0, 0, rx * 0.48, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
    } else {
      // Փոքր / միջին սունդուկ՝ 6-թև աստղ (2 հատվող եռանկյուն)
      c.strokeStyle = `rgba(${rc.rgb}, ${(0.2 + rev * 0.32) * fade})`;
      c.lineWidth = 1.3;
      for (let tri = 0; tri < 2; tri++) {
        const off = tri * Math.PI;
        c.beginPath();
        for (let i = 0; i <= 3; i++) {
          const a = off + (i / 3) * Math.PI * 2;
          const px = Math.cos(a) * rx * 0.68;
          const py = Math.sin(a) * rx * 0.68;
          if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.stroke();
      }
    }
    c.restore();

    // 4. Օղակի վրա պտտվող ռունական նշաններ
    const orbitSpd = 0.2 + rev * 0.55;
    c.strokeStyle = `rgba(${rc.core}, ${glyphAlpha})`;
    c.lineWidth = 1.5;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    for (let i = 0; i < rc.glyphs; i++) {
      const a = (i / rc.glyphs) * Math.PI * 2 + t * orbitSpd + ch.phase;
      const gx = Math.cos(a) * rx * 0.87;
      const gy = Math.sin(a) * ry * 0.87;
      c.beginPath();
      drawRuneGlyph(c, gx, gy, ch.tier === 'large' ? 4.2 : 3.5, i + Math.round(ch.phase * 10));
      c.stroke();
    }

    // 5. Բարձրացող մեղմ կապույտ կայծեր՝ հեռվից նկատելի դարձնելու համար
    for (let i = 0; i < rc.motes; i++) {
      const q = (t * (0.28 + i * 0.05) + ch.phase * 0.2 + i / rc.motes) % 1;
      const ang = ch.phase + i * 2.1 + t * 0.55;
      const mx = Math.cos(ang) * rx * (i % 2 === 0 ? 0.72 : 0.48);
      const my = Math.sin(ang) * ry * 0.55 - q * (28 + (ch.tier === 'large' ? 14 : 6));
      const ma = Math.sin(q * Math.PI) * (0.45 + rev * 0.35) * fade;
      c.fillStyle = `rgba(${rc.core}, ${ma})`;
      c.beginPath();
      c.arc(mx, my, 1.4 + (1 - q) * 1.4, 0, Math.PI * 2);
      c.fill();
    }

    c.restore();
  }

  function getForestFoliage(forestId) {
    if (forestId === 'forest2') {
      return {
        shadow: 'rgba(10, 6, 18, 0.5)',
        deep: '#20142e',
        dark: '#312046',
        mid: '#4a3166',
        hi: '#6e4a92',
        ink: '#0e0816'
      };
    }
    return {
      shadow: 'rgba(4, 12, 10, 0.52)',
      deep: '#10241c',
      dark: '#19382b',
      mid: '#285440',
      hi: '#427b5d',
      ink: '#07140e'
    };
  }

  function drawHidingBack(c, ch, t) {
    const s = TIER_CFG[ch.tier].scale;
    const pal = getForestFoliage(ch.forest);
    const sway = Math.sin(t * 1.9 + ch.phase) * 1.8 * s;

    c.save();
    c.translate(ch.x, ch.y);

    c.fillStyle = pal.shadow;
    c.beginPath();
    c.ellipse(0, 6 * s, 39 * s, 16 * s, 0, 0, Math.PI * 2);
    c.fill();

    const backBlobs = [
      [-23, -15, 16, 13], [22, -16, 15, 13],
      [-10, -24, 15, 12], [11, -23, 14, 11],
      [0, -28, 13, 10]
    ];
    c.fillStyle = pal.deep;
    c.strokeStyle = pal.ink;
    c.lineWidth = 2;
    for (const [bx, by, rx, ry] of backBlobs) {
      c.beginPath();
      c.ellipse(bx * s + sway * 0.4, by * s, rx * s, ry * s, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
    c.fillStyle = pal.dark;
    for (const [bx, by, rx, ry] of backBlobs) {
      c.beginPath();
      c.ellipse(bx * s + sway * 0.4 - 1.5 * s, (by - 1.5) * s, rx * 0.72 * s, ry * 0.7 * s, 0, 0, Math.PI * 2);
      c.fill();
    }

    c.restore();
  }

  function drawHidingFront(c, ch, t) {
    const rev = ch.reveal;
    const alpha = 1 - rev * 0.88;
    if (alpha <= 0.04) return;

    const s = TIER_CFG[ch.tier].scale;
    const pal = getForestFoliage(ch.forest);
    const sway = Math.sin(t * 2.2 + ch.phase) * 2.1 * s;
    const spread = rev * 25 * s;

    c.save();
    c.translate(ch.x, ch.y);
    c.globalAlpha = alpha;

    const drawCluster = (side) => {
      c.save();
      c.translate(side * spread, rev * 5 * s);
      const sx = side * s;

      const puffs = [
        [20, -2, 13.5, 11],
        [15, -13, 13, 10.5],
        [8.5, -5, 11, 9.5],
        [9.5, -18, 9.5, 8.5]
      ];
      c.fillStyle = pal.dark;
      c.strokeStyle = pal.ink;
      c.lineWidth = 1.9;
      for (const [px, py, rx, ry] of puffs) {
        c.beginPath();
        c.ellipse(px * sx + sway * 0.45, py * s, rx * s, ry * s, side * 0.14, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      }

      c.fillStyle = pal.mid;
      for (const [px, py, rx, ry] of puffs) {
        c.beginPath();
        c.ellipse((px - 1.2) * sx + sway * 0.5, (py - 1.6) * s, rx * 0.72 * s, ry * 0.68 * s, side * 0.12, 0, Math.PI * 2);
        c.fill();
      }

      c.fillStyle = pal.hi;
      c.beginPath();
      c.ellipse(15.5 * sx + sway * 0.6, -16 * s, 5.2 * s, 3.2 * s, side * -0.25, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.ellipse(9.5 * sx + sway * 0.6, -7 * s, 4.4 * s, 2.7 * s, side * 0.18, 0, Math.PI * 2);
      c.fill();

      c.strokeStyle = pal.hi;
      c.lineWidth = 1.7 * s;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(14 * sx, 6 * s);
      c.quadraticCurveTo(6 * sx + sway, -4 * s, 3.5 * sx + sway, -12 * s);
      c.moveTo(22 * sx, 5 * s);
      c.quadraticCurveTo(28 * sx + sway, -3 * s, 25 * sx + sway, -10 * s);
      c.stroke();

      c.restore();
    };

    drawCluster(-1);
    drawCluster(1);

    c.fillStyle = pal.mid;
    c.strokeStyle = pal.ink;
    c.lineWidth = 1.6;
    c.beginPath();
    c.ellipse(sway * 0.25, (4 + rev * 4) * s, 12.5 * s, 6.2 * s, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = pal.hi;
    c.beginPath();
    c.ellipse(-2 * s + sway * 0.3, (2 + rev * 4) * s, 5.8 * s, 2.4 * s, -0.1, 0, Math.PI * 2);
    c.fill();

    c.restore();
  }

  function drawChestMoss(c, s, forestId) {
    const dark = forestId === 'forest2' ? '#36264a' : '#214231';
    const mid = forestId === 'forest2' ? '#573c75' : '#35694b';
    const hi = forestId === 'forest2' ? '#815aa8' : '#56946b';
    const tufts = [
      [-21, 5, 5.2, 3.2], [-17, 7, 3.6, 2.2],
      [20, 5.5, 4.8, 3.0], [16, 7.2, 3.2, 2.0]
    ];
    for (const [tx, ty, rx, ry] of tufts) {
      c.fillStyle = dark;
      c.beginPath(); c.ellipse(tx * s, (ty + 0.8) * s, rx * s, ry * s, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = mid;
      c.beginPath(); c.ellipse(tx * s, ty * s, rx * 0.85 * s, ry * 0.8 * s, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = hi;
      c.beginPath(); c.ellipse((tx - 0.8) * s, (ty - 0.7) * s, rx * 0.42 * s, ry * 0.36 * s, 0, 0, Math.PI * 2); c.fill();
    }
    c.strokeStyle = hi;
    c.lineWidth = 1.4 * s;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-23 * s, 6 * s); c.quadraticCurveTo(-26 * s, 1 * s, -24.5 * s, -2 * s);
    c.moveTo(22.5 * s, 6 * s); c.quadraticCurveTo(25.5 * s, 1.5 * s, 24 * s, -1.5 * s);
    c.stroke();
  }

  function drawChestBody(c, ch, t) {
    const cfg = TIER_CFG[ch.tier];
    const s = cfg.scale;
    const a = ch.openAnim;
    const rev = ch.reveal;
    const ink = '#0b0711';
    const shadeAlpha = ch.opened ? 0 : (1 - rev) * 0.42;

    c.save();
    c.translate(ch.x, ch.y);

    // Երկշերտ փափուկ ստվեր
    c.fillStyle = 'rgba(5, 4, 12, 0.36)';
    c.beginPath();
    c.ellipse(0, 6 * s, 29 * s, 12.5 * s, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(4, 3, 10, 0.62)';
    c.beginPath();
    c.ellipse(0, 4.5 * s, 23.5 * s, 8.8 * s, 0, 0, Math.PI * 2);
    c.fill();

    // 1. Բացված ետնամասի կամարաձև կափարիչ
    if (a > 0.22) {
      const k = Math.min(1, (a - 0.22) / 0.78);
      c.save();
      c.translate(0, -14.5 * s);
      c.scale(1, 0.28 + k * 0.72);

      const innerGrad = c.createLinearGradient(0, -19 * s, 0, 0);
      innerGrad.addColorStop(0, cfg.woodBot);
      innerGrad.addColorStop(0.35, cfg.inner);
      innerGrad.addColorStop(1, '#0d070c');
      c.fillStyle = innerGrad;
      c.strokeStyle = ink;
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(-21 * s, 0);
      c.lineTo(-20.5 * s, -12 * s);
      c.quadraticCurveTo(0, -21 * s, 20.5 * s, -12 * s);
      c.lineTo(21 * s, 0);
      c.closePath();
      c.fill();
      c.stroke();

      c.strokeStyle = 'rgba(0,0,0,0.38)';
      c.lineWidth = 1.2 * s;
      c.beginPath();
      c.moveTo(-19 * s, -7 * s);
      c.quadraticCurveTo(0, -11.5 * s, 19 * s, -7 * s);
      c.stroke();

      const bg = c.createLinearGradient(0, -19 * s, 0, 0);
      bg.addColorStop(0, cfg.trimTop);
      bg.addColorStop(0.5, cfg.trimMid);
      bg.addColorStop(1, cfg.trimBot);
      c.fillStyle = bg;
      c.fillRect(-15.5 * s, -15.5 * s, 4.2 * s, 15.5 * s);
      c.fillRect(11.3 * s, -15.5 * s, 4.2 * s, 15.5 * s);
      c.strokeStyle = cfg.trimTop;
      c.lineWidth = 2.2 * s;
      c.beginPath();
      c.moveTo(-20 * s, -12 * s);
      c.quadraticCurveTo(0, -20.2 * s, 20 * s, -12 * s);
      c.stroke();
      c.restore();
    }

    // 2. Սունդուկի հիմնական արկղ
    const boxPath = () => {
      c.beginPath();
      c.moveTo(-21.5 * s, -14.5 * s);
      c.lineTo(21.5 * s, -14.5 * s);
      c.lineTo(19.8 * s, 5.5 * s);
      c.quadraticCurveTo(0, 7.2 * s, -19.8 * s, 5.5 * s);
      c.closePath();
    };

    const woodGrad = c.createLinearGradient(-20 * s, -15 * s, 20 * s, 7 * s);
    woodGrad.addColorStop(0, cfg.woodTop);
    woodGrad.addColorStop(0.42, cfg.woodMid);
    woodGrad.addColorStop(1, cfg.woodBot);
    boxPath();
    c.fillStyle = woodGrad;
    c.fill();

    c.save();
    boxPath();
    c.clip();

    c.strokeStyle = cfg.woodLine;
    c.lineWidth = 1.6 * s;
    for (const py of [-7.5, -0.5]) {
      c.beginPath();
      c.moveTo(-22 * s, py * s);
      c.lineTo(22 * s, py * s);
      c.stroke();
      c.strokeStyle = cfg.woodHi;
      c.lineWidth = 0.9 * s;
      c.beginPath();
      c.moveTo(-22 * s, (py + 1.1) * s);
      c.lineTo(22 * s, (py + 1.1) * s);
      c.stroke();
      c.strokeStyle = cfg.woodLine;
      c.lineWidth = 1.6 * s;
    }

    c.strokeStyle = 'rgba(0, 0, 0, 0.16)';
    c.lineWidth = 0.9 * s;
    c.beginPath();
    c.moveTo(-11 * s, -11 * s); c.quadraticCurveTo(-5 * s, -12.2 * s, 2 * s, -10.5 * s);
    c.moveTo(-9 * s, -4 * s); c.quadraticCurveTo(0 * s, -2.8 * s, 10 * s, -4.6 * s);
    c.moveTo(-10 * s, 2.5 * s); c.quadraticCurveTo(-1 * s, 1.4 * s, 8 * s, 3 * s);
    c.stroke();

    const sideShade = c.createLinearGradient(-22 * s, 0, 22 * s, 0);
    sideShade.addColorStop(0, 'rgba(255, 232, 200, 0.08)');
    sideShade.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
    sideShade.addColorStop(1, 'rgba(6, 3, 10, 0.42)');
    c.fillStyle = sideShade;
    c.fillRect(-23 * s, -16 * s, 46 * s, 25 * s);

    if (cfg.rune) {
      c.strokeStyle = ch.opened ? 'rgba(180, 170, 190, 0.25)' : cfg.rune;
      c.globalAlpha = ch.opened ? 0.3 : (0.18 + rev * 0.55) * (0.75 + 0.25 * Math.sin(t * 2.5 + ch.phase));
      c.lineWidth = 1.4 * s;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-7.5 * s, -5.5 * s); c.lineTo(-5.5 * s, -3 * s); c.lineTo(-7.5 * s, -0.5 * s);
      c.moveTo(7.5 * s, -5.5 * s); c.lineTo(5.5 * s, -3 * s); c.lineTo(7.5 * s, -0.5 * s);
      c.stroke();
      c.globalAlpha = 1;
    }

    if (a > 0.16) {
      c.fillStyle = cfg.inner;
      c.fillRect(-17.5 * s, -14.5 * s, 35 * s, 6.2 * s);

      const coinGlow = Math.max(0.28, 1 - a * 0.72);
      const coins = [[-10, -10], [-5, -11], [0, -10.5], [6, -11.2], [11, -9.8], [-2, -9.2], [4, -9.4]];
      for (let i = 0; i < coins.length; i++) {
        if (a > 0.88 && i % 2 === 1) continue;
        const [cx, cy] = coins[i];
        c.fillStyle = `rgba(210, 148, 28, ${coinGlow})`;
        c.beginPath();
        c.ellipse(cx * s, cy * s, 3.2 * s, 1.8 * s, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = `rgba(255, 232, 130, ${coinGlow})`;
        c.beginPath();
        c.ellipse((cx - 0.3) * s, (cy - 0.4) * s, 2.2 * s, 1.1 * s, 0, 0, Math.PI * 2);
        c.fill();
      }
      if (a < 0.88) {
        c.fillStyle = `rgba(255, 224, 108, ${(1 - a) * 0.65})`;
        c.fillRect(-16 * s, -14.5 * s, 32 * s, 4.5 * s);
      }
    }

    const metalGrad = c.createLinearGradient(0, -15 * s, 0, 7 * s);
    metalGrad.addColorStop(0, cfg.trimTop);
    metalGrad.addColorStop(0.45, cfg.trimMid);
    metalGrad.addColorStop(1, cfg.trimBot);

    const drawStrap = (sx) => {
      c.fillStyle = metalGrad;
      c.fillRect(sx * s, -15 * s, 5.2 * s, 22.5 * s);
      c.strokeStyle = cfg.trimDark;
      c.lineWidth = 1.2 * s;
      c.strokeRect(sx * s, -15 * s, 5.2 * s, 22.5 * s);
      c.fillStyle = 'rgba(255,255,255,0.28)';
      c.fillRect((sx + 0.8) * s, -14 * s, 1.2 * s, 20.5 * s);
      drawRivet(c, (sx + 2.6) * s, -9.5 * s, 1.15 * s, cfg);
      drawRivet(c, (sx + 2.6) * s, 1.5 * s, 1.15 * s, cfg);
    };
    drawStrap(-16.2);
    drawStrap(11.0);

    c.fillStyle = cfg.trimMid;
    c.strokeStyle = cfg.trimDark;
    c.lineWidth = 1.1 * s;
    c.fillRect(-21.5 * s, 1.5 * s, 43 * s, 4.8 * s);
    c.strokeRect(-21.5 * s, 1.5 * s, 43 * s, 4.8 * s);
    drawRivet(c, -18.5 * s, 3.8 * s, 1.0 * s, cfg);
    drawRivet(c, 18.5 * s, 3.8 * s, 1.0 * s, cfg);

    if (shadeAlpha > 0.01) {
      c.fillStyle = `rgba(8, 12, 16, ${shadeAlpha})`;
      c.fillRect(-24 * s, -17 * s, 48 * s, 26 * s);
    }

    c.restore();

    boxPath();
    c.strokeStyle = ink;
    c.lineWidth = 2.2;
    c.stroke();

    // 3. Գմբեթաձև փակ / բացվող կափարիչ
    if (a < 0.72) {
      const k = 1 - a / 0.72;
      c.save();
      c.translate(0, -14 * s);
      c.scale(1, Math.max(0.14, k));

      const lidPath = () => {
        c.beginPath();
        c.moveTo(-22.8 * s, 1.5 * s);
        c.lineTo(-21.2 * s, -9.5 * s);
        c.quadraticCurveTo(0, -21.5 * s, 21.2 * s, -9.5 * s);
        c.lineTo(22.8 * s, 1.5 * s);
        c.quadraticCurveTo(0, 3.4 * s, -22.8 * s, 1.5 * s);
        c.closePath();
      };

      const lidGrad = c.createLinearGradient(0, -19 * s, 0, 2 * s);
      lidGrad.addColorStop(0, cfg.woodTop);
      lidGrad.addColorStop(0.55, cfg.woodMid);
      lidGrad.addColorStop(1, cfg.woodBot);
      lidPath();
      c.fillStyle = lidGrad;
      c.fill();

      c.save();
      lidPath();
      c.clip();

      c.strokeStyle = cfg.woodLine;
      c.lineWidth = 1.4 * s;
      c.beginPath();
      c.moveTo(-22 * s, -4.5 * s);
      c.quadraticCurveTo(0, -8.5 * s, 22 * s, -4.5 * s);
      c.moveTo(-22 * s, -10 * s);
      c.quadraticCurveTo(0, -16 * s, 22 * s, -10 * s);
      c.stroke();

      c.fillStyle = cfg.woodHi;
      c.beginPath();
      c.ellipse(-2 * s, -12.5 * s, 14 * s, 3.2 * s, -0.05, 0, Math.PI * 2);
      c.fill();

      const lMetal = c.createLinearGradient(0, -19 * s, 0, 2 * s);
      lMetal.addColorStop(0, cfg.trimTop);
      lMetal.addColorStop(0.5, cfg.trimMid);
      lMetal.addColorStop(1, cfg.trimBot);

      for (const sx of [-16.6, 11.2]) {
        c.fillStyle = lMetal;
        c.fillRect(sx * s, -18 * s, 5.4 * s, 22 * s);
        c.strokeStyle = cfg.trimDark;
        c.lineWidth = 1.2 * s;
        c.strokeRect(sx * s, -18 * s, 5.4 * s, 22 * s);
        c.fillStyle = 'rgba(255,255,255,0.32)';
        c.fillRect((sx + 0.9) * s, -17 * s, 1.3 * s, 20 * s);
        drawRivet(c, (sx + 2.7) * s, -7.8 * s, 1.15 * s, cfg);
        drawRivet(c, (sx + 2.7) * s, -1.8 * s, 1.05 * s, cfg);
      }

      c.fillStyle = lMetal;
      c.fillRect(-23.5 * s, -1.8 * s, 47 * s, 4.4 * s);
      c.strokeStyle = cfg.trimDark;
      c.lineWidth = 1.1 * s;
      c.strokeRect(-23.5 * s, -1.8 * s, 47 * s, 4.4 * s);

      if (shadeAlpha > 0.01) {
        c.fillStyle = `rgba(8, 12, 16, ${shadeAlpha})`;
        c.fillRect(-24 * s, -22 * s, 48 * s, 26 * s);
      }

      c.restore();

      lidPath();
      c.strokeStyle = ink;
      c.lineWidth = 2.2;
      c.stroke();

      if (ch.tier === 'large') {
        c.fillStyle = cfg.trimTop;
        c.strokeStyle = ink;
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(-6 * s, -14.5 * s);
        c.lineTo(-4.5 * s, -20.5 * s);
        c.lineTo(0, -17 * s);
        c.lineTo(4.5 * s, -20.5 * s);
        c.lineTo(6 * s, -14.5 * s);
        c.closePath();
        c.fill();
        c.stroke();
      }

      c.restore();
    }

    // 4. Կողպեքի վահան և ակնեղեն
    const lockY = ch.opened ? -10.5 * s : -14.5 * s;
    c.fillStyle = ch.opened ? '#4b4652' : cfg.trimMid;
    c.strokeStyle = ink;
    c.lineWidth = 1.7;
    rrPath(c, -6 * s, lockY, 12 * s, 10.5 * s, 2.4 * s);
    c.fill();
    c.stroke();

    if (!ch.opened) {
      c.strokeStyle = cfg.trimTop;
      c.lineWidth = 1.0 * s;
      rrPath(c, -4.4 * s, lockY + 1.4 * s, 8.8 * s, 7.7 * s, 1.5 * s);
      c.stroke();

      c.fillStyle = cfg.gem;
      c.strokeStyle = ink;
      c.lineWidth = 1.2 * s;
      c.beginPath();
      c.moveTo(0, lockY + 2.1 * s);
      c.lineTo(3.4 * s, lockY + 5.2 * s);
      c.lineTo(0, lockY + 8.3 * s);
      c.lineTo(-3.4 * s, lockY + 5.2 * s);
      c.closePath();
      c.fill();
      c.stroke();

      c.fillStyle = cfg.gemCore;
      c.beginPath();
      c.arc(-0.9 * s, lockY + 4.2 * s, 1.15 * s, 0, Math.PI * 2);
      c.fill();
    } else {
      c.fillStyle = '#18141c';
      c.beginPath();
      c.arc(0, lockY + 4.5 * s, 1.8 * s, 0, Math.PI * 2);
      c.fill();
      c.fillRect(-1.1 * s, lockY + 4.8 * s, 2.2 * s, 3.2 * s);
    }

    drawChestMoss(c, s, ch.forest);

    c.restore();
  }

  // Մթությունից վերև՝ կապույտ ռունական շրջանը (միշտ երևում է) և մոտենալիս սունդուկի փայլն ու [E] պիտակը
  function drawChestHighlights(c, t) {
    const p = getPlayer();
    const cm = getCam(p);
    const { w, h } = getView(c);
    const x0 = cm.x - w / 2 - 150, x1 = cm.x + w / 2 + 150;
    const y0 = cm.y - h / 2 - 150, y1 = cm.y + h / 2 + 150;

    c.save();
    for (const ch of ensureChests()) {
      if (ch.x < x0 || ch.x > x1 || ch.y < y0 || ch.y > y1) continue;

      // Կապույտ ռունական շրջանը երևում է անգամ թաքնված ժամանակ
      drawBlueRuneCircle(c, ch, t, 'glow');

      if (ch.opened || ch.reveal <= 0.12) continue;

      const cfg = TIER_CFG[ch.tier];
      const s = cfg.scale;
      const rev = ch.reveal;
      const pulse = 0.55 + 0.45 * Math.sin(t * 3.1 + ch.phase);

      c.globalCompositeOperation = 'lighter';
      const r = (ch.tier === 'large' ? 40 : ch.tier === 'medium' ? 30 : 22) * (0.85 + pulse * 0.18);
      const g = c.createRadialGradient(ch.x, ch.y - 12 * s, 2, ch.x, ch.y - 12 * s, r);
      g.addColorStop(0, cfg.glow);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      c.fillStyle = g;
      c.globalAlpha = rev * (ch.tier === 'large' ? 0.34 : ch.tier === 'medium' ? 0.26 : 0.18);
      c.beginPath();
      c.arc(ch.x, ch.y - 12 * s, r, 0, Math.PI * 2);
      c.fill();

      const sparkCount = ch.tier === 'large' ? 2 : 1;
      for (let i = 0; i < sparkCount; i++) {
        const spWave = Math.sin(t * (2.6 + i * 0.7) + ch.phase + i * 2.1);
        if (spWave < 0.45) continue;
        const k = (spWave - 0.45) / 0.55;
        const ox = i === 0 ? -12 : 12;
        const oy = i === 0 ? -22 : -18;
        c.globalAlpha = k * rev * 0.8;
        drawSparkleStar(c, ch.x + ox * s, ch.y + oy * s, (3.2 + k * 3.5) * (ch.tier === 'large' ? 1.1 : 0.9), cfg.gemCore);
      }

      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = 1;

      if (p && Math.hypot(p.x - ch.x, p.y - ch.y) <= INTERACT_DIST) {
        const bob = Math.sin(t * 4) * 2.5;
        const py = ch.y - 39 * s - bob;
        const txt = `[E]  +${ch.gold}`;
        c.font = 'bold 12px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const pw = c.measureText(txt).width + 18;
        const ph = 22;
        c.fillStyle = 'rgba(12, 9, 20, 0.86)';
        c.strokeStyle = cfg.gem;
        c.lineWidth = 1.6;
        rrPath(c, ch.x - pw / 2, py - ph / 2, pw, ph, 11);
        c.fill();
        c.stroke();
        c.fillStyle = cfg.gemCore;
        c.fillText(txt, ch.x, py + 0.5);
        c.textBaseline = 'alphabetic';
      }
    }

    // Ոսկու կայծեր
    for (const pt of particles) {
      const k = 1 - pt.age / pt.life;
      c.globalAlpha = k;
      c.fillStyle = pt.color;
      c.beginPath();
      c.arc(pt.x, pt.y, pt.size * (0.5 + 0.5 * k), 0, Math.PI * 2);
      c.fill();
    }

    // Բացման +100 / +250 / +500 տեքստ
    for (const pp of popups) {
      const k = 1 - pp.age / pp.life;
      c.globalAlpha = Math.min(1, k * 1.4);
      c.font = pp.tier === 'large' ? 'bold 24px sans-serif' : pp.tier === 'medium' ? 'bold 20px sans-serif' : 'bold 17px sans-serif';
      c.textAlign = 'center';
      c.strokeStyle = 'rgba(12, 8, 18, 0.92)';
      c.lineWidth = 4.5;
      c.strokeText(pp.text, pp.x, pp.y);
      c.fillStyle = pp.tier === 'large' ? '#ffe066' : pp.tier === 'medium' ? '#9cf6dc' : '#ffd580';
      c.fillText(pp.text, pp.x, pp.y);
    }

    c.restore();
  }

  // ===== Նկարման հերթականություն՝ ռունական հիմք → հետևի թուփ → սունդուկ → առջևի թուփ =====
  const prevDrawFloor = window.drawFloor;
  window.drawFloor = function (c) {
    if (typeof prevDrawFloor === 'function') prevDrawFloor.apply(this, arguments);
    if (!isVillageActive() || !c) return;
    tickChests();
    const p = getPlayer();
    const cm = getCam(p);
    const { w, h } = getView(c);
    const t = performance.now() / 1000;
    const x0 = cm.x - w / 2 - 150, x1 = cm.x + w / 2 + 150;
    const y0 = cm.y - h / 2 - 150, y1 = cm.y + h / 2 + 150;
    for (const ch of ensureChests()) {
      if (ch.x < x0 || ch.x > x1 || ch.y < y0 || ch.y > y1) continue;
      drawBlueRuneCircle(c, ch, t, 'floor');
      drawHidingBack(c, ch, t);
      drawChestBody(c, ch, t);
      drawHidingFront(c, ch, t);
    }
  };

  const prevDrawMotes = window.drawAmbientMotes;
  window.drawAmbientMotes = function (c) {
    if (typeof prevDrawMotes === 'function') prevDrawMotes.apply(this, arguments);
    if (!isVillageActive() || !c) return;
    drawChestHighlights(c, performance.now() / 1000);
  };

  // Կառավարման և թեստավորման ֆունկցիաներ
  window.getNightwardForestChests = () => ensureChests().map(ch => ({
    id: ch.id, tier: ch.tier, gold: ch.gold,
    x: Math.round(ch.x), y: Math.round(ch.y), opened: ch.opened
  }));
  window.resetNightwardChests = () => {
    opened = {};
    saveOpened();
    if (chests) chests.forEach(ch => { ch.opened = false; ch.openAnim = 0; ch.reveal = 0; });
  };
  window.setNightwardChestVolume = v => { chestVol = Math.max(0, Math.min(1, Number(v) || 0)); };
  window.setNightwardChestMuted = m => { chestMuted = Boolean(m); };
})();
