/* ==========================================================================
   NIGHTWARD — Neo-Mythic Astral Arena Main Menu (100% Procedural Canvas 2D)
   Zero external images. Once-a-day treasure chest. Dock-integrated inventory.
   ========================================================================== */
(() => {
  'use strict';

  if (window.__NW_NEO_MENU__) return;
  window.__NW_NEO_MENU__ = true;

  const CHEST_DAILY_REWARD = 50;
  const CHEST_DATE_KEY = 'nw_chest_claimed_date';
  const DAILY_BONUS_KEY = 'nw_daily_bonus_gold';

  /* ── Data: Heroes & Worlds (Armenian + English) ──────────────────────────── */
  const HEROES = [
    {
      id: 'hunter',
      accent: '#42e8dc',
      accent2: '#7b8cff',
      hy: { name: 'ՈՐՍՈՐԴ', role: 'Ստվերի տիրակալ', ult: 'ՍՏՎԵՐԱՅԻՆ ԿՏՐՈՒՄ!' },
      en: { name: 'NIGHT HUNTER', role: 'Shadow Blade', ult: 'SHADOW SLASH!' }
    },
    {
      id: 'pyro',
      accent: '#ff7a3c',
      accent2: '#ffd452',
      hy: { name: 'ԿՐԱԿԻ ՄՈԳ', role: 'Արևի բոց', ult: 'ԱՐԵՎԱՅԻՆ ՊԱՅԹՅՈՒՆ!' },
      en: { name: 'PYROMANCER', role: 'Solar Flame', ult: 'SOLAR NOVA!' }
    },
    {
      id: 'frost',
      accent: '#7cd8ff',
      accent2: '#c9f3ff',
      hy: { name: 'ՍԱՌՑԵ ԱՍՊԵՏ', role: 'Սառցե վահան', ult: 'ՍԱՌՑԵ ՓՈԹՈՐԻԿ!' },
      en: { name: 'FROST KNIGHT', role: 'Glacial Aegis', ult: 'GLACIAL SHATTER!' }
    },
    {
      id: 'storm',
      accent: '#f5b942',
      accent2: '#b388ff',
      hy: { name: 'ՓՈԹՈՐԿԻ ՊԱՀԱՊԱՆ', role: 'Կայծակի մուրճ', ult: 'ԿԱՅԾԱԿԻ ԴԱՏԱՍՏԱՆ!' },
      en: { name: 'STORM WARDEN', role: 'Thunder Hammer', ult: 'TEMPEST JUDGMENT!' }
    }
  ];

  const WORLDS = [
    {
      id: 'village',
      accent: '#ffb35c',
      skyTop: '#070b16',
      skyBot: '#14241c',
      portalA: '#ffb35c',
      portalB: '#6e96dc',
      mist: 'rgba(255, 179, 92, 0.13)',
      hy: { name: 'ԳԻՇԵՐԱՅԻՆ ԳՅՈՒՂ', sub: 'Գյուղ և անտառ' },
      en: { name: 'NIGHT VILLAGE', sub: 'Village & Forest' }
    },


    // Այս քարտեզները պետկ չեն

    // {
    //   id: 'sanctuary',
    //   accent: '#48e5c2',
    //   skyTop: '#07141a',
    //   skyBot: '#102930',
    //   portalA: '#48e5c2',
    //   portalB: '#f5b942',
    //   mist: 'rgba(72, 229, 194, 0.14)',
    //   hy: { name: 'ՍՐԲԱՎԱՅՐ', sub: 'Հին տաճար' },
    //   en: { name: 'SANCTUARY', sub: 'Ancient Ruins' }
    // },
    // {
    //   id: 'astral',
    //   accent: '#a78bfa',
    //   skyTop: '#08071c',
    //   skyBot: '#191440',
    //   portalA: '#60efff',
    //   portalB: '#c06bff',
    //   mist: 'rgba(167, 139, 250, 0.16)',
    //   hy: { name: 'ԱՍՏՂԱՅԻՆ ԿԱՄԱՐ', sub: 'Տիեզերքի խորք' },
    //   en: { name: 'ASTRAL ARCH', sub: 'Void Nebula' }
    // },
    // {
    //   id: 'emerald',
    //   accent: '#5ce68a',
    //   skyTop: '#05140e',
    //   skyBot: '#0f2d21',
    //   portalA: '#6df599',
    //   portalB: '#2cc8c2',
    //   mist: 'rgba(92, 230, 138, 0.15)',
    //   hy: { name: 'ԶՄՐՈՒԽՏԵ ԱՎԵՐԱԿՆԵՐ', sub: 'Կենդանի անտառ' },
    //   en: { name: 'EMERALD RUINS', sub: 'Mystic Forest' }
    // },
    // {
    //   id: 'forge',
    //   accent: '#ff6f3c',
    //   skyTop: '#160708',
    //   skyBot: '#33120c',
    //   portalA: '#ff9e2c',
    //   portalB: '#ff3850',
    //   mist: 'rgba(255, 111, 60, 0.17)',
    //   hy: { name: 'ՀՐԱԲԽԱՅԻՆ ԴԱՐԲՆՈՑ', sub: 'Հրե խառնարան' },
    //   en: { name: 'VOLCANIC FORGE', sub: 'Molten Core' }
    // }
  ];

  const UI_TEXT = {
    hy: {
      eyebrow: 'NIGHTWARD • ԱՍՏՂԱՅԻՆ ԱՐԵՆԱ',
      title: 'ԳԻՇԵՐԱՅԻՆ ԱՆՑՈՒՄ',
      heroesCol: 'ՀԵՐՈՍՆԵՐ',
      worldsCol: 'ԱՇԽԱՐՀՆԵՐ',
      ultLabel: 'ՍՈՒՊԵՐ ՀԱՐՎԱԾ',
      hint: 'Սեղմիր հերոսին, պորտալին կամ օրվա սնդուկին • SPACE',
      play: 'ՍԿՍԵԼ ԽԱՂԸ',
      playSub: 'ԱՌԱՋ',
      shop: 'ԽԱՆՈՒԹ',
      shopSub: 'ՈՍԿԻ',
      skills: 'ՀՄՏՈՒԹՅՈՒՆ',
      skillsSub: 'ԾԱՌ',
      gear: 'ԳՈՒՅՔ',
      gearSub: 'ԱՐԺԵՔ. ԻՐԵՐ',
      progress: 'ԱՌԱՋԸՆԹԱՑ',
      progressSub: 'ԱՌԱՋԱԴՐԱՆՔ',
      badges: 'ՆՎԱՃՈՒՄՆԵՐ',
      badgesSub: 'ՄԵԴԱԼՆԵՐ',
      worldsBtn: 'ՌԵԺԻՄ',
      worldsBtnSub: 'ԱՇԽԱՐՀՆԵՐ',
      combo: 'ԿՈՄԲՈ',
      overdrive: 'ԳԵՐԼԻՑՔ',
      bestTitle: 'Լավագույն ժամանակ',
      bonusOrb: 'ԿՈՄԲՈ!',
      chestReady: 'ՕՐՎԱ ՊԱՐԳԵՎ',
      chestBurst: `+${CHEST_DAILY_REWARD} ՈՍԿԻ!`,
      chestLocked: 'Արդեն ստացել ես',
      bossHit: 'ՊԱՀԱԿ ԱՐՔԱ!',
      emptyDrawer: 'Այս բաժինը կհայտնվի հենց խաղի հիմնական մոդուլները բեռնվեն։ Կարող ես նաև օգտվել Խանութից կամ անմիջապես սկսել խաղը։',
      openShopNow: 'ԲԱՑԵԼ ԽԱՆՈՒԹԸ',
      startNow: 'ՍԿՍԵԼ ԽԱՂԸ'
    },
    en: {
      eyebrow: 'NIGHTWARD • ASTRAL ARENA',
      title: 'NIGHTWARD',
      heroesCol: 'HEROES',
      worldsCol: 'WORLDS',
      ultLabel: 'ULTIMATE',
      hint: 'Click hero, portal or daily chest • SPACE',
      play: 'PLAY NOW',
      playSub: 'ENTER',
      shop: 'SHOP',
      shopSub: 'GOLD',
      skills: 'SKILLS',
      skillsSub: 'TREE',
      gear: 'GEAR',
      gearSub: 'RELICS',
      progress: 'QUESTS',
      progressSub: 'PROGRESS',
      badges: 'BADGES',
      badgesSub: 'TROPHIES',
      worldsBtn: 'MODE',
      worldsBtnSub: 'WORLDS',
      combo: 'COMBO',
      overdrive: 'OVERDRIVE',
      bestTitle: 'Best Time',
      bonusOrb: 'COMBO!',
      chestReady: 'DAILY GIFT',
      chestBurst: `+${CHEST_DAILY_REWARD} GOLD!`,
      chestLocked: 'Claimed today',
      bossHit: 'WARDEN KING!',
      emptyDrawer: 'This panel will automatically appear once the corresponding game module is attached. You can open the Shop or jump straight into battle.',
      openShopNow: 'OPEN SHOP',
      startNow: 'PLAY NOW'
    }
  };

  /* ── Safe Storage & Daily Helpers ────────────────────────────────────────── */
  const lsGet = (k, d) => {
    try { const v = localStorage.getItem(k); return v !== null ? v : d; } catch { return d; }
  };
  const lsSet = (k, v) => {
    try { localStorage.setItem(k, v); } catch { /* ignore */ }
  };

  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function isChestClaimedToday() {
    return lsGet(CHEST_DATE_KEY, '') === getTodayKey();
  }

  function getTimeUntilTomorrow() {
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
    const diffSec = Math.max(0, Math.floor((next - now) / 1000));
    const hh = String(Math.floor(diffSec / 3600)).padStart(2, '0');
    const mm = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
    const ss = String(diffSec % 60).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

  /* ── State ───────────────────────────────────────────────────────────────── */
  const state = {
    lang: (document.documentElement.lang === 'en' || lsGet('nw_lang', 'hy') === 'en') ? 'en' : 'hy',
    heroId: lsGet('nw_hero_id', 'hunter'),
    worldId: 'village',
    muted: false,
    combo: 0,
    comboTimer: 0,
    overdrive: false,
    shake: 0,
    ultFlash: 0,
    ultTimer: 0,
    ultHeroId: 'hunter',
    bossFlash: 0,
    chestOpen: 0,
    chestBounce: 0,
    chestShake: 0,
    wipeProgress: 1,
    prevWorld: null,
    pointerX: 0.5,
    pointerY: 0.5,
    running: false,
    rafId: 0,
    lastTime: 0,
    elapsed: 0
  };

  if (!WORLDS.some(w => w.id === state.worldId)) state.worldId = 'village';
  // if (!HEROES.some(h => h.id === state.heroId)) state.heroId = 'hunter';
  // if (!WORLDS.some(w => w.id === state.worldId)) state.worldId = 'sanctuary';

  /* ── Procedural Particle Pools ───────────────────────────────────────────── */
  const particles = [];
  const coins = [];
  const orbs = [];
  const floatTexts = [];
  const stars = Array.from({ length: 85 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.72,
    r: 0.7 + Math.random() * 1.9,
    tw: Math.random() * Math.PI * 2,
    sp: 0.8 + Math.random() * 2.2
  }));

  const ambients = Array.from({ length: 42 }, () => ({
    x: Math.random(),
    y: Math.random(),
    vx: (Math.random() - 0.5) * 0.015,
    vy: -0.015 - Math.random() * 0.03,
    r: 1.4 + Math.random() * 3.0,
    p: Math.random() * Math.PI * 2
  }));

  /* ── Minimal Instrumental Web Audio SFX ──────────────────────────────────── */
  let audioCtx = null;
  function getAudio() {
    if (state.muted) return null;
    const iconOff = document.getElementById('iconSoundOff');
    if (iconOff && !iconOff.classList.contains('hidden')) return null;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => { });
      return audioCtx;
    } catch { return null; }
  }

  function playTone(freq, endFreq, dur, type = 'triangle', gainVal = 0.06, delay = 0) {
    const ctx = getAudio();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch { /* ignore */ }
  }

  const sfx = {
    select: () => { playTone(440, 660, 0.14, 'triangle', 0.055); playTone(660, 880, 0.18, 'sine', 0.035, 0.05); },
    world: () => { playTone(220, 440, 0.28, 'sine', 0.06); playTone(330, 554, 0.34, 'triangle', 0.04, 0.07); },
    coin: () => { playTone(987, 1318, 0.12, 'sine', 0.055); playTone(1318, 1760, 0.18, 'triangle', 0.04, 0.045); },
    locked: () => { playTone(190, 125, 0.14, 'triangle', 0.045); },
    orb: () => { playTone(523 + state.combo * 45, 880 + state.combo * 55, 0.16, 'sine', 0.05); },
    boss: () => { playTone(120, 62, 0.28, 'sawtooth', 0.06); playTone(260, 140, 0.2, 'triangle', 0.04, 0.03); },
    overdrive: () => { [440, 554, 659, 880].forEach((f, i) => playTone(f, f * 1.05, 0.28, 'triangle', 0.06, i * 0.055)); },
    ult: (id) => {
      if (id === 'hunter') { playTone(760, 190, 0.24, 'sawtooth', 0.06); playTone(980, 320, 0.26, 'triangle', 0.05, 0.06); }
      else if (id === 'pyro') { playTone(180, 420, 0.3, 'sawtooth', 0.065); playTone(110, 58, 0.45, 'triangle', 0.08, 0.08); }
      else if (id === 'frost') { [980, 1240, 1520].forEach((f, i) => playTone(f, f * 0.72, 0.24, 'sine', 0.045, i * 0.04)); }
      else { playTone(260, 90, 0.32, 'sawtooth', 0.07); playTone(1120, 180, 0.18, 'square', 0.04, 0.03); }
    }
  };

  /* ── Canvas Utility ──────────────────────────────────────────────────────── */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const heroById = id => HEROES.find(h => h.id === id) || HEROES[0];
  const worldById = id => WORLDS.find(w => w.id === id) || WORLDS[0];

  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function hexToRgba(hex, a) {
    const h = hex.replace('#', '');
    const n = parseInt(h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  /* ── Procedural Drawing: Heroes + Orbiting Companion Pets ────────────────── */
  function drawHeroCharacter(ctx, id, t, scale = 1, isPortrait = false) {
    const hero = heroById(id);
    const bob = Math.sin(t * 2.6) * (isPortrait ? 2.2 : 5);
    const breath = 1 + Math.sin(t * 2.6) * 0.018;
    const capeWave = Math.sin(t * 3.8) * 10;

    ctx.save();
    ctx.scale(scale, scale);

    if (!isPortrait) {
      ctx.save();
      ctx.translate(0, 72);
      const pg = ctx.createRadialGradient(0, 0, 8, 0, 0, 86);
      pg.addColorStop(0, hexToRgba(hero.accent, 0.42));
      pg.addColorStop(0.55, hexToRgba(hero.accent, 0.12));
      pg.addColorStop(1, 'transparent');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(0, 0, 92, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = hexToRgba(hero.accent, 0.65);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 68, 15, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([7, 9]);
      ctx.lineDashOffset = -t * 26;
      ctx.strokeStyle = hexToRgba(hero.accent2, 0.72);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 52, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    ctx.translate(0, bob);

    const aura = ctx.createRadialGradient(0, -10, 6, 0, -10, isPortrait ? 44 : 84);
    aura.addColorStop(0, hexToRgba(hero.accent, isPortrait ? 0.4 : 0.32));
    aura.addColorStop(0.6, hexToRgba(hero.accent2, 0.08));
    aura.addColorStop(1, 'transparent');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -10, isPortrait ? 44 : 84, 0, Math.PI * 2);
    ctx.fill();

    // Flowing Cape
    ctx.save();
    ctx.fillStyle = id === 'pyro' ? '#4a0d16' : id === 'frost' ? '#17283b' : id === 'storm' ? '#241b2e' : '#0f1628';
    ctx.strokeStyle = hexToRgba(hero.accent, 0.5);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-24, -22);
    ctx.quadraticCurveTo(-48 + capeWave * 0.6, 20, -44 + capeWave, 66);
    ctx.lineTo(28 + capeWave * 0.35, 62);
    ctx.quadraticCurveTo(36, 18, 24, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    if (!isPortrait) {
      ctx.fillStyle = '#111622';
      rr(ctx, -19, 32, 14, 34, 6); ctx.fill();
      rr(ctx, 5, 32, 14, 34, 6); ctx.fill();
      ctx.fillStyle = hexToRgba(hero.accent, 0.6);
      rr(ctx, -20, 56, 16, 6, 3); ctx.fill();
      rr(ctx, 4, 56, 16, 6, 3); ctx.fill();
    }

    // Torso / Armor
    ctx.save();
    ctx.scale(1, breath);
    const bodyGrad = ctx.createLinearGradient(-28, -28, 28, 38);
    if (id === 'hunter') { bodyGrad.addColorStop(0, '#1e2c44'); bodyGrad.addColorStop(1, '#0b101d'); }
    else if (id === 'pyro') { bodyGrad.addColorStop(0, '#661a14'); bodyGrad.addColorStop(1, '#24090a'); }
    else if (id === 'frost') { bodyGrad.addColorStop(0, '#6889a8'); bodyGrad.addColorStop(1, '#1d3247'); }
    else { bodyGrad.addColorStop(0, '#544a42'); bodyGrad.addColorStop(1, '#211c1a'); }

    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = hexToRgba(hero.accent, 0.65);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-22, -26);
    ctx.lineTo(22, -26);
    ctx.lineTo(17, 36);
    ctx.lineTo(-17, 36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = id === 'frost' ? '#89b4d6' : id === 'storm' ? '#6c5a44' : id === 'pyro' ? '#9e3819' : '#263752';
    ctx.beginPath(); ctx.ellipse(-26, -18, 13, 10, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(26, -18, 13, 10, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Glowing Core Emblem on Chest
    ctx.save();
    ctx.translate(0, 4);
    ctx.fillStyle = hero.accent;
    ctx.shadowColor = hero.accent;
    ctx.shadowBlur = 14;
    if (id === 'hunter') {
      ctx.beginPath();
      ctx.moveTo(0, -13); ctx.lineTo(4, -4); ctx.lineTo(13, 0); ctx.lineTo(4, 4);
      ctx.lineTo(0, 13); ctx.lineTo(-4, 4); ctx.lineTo(-13, 0); ctx.lineTo(-4, -4);
      ctx.closePath(); ctx.fill();
    } else if (id === 'pyro') {
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.quadraticCurveTo(13, -1, 7, 11);
      ctx.quadraticCurveTo(0, 16, -7, 11);
      ctx.quadraticCurveTo(-13, -1, 0, -14);
      ctx.fill();
    } else if (id === 'frost') {
      ctx.strokeStyle = '#c9f3ff';
      ctx.lineWidth = 2.6;
      for (let i = 0; i < 3; i++) {
        ctx.save(); ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, 12); ctx.stroke();
        ctx.restore();
      }
    } else {
      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      ctx.moveTo(3, -14); ctx.lineTo(-8, 2); ctx.lineTo(0, 2); ctx.lineTo(-4, 14);
      ctx.lineTo(9, -3); ctx.lineTo(1, -3);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.restore();

    if (!isPortrait) {
      ctx.save();
      if (id === 'hunter') {
        ctx.translate(32, -8); ctx.rotate(0.45 + Math.sin(t * 2.6) * 0.05);
        ctx.shadowColor = hero.accent; ctx.shadowBlur = 14;
        ctx.fillStyle = '#dffef9';
        ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(6, -6); ctx.lineTo(0, 2); ctx.lineTo(-5, -6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#1e2738'; rr(ctx, -7, 0, 14, 5, 2); ctx.fill(); rr(ctx, -2.5, 4, 5, 16, 2); ctx.fill();
      } else if (id === 'pyro') {
        ctx.translate(34, -2); ctx.rotate(-0.12);
        ctx.fillStyle = '#4a2819'; rr(ctx, -3, -44, 6, 90, 3); ctx.fill();
        ctx.shadowColor = '#ff8a3d'; ctx.shadowBlur = 18;
        ctx.fillStyle = '#ffe680';
        ctx.beginPath(); ctx.arc(0, -52 + Math.sin(t * 5) * 3, 11 + Math.sin(t * 8) * 1.5, 0, Math.PI * 2); ctx.fill();
      } else if (id === 'frost') {
        ctx.translate(34, -10); ctx.rotate(0.28);
        ctx.shadowColor = '#7cd8ff'; ctx.shadowBlur = 14;
        ctx.fillStyle = '#bfefff';
        ctx.beginPath(); ctx.moveTo(0, -64); ctx.lineTo(9, -18); ctx.lineTo(6, 4); ctx.lineTo(-6, 4); ctx.lineTo(-9, -18); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#385875'; rr(ctx, -12, 3, 24, 6, 2); ctx.fill(); rr(ctx, -3, 8, 6, 18, 2); ctx.fill();
      } else {
        ctx.translate(34, -10); ctx.rotate(0.32 + Math.sin(t * 3) * 0.04);
        ctx.fillStyle = '#42352b'; rr(ctx, -3.5, -36, 7, 82, 3); ctx.fill();
        ctx.shadowColor = '#f5b942'; ctx.shadowBlur = 15;
        ctx.fillStyle = '#7c8799'; rr(ctx, -18, -56, 36, 22, 4); ctx.fill();
        ctx.strokeStyle = '#ffd666'; ctx.lineWidth = 2; ctx.strokeRect(-14, -52, 28, 14);
        ctx.fillStyle = '#ffe278'; ctx.fillRect(-4, -49, 8, 8);
      }
      ctx.restore();
    }

    // Head / Helm / Hair
    ctx.save();
    ctx.translate(0, -44);
    if (id === 'hunter') {
      ctx.fillStyle = '#151f33';
      ctx.strokeStyle = '#42e8dc88';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.quadraticCurveTo(25, -14, 21, 16);
      ctx.lineTo(-21, 16);
      ctx.quadraticCurveTo(-25, -14, 0, -26);
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#06080f';
      ctx.beginPath(); ctx.ellipse(0, 2, 13, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#62fff5'; ctx.shadowColor = '#42e8dc'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.ellipse(-5.5, 1, 4, 1.9, 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(5.5, 1, 4, 1.9, -0.25, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'pyro') {
      ctx.fillStyle = '#261217';
      ctx.beginPath();
      ctx.moveTo(-24, 14);
      ctx.quadraticCurveTo(-30 + capeWave * 0.25, -18, 0, -25);
      ctx.quadraticCurveTo(30 + capeWave * 0.25, -18, 26, 14);
      ctx.lineTo(18, 22); ctx.lineTo(-18, 22);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = '#c89e82';
      ctx.beginPath(); ctx.ellipse(0, 2, 12, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffec80'; ctx.shadowColor = '#ff7a3c'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(-4.5, 0, 2.7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(4.5, 0, 2.7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff9838';
      ctx.beginPath();
      ctx.moveTo(0, -26 - Math.sin(t * 7) * 2);
      ctx.quadraticCurveTo(8, -14, 0, -10);
      ctx.quadraticCurveTo(-8, -14, 0, -26 - Math.sin(t * 7) * 2);
      ctx.fill();
    } else if (id === 'frost') {
      ctx.fillStyle = '#c2e6f7';
      ctx.beginPath();
      ctx.moveTo(-14, -12); ctx.quadraticCurveTo(-28, -28, -18, -36); ctx.quadraticCurveTo(-18, -19, -9, -14); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(14, -12); ctx.quadraticCurveTo(28, -28, 18, -36); ctx.quadraticCurveTo(18, -19, 9, -14); ctx.fill();

      const hg = ctx.createLinearGradient(-15, -20, 15, 16);
      hg.addColorStop(0, '#a6cce0'); hg.addColorStop(1, '#39556e');
      ctx.fillStyle = hg;
      rr(ctx, -15, -18, 30, 32, 10); ctx.fill();
      ctx.fillStyle = '#091522';
      rr(ctx, -11, -3, 22, 7, 3); ctx.fill();
      rr(ctx, -2.5, -2, 5, 14, 2); ctx.fill();
      ctx.fillStyle = '#8ef0ff'; ctx.shadowColor = '#7cd8ff'; ctx.shadowBlur = 10;
      ctx.fillRect(-8, -1, 5, 2.5); ctx.fillRect(3, -1, 5, 2.5);
    } else {
      ctx.fillStyle = '#b98f70';
      ctx.beginPath(); ctx.ellipse(0, 0, 13, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#362e29';
      ctx.beginPath(); ctx.ellipse(0, -10, 15, 9, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#40342d';
      ctx.beginPath(); ctx.moveTo(-12, 4); ctx.quadraticCurveTo(0, 26, 12, 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe678'; ctx.shadowColor = '#f5b942'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(-4.5, -2, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(4.5, -2, 2.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    if (!isPortrait) {
      const px = Math.cos(t * 1.9) * 66;
      const py = -34 + Math.sin(t * 2.8) * 18;
      ctx.save();
      ctx.translate(px, py);
      ctx.shadowColor = hero.accent;
      ctx.shadowBlur = 16;
      if (id === 'hunter') {
        ctx.fillStyle = '#a9fff8';
        ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#42e8dc';
        ctx.beginPath(); ctx.moveTo(-7, -3); ctx.lineTo(-13, -12); ctx.lineTo(-2, -6); ctx.fill();
        ctx.beginPath(); ctx.moveTo(7, -3); ctx.lineTo(13, -12); ctx.lineTo(2, -6); ctx.fill();
      } else if (id === 'pyro') {
        const flap = Math.sin(t * 10) * 6;
        ctx.fillStyle = '#ff9a3c';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-16, -8 + flap); ctx.lineTo(-6, 5); ctx.fill();
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, -8 + flap); ctx.lineTo(6, 5); ctx.fill();
        ctx.fillStyle = '#ffe97a';
        ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
      } else if (id === 'frost') {
        ctx.fillStyle = '#c9f3ff';
        ctx.rotate(t * 1.2);
        ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(8, 0); ctx.lineTo(0, 13); ctx.lineTo(-8, 0); ctx.closePath(); ctx.fill();
      } else {
        ctx.fillStyle = '#ffe56e';
        ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#b388ff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 13, t * 4, t * 4 + 2.1); ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  /* ── Procedural Drawing: World Thumbnails ────────────────────────────────── */
  function drawWorldThumb(ctx, wObj, cw, ch, t) {
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, wObj.skyTop);
    g.addColorStop(1, wObj.skyBot);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cw, ch);

    const rg = ctx.createRadialGradient(cw * 0.52, ch * 0.42, 4, cw * 0.52, ch * 0.42, cw * 0.48);
    rg.addColorStop(0, hexToRgba(wObj.portalA, 0.52));
    rg.addColorStop(0.6, hexToRgba(wObj.portalB, 0.16));
    rg.addColorStop(1, 'transparent');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, cw, ch);

    if (wObj.id === 'village') {
      ctx.fillStyle = '#0b1a14';
      for (let i = 0; i < 6; i++) {
        const x = cw * (i < 3 ? 0.06 + i * 0.09 : 0.68 + (i - 3) * 0.13), h = ch * (0.5 + (i % 3) * 0.1);
        ctx.beginPath(); ctx.moveTo(x, ch - h); ctx.lineTo(x + cw * 0.08, ch); ctx.lineTo(x - cw * 0.08, ch); ctx.fill();
      }
      ctx.fillStyle = '#2a211c'; ctx.fillRect(cw * 0.36, ch * 0.54, cw * 0.28, ch * 0.34);
      ctx.fillStyle = '#4a2a2a';
      ctx.beginPath(); ctx.moveTo(cw * 0.31, ch * 0.57); ctx.lineTo(cw * 0.5, ch * 0.26); ctx.lineTo(cw * 0.69, ch * 0.57); ctx.fill();
      ctx.fillStyle = '#ffc766'; ctx.fillRect(cw * 0.41, ch * 0.63, cw * 0.06, ch * 0.11); ctx.fillRect(cw * 0.54, ch * 0.63, cw * 0.06, ch * 0.11);
      ctx.fillStyle = '#3b3027';
      ctx.beginPath(); ctx.moveTo(cw * 0.47, ch * 0.88); ctx.lineTo(cw * 0.53, ch * 0.88); ctx.lineTo(cw * 0.68, ch); ctx.lineTo(cw * 0.32, ch); ctx.fill();
    } else if (wObj.id === 'sanctuary') {
      ctx.fillStyle = 'rgba(10,20,24,0.85)';
      ctx.fillRect(cw * 0.12, ch * 0.28, cw * 0.36, ch * 0.08);
      for (let i = 0; i < 4; i++) ctx.fillRect(cw * (0.14 + i * 0.095), ch * 0.36, cw * 0.045, ch * 0.55);
      ctx.beginPath();
      ctx.arc(cw * 0.72, ch * 0.56, cw * 0.13, Math.PI, 0);
      ctx.lineTo(cw * 0.85, ch); ctx.lineTo(cw * 0.59, ch); ctx.fill();
    } else if (wObj.id === 'astral') {
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 14; i++) {
        const sx = ((i * 37) % 100) / 100 * cw;
        const sy = ((i * 23) % 70) / 100 * ch;
        const a = 0.4 + 0.6 * Math.sin(t * 2.5 + i);
        ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(sx, sy, i % 3 === 0 ? 1.8 : 1.1, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(167,139,250,0.45)';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(cw * 0.5, ch * 0.9, cw * 0.36, Math.PI, 0); ctx.stroke();
    } else if (wObj.id === 'emerald') {
      ctx.fillStyle = 'rgba(5,16,12,0.88)';
      ctx.beginPath();
      ctx.moveTo(0, ch); ctx.lineTo(0, ch * 0.35);
      ctx.quadraticCurveTo(cw * 0.25, ch * 0.22, cw * 0.35, ch); ctx.fill();
      ctx.fillRect(cw * 0.62, ch * 0.34, cw * 0.26, ch * 0.66);
      ctx.fillStyle = '#6df599';
      for (let i = 0; i < 8; i++) {
        const fx = (cw * (0.15 + ((i * 19 + t * 8) % 75) / 100));
        const fy = ch * (0.3 + 0.4 * Math.sin(t * 1.4 + i * 2));
        ctx.globalAlpha = 0.4 + 0.5 * Math.sin(t * 3 + i);
        ctx.beginPath(); ctx.arc(fx, fy, 1.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = 'rgba(20,6,6,0.92)';
      ctx.beginPath();
      ctx.moveTo(0, ch); ctx.lineTo(cw * 0.22, ch * 0.26); ctx.lineTo(cw * 0.46, ch * 0.72);
      ctx.lineTo(cw * 0.72, ch * 0.18); ctx.lineTo(cw, ch * 0.64); ctx.lineTo(cw, ch); ctx.closePath(); ctx.fill();
      const lg = ctx.createLinearGradient(0, ch * 0.58, 0, ch);
      lg.addColorStop(0, 'transparent');
      lg.addColorStop(1, 'rgba(255, 110, 38, 0.55)');
      ctx.fillStyle = lg;
      ctx.fillRect(0, ch * 0.58, cw, ch * 0.42);
    }
  }

  /* ── Main Background Canvas Rendering ────────────────────────────────────── */
  let mainCanvas, mainCtx, W = 1280, H = 720, DPR = 1;
  const heroCanvases = new Map();
  const worldCanvases = new Map();

  function getAnchors() {
    const sc = clamp(Math.min(W / 1120, H / 620), 0.56, 1.32);
    return {
      sc,
      portalX: W * 0.50,
      portalY: H * 0.43,
      portalR: Math.min(W * 0.19, H * 0.29),
      heroX: W * 0.455,
      heroY: H * 0.695,
      chestX: W * 0.635,
      chestY: H * 0.685
    };
  }

  function spawnBurst(x, y, color, count = 18, speed = 220) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = speed * (0.4 + Math.random() * 0.85);
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2 + Math.random() * 3.8,
        life: 0.45 + Math.random() * 0.55,
        maxLife: 0.9,
        color,
        grav: 110
      });
    }
  }

  function spawnCoins(x, y, count = 16) {
    for (let i = 0; i < count; i++) {
      coins.push({
        x, y: y - 10,
        vx: (Math.random() - 0.5) * 320,
        vy: -220 - Math.random() * 240,
        r: 5.5 + Math.random() * 2.5,
        life: 2.2 + Math.random() * 0.8,
        spin: Math.random() * Math.PI * 2
      });
    }
  }

  function spawnFloat(x, y, text, color = '#ffe588') {
    floatTexts.push({ x, y, text, color, life: 1.25, maxLife: 1.25 });
  }

  function registerCombo(x, y) {
    state.combo += 1;
    state.comboTimer = 3.2;
    if (state.combo >= 10 && !state.overdrive) {
      state.overdrive = true;
      state.shake = Math.max(state.shake, 10);
      sfx.overdrive();
      spawnBurst(x, y, '#ffd452', 32, 340);
      spawnFloat(W * 0.5, H * 0.28, UI_TEXT[state.lang].overdrive + ' x10!', '#ffdf5c');
    }
    updateComboUI();
  }

  function triggerUltimate() {
    const hero = heroById(state.heroId);
    const a = getAnchors();
    state.ultHeroId = hero.id;
    state.ultTimer = 0.85;
    state.ultFlash = 1;
    state.shake = Math.max(state.shake, 11);
    sfx.ult(hero.id);
    spawnBurst(a.heroX, a.heroY - 30 * a.sc, hero.accent, 34, 380);
    spawnBurst(a.portalX, a.portalY, hero.accent2, 24, 320);
    spawnFloat(W * 0.5, H * 0.25, hero[state.lang].ult, hero.accent);
    registerCombo(a.heroX, a.heroY - 20 * a.sc);
  }

  function drawSkyAndWorld(ctx, wObj, t, a) {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, wObj.skyTop);
    grad.addColorStop(0.65, wObj.skyBot);
    grad.addColorStop(1, '#06080f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const ng = ctx.createRadialGradient(a.portalX, a.portalY, a.portalR * 0.1, a.portalX, a.portalY, Math.max(W, H) * 0.62);
    ng.addColorStop(0, hexToRgba(wObj.portalA, 0.34));
    ng.addColorStop(0.35, hexToRgba(wObj.portalB, 0.14));
    ng.addColorStop(1, 'transparent');
    ctx.fillStyle = ng;
    ctx.fillRect(0, 0, W, H);

    for (const s of stars) {
      const alpha = 0.25 + 0.7 * (0.5 + 0.5 * Math.sin(t * s.sp + s.tw));
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.beginPath();
      ctx.arc(s.x * W + (state.pointerX - 0.5) * -12, s.y * H, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.translate((state.pointerX - 0.5) * -22, 0);
    ctx.fillStyle = 'rgba(7, 10, 18, 0.72)';
    ctx.beginPath();
    ctx.moveTo(-60, H);
    ctx.lineTo(-60, H * 0.62);
    ctx.lineTo(W * 0.16, H * 0.44);
    ctx.lineTo(W * 0.31, H * 0.58);
    ctx.lineTo(W * 0.49, H * 0.49);
    ctx.lineTo(W * 0.68, H * 0.57);
    ctx.lineTo(W * 0.85, H * 0.38);
    ctx.lineTo(W + 60, H * 0.56);
    ctx.lineTo(W + 60, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const fg = ctx.createRadialGradient(W * 0.52, H * 0.78, 20, W * 0.52, H * 0.78, W * 0.46);
    fg.addColorStop(0, '#1b2236');
    fg.addColorStop(0.65, '#0d111e');
    fg.addColorStop(1, '#04060b');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.ellipse(W * 0.52, H * 0.80, W * 0.44, H * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(wObj.portalA, 0.28);
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = wObj.mist;
    ctx.fillRect(0, H * 0.62, W, H * 0.38);
  }

  function drawPortalAndBoss(ctx, wObj, t, a) {
    const px = a.portalX + (state.pointerX - 0.5) * 14;
    const py = a.portalY + (state.pointerY - 0.5) * 10;
    const R = a.portalR * (state.overdrive ? 1.07 : 1);
    const spinMul = state.overdrive ? 2.4 : 1;

    ctx.save();
    ctx.translate(px, py);

    const vg = ctx.createRadialGradient(0, 0, R * 0.08, 0, 0, R * 1.15);
    vg.addColorStop(0, hexToRgba(wObj.portalB, 0.55));
    vg.addColorStop(0.45, hexToRgba(wObj.portalA, 0.35));
    vg.addColorStop(0.75, hexToRgba(wObj.portalA, 0.08));
    vg.addColorStop(1, 'transparent');
    ctx.fillStyle = vg;
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.rotate(t * 0.35 * spinMul);
    ctx.strokeStyle = hexToRgba(wObj.portalA, 0.72);
    ctx.lineWidth = 2.6;
    ctx.setLineDash([16, 10]);
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.save();
    ctx.rotate(-t * 0.52 * spinMul);
    ctx.strokeStyle = hexToRgba(wObj.portalB, 0.68);
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3;
      const x = Math.cos(ang) * R * 0.86;
      const y = Math.sin(ang) * R * 0.86;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    const bossBob = Math.sin(t * 1.9) * 5;
    ctx.save();
    ctx.translate(0, R * 0.1 + bossBob);
    ctx.fillStyle = state.bossFlash > 0 ? '#ffe5b0' : 'rgba(8, 10, 20, 0.86)';
    ctx.beginPath();
    ctx.arc(0, -R * 0.28, R * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-R * 0.44, R * 0.42);
    ctx.quadraticCurveTo(-R * 0.38, -R * 0.08, 0, -R * 0.12);
    ctx.quadraticCurveTo(R * 0.38, -R * 0.08, R * 0.44, R * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-R * 0.22, -R * 0.40); ctx.lineTo(-R * 0.28, -R * 0.72); ctx.lineTo(-R * 0.10, -R * 0.48);
    ctx.lineTo(0, -R * 0.78); ctx.lineTo(R * 0.10, -R * 0.48);
    ctx.lineTo(R * 0.28, -R * 0.72); ctx.lineTo(R * 0.22, -R * 0.40);
    ctx.closePath();
    ctx.fill();

    const eyeCol = state.bossFlash > 0 ? '#ffffff' : '#ff4d6d';
    ctx.fillStyle = eyeCol; ctx.shadowColor = eyeCol; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.ellipse(-R * 0.09, -R * 0.29, R * 0.048, R * 0.022, 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(R * 0.09, -R * 0.29, R * 0.048, R * 0.022, -0.22, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  /* ── Daily Treasure Chest (Once Per Calendar Day + Live Countdown) ───────── */
  function drawTreasureChest(ctx, t, a) {
    const claimed = isChestClaimedToday();
    const bob = claimed ? 0 : Math.sin(t * 2.8) * 3;
    const bounce = bob - state.chestBounce * 10;
    const wobbleX = state.chestShake > 0 ? Math.sin(state.chestShake * 28) * 6 * state.chestShake : 0;
    const sc = a.sc * (1 + state.chestBounce * 0.14);

    ctx.save();
    ctx.translate(a.chestX + wobbleX, a.chestY + bounce);
    ctx.scale(sc, sc);

    // Pedestal glow (bright golden pulse when ready, subtle muted when already claimed)
    const gg = ctx.createRadialGradient(0, 14, 4, 0, 14, 50);
    if (!claimed) {
      const pulse = 0.40 + 0.18 * Math.sin(t * 4);
      gg.addColorStop(0, `rgba(245, 185, 66, ${pulse})`);
    } else {
      gg.addColorStop(0, 'rgba(66, 232, 220, 0.18)');
    }
    gg.addColorStop(1, 'transparent');
    ctx.fillStyle = gg;
    ctx.beginPath(); ctx.ellipse(0, 18, 50, 16, 0, 0, Math.PI * 2); ctx.fill();

    // Base box
    const baseGrad = ctx.createLinearGradient(0, -4, 0, 28);
    if (!claimed) {
      baseGrad.addColorStop(0, '#78401a');
      baseGrad.addColorStop(1, '#3d1e09');
    } else {
      baseGrad.addColorStop(0, '#3e2d24');
      baseGrad.addColorStop(1, '#201815');
    }
    ctx.fillStyle = baseGrad;
    ctx.strokeStyle = claimed ? '#7d6e56' : '#f5b942';
    ctx.lineWidth = 2.6;
    rr(ctx, -28, -4, 56, 32, 6); ctx.fill(); ctx.stroke();

    // Straps & rivets
    ctx.fillStyle = claimed ? '#8f7e60' : '#e4ab38';
    ctx.fillRect(-20, -4, 6, 32);
    ctx.fillRect(14, -4, 6, 32);
    ctx.fillStyle = claimed ? '#574c3b' : '#fff0a6';
    [[-17, 2], [17, 2], [-17, 22], [17, 22]].forEach(([rx, ry]) => {
      ctx.beginPath(); ctx.arc(rx, ry, 1.4, 0, Math.PI * 2); ctx.fill();
    });

    // Inner glow while popping open on claim
    if (state.chestOpen > 0) {
      ctx.fillStyle = '#fff3a1';
      ctx.shadowColor = '#f5b942'; ctx.shadowBlur = 22;
      ctx.fillRect(-24, -10, 48, 9);
      ctx.shadowBlur = 0;
    }

    // Lid
    ctx.save();
    ctx.translate(0, -4);
    ctx.rotate(-state.chestOpen * 0.52);
    const lidGrad = ctx.createLinearGradient(0, -18, 0, 0);
    if (!claimed) {
      lidGrad.addColorStop(0, '#965122');
      lidGrad.addColorStop(1, '#5d3113');
    } else {
      lidGrad.addColorStop(0, '#4d3a2f');
      lidGrad.addColorStop(1, '#2b201a');
    }
    ctx.fillStyle = lidGrad;
    ctx.strokeStyle = claimed ? '#7d6e56' : '#f5b942';
    ctx.lineWidth = 2.6;
    rr(ctx, -30, -18, 60, 18, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = claimed ? '#8f7e60' : '#e4ab38';
    ctx.fillRect(-20, -18, 6, 18);
    ctx.fillRect(14, -18, 6, 18);
    ctx.fillStyle = claimed ? '#b8a88d' : '#ffe073';
    rr(ctx, -6, -6, 12, 12, 3); ctx.fill();
    ctx.fillStyle = '#1b1106';
    ctx.beginPath(); ctx.arc(0, -1, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Floating status badge above chest or countdown timer below
    if (!claimed) {
      const label = UI_TEXT[state.lang].chestReady;
      const by = -34 + Math.sin(t * 4.5) * 3;
      ctx.font = '800 9.5px "Noto Sans Armenian", sans-serif';
      const tw = ctx.measureText(label).width;
      const pw = Math.max(46, tw + 14);
      ctx.fillStyle = 'rgba(24, 15, 4, 0.9)';
      ctx.strokeStyle = '#ffda70';
      ctx.lineWidth = 1.4;
      rr(ctx, -pw / 2, by - 9, pw, 17, 999); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe588';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, by);
    } else {
      // Checkmark circle on top-right
      ctx.fillStyle = '#2dc4b6';
      ctx.strokeStyle = '#061518';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(24, -18, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#041214';
      ctx.font = '900 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✓', 24, -17.5);

      // Countdown timer pill beneath the chest
      const timerTxt = getTimeUntilTomorrow();
      ctx.font = '800 9.5px "Noto Sans Armenian", monospace';
      const pw = 66;
      ctx.fillStyle = 'rgba(8, 12, 22, 0.88)';
      ctx.strokeStyle = 'rgba(66, 232, 220, 0.45)';
      ctx.lineWidth = 1.2;
      rr(ctx, -pw / 2, 33, pw, 17, 999); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#aefaf4';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(timerTxt, 0, 41.5);
    }

    ctx.restore();
  }

  function drawUltimateFX(ctx, t, a) {
    if (state.ultTimer <= 0) return;
    const p = 1 - state.ultTimer / 0.85;
    const hero = heroById(state.ultHeroId);

    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - p);

    ctx.strokeStyle = hero.accent;
    ctx.lineWidth = 10 * (1 - p) + 2;
    ctx.beginPath();
    ctx.arc(a.heroX, a.heroY - 24 * a.sc, p * Math.max(W, H) * 0.52, 0, Math.PI * 2);
    ctx.stroke();

    if (state.ultHeroId === 'hunter') {
      ctx.strokeStyle = '#c4fffb';
      ctx.shadowColor = '#42e8dc'; ctx.shadowBlur = 24;
      for (let i = 0; i < 6; i++) {
        const yOff = (i - 2.5) * 48;
        ctx.lineWidth = 8 * (1 - p);
        ctx.beginPath();
        ctx.moveTo(W * 0.16, a.heroY - 120 + yOff);
        ctx.lineTo(W * 0.84, a.heroY + 20 + yOff - 100);
        ctx.stroke();
      }
    } else if (state.ultHeroId === 'pyro') {
      const pg = ctx.createLinearGradient(a.heroX - 90, 0, a.heroX + 90, 0);
      pg.addColorStop(0, 'transparent');
      pg.addColorStop(0.5, 'rgba(255, 198, 72, 0.85)');
      pg.addColorStop(1, 'transparent');
      ctx.fillStyle = pg;
      ctx.fillRect(a.heroX - 95, 0, 190, H);
    } else if (state.ultHeroId === 'frost') {
      ctx.fillStyle = '#dff8ff';
      for (let i = 0; i < 12; i++) {
        const ang = (i * Math.PI) / 6;
        const dist = 60 + p * 360;
        ctx.save();
        ctx.translate(a.heroX + Math.cos(ang) * dist, a.heroY - 30 * a.sc + Math.sin(ang) * dist * 0.65);
        ctx.rotate(ang);
        ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(-10, 7); ctx.lineTo(-10, -7); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    } else {
      ctx.strokeStyle = '#fff39e';
      ctx.shadowColor = '#f5b942'; ctx.shadowBlur = 24;
      ctx.lineWidth = 5 * (1 - p) + 1.5;
      for (let b = -1; b <= 1; b++) {
        let bx = a.heroX + b * 140;
        let by = 0;
        ctx.beginPath(); ctx.moveTo(bx, by);
        for (let s = 1; s <= 7; s++) {
          bx += (Math.random() - 0.5) * 44;
          by = (H * 0.78 * s) / 7;
          ctx.lineTo(bx, by);
        }
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function renderFrame(now) {
    if (!state.running) return;
    const rawDt = state.lastTime ? (now - state.lastTime) / 1000 : 0.016;
    state.lastTime = now;
    const dt = clamp(rawDt, 0.001, 0.05);
    state.elapsed += dt;
    const t = state.elapsed;

    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) {
        state.combo = 0;
        state.overdrive = false;
        updateComboUI();
      }
    }
    state.shake = Math.max(0, state.shake - dt * 28);
    state.ultFlash = Math.max(0, state.ultFlash - dt * 2.5);
    state.ultTimer = Math.max(0, state.ultTimer - dt);
    state.bossFlash = Math.max(0, state.bossFlash - dt * 4);
    state.chestOpen = Math.max(0, state.chestOpen - dt * 1.15);
    state.chestBounce = Math.max(0, state.chestBounce - dt * 3.8);
    state.chestShake = Math.max(0, state.chestShake - dt * 3.2);
    state.wipeProgress = Math.min(1, state.wipeProgress + dt * 2.4);

    if (orbs.length < 3 && Math.random() < dt * 0.55) {
      orbs.push({
        x: W * (0.24 + Math.random() * 0.52),
        y: H * (0.22 + Math.random() * 0.36),
        r: 12 + Math.random() * 5,
        phase: Math.random() * Math.PI * 2,
        life: 7.5,
        color: Math.random() > 0.5 ? '#42e8dc' : '#f5b942'
      });
    }

    const a = getAnchors();
    const wObj = worldById(state.worldId);
    const hero = heroById(state.heroId);

    mainCtx.save();
    if (state.shake > 0.1) {
      mainCtx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    }

    drawSkyAndWorld(mainCtx, wObj, t, a);

    if (state.prevWorld && state.wipeProgress < 1) {
      const prev = worldById(state.prevWorld);
      const maxR = Math.hypot(W, H);
      mainCtx.save();
      mainCtx.strokeStyle = hexToRgba(wObj.portalA, (1 - state.wipeProgress) * 0.85);
      mainCtx.lineWidth = 12;
      mainCtx.beginPath();
      mainCtx.arc(a.portalX, a.portalY, maxR * state.wipeProgress, 0, Math.PI * 2);
      mainCtx.stroke();
      mainCtx.globalAlpha = 0.25 * (1 - state.wipeProgress);
      mainCtx.fillStyle = prev.skyBot;
      mainCtx.fillRect(0, 0, W, H);
      mainCtx.restore();
    }

    if (state.overdrive) {
      const og = mainCtx.createRadialGradient(W * 0.5, H * 0.5, W * 0.22, W * 0.5, H * 0.5, W * 0.6);
      og.addColorStop(0, 'transparent');
      og.addColorStop(1, `rgba(255, 110, 66, ${0.22 + 0.08 * Math.sin(t * 10)})`);
      mainCtx.fillStyle = og;
      mainCtx.fillRect(0, 0, W, H);
    }

    drawPortalAndBoss(mainCtx, wObj, t, a);

    for (const em of ambients) {
      em.x += em.vx * dt;
      em.y += em.vy * dt;
      if (em.y < -0.05) { em.y = 1.04; em.x = Math.random(); }
      if (em.x < -0.05) em.x = 1.05;
      if (em.x > 1.05) em.x = -0.05;
      mainCtx.fillStyle = hexToRgba(Math.sin(em.p + t) > 0 ? wObj.portalA : hero.accent, 0.55);
      mainCtx.beginPath();
      mainCtx.arc(em.x * W, em.y * H, em.r, 0, Math.PI * 2);
      mainCtx.fill();
    }

    mainCtx.save();
    mainCtx.translate(a.heroX, a.heroY);
    drawHeroCharacter(mainCtx, hero.id, t, a.sc * 1.18, false);
    mainCtx.restore();

    drawTreasureChest(mainCtx, t, a);

    for (let i = orbs.length - 1; i >= 0; i--) {
      const o = orbs[i];
      o.life -= dt;
      const oy = o.y + Math.sin(t * 2.4 + o.phase) * 9;
      if (o.life <= 0) { orbs.splice(i, 1); continue; }
      mainCtx.save();
      const og = mainCtx.createRadialGradient(o.x, oy, 2, o.x, oy, o.r * 2);
      og.addColorStop(0, '#fff');
      og.addColorStop(0.4, o.color);
      og.addColorStop(1, 'transparent');
      mainCtx.fillStyle = og;
      mainCtx.beginPath(); mainCtx.arc(o.x, oy, o.r * 2, 0, Math.PI * 2); mainCtx.fill();
      mainCtx.restore();
    }

    const floorY = H * 0.79;
    for (let i = coins.length - 1; i >= 0; i--) {
      const c = coins[i];
      c.life -= dt;
      if (c.life <= 0) { coins.splice(i, 1); continue; }
      c.vy += 680 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.spin += dt * 10;
      if (c.y > floorY) {
        c.y = floorY;
        c.vy *= -0.52;
        c.vx *= 0.82;
      }
      mainCtx.save();
      mainCtx.globalAlpha = clamp(c.life, 0, 1);
      mainCtx.translate(c.x, c.y);
      mainCtx.scale(Math.abs(Math.cos(c.spin)) * 0.85 + 0.15, 1);
      mainCtx.fillStyle = '#f8cb53';
      mainCtx.strokeStyle = '#fff3b8';
      mainCtx.lineWidth = 1.4;
      mainCtx.beginPath(); mainCtx.arc(0, 0, c.r, 0, Math.PI * 2); mainCtx.fill(); mainCtx.stroke();
      mainCtx.restore();
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.vy += p.grav * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      mainCtx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      mainCtx.fillStyle = p.color;
      mainCtx.beginPath(); mainCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2); mainCtx.fill();
    }
    mainCtx.globalAlpha = 1;

    drawUltimateFX(mainCtx, t, a);

    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const f = floatTexts[i];
      f.life -= dt;
      if (f.life <= 0) { floatTexts.splice(i, 1); continue; }
      f.y -= dt * 42;
      mainCtx.save();
      mainCtx.globalAlpha = clamp(f.life / f.maxLife, 0, 1);
      mainCtx.font = '800 17px "Noto Sans Armenian", sans-serif';
      mainCtx.textAlign = 'center';
      mainCtx.fillStyle = '#000';
      mainCtx.fillText(f.text, f.x + 1.5, f.y + 1.5);
      mainCtx.fillStyle = f.color;
      mainCtx.fillText(f.text, f.x, f.y);
      mainCtx.restore();
    }

    if (state.ultFlash > 0) {
      mainCtx.fillStyle = hexToRgba(heroById(state.ultHeroId).accent, state.ultFlash * 0.22);
      mainCtx.fillRect(0, 0, W, H);
    }

    mainCtx.restore();

    heroCanvases.forEach((canvas, id) => {
      const cx = canvas.getContext('2d');
      if (!cx) return;
      const cw = canvas.width;
      const ch = canvas.height;
      cx.clearRect(0, 0, cw, ch);
      const hObj = heroById(id);
      const bg = cx.createLinearGradient(0, 0, cw, ch);
      bg.addColorStop(0, hexToRgba(hObj.accent, 0.28));
      bg.addColorStop(1, '#090d16');
      cx.fillStyle = bg;
      cx.fillRect(0, 0, cw, ch);
      cx.save();
      cx.translate(cw * 0.52, ch * 0.86);
      drawHeroCharacter(cx, id, t, (ch / 105) * (id === state.heroId ? 1.05 : 0.96), true);
      cx.restore();
    });

    worldCanvases.forEach((canvas, id) => {
      const cx = canvas.getContext('2d');
      if (!cx) return;
      drawWorldThumb(cx, worldById(id), canvas.width, canvas.height, t);
    });

    state.rafId = requestAnimationFrame(renderFrame);
  }

  /* ── Layout & Resize ─────────────────────────────────────────────────────── */
  function handleResize(stage) {
    if (!mainCanvas) return;
    const rect = mainCanvas.parentElement?.getBoundingClientRect() || { width: window.innerWidth, height: window.innerHeight };
    W = Math.max(320, rect.width || window.innerWidth);
    H = Math.max(240, rect.height || window.innerHeight);
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    mainCanvas.width = Math.round(W * DPR);
    mainCanvas.height = Math.round(H * DPR);
    mainCtx.setTransform(DPR, 0, 0, DPR, 0, 0);

    if (stage) {
      const scale = clamp(Math.min(W / 1120, H / 620), 0.45, 1.25);
      stage.style.setProperty('--nw-scale', scale.toFixed(4));
      stage.classList.toggle('nw-compact', H <= 500);
    }
  }

  /* ── Floating Inventory Button Detector & Dock Sync ──────────────────────── */
  let refs = {};
  let invScanQueued = false;

  function findInventoryButton() {
    const byId = document.getElementById('v10InventoryBtn');
    if (byId) return byId;
    const bySel = document.querySelector('#inventoryBtn, [data-open="inventory"], .v10-inventory-btn');
    if (bySel) return bySel;
    const candidates = document.querySelectorAll('button, [role="button"], a');
    const excluded = new Set(['btnPlay', 'btnOpenShop', 'btnGameOverShop', 'btnPause', 'btnMute', 'btnFullscreen', 'btnResume', 'btnRestartPause', 'btnQuitMenu', 'btnCloseShop', 'btnCloseShopBottom', 'btnPlayAgain', 'btnReviveAd']);
    for (const el of candidates) {
      if (excluded.has(el.id)) continue;
      if (refs.stage && refs.stage.contains(el)) continue;
      if (refs.drawer && refs.drawer.contains(el)) continue;
      const txt = (el.textContent || '').trim();
      if (txt.length > 0 && txt.length < 60 && /ԱՐԺԵՔԱՎՈՐ\s*ԻՐԵՐ|VALUABLE\s*ITEMS|INVENTORY/i.test(txt)) {
        return el;
      }
    }
    return null;
  }

  function syncInventoryButton() {
    const btn = findInventoryButton();
    const gearBtn = refs.dockBtns && refs.dockBtns.gear;
    const badge = gearBtn ? gearBtn.querySelector('.nw-btn-badge') : null;
    if (!btn) {
      if (badge) badge.hidden = true;
      return;
    }
    if (!btn.classList.contains('nw-moved-inv-btn')) {
      btn.classList.add('nw-moved-inv-btn', 'nw-hidden');
    }
    if (badge) {
      const m = (btn.textContent || '').match(/\((\d+)\)/);
      const countText = m ? m[1] : '';
      if (badge.textContent !== countText) badge.textContent = countText;
      badge.hidden = !countText;
    }
  }

  function scheduleInventorySync() {
    if (invScanQueued) return;
    invScanQueued = true;
    requestAnimationFrame(() => {
      invScanQueued = false;
      syncInventoryButton();
    });
  }

  /* ── DOM Sync Helpers ────────────────────────────────────────────────────── */
  function updateComboUI() {
    if (!refs.comboPill) return;
    const t = UI_TEXT[state.lang];
    refs.comboPill.classList.toggle('show', state.combo >= 2);
    refs.comboPill.classList.toggle('overdrive', state.overdrive);
    refs.comboPill.textContent = state.overdrive
      ? `🔥 ${t.overdrive} x${state.combo}`
      : `⚡ ${t.combo} x${state.combo}`;
  }

  function syncGoldAndBest() {
    const srcGold = document.getElementById('menuGold');
    const srcBest = document.getElementById('menuBestTime');
    if (refs.goldVal && srcGold) {
      const num = parseInt((srcGold.textContent || '0').replace(/[^\d]/g, ''), 10) || 0;
      refs.goldVal.textContent = String(num);
    }
    if (refs.bestVal && srcBest) {
      refs.bestVal.textContent = (srcBest.textContent || '00:00').trim();
    }
  }

  function syncLockedStates() {
    document.querySelectorAll('.nw-world-card').forEach(card => {
      const id = card.dataset.worldId;
      const real = document.querySelector(`#v12Worlds [data-v12-world="${id}"]`);
      const authoritative = window.NIGHTWARD_V12?.isWorldUnlocked;
      const isLocked = typeof authoritative === 'function'
        ? !authoritative(id)
        : (real ? real.classList.contains('locked') : false);
      const isActive = id === state.worldId;
      card.classList.toggle('locked', isLocked);
      card.classList.toggle('on', isActive);
      const badge = card.querySelector('.nw-world-lock');
      if (badge) badge.textContent = isLocked ? '🔒' : isActive ? '✓' : '';
      card.setAttribute('aria-pressed', String(isActive));
      card.setAttribute('aria-disabled', String(isLocked));
    });
  }

  window.addEventListener('nightward:progress-updated', syncLockedStates);
  window.addEventListener('nightward:world-selected', event => {
    const id = event.detail?.id;
    if (!WORLDS.some(world => world.id === id)) return;
    state.worldId = id;
    syncLockedStates();
  });

  function applyLang(lang) {
    state.lang = lang === 'en' ? 'en' : 'hy';
    lsSet('nw_lang', state.lang);
    const t = UI_TEXT[state.lang];

    const realLangBtn = document.querySelector(`#menuScreen .lang-btn[data-lang="${state.lang}"]`);
    if (realLangBtn) realLangBtn.click();

    refs.langBtns.forEach(b => b.classList.toggle('on', b.dataset.nwLang === state.lang));
    refs.eyebrow.textContent = t.eyebrow;
    refs.title.textContent = t.title;
    refs.heroesLabel.textContent = t.heroesCol;
    refs.worldsLabel.textContent = t.worldsCol;
    refs.ultLabel.textContent = t.ultLabel;
    refs.hint.textContent = t.hint;
    refs.bestPill.title = t.bestTitle;

    refs.heroCards.forEach(card => {
      const h = heroById(card.dataset.heroId);
      card.querySelector('.nw-hero-name').textContent = h[state.lang].name;
      card.querySelector('.nw-hero-role').textContent = h[state.lang].role;
    });
    refs.worldCards.forEach(card => {
      const w = worldById(card.dataset.worldId);
      card.querySelector('.nw-world-name').textContent = w[state.lang].name;
      card.querySelector('.nw-world-sub').textContent = w[state.lang].sub;
    });

    const dockMap = {
      play: [t.play, t.playSub],
      shop: [t.shop, t.shopSub],
      skills: [t.skills, t.skillsSub],
      gear: [t.gear, t.gearSub],
      progress: [t.progress, t.progressSub],
      badges: [t.badges, t.badgesSub],
      worlds: [t.worldsBtn, t.worldsBtnSub]
    };
    Object.keys(dockMap).forEach(k => {
      const btn = refs.dockBtns[k];
      if (!btn) return;
      btn.querySelector('b').textContent = dockMap[k][0];
      btn.querySelector('small').textContent = dockMap[k][1];
    });
    updateComboUI();
    scheduleInventorySync();
  }

  function syncHeroLocks() {
    refs.heroCards.forEach(card => {
      const info = window.NWHeroes?.info(card.dataset.heroId);
      const locked = !!info && !info.unlocked;
      card.classList.toggle('locked', locked);
      const lock = card.querySelector('.nw-hero-lock');
      lock.hidden = !locked;
      lock.textContent = locked ? `🔒 ${info.cost}●` : '';
    });
  }

  function selectHero(id) {
    if (!HEROES.some(h => h.id === id)) return;
    if (window.NWHeroes && !window.NWHeroes.select(id)) {
      const a = getAnchors();
      spawnFloat(a.heroX, a.heroY - 90 * a.sc, `🔒 ${window.NWHeroes.info(id).cost}●`, '#f5b942');
      sfx.locked();
      return;
    }
    state.heroId = id;
    lsSet('nw_hero_id', id);
    const h = heroById(id);
    if (refs.stage) {
      refs.stage.style.setProperty('--nw-accent', h.accent);
      refs.stage.style.setProperty('--nw-accent-2', h.accent2);
    }
    refs.heroCards.forEach(c => {
      const on = c.dataset.heroId === id;
      c.classList.toggle('on', on);
      const badge = c.querySelector('.nw-hero-badge');
      if (badge) badge.hidden = !on;
    });

    syncHeroLocks();
    syncGoldAndBest();

    const a = getAnchors();
    spawnBurst(a.heroX, a.heroY - 24 * a.sc, h.accent, 18, 220);
    sfx.select();
  }

  function selectWorld(id) {
    if (!WORLDS.some(w => w.id === id)) return;
    const real = document.querySelector(`#v12Worlds [data-v12-world="${id}"]`);
    const authoritative = window.NIGHTWARD_V12?.isWorldUnlocked;
    const unlocked = typeof authoritative === 'function'
      ? authoritative(id)
      : !(real && real.classList.contains('locked'));
    if (!unlocked) {
      openDrawer('worlds');
      return;
    }
    if (state.worldId === id) return;

    const previousWorld = state.worldId;
    const changed = typeof window.setNightwardMap === 'function'
      ? window.setNightwardMap(id)
      : (lsSet('nightward_selected_map', id), lsSet('nw_world_id', id), true);
    if (!changed) return;

    state.prevWorld = previousWorld;
    state.worldId = id;
    state.wipeProgress = 0;
    window.NIGHTWARD_V12?.refreshWorlds?.();
    syncLockedStates();

    const w = worldById(id);
    const a = getAnchors();
    spawnBurst(a.portalX, a.portalY, w.portalA, 22, 260);
    sfx.world();
  }


  /* ── Drawer Management (Preserves Live Game Panels) ──────────────────────── */
  let mountedNode = null;
  let mountedOrigin = null;
  let mountedNext = null;

  function closeDrawer() {
    if (mountedNode && mountedOrigin) {
      if (mountedNext && mountedNext.parentNode === mountedOrigin) {
        mountedOrigin.insertBefore(mountedNode, mountedNext);
      } else {
        mountedOrigin.appendChild(mountedNode);
      }
      mountedNode = null;
      mountedOrigin = null;
      mountedNext = null;
    }
    refs.drawer.hidden = true;
    refs.drawerBody.innerHTML = '';
  }

  function mountIntoDrawer(el) {
    mountedOrigin = el.parentNode;
    mountedNext = el.nextSibling;
    mountedNode = el;
    refs.drawerBody.innerHTML = '';
    refs.drawerBody.appendChild(el);
    if (el.id === 'v13Panel') {
      const ach = el.querySelector('.v13-ach-list');
      if (ach) ach.hidden = false;
    }
  }

  function showFallbackCard(titleText) {
    const t = UI_TEXT[state.lang];
    refs.drawerBody.innerHTML = '';
    const card = document.createElement('div');
    card.className = 'nw-info-card';
    const h = document.createElement('h4');
    h.textContent = titleText;
    const p = document.createElement('p');
    p.textContent = t.emptyDrawer;
    const row = document.createElement('div');
    row.className = 'nw-action-row';
    const b1 = document.createElement('button');
    b1.className = 'nw-drawer-btn';
    b1.textContent = t.openShopNow;
    b1.onclick = () => { closeDrawer(); document.getElementById('btnOpenShop')?.click(); };
    const b2 = document.createElement('button');
    b2.className = 'nw-drawer-btn ghost';
    b2.textContent = t.startNow;
    b2.onclick = () => { closeDrawer(); document.getElementById('btnPlay')?.click(); };
    row.append(b1, b2);
    card.append(h, p, row);
    refs.drawerBody.appendChild(card);
  }

  function openDrawer(kind) {
    closeDrawer();
    const t = UI_TEXT[state.lang];
    const titles = {
      skills: t.skills,
      gear: t.gear,
      progress: t.progress,
      badges: t.badges,
      worlds: t.worldsCol
    };
    refs.drawerTitle.textContent = titles[kind] || t.worldsCol;

    let target = null;
    if (kind === 'worlds') {
      target = document.getElementById('v12Panel');
    } else if (kind === 'progress') {
      target = document.getElementById('proProgressPanel');
    } else if (kind === 'badges') {
      target = document.getElementById('v13Panel');
    } else if (kind === 'skills') {
      const btn = document.querySelector('#v11SkillBtn, #skillTreeBtn, #btnSkills, [data-open="skills"]');
      if (btn) { btn.click(); return; }
      target = document.querySelector('#skillTreePanel, #v11Panel');
    } else if (kind === 'gear') {
      const btn = findInventoryButton();
      if (btn) { btn.click(); return; }
      target = document.querySelector('#inventoryPanel, #v10Panel');
    }

    if (target) {
      mountIntoDrawer(target);
    } else {
      showFallbackCard(titles[kind] || '');
    }
    refs.drawer.hidden = false;
    sfx.select();
  }

  /* ── Canvas Hit-Testing (Orbs, Daily Chest, Hero, Portal) ────────────────── */
  function onCanvasPointerMove(e) {
    if (!mainCanvas) return;
    const rect = mainCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    state.pointerX = clamp(x / rect.width, 0, 1);
    state.pointerY = clamp(y / rect.height, 0, 1);

    if (Math.random() < 0.45) {
      particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 40,
        vy: -20 - Math.random() * 35,
        r: 1.5 + Math.random() * 2.2,
        life: 0.32,
        maxLife: 0.32,
        color: heroById(state.heroId).accent,
        grav: 0
      });
    }
  }

  function onCanvasPointerDown(e) {
    const rect = mainCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const a = getAnchors();
    const t = UI_TEXT[state.lang];

    // 1. Drifting Combo Orbs (visual combo only — no infinite gold)
    for (let i = orbs.length - 1; i >= 0; i--) {
      const o = orbs[i];
      const oy = o.y + Math.sin(state.elapsed * 2.4 + o.phase) * 9;
      if (Math.hypot(x - o.x, y - oy) <= o.r + 22) {
        orbs.splice(i, 1);
        spawnBurst(x, oy, o.color, 20, 260);
        spawnFloat(x, oy - 12, t.bonusOrb, o.color);
        sfx.orb();
        registerCombo(x, oy);
        return;
      }
    }

    // 2. Daily Treasure Chest (STRICTLY ONCE PER LOCAL CALENDAR DAY)
    if (Math.hypot(x - a.chestX, y - a.chestY) <= 56 * a.sc) {
      if (isChestClaimedToday()) {
        state.chestShake = 1;
        sfx.locked();
        spawnFloat(a.chestX, a.chestY - 40 * a.sc, `${t.chestLocked} • ${getTimeUntilTomorrow()}`, '#aefaf4');
        return;
      }
      lsSet(CHEST_DATE_KEY, getTodayKey());
      window.NWHeroes.addGold(CHEST_DAILY_REWARD);
      syncGoldAndBest();
      window.dispatchEvent(new CustomEvent('nw:dailyChest', { detail: { gold: CHEST_DAILY_REWARD, date: getTodayKey() } }));

      state.chestOpen = 1;
      state.chestBounce = 1;
      spawnCoins(a.chestX, a.chestY - 10, 16);
      spawnBurst(a.chestX, a.chestY - 8, '#ffe278', 22, 270);
      spawnFloat(a.chestX, a.chestY - 42 * a.sc, t.chestBurst, '#ffe278');
      sfx.coin();
      registerCombo(a.chestX, a.chestY);
      return;
    }

    // 3. Active Hero (triggers full Ultimate!)
    if (Math.hypot(x - a.heroX, y - (a.heroY - 12 * a.sc)) <= 68 * a.sc) {
      triggerUltimate();
      return;
    }

    // 4. Astral Rift Portal / Warden King
    if (Math.hypot(x - a.portalX, y - a.portalY) <= a.portalR * 0.92) {
      state.bossFlash = 1;
      state.shake = Math.max(state.shake, 7);
      const w = worldById(state.worldId);
      spawnBurst(x, y, w.portalB, 22, 290);
      spawnFloat(x, y - 16, t.bossHit, '#ff6e89');
      sfx.boss();
      registerCombo(x, y);
      return;
    }

    spawnBurst(x, y, heroById(state.heroId).accent, 10, 160);
  }

  /* ── Build UI & Mount ────────────────────────────────────────────────────── */
  function buildMenu() {
    const menuScreen = document.getElementById('menuScreen');
    if (!menuScreen) return;
    const host = menuScreen.querySelector('.glass-panel');
    if (!host) return;
    host.classList.add('nw-host');

    mainCanvas = document.getElementById('nwMenuBg');
    if (!mainCanvas) {
      mainCanvas = document.createElement('canvas');
      mainCanvas.id = 'nwMenuBg';
      menuScreen.insertBefore(mainCanvas, menuScreen.firstChild);
    }
    mainCtx = mainCanvas.getContext('2d');

    const stage = document.createElement('div');
    stage.className = 'nw-stage';

    const topbar = document.createElement('div');
    topbar.className = 'nw-topbar';

    const leftTop = document.createElement('div');
    leftTop.className = 'nw-top-group';
    const goldPill = document.createElement('div');
    goldPill.className = 'nw-pill';
    goldPill.innerHTML = '<span class="nw-coin-dot"></span><span data-nw-gold>0</span>';
    const bestPill = document.createElement('div');
    bestPill.className = 'nw-pill cyan';
    bestPill.innerHTML = '<span>🏆</span><span data-nw-best>00:00</span>';
    const comboPill = document.createElement('div');
    comboPill.className = 'nw-combo-pill';
    leftTop.append(goldPill, bestPill, comboPill);

    const rightTop = document.createElement('div');
    rightTop.className = 'nw-top-group';
    const langWrap = document.createElement('div');
    langWrap.className = 'nw-lang';
    ['hy', 'en'].forEach(code => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.nwLang = code;
      b.textContent = code.toUpperCase();
      b.onclick = () => applyLang(code);
      langWrap.appendChild(b);
    });
    const muteBtn = document.createElement('button');
    muteBtn.type = 'button';
    muteBtn.className = 'nw-icon-btn';
    muteBtn.title = 'Audio';
    muteBtn.textContent = '🔊';
    muteBtn.onclick = () => {
      state.muted = !state.muted;
      muteBtn.textContent = state.muted ? '🔇' : '🔊';
      const origMute = document.getElementById('btnMute');
      if (origMute) origMute.click();
    };
    const fsBtn = document.createElement('button');
    fsBtn.type = 'button';
    fsBtn.className = 'nw-icon-btn';
    fsBtn.title = 'Fullscreen';
    fsBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
    </svg>`;
    fsBtn.onclick = () => {
      const origFs = document.getElementById('btnFullscreen');
      if (origFs) {
        origFs.click();
      } else if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => { });
      } else {
        document.exitFullscreen?.().catch(() => { });
      }
      sfx.select();
    };

    rightTop.append(langWrap, fsBtn, muteBtn);
    topbar.append(leftTop, rightTop);

    const titleWrap = document.createElement('div');
    titleWrap.className = 'nw-title-wrap';
    const eyebrow = document.createElement('div');
    eyebrow.className = 'nw-eyebrow';
    const title = document.createElement('h1');
    title.className = 'nw-title';
    titleWrap.append(eyebrow, title);

    const heroesCol = document.createElement('div');
    heroesCol.className = 'nw-side-col nw-heroes-col';
    const heroesLabel = document.createElement('div');
    heroesLabel.className = 'nw-col-label';
    heroesCol.appendChild(heroesLabel);

    const heroCards = HEROES.map(h => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nw-hero-card';
      btn.dataset.heroId = h.id;
      btn.style.setProperty('--hc', h.accent);

      const hc = document.createElement('canvas');
      hc.className = 'nw-hero-canvas';
      hc.width = 144;
      hc.height = 176;
      heroCanvases.set(h.id, hc);

      const meta = document.createElement('div');
      meta.className = 'nw-hero-meta';
      const nm = document.createElement('div');
      nm.className = 'nw-hero-name';
      const rl = document.createElement('div');
      rl.className = 'nw-hero-role';
      meta.append(nm, rl);

      const badge = document.createElement('span');
      badge.className = 'nw-hero-badge';
      badge.textContent = '✓';

      const lock = document.createElement('span');
      lock.className = 'nw-hero-lock';
      lock.hidden = true;

      btn.append(hc, meta, badge, lock);
      btn.onclick = () => selectHero(h.id);
      heroesCol.appendChild(btn);
      return btn;
    });

    const worldsCol = document.createElement('div');
    worldsCol.className = 'nw-side-col nw-worlds-col';
    const worldsLabel = document.createElement('div');
    worldsLabel.className = 'nw-col-label';
    worldsCol.appendChild(worldsLabel);

    const worldCards = WORLDS.map(w => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nw-world-card';
      btn.dataset.worldId = w.id;
      btn.style.setProperty('--wc', w.accent);

      const wc = document.createElement('canvas');
      wc.className = 'nw-world-canvas';
      wc.width = 240;
      wc.height = 112;
      worldCanvases.set(w.id, wc);

      const ov = document.createElement('div');
      ov.className = 'nw-world-overlay';
      const wn = document.createElement('div');
      wn.className = 'nw-world-name';
      const ws = document.createElement('div');
      ws.className = 'nw-world-sub';
      ov.append(wn, ws);

      const lock = document.createElement('span');
      lock.className = 'nw-world-lock';

      btn.append(wc, ov, lock);
      btn.onclick = () => selectWorld(w.id);
      worldsCol.appendChild(btn);
      return btn;
    });

    const centerBar = document.createElement('div');
    centerBar.className = 'nw-center-bar';
    const ultBtn = document.createElement('button');
    ultBtn.type = 'button';
    ultBtn.className = 'nw-ult-btn';
    const ultLabel = document.createElement('span');
    ultBtn.innerHTML = '<span>⚡</span>';
    ultBtn.appendChild(ultLabel);
    ultBtn.onclick = triggerUltimate;
    const hint = document.createElement('div');
    hint.className = 'nw-hint-pill';
    centerBar.append(ultBtn, hint);

    const dock = document.createElement('div');
    dock.className = 'nw-dock';
    const dockDefs = [
      { key: 'shop', icon: '🛒', cls: '', fn: () => document.getElementById('btnOpenShop')?.click() },
      { key: 'skills', icon: '✨', cls: 'teal', fn: () => openDrawer('skills') },
      { key: 'gear', icon: '⚔️', cls: '', badge: true, fn: () => openDrawer('gear') },
      { key: 'play', icon: '▶', cls: 'play', fn: () => { sfx.select(); document.getElementById('btnPlay')?.click(); } },
      { key: 'progress', icon: '📜', cls: '', fn: () => openDrawer('progress') },
      { key: 'badges', icon: '🏆', cls: '', fn: () => openDrawer('badges') },
      { key: 'worlds', icon: '🌌', cls: 'teal', fn: () => openDrawer('worlds') }
    ];
    const dockBtns = {};
    dockDefs.forEach(d => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `nw-btn ${d.cls}`;
      b.innerHTML = `<span class="nw-btn-icon">${d.icon}</span><b></b><small></small>${d.badge ? '<span class="nw-btn-badge" hidden></span>' : ''}`;
      b.onclick = d.fn;
      dock.appendChild(b);
      dockBtns[d.key] = b;
    });

    const drawer = document.createElement('div');
    drawer.className = 'nw-drawer';
    drawer.hidden = true;
    const sheet = document.createElement('div');
    sheet.className = 'nw-sheet';
    const dHead = document.createElement('div');
    dHead.className = 'nw-head';
    const dTitle = document.createElement('span');
    const dClose = document.createElement('button');
    dClose.type = 'button';
    dClose.className = 'nw-close';
    dClose.textContent = '✕';
    dClose.onclick = closeDrawer;
    dHead.append(dTitle, dClose);
    const dBody = document.createElement('div');
    dBody.className = 'nw-body';
    sheet.append(dHead, dBody);
    drawer.appendChild(sheet);
    drawer.onclick = (e) => { if (e.target === drawer) closeDrawer(); };

    stage.append(topbar, titleWrap, heroesCol, worldsCol, centerBar, dock);
    host.append(stage, drawer);

    refs = {
      menuScreen, stage, eyebrow, title, heroesLabel, worldsLabel,
      heroCards, worldCards, ultLabel, hint, bestPill, comboPill,
      goldVal: goldPill.querySelector('[data-nw-gold]'),
      bestVal: bestPill.querySelector('[data-nw-best]'),
      langBtns: Array.from(langWrap.querySelectorAll('button')),
      dockBtns, drawer, drawerTitle: dTitle, drawerBody: dBody
    };

    mainCanvas.addEventListener('pointermove', onCanvasPointerMove, { passive: true });
    mainCanvas.addEventListener('pointerdown', onCanvasPointerDown);

    window.addEventListener('keydown', (e) => {
      if (!state.running) return;
      if (e.code === 'Escape' && !drawer.hidden) {
        e.preventDefault();
        closeDrawer();
        return;
      }
      if (!drawer.hidden) return;
      if (e.code === 'Space') {
        e.preventDefault();
        triggerUltimate();
      }
    });

    const storedWorld = lsGet('nightward_selected_map', lsGet('nw_world_id', state.worldId));
    if (WORLDS.some(w => w.id === storedWorld)) state.worldId = storedWorld;
    const activeWorldEl = document.querySelector('#v12Worlds .v12-world.active[data-v12-world]');
    if (activeWorldEl && WORLDS.some(w => w.id === activeWorldEl.dataset.v12World)) {
      state.worldId = activeWorldEl.dataset.v12World;
    }

    handleResize(stage);
    window.addEventListener('resize', () => handleResize(stage));
    // Older builds kept chest gold apart, where it could not be spent: move it over once
    const oldBonus = parseInt(lsGet(DAILY_BONUS_KEY, '0'), 10) || 0;
    if (oldBonus > 0 && window.NWHeroes) {
      lsSet(DAILY_BONUS_KEY, '0');
      window.NWHeroes.addGold(oldBonus);
    }

    // Show the hero that will actually be played
    state.heroId = window.NWHeroes?.selected() || state.heroId;
    selectHero(state.heroId);
    syncLockedStates();
    applyLang(state.lang);
    syncGoldAndBest();
    syncInventoryButton();

    // Catch asynchronously mounted or updated floating inventory button
    new MutationObserver(scheduleInventorySync).observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });

    const obsGold = new MutationObserver(syncGoldAndBest);
    const mg = document.getElementById('menuGold');
    const mb = document.getElementById('menuBestTime');
    if (mg) obsGold.observe(mg, { childList: true, characterData: true, subtree: true });
    if (mb) obsGold.observe(mb, { childList: true, characterData: true, subtree: true });

    const startLoop = () => {
      if (state.running) return;
      state.running = true;
      state.lastTime = 0;
      handleResize(stage);
      syncGoldAndBest();
      syncLockedStates();
      syncHeroLocks();
      syncInventoryButton();
      state.rafId = requestAnimationFrame(renderFrame);
    };
    const stopLoop = () => {
      state.running = false;
      if (state.rafId) { cancelAnimationFrame(state.rafId); state.rafId = 0; }
    };
    const checkVisible = () => {
      const hidden = menuScreen.classList.contains('hidden') || document.hidden;
      if (hidden) stopLoop(); else startLoop();
    };
    new MutationObserver(checkVisible).observe(menuScreen, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', checkVisible);
    checkVisible();
  }

  function boot() {
    requestAnimationFrame(buildMenu);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
