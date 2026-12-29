/* NIGHTWARD - Extra Maps Pack (Keeps original Ancient Sanctuary intact) */
(() => {
  'use strict';

  const MAP_KEY = 'nightward_selected_map';
  const MENU_WORLD_KEY = 'nw_world_id';
  const MAPS = [
    { id: 'village', hy: 'Գիշերային Գյուղ', en: 'Night Village', accent: '#ffb35c', descHy: 'Գյուղ, ճանապարհներ և անտառ', descEn: 'Village, roads and forest', need: 0 },
    {
      id: 'sanctuary',
      hy: 'Հնագույն Տաճար',
      en: 'Ancient Sanctuary',
      accent: '#3ce3d0',
      descHy: 'Ձեր հիմնական ռունական քարտեզը',
      descEn: 'Original runic stone temple',
      need: 0
    },
    {
      id: 'astral',
      hy: 'Աստղային Սրբավայր',
      en: 'Astral Sanctuary',
      accent: '#8ea8ff',
      descHy: 'Աստղային լույսեր և կանգուն քարեր',
      descEn: 'Starlight and standing stones',
      need: 1
    },
    {
      id: 'emerald',
      hy: 'Զմրուխտյա Ավերակներ',
      en: 'Emerald Ruins',
      accent: '#3ce3a0',
      descHy: 'Մամուռ, արմատներ և լուսավոր սնկեր',
      descEn: 'Mossy ruins, roots & mushrooms',
      need: 3
    },
    {
      id: 'forge',
      hy: 'Հրային Դարբնոց',
      en: 'Infernal Forge',
      accent: '#ff7b29',
      descHy: 'Լավայի ճեղքեր, կրակարաններ և կրակե ռունաներ',
      descEn: 'Lava cracks, braziers & fire runes',
      need: 5
    }
  ];

  // Preserve an existing player's selected region. Only choose a default when
  // neither of the two supported save keys contains a valid region.
  function initializeSavedMap() {
    try {
      const isValid = id => MAPS.some(map => map.id === id);
      let mapId = localStorage.getItem(MAP_KEY);
      let worldId = localStorage.getItem(MENU_WORLD_KEY);

      // The map key is authoritative when both legacy keys are populated.
      // If it is missing/invalid, migrate the valid menu key into it.
      if (isValid(mapId)) {
        worldId = mapId;
      } else if (isValid(worldId)) {
        mapId = worldId;
      } else {
        const hasExistingSave = Boolean(
          localStorage.getItem('nightward_save_v1') ||
          localStorage.getItem('nightward_v12_progression') ||
          localStorage.getItem('nightward_v13_progress')
        );
        const isFirstIntro = !localStorage.getItem('nw_village_intro');
        mapId = !hasExistingSave && isFirstIntro ? 'village' : 'sanctuary';
        worldId = mapId;
        if (isFirstIntro) localStorage.setItem('nw_village_intro', '1');
      }

      localStorage.setItem(MAP_KEY, mapId);
      localStorage.setItem(MENU_WORLD_KEY, worldId);
    } catch (_) {
      // Storage can be unavailable in private or restricted browsing contexts.
    }
  }
  initializeSavedMap();

  function isMapUnlocked(id) {
    const map = MAPS.find(entry => entry.id === id);
    if (!map) return false;
    const progression = window.NIGHTWARD_V12;
    if (progression && typeof progression.isWorldUnlocked === 'function') {
      return progression.isWorldUnlocked(id);
    }
    try {
      const saved = JSON.parse(localStorage.getItem('nightward_v12_progression') || '{}');
      const bossKills = Math.max(0, Number(saved.bossKills) || 0);
      return bossKills >= (map.need || 0);
    } catch (_) {
      return (map.need || 0) === 0;
    }
  }

  function resolveSavedMapId() {
    try {
      const fromMapKey = localStorage.getItem(MAP_KEY);
      if (MAPS.some(m => m.id === fromMapKey)) return fromMapKey;

      const fromMenuKey = localStorage.getItem(MENU_WORLD_KEY);
      if (MAPS.some(m => m.id === fromMenuKey)) return fromMenuKey;
    } catch {}
    return 'sanctuary';
  }

  let activeMapId = resolveSavedMapId();

  function setActiveMap(id) {
    if (!MAPS.some(m => m.id === id) || !isMapUnlocked(id)) return false;
    activeMapId = id;
    try {
      localStorage.setItem(MAP_KEY, id);
      localStorage.setItem(MENU_WORLD_KEY, id);
    } catch (_) { return false; }
    if (typeof renderMapSelector === 'function') renderMapSelector();
    window.dispatchEvent(new CustomEvent('nightward:world-selected', { detail: { id } }));
    return true;
  }

  function syncActiveMap() {
    const latest = resolveSavedMapId();
    if (latest !== activeMapId) {
      activeMapId = latest;
    }
    return activeMapId;
  }

  // Հասանելի ենք դարձնում menu.js-ի և game.js-ի համար
  window.setNightwardMap = setActiveMap;
  window.getNightwardMap = syncActiveMap;

  function getLang() {
    const sd = typeof saveData !== 'undefined' ? saveData : window.saveData;
    return sd && sd.lang === 'en' ? 'en' : 'hy';
  }
  const tr = (hy, en) => (getLang() === 'en' ? en : hy);

  // Հատակ և կենտրոն՝ նույն ոճով, ինչ հին սրբավայրը
  const TAU = Math.PI * 2;
  const THEMES = {
    astral: { mortar: '#06050d', a: '#1a1836', b: '#15132c', pal: { primary: '150,170,255', secondary: '200,160,255' } },
    emerald: { mortar: '#050d09', a: '#1a3025', b: '#152920', pal: { primary: '80,235,165', secondary: '215,200,110' } },
    forge: { mortar: '#130908', a: '#38201d', b: '#2e1a19', pal: { primary: '255,123,41', secondary: '255,209,102' } }
  };
  const chunks = {};

  function path(c, pts, col, w) {
    c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round';
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
  }
  function walk(x, y, a, n, len, seed) {
    const pts = [[x, y]];
    for (let i = 0; i < n; i++) {
      a += (tileHash(seed, i, 41) - 0.5) * 1.5;
      x += Math.cos(a) * len; y += Math.sin(a) * len; pts.push([x, y]);
    }
    return pts;
  }
  function glow(c, x, y, r, rgb, a) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function ellipse(c, x, y, rx, ry, col, rot = 0) {
    c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill();
  }

  function buildChunk(kind) {
    const th = THEMES[kind], ts = CONFIG.TILE_SIZE, n = FLOOR_TILES_PER_CHUNK, size = ts * n;
    const cv = document.createElement('canvas'); cv.width = cv.height = size;
    const c = cv.getContext('2d');
    c.fillStyle = th.mortar; c.fillRect(0, 0, size, size);
    for (let ty = 0; ty < n; ty++) for (let tx = 0; tx < n; tx++) {
      const hex = (tx + ty) % 2 ? th.b : th.a, x = tx * ts + 2, y = ty * ts + 2, w = ts - 4;
      if (tileHash(tx, ty, 3) > 0.76) {
        drawSanctuarySlab(c, x, y, w, w / 2 - 1.5, hex, tx, ty * 2);
        drawSanctuarySlab(c, x, y + w / 2 + 1.5, w, w / 2 - 1.5, hex, tx + 13, ty * 2 + 1);
      } else drawSanctuarySlab(c, x, y, w, w, hex, tx, ty);
    }
    // Զարդերը նկարվում են 9 անգամ, որ հատակը կրկնվի առանց կարի
    const wrap = (fn) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { c.save(); c.translate(i * size, j * size); fn(); c.restore(); } };
    const H = (i, s) => tileHash(i, s, 57);

    if (kind === 'emerald') {
      for (let i = 0; i < 4; i++) wrap(() => glow(c, H(i, 1) * size, H(i, 2) * size, 100, '60,220,150', 0.14));
      for (let i = 0; i < 6; i++) {
        const p = walk(H(i, 3) * size, H(i, 4) * size, H(i, 5) * TAU, 7, 20, i);
        wrap(() => { path(c, p, '#0a1208', 8); path(c, p, '#4a3a22', 4.5); path(c, p, 'rgba(160,140,90,0.5)', 1.2); });
      }
      for (let i = 0; i < 26; i++) {
        const x = H(i, 6) * size, y = H(i, 7) * size;
        wrap(() => {
          for (let k = 0; k < 9; k++) ellipse(c, x + (H(i, 10 + k) - 0.5) * 44, y + (H(i, 20 + k) - 0.5) * 26,
            4 + H(i, 30 + k) * 8, 3 + H(i, 40 + k) * 4, k % 3 ? 'rgba(58,112,52,0.6)' : 'rgba(112,150,62,0.45)', k);
        });
      }
      for (let i = 0; i < 40; i++) {
        const x = H(i, 60) * size, y = H(i, 61) * size;
        wrap(() => { glow(c, x, y, 9, '90,255,190', 0.5); ellipse(c, x, y, 1.6, 1.6, '#c8ffe4'); });
      }
    } else if (kind === 'forge') {
      for (let i = 0; i < 4; i++) {
        const p = walk(H(i, 3) * size, H(i, 4) * size, H(i, 5) * TAU, 7, 24, i + 20);
        wrap(() => {
          p.forEach((q, k) => k % 2 || glow(c, q[0], q[1], 46, '255,90,25', 0.13));
          path(c, p, '#0c0302', 11); path(c, p, '#8f2410', 6); path(c, p, '#e8671b', 2.6); path(c, p, '#ffc766', 0.9);
        });
      }
      for (let i = 0; i < 260; i++) ellipse(c, H(i, 60) * size, H(i, 61) * size, 1.4, 1.4, i % 6 ? 'rgba(0,0,0,0.4)' : 'rgba(255,150,70,0.5)');
    } else {
      for (let i = 0; i < 7; i++) wrap(() => glow(c, H(i, 1) * size, H(i, 2) * size, 100, i % 2 ? '120,80,210' : '60,130,200', 0.14));
      for (let i = 0; i < 26; i++) {
        const x = H(i, 3) * size, y = H(i, 4) * size;
        wrap(() => { for (let k = -2; k <= 2; k++) path(c, [[x, y], [x + k * 4, y - 6 - H(i, 8 + k) * 8]], 'rgba(95,135,115,0.55)', 1.4); });
      }
      for (let i = 0; i < 90; i++) {
        const x = H(i, 60) * size, y = H(i, 61) * size;
        wrap(() => { if (i % 6 === 0) glow(c, x, y, 11, '180,210,255', 0.45); ellipse(c, x, y, 1.2, 1.2, i % 3 ? '#cfe2ff' : '#c6a8ff'); });
      }
    }
    return cv;
  }

  function decorate(c, kind, t) {
    if (kind === 'emerald') {
      for (let i = 0; i < 8; i++) {
        const a = (i + 0.5) / 8 * TAU, x = Math.cos(a) * 222, y = Math.sin(a) * 222;
        const pulse = 0.45 + Math.sin(t * 2 + i) * 0.15;
        ellipse(c, x + 4, y + 12, 30, 10, 'rgba(0,0,0,0.45)');
        glow(c, x, y - 8, 60, '70,240,190', pulse * 0.6);
        [[-14, 6, 10], [13, 8, 9], [0, -6, 17]].forEach(([dx, dy, r]) => {
          path(c, [[x + dx, y + 12], [x + dx, y + dy - 4]], '#07120e', 8);
          path(c, [[x + dx, y + 12], [x + dx, y + dy - 4]], '#cfe6d4', 4.5);
          ellipse(c, x + dx, y + dy - 6, r + 1.5, r * 0.6 + 1.5, '#07120e');
          ellipse(c, x + dx, y + dy - 6, r, r * 0.6, '#2fbf98');
          ellipse(c, x + dx - r * 0.3, y + dy - 8, r * 0.3, r * 0.18, '#dcfff2');
        });
      }
    } else if (kind === 'forge') {
      for (let i = 0; i < 8; i++) {
        const a = (i + 0.5) / 8 * TAU, x = Math.cos(a) * 222, y = Math.sin(a) * 222;
        const f = Math.sin(t * 9 + i * 2);
        glow(c, x, y - 10, 62, '255,130,40', 0.24 + f * 0.04);
        ellipse(c, x + 5, y + 13, 24, 11, 'rgba(0,0,0,0.5)');
        ellipse(c, x, y + 2, 20, 15, '#6e3d33'); ellipse(c, x, y - 2, 14, 9, '#160806');
        ellipse(c, x, y - 11 - f, 6, 12 + f * 2, '#ff7a1a'); ellipse(c, x, y - 7, 3, 6, '#ffe08a');
      }
    } else {
      for (let i = 0; i < 12; i++) {
        const a = (i + 0.5) / 12 * TAU, x = Math.cos(a) * 225, y = Math.sin(a) * 225;
        const h = 40 + tileHash(i, 2, 9) * 18;
        ellipse(c, x + 10, y + 5, 24, 9, 'rgba(0,0,0,0.5)');
        c.fillStyle = '#4b4e63'; c.strokeStyle = '#07070e'; c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(x - 15, y + 4); c.lineTo(x - 11, y - h); c.lineTo(x + 2, y - h - 14); c.lineTo(x + 13, y - h + 6); c.lineTo(x + 16, y + 4); c.closePath(); c.fill(); c.stroke();
        path(c, [[x - 9, y - 2], [x - 7, y - h + 2], [x + 1, y - h - 8]], 'rgba(205,215,245,0.3)', 3);
        ellipse(c, x + 1, y - h * 0.7, 5, 5, '#090812');
        glow(c, x + 1, y - h * 0.7, 18, '190,160,255', 0.55 + Math.sin(t * 2 + i) * 0.25);
      }
    }
  }

  // The original 'sanctuary' floor is left untouched
  const origDrawFloor = window.drawFloor;
  window.drawFloor = function(target) {
    const mapId = syncActiveMap();
    const theme = THEMES[mapId];
    if (!theme) return origDrawFloor(target);
    const cv = chunks[mapId] || (chunks[mapId] = buildChunk(mapId));
    const s = cv.width;
    for (let y = Math.floor((cam.y - viewH / 2 - 24) / s); y <= Math.floor((cam.y + viewH / 2 + 24) / s); y++)
      for (let x = Math.floor((cam.x - viewW / 2 - 24) / s); x <= Math.floor((cam.x + viewW / 2 + 24) / s); x++)
        target.drawImage(cv, x * s, y * s);

    const t = gameState === 'menu' ? performance.now() * 0.001 : runTime;
    const gap = 1100, pad = SANCT_HALF + 20;
    for (let gy = Math.floor((cam.y - viewH / 2 - pad) / gap); gy <= Math.floor((cam.y + viewH / 2 + pad) / gap); gy++)
      for (let gx = Math.floor((cam.x - viewW / 2 - pad) / gap); gx <= Math.floor((cam.x + viewW / 2 + pad) / gap); gx++) {
        if ((gx || gy) && tileHash(gx, gy, 19) <= 0.52) continue;
        drawSanctuary(target, gx * gap, gy * gap, Math.abs(gx * 7 + gy * 13), theme.pal, t);
        target.save(); target.translate(gx * gap, gy * gap); decorate(target, mapId, t); target.restore();
      }
  };

  // Inject compact map selector into Main Menu
  function renderMapSelector() {
    const host = document.querySelector('#menuScreen .glass-panel');
    if (!host) return;
    let wrap = document.getElementById('mapSelectorPanel');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'mapSelectorPanel';
      wrap.className = 'mt-3 pt-3 border-t border-white/10 text-left';
      const v6 = document.getElementById('v6InfoPanel');
      if (v6) host.insertBefore(wrap, v6);
      else host.append(wrap);
    }

    syncActiveMap();
    wrap.innerHTML = `
      <div class="text-[10px] font-extrabold tracking-widest text-gray-400 uppercase mb-2">${tr('ՔԱՐՏԵԶԻ ԸՆՏՐՈՒԹՅՈՒՆ', 'SELECT MAP')}</div>
      <div class="grid grid-cols-2 gap-1.5">
        ${MAPS.map(m => {
          const active = m.id === activeMapId;
          const unlocked = isMapUnlocked(m.id);
          const label = unlocked ? tr(m.descHy, m.descEn) : tr(`Բացվում է ${m.need} Բոսս հաղթելուց հետո`, `Unlock after ${m.need} boss defeats`);
          return `<button type="button" data-map="${m.id}" ${unlocked ? '' : 'disabled'} aria-pressed="${active}" aria-label="${tr(m.hy, m.en)}${unlocked ? '' : ' — locked'}" class="rounded-lg p-2 text-left border transition ${active ? 'bg-white/15 border-[#f5b942]' : 'bg-black/30 border-white/10 hover:border-white/30'} ${unlocked ? '' : 'opacity-45 cursor-not-allowed'}">
            <div class="flex items-center gap-1.5">
              <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${m.accent};box-shadow:0 0 8px ${m.accent}"></span>
              <span class="text-[11px] font-extrabold text-white truncate">${tr(m.hy, m.en)}</span>
              ${unlocked ? '' : '<span aria-hidden="true">🔒</span>'}
            </div>
            <div class="text-[9px] text-gray-400 mt-0.5 truncate">${label}</div>
          </button>`;
        }).join('')}
      </div>`;

    wrap.querySelectorAll('[data-map]').forEach(btn => {
      btn.onclick = () => {
        if (!setActiveMap(btn.dataset.map)) return;
        if (typeof AudioEngine !== 'undefined') AudioEngine.playGem();
      };
    });
  }

  const origApplyLang = window.applyLanguage;
  if (typeof origApplyLang === 'function') {
    window.applyLanguage = function() {
      origApplyLang();
      renderMapSelector();
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderMapSelector);
  else renderMapSelector();
})();
