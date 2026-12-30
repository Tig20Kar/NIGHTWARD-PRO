(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);

  // ================= 1. ՔԱՐՏԵԶԻ ԵՐԿՐԱՉԱՓՈՒԹՅՈՒՆ (ՁԱԽԻՑ ԱՋ) =================
  const BRIDGE = { x0: -140, x1: 290, halfH: 115 };
  const PATH = { x0: 240, x1: 1650, halfW: 160, amp: 125 };
  const DETOUR_A = { x: 620, y: -410, r: 160, neckHW: 88 };  // Հյուսիսային բացատ
  const DETOUR_B = { x: 1295, y: 415, r: 165, neckHW: 88 };  // Հարավային բացատ
  const ALTAR = { x: 1960, y: 0, rx: 415, ry: 335 };         // Ռունային Զոհասեղան
  const CORRIDOR = { x0: 2320, x1: 2760, halfH: 125 };
  const ARENA = { x: 3220, y: 0, rx: 550, ry: 445 };         // Արմատների Գահ
  const GATE_X = 2390;

  const CAMPFIRE = { x: 82, y: -58 };
  const PILLAR_DEFS = [
    { id: 'pillar_1', x: 1850, y: -145 },
    { id: 'pillar_2', x: 2090, y: -130 },
    { id: 'pillar_3', x: 1970, y: 155 }
  ];
  const STUMPS = [
    { x: 430, y: 55, r: 24 },
    { x: 840, y: -195, r: 28 },
    { x: 1020, y: 145, r: 26 },
    { x: 1480, y: -75, r: 26 }
  ];
  const LANTERN_DEFS = [
    { x: 315, y: -80 },   // 1. Կամրջից դուրս (միանգամից տեսանելի)
    { x: 620, y: -430 },  // 2. Հյուսիսային շրջանցիկ բացատ
    { x: 1295, y: 430 },  // 3. Հարավային շրջանցիկ բացատ
    { x: 1695, y: -160 }, // 4. Ռունային Զոհասեղանի արևմուտք
    { x: 2550, y: -82 }   // 5. Բոսի արենայից առաջ
  ];

  function pathY(x) {
    const u = (x - PATH.x0) / (PATH.x1 - PATH.x0);
    return -Math.sin(u * TAU) * PATH.amp;
  }

  function pathSlope(x) {
    const span = PATH.x1 - PATH.x0;
    const u = (x - PATH.x0) / span;
    return -Math.cos(u * TAU) * PATH.amp * (TAU / span);
  }

  // ================= 2. SDF ՀԱՐԹ ԲԱԽՈՒՄՆԵՐ (ՄԵԿ ԱՂԲՅՈՒՐ) =================
  function sdBox(x, y, cx, cy, hx, hy) {
    const qx = Math.abs(x - cx) - hx;
    const qy = Math.abs(y - cy) - hy;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0);
  }

  function sdEllipse(x, y, cx, cy, rx, ry) {
    const nx = (x - cx) / rx;
    const ny = (y - cy) / ry;
    const d = Math.hypot(nx, ny);
    if (d < 1e-4) return -Math.min(rx, ry);
    const q = Math.hypot(nx / rx, ny / ry);
    return ((d - 1) * d) / q;
  }

  function sdPath(x, y) {
    if (x < PATH.x0) return Math.hypot(x - PATH.x0, y - pathY(PATH.x0)) - PATH.halfW;
    if (x > PATH.x1) return Math.hypot(x - PATH.x1, y - pathY(PATH.x1)) - PATH.halfW;
    const m = pathSlope(x);
    return Math.abs(y - pathY(x)) / Math.sqrt(1 + m * m) - PATH.halfW;
  }

  // < 0՝ քայլելու ազատ տարածք, > 0՝ խիտ անտառի պատ
  function sdfWalkable(x, y) {
    const dBridge = sdBox(x, y, (BRIDGE.x0 + BRIDGE.x1) * 0.5, 0, (BRIDGE.x1 - BRIDGE.x0) * 0.5, BRIDGE.halfH);
    const dPath = sdPath(x, y);
    const dDetA = Math.hypot(x - DETOUR_A.x, y - DETOUR_A.y) - DETOUR_A.r;
    const dNeckA = sdBox(x, y, DETOUR_A.x, (DETOUR_A.y + pathY(DETOUR_A.x)) * 0.5, DETOUR_A.neckHW, Math.abs(DETOUR_A.y - pathY(DETOUR_A.x)) * 0.5 + 10);
    const dDetB = Math.hypot(x - DETOUR_B.x, y - DETOUR_B.y) - DETOUR_B.r;
    const dNeckB = sdBox(x, y, DETOUR_B.x, (DETOUR_B.y + pathY(DETOUR_B.x)) * 0.5, DETOUR_B.neckHW, Math.abs(DETOUR_B.y - pathY(DETOUR_B.x)) * 0.5 + 10);
    const dAltar = sdEllipse(x, y, ALTAR.x, ALTAR.y, ALTAR.rx, ALTAR.ry);
    const dCorr = sdBox(x, y, (CORRIDOR.x0 + CORRIDOR.x1) * 0.5, 0, (CORRIDOR.x1 - CORRIDOR.x0) * 0.5, CORRIDOR.halfH);
    const dArena = sdEllipse(x, y, ARENA.x, ARENA.y, ARENA.rx, ARENA.ry);
    return Math.min(dBridge, dPath, dDetA, dNeckA, dDetB, dNeckB, dAltar, dCorr, dArena);
  }

  function hash(x, y, s = 0) {
    const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  // ================= 3. ՎԻՃԱԿ ԵՎ ՄԹՆՈԼՈՐՏ =================
  const state = {
    active: false,
    zone: 'gate',         // gate | path | altar | corridor | arena
    lastZoneBanner: '',
    enteredCombat: false,
    lanterns: [],
    pillarsStatus: [true, true, true],
    pillarsAlive: 3,
    gateOpen: false,
    breatherTimer: 0,
    spawnTimer: 1.5,
    trapTimer: 5.5,
    bossTriggered: false,
    bossWakeTimer: 0,
    bossSpawned: false,
    bossDefeated: false,
    titleTimer: 0,
    fadeAlpha: 0,
    forestMotes: [],
    darkCanvas: null,
    darkCtx: null,
    holeCanvas: null,
    treeSprites: null,
    stumpSprite: null,
    splinters: []
  };

  function resolveCircle(obj, r) {
    const rad = Math.max(8, r || 15);
    // 1. Արտաքին անտառային պատերից դեպի ներս սահուն հրում
    for (let it = 0; it < 2; it++) {
      const sd = sdfWalkable(obj.x, obj.y);
      if (sd > -rad) {
        const eps = 2.5;
        const gx = sdfWalkable(obj.x + eps, obj.y) - sdfWalkable(obj.x - eps, obj.y);
        const gy = sdfWalkable(obj.x, obj.y + eps) - sdfWalkable(obj.x, obj.y - eps);
        const gl = Math.hypot(gx, gy) || 1;
        const push = sd + rad + 0.5;
        obj.x -= (gx / gl) * push;
        obj.y -= (gy / gl) * push;
      }
    }

    // 2. Սև փշերի փակ դարպասը (մինչև 3 սյուների քանդվելը)
    if (!state.gateOpen && Math.abs(obj.y) < 165) {
      if (obj.x < GATE_X && obj.x + rad > GATE_X - 18) obj.x = GATE_X - 18 - rad;
      else if (obj.x >= GATE_X && obj.x - rad < GATE_X + 18) obj.x = GATE_X + 18 + rad;
    }

    // 3. Կոճղեր (միայն արահետում)
    for (let i = 0; i < STUMPS.length; i++) {
      const st = STUMPS[i];
      const dx = obj.x - st.x;
      const dy = obj.y - st.y;
      const minD = rad + st.r;
      const d = Math.hypot(dx, dy);
      if (d < minD) {
        const nx = d > 0.001 ? dx / d : 1;
        const ny = d > 0.001 ? dy / d : 0;
        obj.x = st.x + nx * minD;
        obj.y = st.y + ny * minD;
      }
    }

    // 4. Կանգուն ռունային սյուները
    if (!obj.isPillar) {
      for (let i = 0; i < PILLAR_DEFS.length; i++) {
        if (!state.pillarsStatus[i]) continue;
        const pd = PILLAR_DEFS[i];
        const dx = obj.x - pd.x;
        const dy = obj.y - pd.y;
        const minD = rad + 26;
        const d = Math.hypot(dx, dy);
        if (d < minD) {
          const nx = d > 0.001 ? dx / d : 0;
          const ny = d > 0.001 ? dy / d : 1;
          obj.x = pd.x + nx * minD;
          obj.y = pd.y + ny * minD;
        }
      }
    }
  }

  function moveWithCollision(obj, dx, dy, r) {
    const dist = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.ceil(dist / Math.max(4, (r || 15) * 0.45)));
    const sx = dx / steps;
    const sy = dy / steps;
    for (let i = 0; i < steps; i++) {
      obj.x += sx;
      obj.y += sy;
      resolveCircle(obj, r);
    }
  }

  // ================= 4. ԱՆԲՈՎԱՆԴԱԿ (ՈՉ-ՎՈԿԱԼ) WEB AUDIO ՄԹՆՈԼՈՐՏ =================
  const AmbientAudio = {
    ctx: null,
    windGain: null,
    windSrc: null,
    owlTimer: 9,
    muted: false,

    ensure(extCtx) {
      const ctx = extCtx || this.ctx;
      if (!ctx) return null;
      this.ctx = ctx;
      if (this.windGain) return ctx;
      try {
        const len = ctx.sampleRate * 2;
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        let last = 0;
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1;
          last = (last + 0.02 * white) / 1.02;
          data[i] = last * 3.0;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;

        const filt = ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.value = 240;
        filt.Q.value = 0.85;

        const lfo = ctx.createOscillator();
        const lfoG = ctx.createGain();
        lfo.frequency.value = 0.14;
        lfoG.gain.value = 95;
        lfo.connect(lfoG);
        lfoG.connect(filt.frequency);

        const g = ctx.createGain();
        g.gain.value = 0;
        src.connect(filt);
        filt.connect(g);
        g.connect(ctx.destination);
        src.start();
        lfo.start();
        this.windSrc = src;
        this.windGain = g;
      } catch { /* ignore autoplay restrictions */ }
      return ctx;
    },

    update(dt, audio, muted, bossPhase) {
      this.muted = !!muted;
      if (!audio || !audio.ctx || audio.ctx.state !== 'running') return;
      this.ensure(audio.ctx);
      if (this.windGain) {
        const target = (!state.active || this.muted) ? 0 : (bossPhase === 2 ? 0.015 : 0.045);
        this.windGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
      }
      if (!state.active || this.muted || bossPhase === 2) return;
      this.owlTimer -= dt;
      if (this.owlTimer <= 0) {
        this.owlTimer = 11 + Math.random() * 9;
        this.playOwl();
      }
    },

    playOwl() {
      if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
      const t0 = this.ctx.currentTime;
      const hoot = (start, dur, f0, f1, peak) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f0, start);
        o.frequency.exponentialRampToValueAtTime(f1, start + dur);
        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(peak, start + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
        o.connect(g);
        g.connect(this.ctx.destination);
        o.start(start);
        o.stop(start + dur + 0.04);
      };
      hoot(t0, 0.34, 390, 355, 0.025);
      hoot(t0 + 0.48, 0.56, 378, 325, 0.032);
    },

    silence() {
      if (this.windGain && this.ctx) {
        this.windGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);
      }
    }
  };

  // ================= 5. ՆԱԽԱՊԵՍ ՆԿԱՐՎԱԾ 2.5D ԾԱՌԵՐ ԵՎ ԿՈՃՂԵՐ =================
  function makeCanvas(w, h) {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    return [cv, cv.getContext('2d')];
  }

  function ensureSprites() {
    if (state.treeSprites) return;
    state.treeSprites = [];
    const palettes = [
      { bark: '#1d1c22', hi: '#2f3a36', leafA: '#0f2826', leafB: '#183f39', leafC: '#24574e' },
      { bark: '#1a1824', hi: '#302c3d', leafA: '#13242f', leafB: '#1c3a44', leafC: '#285258' },
      { bark: '#211b20', hi: '#383033', leafA: '#182423', leafB: '#233834', leafC: '#2f4d43' }
    ];

    palettes.forEach((pal, idx) => {
      const [cv, c] = makeCanvas(160, 190);
      const cx = 80, baseY = 160;

      // Խոր ստվեր գետնին
      c.fillStyle = 'rgba(2, 4, 8, 0.58)';
      c.beginPath();
      c.ellipse(cx, baseY + 6, 42, 16, 0, 0, TAU);
      c.fill();

      // Կոր բուն ու արմատներ
      c.fillStyle = pal.bark;
      c.strokeStyle = '#06070c';
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(cx - 28, baseY + 5);
      c.quadraticCurveTo(cx - 14, baseY - 22, cx - 12, baseY - 72);
      c.lineTo(cx + 12, baseY - 72);
      c.quadraticCurveTo(cx + 14, baseY - 20, cx + 28, baseY + 5);
      c.quadraticCurveTo(cx, baseY + 12, cx - 28, baseY + 5);
      c.closePath();
      c.fill();
      c.stroke();

      // Կեղևի լույսի գծեր
      c.strokeStyle = pal.hi;
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(cx - 7, baseY - 58);
      c.quadraticCurveTo(cx - 10, baseY - 25, cx - 16, baseY + 1);
      c.moveTo(cx + 3, baseY - 50);
      c.quadraticCurveTo(cx + 6, baseY - 20, cx + 11, baseY + 1);
      c.stroke();

      // 2.5D սաղարթի 3 շերտ՝ մուգ թանաքով եզրագծով
      const blobs = idx === 1
        ? [[-26, -78, 30], [28, -82, 28], [0, -108, 36], [-18, -112, 26], [22, -114, 24]]
        : [[-28, -82, 32], [26, -78, 31], [0, -102, 38], [-12, -124, 26], [18, -122, 24]];

      blobs.forEach(([ox, oy, r]) => {
        c.fillStyle = pal.leafA;
        c.strokeStyle = '#05080d';
        c.lineWidth = 3;
        c.beginPath();
        c.arc(cx + ox, baseY + oy, r, 0, TAU);
        c.fill();
        c.stroke();
      });
      blobs.forEach(([ox, oy, r]) => {
        c.fillStyle = pal.leafB;
        c.beginPath();
        c.arc(cx + ox - 3, baseY + oy - 5, r * 0.78, 0, TAU);
        c.fill();
      });
      c.fillStyle = pal.leafC;
      c.beginPath();
      c.arc(cx - 6, baseY - 116, 20, 0, TAU);
      c.arc(cx + 16, baseY - 98, 13, 0, TAU);
      c.fill();

      // Մի քանի փայլուն մանուշակ-փիրուզ սպոր ծառի վրա
      c.fillStyle = idx === 0 ? 'rgba(60, 227, 208, 0.55)' : 'rgba(179, 136, 255, 0.5)';
      c.beginPath();
      c.arc(cx - 22, baseY - 78, 2.2, 0, TAU);
      c.arc(cx + 24, baseY - 90, 1.8, 0, TAU);
      c.fill();

      state.treeSprites.push(cv);
    });

    // Կոճղի sprite
    const [scv, sc] = makeCanvas(84, 72);
    sc.fillStyle = 'rgba(2, 4, 8, 0.5)';
    sc.beginPath();
    sc.ellipse(42, 44, 34, 17, 0, 0, TAU);
    sc.fill();
    sc.fillStyle = '#2a2220';
    sc.strokeStyle = '#07060a';
    sc.lineWidth = 2.4;
    sc.beginPath();
    sc.moveTo(12, 42);
    sc.quadraticCurveTo(18, 28, 18, 20);
    sc.lineTo(66, 20);
    sc.quadraticCurveTo(68, 30, 72, 42);
    sc.quadraticCurveTo(42, 54, 12, 42);
    sc.closePath();
    sc.fill();
    sc.stroke();
    sc.fillStyle = '#47362b';
    sc.beginPath();
    sc.ellipse(42, 20, 24, 11, 0, 0, TAU);
    sc.fill();
    sc.stroke();
    sc.strokeStyle = '#241a15';
    sc.lineWidth = 1.4;
    sc.beginPath();
    sc.ellipse(42, 20, 15, 7, 0, 0, TAU);
    sc.ellipse(42, 20, 7, 3.2, 0, 0, TAU);
    sc.stroke();
    // Մամուռ կոճղի վրա
    sc.fillStyle = '#2c5947';
    sc.beginPath();
    sc.ellipse(26, 27, 8, 4.5, -0.3, 0, TAU);
    sc.ellipse(58, 35, 9, 4, 0.25, 0, TAU);
    sc.fill();
    state.stumpSprite = scv;
  }

  function ensureHole() {
    if (state.holeCanvas) return state.holeCanvas;
    const [cv, c] = makeCanvas(256, 256);
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(0.48, 'rgba(0,0,0,0.96)');
    g.addColorStop(0.76, 'rgba(0,0,0,0.52)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    state.holeCanvas = cv;
    return cv;
  }

  function seedForestMotes() {
    state.forestMotes = [];
    for (let i = 0; i < 65; i++) {
      state.forestMotes.push({
        ox: (Math.random() - 0.5) * 1400,
        oy: (Math.random() - 0.5) * 900,
        kind: i % 3 === 0 ? 'leaf' : 'spore',
        r: i % 3 === 0 ? 4 + Math.random() * 2.5 : 1.5 + Math.random() * 2,
        vx: -10 - Math.random() * 14,
        vy: i % 3 === 0 ? 18 + Math.random() * 16 : -10 - Math.random() * 12,
        phase: Math.random() * TAU,
        color: i % 2 === 0 ? '#3ce3d0' : '#b388ff'
      });
    }
  }

  // ================= 6. ԿԱՌԱՎԱՐՈՒՄ ԵՎ ՍՑԵՆԱՐ =================
  function reset(active = false) {
    state.active = !!active;
    state.zone = 'gate';
    state.lastZoneBanner = '';
    state.enteredCombat = false;
    state.lanterns = LANTERN_DEFS.map((d, i) => ({
      id: i, x: d.x, y: d.y, lit: false, pulse: Math.random() * TAU
    }));
    state.pillarsStatus = [true, true, true];
    state.pillarsAlive = 3;
    state.gateOpen = false;
    state.breatherTimer = 0;
    state.spawnTimer = 1.6;
    state.trapTimer = 5.5;
    state.bossTriggered = false;
    state.bossWakeTimer = 0;
    state.bossSpawned = false;
    state.bossDefeated = false;
    state.titleTimer = active ? 3.4 : 0;
    state.fadeAlpha = active ? 1.0 : 0;
    state.splinters.length = 0;
    if (active) {
      ensureSprites();
      seedForestMotes();
    } else {
      AmbientAudio.silence();
    }
  }

  function spawnPillars(enemiesArr, scale = 1) {
    PILLAR_DEFS.forEach((p, idx) => {
      enemiesArr.push({
        type: 'pillar',
        isPillar: true,
        pillarIndex: idx,
        x: p.x, y: p.y, r: 26,
        hp: 220 * scale, maxHp: 220 * scale,
        speed: 0, dmg: 0, xp: 18,
        color: '#b388ff',
        hitFlash: 0, slowTimer: 0, slowFactor: 1,
        kbX: 0, kbY: 0, phase: idx * 1.9
      });
    });
  }

  function seedPickups(addPickup) {
    if (typeof addPickup !== 'function') return;
    // Պարգևատրող իրեր շրջանցիկ բացատներում
    addPickup({ type: 'heart', x: 645, y: -380, val: 30, r: 8 });
    addPickup({ type: 'coin', x: 590, y: -440, val: 15, r: 6 });
    addPickup({ type: 'overdrive', x: 1320, y: 390, val: 5, r: 8.5 });
    addPickup({ type: 'coin', x: 1265, y: 455, val: 18, r: 6 });
  }

  function zoneAt(x, y) {
    if (x < 250) return 'gate';
    if (x < 1580) return 'path';
    if (x < 2350) return 'altar';
    if (x < 2730) return 'corridor';
    return 'arena';
  }

  function isPointLit(x, y) {
    for (const l of state.lanterns) {
      if (l.lit && Math.hypot(x - l.x, y - l.y) <= 325) return true;
    }
    if (Math.hypot(x - CAMPFIRE.x, y - CAMPFIRE.y) <= 230) return true;
    if (state.bossSpawned && Math.hypot(x - ARENA.x, y - ARENA.y) <= 460) return true;
    return false;
  }

  function tryLightLantern(l, api) {
    if (l.lit) return false;
    l.lit = true;
    if (api) {
      if (api.addParticles) api.addParticles(l.x, l.y - 24, '#f5b942', 18, 160);
      if (api.player && api.player.hp < api.player.maxHp) {
        api.player.hp = Math.min(api.player.maxHp, api.player.hp + 12);
      }
      if (api.audio) api.audio.playTone(460, 880, 0.25, 'triangle', 0.08);
      if (api.showBanner) api.showBanner('ԼԱՊՏԵՐԸ ՎԱՌՎԵՑ', 1700);
    }
    return true;
  }

  function tryLightLanternNear(x, y, rad, api) {
    for (const l of state.lanterns) {
      if (!l.lit && Math.hypot(x - l.x, y - l.y) <= 36 + (rad || 0)) {
        tryLightLantern(l, api);
        return true;
      }
    }
    return false;
  }

  function onPillarDestroyed(pillarEnemy, api) {
    const idx = pillarEnemy.pillarIndex;
    if (!state.pillarsStatus[idx]) return;
    state.pillarsStatus[idx] = false;
    state.pillarsAlive = state.pillarsStatus.filter(Boolean).length;

    if (api.addParticles) api.addParticles(pillarEnemy.x, pillarEnemy.y, '#b388ff', 28, 220);
    if (api.audio) {
      api.audio.playTone(170, 52, 0.35, 'sawtooth', 0.1);
      api.audio.playTone(540, 220, 0.28, 'triangle', 0.06);
    }

    // Ամեն սյուն քանդելիս անտառից կարճ ալիք է գալիս
    if (api.spawnForestEnemy && api.player) {
      const waveCount = state.pillarsAlive === 2 ? 5 : state.pillarsAlive === 1 ? 6 : 3;
      for (let i = 0; i < waveCount; i++) {
        const a = (i / waveCount) * TAU + Math.random() * 0.4;
        const sx = ALTAR.x + Math.cos(a) * 320;
        const sy = ALTAR.y + Math.sin(a) * 240;
        const kind = (i === 0 && state.pillarsAlive <= 1) ? 'thorn_predator'
          : (i % 3 === 1 ? 'spore_spirit' : 'bark_stalker');
        api.spawnForestEnemy(kind, sx, sy, 'altar_wave');
      }
    }

    if (state.pillarsAlive > 0) {
      if (api.showBanner) api.showBanner(`ՄՆԱՑ ${state.pillarsAlive} ԱՆԻԾՎԱԾ ՍՅՈՒՆ`, 2200);
    } else {
      // Բոլոր 3 սյուները քանդվեցին՝ փշերի դարպասը բացվում է + 12վ հանգիստ
      state.gateOpen = true;
      state.breatherTimer = 12.0;
      for (let i = 0; i < 24; i++) {
        state.splinters.push({
          x: GATE_X + (Math.random() - 0.5) * 26,
          y: (Math.random() - 0.5) * 240,
          vx: (Math.random() - 0.3) * 180,
          vy: (Math.random() - 0.5) * 140,
          rot: Math.random() * TAU,
          life: 1.0
        });
      }
      if (api.player) api.player.hp = Math.min(api.player.maxHp, api.player.hp + 25);
      if (api.audio) api.audio.playLevelUp();
      if (api.showBanner) api.showBanner('ՓՇԵՐԻ ԴԱՐՊԱՍԸ ԲԱՑՎԵՑ — 12վ ՀԱՆԳԻՍՏ', 3400);
    }
  }

  function update(dt, player, enemies, api) {
    if (!state.active || !player) return;

    if (state.fadeAlpha > 0) state.fadeAlpha = Math.max(0, state.fadeAlpha - dt * 0.85);
    if (state.titleTimer > 0) state.titleTimer = Math.max(0, state.titleTimer - dt);

    const bossPhase = window.ForestEnemies ? window.ForestEnemies.getBossPhase() : 0;
    AmbientAudio.update(dt, api.audio, api.muted, bossPhase);

    // Թափվող փշերի բեկորներ
    for (let i = state.splinters.length - 1; i >= 0; i--) {
      const sp = state.splinters[i];
      sp.x += sp.vx * dt; sp.y += sp.vy * dt;
      sp.vx *= Math.exp(-3.2 * dt); sp.vy *= Math.exp(-3.2 * dt);
      sp.rot += dt * 4;
      sp.life -= dt * 0.9;
      if (sp.life <= 0) state.splinters.splice(i, 1);
    }

    // Լողացող տերևներ և սպորներ
    for (const m of state.forestMotes) {
      m.phase += dt * 2.2;
      m.ox += (m.vx + Math.sin(m.phase) * (m.kind === 'leaf' ? 22 : 10)) * dt;
      m.oy += m.vy * dt;
      if (m.ox < -750) m.ox = 750;
      if (m.ox > 750) m.ox = -750;
      if (m.oy < -480) m.oy = 480;
      if (m.oy > 480) m.oy = -480;
    }

    // Գոտու անվանում և անվտանգ մուտքից դուրս գալը
    const z = zoneAt(player.x, player.y);
    state.zone = z;
    if (z !== 'gate') state.enteredCombat = true;

    const bannerMap = {
      path: 'ԿԱԽԱՐԴՎԱԾ ԿՈՃՂԵՐԻ ԱՐԱՀԵՏ',
      altar: 'ՌՈՒՆԱՅԻՆ ԶՈՀԱՍԵՂԱՆ — ՔԱՆԴԻՐ 3 ՍՅՈՒՆԵՐԸ',
      arena: 'ԱՐՄԱՏՆԵՐԻ ԳԱՀ'
    };
    if (bannerMap[z] && state.lastZoneBanner !== z) {
      if (!(z === 'altar' && state.gateOpen) && !(z === 'arena' && state.bossDefeated)) {
        state.lastZoneBanner = z;
        if (api.showBanner) api.showBanner(bannerMap[z], 2600);
      }
    }

    // Լապտերների վառելը՝ մոտենալով
    for (const l of state.lanterns) {
      l.pulse += dt * 3;
      if (!l.lit && Math.hypot(player.x - l.x, player.y - l.y) <= 95) {
        tryLightLantern(l, { ...api, player });
      }
    }

    // Հանգստի դադար՝ 3-րդ սյունից հետո
    if (state.breatherTimer > 0) {
      state.breatherTimer = Math.max(0, state.breatherTimer - dt);
      return;
    }

    // Բոսի արթնացումը Արմատների Գահում
    if (z === 'arena' && !state.bossTriggered && !state.bossDefeated && player.x > 2820) {
      state.bossTriggered = true;
      state.bossWakeTimer = 1.25;
      if (api.audio) api.audio.playBossWarning();
      if (api.showBanner) api.showBanner('ՀԻՆ ԱՆՏԱՌԻ ՀՍԿԱՆ ՄՈՏԵՆՈՒՄ Է', 2800);
    }
    if (state.bossTriggered && !state.bossSpawned && !state.bossDefeated) {
      state.bossWakeTimer -= dt;
      if (state.bossWakeTimer <= 0) {
        state.bossSpawned = true;
        if (api.spawnForestEnemy) {
          api.spawnForestEnemy('forest_boss', ARENA.x, ARENA.y, 'forest_arena');
        }
        if (api.addParticles) api.addParticles(ARENA.x, ARENA.y, '#3ce3d0', 30, 220);
      }
    }

    // Բոսի հաղթանակի ստուգում
    if (state.bossSpawned && !state.bossDefeated) {
      const aliveBoss = enemies.some(e => e.isForestBoss && e.hp > 0);
      if (!aliveBoss) {
        state.bossDefeated = true;
        if (window.ForestEnemies) window.ForestEnemies.clearAllTraps();
        if (api.onForestVictory) api.onForestVictory();
        if (api.showBanner) api.showBanner('ԱՆԻԾՎԱԾ ԱՆՏԱՌԸ ԱԶԱՏՎԵՑ', 4200);
        if (api.audio) api.audio.playEvolution();
      }
    }

    // Պարբերական թշնամիներ (մինչև Բոսը և Բոսից հետո չի գալիս)
    if (!state.enteredCombat || state.bossDefeated) return;
    if (z === 'corridor' || z === 'arena') return;

    const aliveNonBoss = enemies.filter(e => !e.isPillar && !e.isForestBoss).length;
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0 && aliveNonBoss < (z === 'altar' ? 14 : 18)) {
      state.spawnTimer = z === 'altar' ? 3.2 : 2.5;
      const a = Math.random() * TAU;
      const dist = 330 + Math.random() * 140;
      const sx = player.x + Math.cos(a) * dist;
      const sy = player.y + Math.sin(a) * dist;
      const roll = Math.random();
      const kind = roll < 0.16 ? 'thorn_predator' : (roll < 0.44 ? 'spore_spirit' : 'bark_stalker');
      if (api.spawnForestEnemy) api.spawnForestEnemy(kind, sx, sy, 'forest_wild');
    }

    // Հազվադեպ պատահական արմատային թակարդ արահետում
    if (z === 'path' && window.ForestEnemies) {
      state.trapTimer -= dt;
      if (state.trapTimer <= 0) {
        state.trapTimer = 6.5 + Math.random() * 3;
        const tx = player.x + (Math.random() - 0.3) * 140;
        const ty = player.y + (Math.random() - 0.5) * 110;
        window.ForestEnemies.spawnTrap(tx, ty, 12);
      }
    }
  }

  // ================= 7. ՆԿԱՐԱԳՐՈՒԹՅՈՒՆ (ԳԵՏԻՆ, ՍՅՈՒՆԵՐ, ԾԱՌԵՐ, ՄԹՈՒԹՅՈՒՆ) =================
  function drawGround(c, cam, viewW, viewH, t) {
    ensureSprites();
    // Խոր մուգ անտառային հատակ
    c.fillStyle = '#071115';
    c.fillRect(cam.x - viewW * 0.8, cam.y - viewH * 0.8, viewW * 1.6, viewH * 1.6);

    // 1. Կամրջի գոտի (Այրված Դարպասներ)
    c.save();
    c.fillStyle = '#192626';
    c.beginPath();
    c.ellipse(75, 0, 235, 130, 0, 0, TAU);
    c.fill();

    // Փայտե տախտակներով կամուրջը
    c.fillStyle = '#2d231d';
    c.strokeStyle = '#0b0806';
    c.lineWidth = 2.5;
    c.fillRect(-135, -96, 395, 192);
    c.strokeRect(-135, -96, 395, 192);
    for (let x = -120; x < 252; x += 26) {
      c.fillStyle = (x / 26) % 2 === 0 ? '#3a2c24' : '#32251e';
      c.fillRect(x, -92, 23, 184);
      c.fillStyle = 'rgba(0,0,0,0.35)';
      c.fillRect(x + 22, -92, 3, 184);
    }
    // Կամրջի եզրային ճաղեր
    c.fillStyle = '#221a15';
    c.fillRect(-140, -104, 400, 12);
    c.fillRect(-140, 92, 400, 12);

    // Ձախ կողմի հին քարե դարպասը
    c.fillStyle = '#2d353c';
    c.strokeStyle = '#090c10';
    c.lineWidth = 2.6;
    c.fillRect(-162, -135, 42, 74);
    c.strokeRect(-162, -135, 42, 74);
    c.fillRect(-162, 61, 42, 74);
    c.strokeRect(-162, 61, 42, 74);
    c.restore();

    // 2. Կախարդված Կոճղերի Արահետ (գալարուն հողային ուղի + 2 բացատ)
    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const drawCurve = (w, col) => {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(PATH.x0 - 20, pathY(PATH.x0));
      for (let x = PATH.x0; x <= PATH.x1 + 20; x += 32) {
        c.lineTo(x, pathY(x));
      }
      c.stroke();
    };
    drawCurve(330, '#0c1b1d');
    drawCurve(260, '#142628');
    drawCurve(165, '#1c3132');

    // Շրջանցիկ բացատների միացումը և հատակը
    c.strokeStyle = '#142628';
    c.lineWidth = 175;
    c.beginPath();
    c.moveTo(DETOUR_A.x, pathY(DETOUR_A.x)); c.lineTo(DETOUR_A.x, DETOUR_A.y);
    c.moveTo(DETOUR_B.x, pathY(DETOUR_B.x)); c.lineTo(DETOUR_B.x, DETOUR_B.y);
    c.stroke();

    for (const dtObj of [DETOUR_A, DETOUR_B]) {
      c.fillStyle = '#0c1b1d';
      c.beginPath(); c.arc(dtObj.x, dtObj.y, dtObj.r + 18, 0, TAU); c.fill();
      c.fillStyle = '#162b2c';
      c.beginPath(); c.arc(dtObj.x, dtObj.y, dtObj.r - 12, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(60, 227, 208, 0.14)';
      c.lineWidth = 2;
      c.beginPath(); c.arc(dtObj.x, dtObj.y, dtObj.r * 0.45, 0, TAU); c.stroke();
    }
    c.restore();

    // 3. Ռունային Զոհասեղանի բացատը և սյուներից գծերը դեպի դարպաս
    c.save();
    c.fillStyle = '#101d24';
    c.beginPath(); c.ellipse(ALTAR.x, ALTAR.y, ALTAR.rx + 18, ALTAR.ry + 18, 0, 0, TAU); c.fill();
    c.fillStyle = '#16272e';
    c.beginPath(); c.ellipse(ALTAR.x, ALTAR.y, ALTAR.rx - 18, ALTAR.ry - 18, 0, 0, TAU); c.fill();

    // Քարե ռունային շրջան
    c.strokeStyle = state.pillarsAlive > 0 ? 'rgba(179, 136, 255, 0.42)' : 'rgba(60, 227, 208, 0.25)';
    c.lineWidth = 3;
    c.beginPath(); c.ellipse(ALTAR.x, ALTAR.y, 175, 145, 0, 0, TAU); c.stroke();

    PILLAR_DEFS.forEach((p, idx) => {
      const alive = state.pillarsStatus[idx];
      c.strokeStyle = alive ? `rgba(179, 136, 255, ${0.42 + Math.sin(t * 4 + idx) * 0.2})` : 'rgba(30, 42, 48, 0.5)';
      c.lineWidth = alive ? 4.5 : 2.5;
      c.beginPath();
      c.moveTo(p.x, p.y);
      c.lineTo(GATE_X, 0);
      c.stroke();
    });

    // Կապող միջանցք դեպի բոսի արենա
    c.fillStyle = '#13242a';
    c.fillRect(CORRIDOR.x0, -CORRIDOR.halfH, CORRIDOR.x1 - CORRIDOR.x0, CORRIDOR.halfH * 2);
    c.restore();

    // 4. Արմատների Գահ (Բոսի արենա + կենտրոնում վիթխարի սնամեջ ծառի արմատներ)
    const bossPhase = window.ForestEnemies ? window.ForestEnemies.getBossPhase() : 0;
    c.save();
    c.fillStyle = '#0f1b20';
    c.beginPath(); c.ellipse(ARENA.x, ARENA.y, ARENA.rx + 22, ARENA.ry + 22, 0, 0, TAU); c.fill();
    c.fillStyle = '#16282b';
    c.beginPath(); c.ellipse(ARENA.x, ARENA.y, ARENA.rx - 14, ARENA.ry - 14, 0, 0, TAU); c.fill();

    // Վիթխարի սնամեջ ծառի ճառագայթող արմատներ (հարթ գետնի վրա՝ խոչընդոտ չեն ստեղծում)
    const rootGlow = bossPhase === 2
      ? `rgba(255, 110, 48, ${0.38 + Math.sin(t * 8) * 0.2})`
      : 'rgba(60, 227, 208, 0.16)';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.18;
      c.strokeStyle = '#0a1214';
      c.lineWidth = 28;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(ARENA.x + Math.cos(a) * 65, ARENA.y + Math.sin(a) * 52);
      c.quadraticCurveTo(
        ARENA.x + Math.cos(a + 0.15) * 200, ARENA.y + Math.sin(a + 0.15) * 165,
        ARENA.x + Math.cos(a) * 380, ARENA.y + Math.sin(a) * 295
      );
      c.stroke();

      c.strokeStyle = '#24312d';
      c.lineWidth = 18;
      c.stroke();

      c.strokeStyle = rootGlow;
      c.lineWidth = 3;
      c.stroke();
    }

    // Կենտրոնական սնամեջ գահ-խոռոչը
    c.fillStyle = '#060a0d';
    c.strokeStyle = bossPhase === 2 ? '#ff6b29' : '#2d4a45';
    c.lineWidth = 5;
    c.beginPath(); c.ellipse(ARENA.x, ARENA.y, 112, 84, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = bossPhase === 2 ? 'rgba(255, 92, 32, 0.22)' : 'rgba(60, 227, 208, 0.1)';
    c.beginPath(); c.ellipse(ARENA.x, ARENA.y, 82, 60, 0, 0, TAU); c.fill();
    c.restore();

    // 5. Այրված Դարպասների մարող խարույկը
    const flick = 0.85 + Math.sin(t * 12) * 0.15;
    c.save();
    c.fillStyle = 'rgba(0,0,0,0.45)';
    c.beginPath(); c.ellipse(CAMPFIRE.x, CAMPFIRE.y + 4, 24, 14, 0, 0, TAU); c.fill();
    c.strokeStyle = '#3b2416'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(CAMPFIRE.x - 14, CAMPFIRE.y - 4); c.lineTo(CAMPFIRE.x + 14, CAMPFIRE.y + 6);
    c.moveTo(CAMPFIRE.x - 14, CAMPFIRE.y + 6); c.lineTo(CAMPFIRE.x + 14, CAMPFIRE.y - 4);
    c.stroke();
    c.fillStyle = `rgba(255, 130, 40, ${0.82 * flick})`;
    c.beginPath();
    c.moveTo(CAMPFIRE.x - 9, CAMPFIRE.y + 2);
    c.quadraticCurveTo(CAMPFIRE.x, CAMPFIRE.y - 26 * flick, CAMPFIRE.x + 9, CAMPFIRE.y + 2);
    c.fill();
    c.fillStyle = '#ffe08a';
    c.beginPath();
    c.moveTo(CAMPFIRE.x - 4, CAMPFIRE.y + 2);
    c.quadraticCurveTo(CAMPFIRE.x, CAMPFIRE.y - 14 * flick, CAMPFIRE.x + 4, CAMPFIRE.y + 2);
    c.fill();
    c.restore();

    // 6. Կոճղերը արահետում
    for (const st of STUMPS) {
      c.drawImage(state.stumpSprite, st.x - 42, st.y - 34);
    }

    // 7. Քարե լապտերների հիմքն ու լույսը
    for (const l of state.lanterns) {
      const f = 0.88 + Math.sin(t * 9 + l.id) * 0.12;
      c.save();
      c.fillStyle = 'rgba(0,0,0,0.48)';
      c.beginPath(); c.ellipse(l.x, l.y + 8, 16, 7, 0, 0, TAU); c.fill();
      c.fillStyle = '#333f47';
      c.strokeStyle = '#090d11';
      c.lineWidth = 2;
      c.fillRect(l.x - 8, l.y - 22, 16, 30);
      c.strokeRect(l.x - 8, l.y - 22, 16, 30);
      c.fillStyle = l.lit ? '#f5b942' : '#254d52';
      c.beginPath(); c.roundRect(l.x - 7, l.y - 38, 14, 16, 3); c.fill(); c.stroke();
      c.fillStyle = '#263138';
      c.beginPath();
      c.moveTo(l.x - 14, l.y - 38); c.lineTo(l.x, l.y - 50); c.lineTo(l.x + 14, l.y - 38);
      c.closePath(); c.fill(); c.stroke();
      if (l.lit) {
        c.globalCompositeOperation = 'lighter';
        const g = c.createRadialGradient(l.x, l.y - 30, 2, l.x, l.y - 30, 62 * f);
        g.addColorStop(0, 'rgba(255, 224, 130, 0.55)');
        g.addColorStop(1, 'rgba(255, 165, 45, 0)');
        c.fillStyle = g;
        c.beginPath(); c.arc(l.x, l.y - 30, 62 * f, 0, TAU); c.fill();
      } else {
        // Հազիվ նկատվող հուշող առկայծում
        c.fillStyle = `rgba(60, 227, 208, ${0.22 + Math.sin(l.pulse) * 0.16})`;
        c.beginPath(); c.arc(l.x, l.y - 30, 5, 0, TAU); c.fill();
      }
      c.restore();
    }
  }

  function drawPillar(c, e, t) {
    const flash = e.hitFlash > 0;
    const pulse = 0.5 + Math.sin(t * 4.5 + e.phase) * 0.5;
    c.save();
    c.fillStyle = 'rgba(0,0,0,0.55)';
    c.beginPath(); c.ellipse(e.x, e.y + 12, 30, 12, 0, 0, TAU); c.fill();

    c.fillStyle = flash ? '#ffffff' : '#242233';
    c.strokeStyle = '#07060d';
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(e.x - 20, e.y + 12);
    c.lineTo(e.x - 16, e.y - 54);
    c.lineTo(e.x, e.y - 72);
    c.lineTo(e.x + 16, e.y - 54);
    c.lineTo(e.x + 20, e.y + 12);
    c.closePath();
    c.fill();
    c.stroke();

    if (!flash) {
      c.strokeStyle = `rgba(179, 136, 255, ${0.55 + pulse * 0.45})`;
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(e.x, e.y - 54); c.lineTo(e.x, e.y - 4);
      c.moveTo(e.x - 9, e.y - 38); c.lineTo(e.x + 9, e.y - 26);
      c.moveTo(e.x + 9, e.y - 38); c.lineTo(e.x - 9, e.y - 26);
      c.stroke();
    }

    // Փոքր HP գիծ՝ սյան վերևում
    const bw = 44;
    const pct = clamp(e.hp / e.maxHp, 0, 1);
    c.fillStyle = 'rgba(0,0,0,0.65)';
    c.fillRect(e.x - bw / 2, e.y - 84, bw, 5);
    c.fillStyle = '#b388ff';
    c.fillRect(e.x - bw / 2, e.y - 84, bw * pct, 5);
    c.restore();
  }

  function drawForeground(c, cam, viewW, viewH, t) {
    ensureSprites();
    // 1. Սև փշերի արգելափակումը (մինչև 3 սյուների քանդվելը)
    if (!state.gateOpen) {
      c.save();
      for (let y = -125; y <= 125; y += 22) {
        const sway = Math.sin(t * 2.5 + y * 0.1) * 3;
        c.fillStyle = '#140f19';
        c.strokeStyle = '#060408';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(GATE_X - 18, y + 12);
        c.lineTo(GATE_X + sway, y - 34);
        c.lineTo(GATE_X + 18, y + 12);
        c.closePath();
        c.fill();
        c.stroke();

        c.strokeStyle = `rgba(179, 136, 255, ${0.28 + Math.sin(t * 3 + y) * 0.15})`;
        c.lineWidth = 1.4;
        c.stroke();
      }
      c.restore();
    }

    // 2. Քանդված դարպասի փշի բեկորներ
    for (const sp of state.splinters) {
      c.save();
      c.globalAlpha = Math.max(0, sp.life);
      c.translate(sp.x, sp.y);
      c.rotate(sp.rot);
      c.fillStyle = '#1f1626';
      c.fillRect(-10, -3, 20, 6);
      c.restore();
    }

    // 3. Արտաքին անտառի խիտ ծառերը (միայն տեսանելի հատվածը)
    const step = 104;
    const x0 = Math.floor((cam.x - viewW * 0.65 - 120) / step) * step;
    const x1 = Math.ceil((cam.x + viewW * 0.65 + 120) / step) * step;
    const y0 = Math.floor((cam.y - viewH * 0.65 - 120) / step) * step;
    const y1 = Math.ceil((cam.y + viewH * 0.65 + 120) / step) * step;

    for (let gy = y0; gy <= y1; gy += step) {
      for (let gx = x0; gx <= x1; gx += step) {
        const jx = gx + (hash(gx, gy, 1) - 0.5) * 44;
        const jy = gy + (hash(gx, gy, 2) - 0.5) * 38;
        if (sdfWalkable(jx, jy) < 34) continue;
        const spr = state.treeSprites[Math.floor(hash(gx, gy, 3) * state.treeSprites.length)];
        c.drawImage(spr, jx - 80, jy - 160);
      }
    }

    // 4. Լողացող տերևներ և փայլուն սպորներ
    c.save();
    for (const m of state.forestMotes) {
      const mx = cam.x + m.ox;
      const my = cam.y + m.oy;
      if (m.kind === 'leaf') {
        c.save();
        c.translate(mx, my);
        c.rotate(m.phase * 0.7);
        c.fillStyle = 'rgba(42, 92, 76, 0.72)';
        c.beginPath();
        c.ellipse(0, 0, m.r, m.r * 0.45, 0, 0, TAU);
        c.fill();
        c.restore();
      } else {
        c.globalAlpha = 0.35 + Math.sin(m.phase) * 0.28;
        c.fillStyle = m.color;
        c.beginPath();
        c.arc(mx, my, m.r, 0, TAU);
        c.fill();
      }
    }
    c.restore();
  }

  // Ճշգրիտ մթության շերտ՝ հակադարձ տրանսֆորմով (երբեք սև ուղղանկյուն չի կտրվում)
  function drawDarkness(c, cam, viewW, viewH, player, enemies, t) {
    if (!player) return;
    const hole = ensureHole();
    const cw = c.canvas ? c.canvas.width : viewW;
    const ch = c.canvas ? c.canvas.height : viewH;
    let minX, maxX, minY, maxY;
    const m = typeof c.getTransform === 'function' ? c.getTransform() : null;
    const det = m ? (m.a * m.d - m.b * m.c) : 0;

    if (m && Math.abs(det) > 1e-6) {
      const inv = m.inverse();
      const pt = (sx, sy) => ({
        x: inv.a * sx + inv.c * sy + inv.e,
        y: inv.b * sx + inv.d * sy + inv.f
      });
      const p0 = pt(0, 0), p1 = pt(cw, 0), p2 = pt(0, ch), p3 = pt(cw, ch);
      minX = Math.min(p0.x, p1.x, p2.x, p3.x);
      maxX = Math.max(p0.x, p1.x, p2.x, p3.x);
      minY = Math.min(p0.y, p1.y, p2.y, p3.y);
      maxY = Math.max(p0.y, p1.y, p2.y, p3.y);
    } else {
      minX = cam.x - viewW * 0.5; maxX = cam.x + viewW * 0.5;
      minY = cam.y - viewH * 0.5; maxY = cam.y + viewH * 0.5;
    }

    const pad = 64;
    const K = Math.max(4, Math.ceil(Math.max(maxX - minX + pad * 2, maxY - minY + pad * 2) / 1024));
    const x0 = Math.floor((minX - pad) / K) * K;
    const y0 = Math.floor((minY - pad) / K) * K;
    const w = Math.max(1, Math.ceil((maxX + pad - x0) / K));
    const h = Math.max(1, Math.ceil((maxY + pad - y0) / K));

    if (!state.darkCanvas || state.darkCanvas.width !== w || state.darkCanvas.height !== h) {
      const [cv, dc] = makeCanvas(w, h);
      state.darkCanvas = cv;
      state.darkCtx = dc;
    }

    const d = state.darkCtx;
    const bossPhase = window.ForestEnemies ? window.ForestEnemies.getBossPhase() : 0;
    const fogAlpha = bossPhase === 2 ? 0.78 : 0.62;

    d.save();
    d.globalCompositeOperation = 'source-over';
    d.clearRect(0, 0, w, h);
    d.fillStyle = `rgba(4, 10, 15, ${fogAlpha})`;
    d.fillRect(0, 0, w, h);

    d.globalCompositeOperation = 'destination-out';
    const cut = (wx, wy, rad) => {
      const r = rad / K;
      d.drawImage(hole, (wx - x0) / K - r, (wy - y0) / K - r, r * 2, r * 2);
    };

    const flick = 1 + Math.sin(t * 7.3) * 0.02 + Math.sin(t * 17) * 0.01;
    cut(player.x, player.y, 295 * flick);
    cut(CAMPFIRE.x, CAMPFIRE.y, 240 * flick);

    // Մշտապես վառված քարե լապտերներ
    for (const l of state.lanterns) {
      if (l.lit) cut(l.x, l.y - 24, 350 * (0.97 + Math.sin(t * 6 + l.id) * 0.03));
    }

    // Ռունային սյուները թույլ լուսարձակում են
    PILLAR_DEFS.forEach((p, idx) => {
      if (state.pillarsStatus[idx]) cut(p.x, p.y - 25, 145);
    });

    // Արմատների Գահը
    if (state.zone === 'arena' || state.bossSpawned) {
      cut(ARENA.x, ARENA.y, bossPhase === 2 ? 320 : 410);
    }

    // Բոսի լույսը
    if (enemies) {
      const boss = enemies.find(e => e.isForestBoss && e.hp > 0);
      if (boss) cut(boss.x, boss.y, bossPhase === 2 ? 260 : 200);
    }
    d.restore();

    c.save();
    c.globalCompositeOperation = 'source-over';
    c.drawImage(state.darkCanvas, x0, y0, w * K, h * K);
    c.restore();
  }

  function drawScreenOverlay(c, viewW, viewH) {
    if (!state.active) return;
    if (state.fadeAlpha > 0.01) {
      c.save();
      c.fillStyle = `rgba(3, 7, 11, ${clamp(state.fadeAlpha, 0, 1).toFixed(3)})`;
      c.fillRect(0, 0, viewW, viewH);
      c.restore();
    }
    if (state.titleTimer > 0) {
      const a = state.titleTimer > 2.6
        ? (3.4 - state.titleTimer) / 0.8
        : state.titleTimer < 0.8 ? state.titleTimer / 0.8 : 1;
      c.save();
      c.globalAlpha = clamp(a, 0, 1);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#3ce3d0';
      c.font = '800 15px "Noto Sans Armenian", sans-serif';
      c.fillText('Գ Լ Ո Ւ Խ  2', viewW / 2, viewH * 0.34 - 28);
      c.strokeStyle = 'rgba(0,0,0,0.88)';
      c.lineWidth = 6;
      c.font = '900 34px "Noto Sans Armenian", sans-serif';
      c.strokeText('ԱՆԻԾՎԱԾ ԱՆՏԱՌԸ', viewW / 2, viewH * 0.34 + 6);
      c.fillStyle = '#f5e4b8';
      c.fillText('ԱՆԻԾՎԱԾ ԱՆՏԱՌԸ', viewW / 2, viewH * 0.34 + 6);
      c.restore();
    }
  }

  // Մենյուում ավելացնում է 2-րդ քարտեզի մաքուր կոճակ (index.html չխմբագրելու համար)
  function injectMenuButton() {
    if (document.getElementById('btnPlayForest')) return;
    const btnPlay = document.getElementById('btnPlay');
    if (!btnPlay || !btnPlay.parentElement) return;
    const btn = document.createElement('button');
    btn.id = 'btnPlayForest';
    btn.type = 'button';
    btn.className = 'btn-ghost w-full py-2.5 rounded-xl text-sm font-extrabold border border-[#3ce3d0]/45 text-[#3ce3d0] hover:bg-[#3ce3d0]/10 transition mt-2';
    btn.textContent = 'ԳԼՈՒԽ 2․ ԱՆԻԾՎԱԾ ԱՆՏԱՌԸ';
    btn.onclick = () => {
      if (typeof window.startNewGame === 'function') window.startNewGame('cursed_forest');
    };
    btnPlay.parentElement.insertBefore(btn, btnPlay.nextSibling);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectMenuButton);
  } else {
    injectMenuButton();
  }

  window.CursedForest = {
    reset,
    isActive: () => state.active,
    moveWithCollision,
    resolveCircle,
    spawnPillars,
    seedPickups,
    isPointLit,
    tryLightLanternNear,
    onPillarDestroyed,
    update,
    drawGround,
    drawPillar,
    drawForeground,
    drawDarkness,
    drawScreenOverlay,
    isBossDefeated: () => state.bossDefeated,
    getArenaCenter: () => ({ x: ARENA.x, y: ARENA.y })
  };
})();
