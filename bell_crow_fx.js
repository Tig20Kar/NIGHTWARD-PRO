(function () {
  'use strict';

  const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);

  // ================= 1. ԶԱՆԳԻ ՖԻԶԻԿԱ, ՎԻԲՐԱՑԻԱ ԵՎ ԱԼԻՔՆԵՐ =================
  const G_OVER_L = 14.0;   // ծանր գյուղական զանգի իներցիա (~1.68վ պարբերություն)
  const DAMPING = 0.72;    // բնական մարում

  const Bell = {
    angle: 0,
    omega: 0,
    pullDir: 1,
    windupTimer: 0,
    windupDuration: 0.2,
    waitingImpact: false,
    releaseTimer: 0,
    impactFailsafe: 0.48,
    pendingPower: 1,
    pendingOnImpact: null,

    vibration: 0,
    shake: 0,
    rimFlash: 0,
    jitterX: 0,
    jitterY: 0,
    shakeX: 0,
    shakeY: 0,
    time: 0,

    waves: [],
    particles: [],

    strike(power = 1, onImpact = null) {
      const p = clamp(power, 0.5, 1.6);
      this.pullDir = -this.pullDir;
      this.pendingPower = p;
      this.pendingOnImpact = onImpact;
      this.windupDuration = 0.2;
      this.windupTimer = this.windupDuration;
      this.waitingImpact = true;
      this.releaseTimer = 0;
      this.impactFailsafe = 0.5;
    },

    triggerImpact(power, cb) {
      this.waitingImpact = false;
      this.vibration = Math.min(1.4, 0.92 * power);
      this.shake = Math.min(1.4, 0.85 * power);
      this.rimFlash = 1.0;

      // 3 հաջորդական ձայնային ալիք
      for (let i = 0; i < 3; i++) {
        this.waves.push({
          delay: i * 0.11,
          r: 22,
          maxR: (260 + i * 85) * power,
          life: 0,
          maxLife: 0.85 + i * 0.24,
          alpha: 0.72 - i * 0.16,
          lineW: 3.6 - i * 0.7
        });
      }

      // Փայտե հենակից թափվող փոշի
      for (let i = 0; i < 12; i++) {
        this.particles.push({
          kind: 'dust',
          x: (Math.random() - 0.5) * 90,
          y: -8 + Math.random() * 14,
          vx: (Math.random() - 0.5) * 28,
          vy: 14 + Math.random() * 28,
          size: 1.8 + Math.random() * 2.6,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.9
        });
      }

      // Բրոնզե եզրի նուրբ կայծեր
      for (let i = 0; i < 10; i++) {
        const side = Math.sign(this.angle || -this.pullDir) || 1;
        const ang = (side > 0 ? 0.1 : Math.PI - 0.1) + (Math.random() - 0.5) * 1.1;
        const spd = 55 + Math.random() * 105 * power;
        this.particles.push({
          kind: 'spark',
          x: side * 18 + (Math.random() - 0.5) * 8,
          y: 60 + Math.random() * 10,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 20,
          size: 1.5 + Math.random() * 1.6,
          life: 0,
          maxLife: 0.35 + Math.random() * 0.25
        });
      }

      // Զանգի իրական ձայնը կանչվում է հենց լեզվակի հարվածի պահին
      if (typeof cb === 'function') cb();
    },

    update(rawDt) {
      const dt = Math.min(0.05, Math.max(0.0001, rawDt || 0.016));
      this.time += dt;

      if (this.windupTimer > 0) {
        // Հետ քաշվելու (anticipation) փուլ՝ նախքան առաջ նետվելը
        this.windupTimer -= dt;
        const target = this.pullDir * Math.min(0.24, 0.15 * this.pendingPower);
        const k = 1 - Math.exp(-13 * dt);
        this.angle += (target - this.angle) * k;
        this.omega = 0;

        if (this.windupTimer <= 0) {
          this.omega = -this.pullDir * (0.95 + 0.42 * this.pendingPower);
          this.releaseTimer = 0;
        }
      } else {
        const prevOmega = this.omega;
        const alpha = -G_OVER_L * Math.sin(this.angle) - DAMPING * this.omega;
        this.omega += alpha * dt;
        this.angle += this.omega * dt;

        // Չանցնի փայտե սյուների միջով
        if (this.angle > 0.46) { this.angle = 0.46; this.omega *= -0.35; }
        if (this.angle < -0.46) { this.angle = -0.46; this.omega *= -0.35; }

        if (this.waitingImpact) {
          this.releaseTimer += dt;
          const reversed = this.releaseTimer > 0.12 && prevOmega * this.omega <= 0;
          if (reversed || this.releaseTimer >= this.impactFailsafe) {
            const cb = this.pendingOnImpact;
            this.pendingOnImpact = null;
            this.triggerImpact(this.pendingPower, cb);
          }
        }
      }

      // Մետաղական դող (վիբրացիա) և կամերայի միկրո-ցնցում
      this.vibration = Math.max(0, this.vibration - dt * 1.45);
      this.shake = Math.max(0, this.shake - dt * 2.1);
      this.rimFlash = Math.max(0, this.rimFlash - dt * 3.2);

      const v2 = this.vibration * this.vibration;
      this.jitterX = Math.sin(this.time * 92) * 3.2 * v2;
      this.jitterY = Math.cos(this.time * 117) * 1.8 * v2;

      const s2 = this.shake * this.shake;
      this.shakeX = (Math.sin(this.time * 68) + Math.cos(this.time * 103) * 0.5) * 4.5 * s2;
      this.shakeY = (Math.cos(this.time * 74) + Math.sin(this.time * 91) * 0.5) * 3.2 * s2;

      // Ալիքների թարմացում
      for (let i = this.waves.length - 1; i >= 0; i--) {
        const w = this.waves[i];
        if (w.delay > 0) { w.delay -= dt; continue; }
        w.life += dt;
        const t = w.life / w.maxLife;
        if (t >= 1) { this.waves.splice(i, 1); continue; }
        const eased = 1 - Math.pow(1 - t, 3);
        w.r = 22 + (w.maxR - 22) * eased;
      }

      // Փոշի և կայծեր
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life += dt;
        if (pt.life >= pt.maxLife) { this.particles.splice(i, 1); continue; }
        if (pt.kind === 'dust') {
          pt.vx *= Math.exp(-1.5 * dt);
          pt.vy += 12 * dt;
          pt.x += (pt.vx + Math.sin(this.time * 4 + i) * 8) * dt;
          pt.y += pt.vy * dt;
        } else {
          pt.vx *= Math.exp(-3.5 * dt);
          pt.vy += 190 * dt;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
        }
      }
    },

    getTransform() {
      const vib = this.vibration * this.vibration;
      const pulse = Math.sin(this.time * 76) * 0.032 * vib;
      return {
        angle: this.angle,
        // Լեզվակը զանգից մի փոքր ուշանում է և հարվածում ներքին եզրին
        clapperAngle: clamp(-this.angle * 0.55 - this.omega * 0.14, -0.22, 0.22),
        jitterX: this.jitterX,
        jitterY: this.jitterY,
        scaleX: 1 + pulse,
        scaleY: 1 - pulse * 0.7,
        shadowOffsetX: Math.sin(this.angle) * 26,
        rimFlash: this.rimFlash,
        vibration: this.vibration,
        shakeX: this.shakeX,
        shakeY: this.shakeY
      };
    },

    drawEffects(c, pivotX, pivotY, bellH = 76) {
      const mouthX = pivotX + Math.sin(this.angle) * bellH * 0.72;
      const mouthY = pivotY + Math.cos(this.angle) * bellH * 0.80;

      c.save();

      // 1. Ձայնային էլիպսաձև ալիքներ (2.5D հրապարակի վրա)
      for (const w of this.waves) {
        if (w.delay > 0) continue;
        const p = w.life / w.maxLife;
        const a = w.alpha * (1 - p);
        const rx = w.r;
        const ry = w.r * 0.56;

        c.beginPath();
        c.ellipse(mouthX, mouthY, rx, ry, 0, 0, Math.PI * 2);
        c.strokeStyle = `rgba(255, 224, 152, ${a.toFixed(3)})`;
        c.lineWidth = Math.max(0.8, w.lineW * (1 - p * 0.65));
        c.stroke();

        c.beginPath();
        c.ellipse(mouthX, mouthY, rx * 1.04, ry * 1.04, 0, 0, Math.PI * 2);
        c.strokeStyle = `rgba(186, 210, 255, ${(a * 0.45).toFixed(3)})`;
        c.lineWidth = 1.2;
        c.stroke();
      }

      // 2. Հարվածի պահին բրոնզե եզրի լույս
      if (this.rimFlash > 0.01) {
        const g = c.createRadialGradient(mouthX, mouthY, 4, mouthX, mouthY, 64);
        g.addColorStop(0, `rgba(255, 232, 168, ${(0.52 * this.rimFlash).toFixed(3)})`);
        g.addColorStop(0.55, `rgba(255, 194, 96, ${(0.18 * this.rimFlash).toFixed(3)})`);
        g.addColorStop(1, 'rgba(255, 194, 96, 0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(mouthX, mouthY, 64, 0, Math.PI * 2);
        c.fill();
      }

      // 3. Փոշի և կայծեր
      for (const pt of this.particles) {
        const a = 1 - pt.life / pt.maxLife;
        if (pt.kind === 'dust') {
          c.fillStyle = `rgba(195, 185, 168, ${(a * 0.48).toFixed(3)})`;
          c.beginPath();
          c.arc(pivotX + pt.x, pivotY + pt.y, pt.size, 0, Math.PI * 2);
          c.fill();
        } else {
          c.fillStyle = `rgba(255, 224, 145, ${(a * 0.9).toFixed(3)})`;
          c.beginPath();
          c.arc(pivotX + pt.x, pivotY + pt.y, pt.size, 0, Math.PI * 2);
          c.fill();
        }
      }

      c.restore();
    },

    reset() {
      this.angle = 0; this.omega = 0; this.windupTimer = 0;
      this.waitingImpact = false; this.pendingOnImpact = null;
      this.vibration = 0; this.shake = 0; this.rimFlash = 0;
      this.jitterX = 0; this.jitterY = 0; this.shakeX = 0; this.shakeY = 0;
      this.waves.length = 0; this.particles.length = 0;
    }
  };

  // ================= 2. ԱԳՌԱՎՆԵՐԻ ՁԱՅՆԵՐ (WEB AUDIO) =================
  let audioCtx = null;
  let noiseBuf = null;

  function getAudioCtx() {
    try {
      if (window.sfxMuted) return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return audioCtx;
    } catch {
      return null;
    }
  }

  function getNoiseBuffer(ctx) {
    if (noiseBuf) return noiseBuf;
    const len = Math.floor(ctx.sampleRate * 0.6);
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return noiseBuf;
  }

  function connectPan(ctx, node, pan) {
    if (typeof ctx.createStereoPanner === 'function') {
      const p = ctx.createStereoPanner();
      p.pan.value = clamp(pan, -0.95, 0.95);
      node.connect(p);
      p.connect(ctx.destination);
    } else {
      node.connect(ctx.destination);
    }
  }

  function playSingleCaw(pan = 0, pitchMul = 1, gainMul = 1, delay = 0) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const dur = 0.24 + Math.random() * 0.1;
    const vol = (typeof window.sfxVolume === 'number' ? window.sfxVolume : 1) * 0.085 * gainMul;
    if (vol <= 0.002) return;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    const base = (590 + Math.random() * 140) * pitchMul;
    osc1.frequency.setValueAtTime(base * 0.92, t0);
    osc1.frequency.linearRampToValueAtTime(base * 1.12, t0 + 0.04);
    osc1.frequency.exponentialRampToValueAtTime(base * 0.68, t0 + dur);
    osc2.frequency.setValueAtTime(base * 1.48, t0);
    osc2.frequency.exponentialRampToValueAtTime(base * 0.92, t0 + dur);

    // Խռպոտ կոկորդի դող (AM flutter)
    const amGain = ctx.createGain();
    amGain.gain.setValueAtTime(0.76, t0);
    const lfo = ctx.createOscillator();
    const lfoDepth = ctx.createGain();
    lfo.frequency.setValueAtTime(38 + Math.random() * 10, t0);
    lfoDepth.gain.setValueAtTime(0.22, t0);
    lfo.connect(lfoDepth);
    lfoDepth.connect(amGain.gain);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1180 * pitchMul, t0);
    filter.frequency.linearRampToValueAtTime(860 * pitchMul, t0 + dur);
    filter.Q.setValueAtTime(2.6, t0);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vol, t0 + 0.025);
    env.gain.setValueAtTime(vol * 0.85, t0 + dur * 0.62);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    // Թեթև խշշոց կոկորդի մեջ
    const noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuffer(ctx);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.28, t0);

    osc1.connect(filter);
    osc2.connect(filter);
    noise.connect(nGain);
    nGain.connect(filter);
    filter.connect(amGain);
    amGain.connect(env);
    connectPan(ctx, env, pan);

    osc1.start(t0); osc2.start(t0); lfo.start(t0); noise.start(t0);
    osc1.stop(t0 + dur + 0.02);
    osc2.stop(t0 + dur + 0.02);
    lfo.stop(t0 + dur + 0.02);
    noise.stop(t0 + dur + 0.02);
  }

  function playCaw(pan = 0, pitchMul = 1, gainMul = 1, doubleCaw = false) {
    playSingleCaw(pan, pitchMul, gainMul, 0);
    if (doubleCaw) {
      playSingleCaw(pan + (Math.random() - 0.5) * 0.12, pitchMul * 0.94, gainMul * 0.8, 0.21);
    }
  }

  function playWingBurst(pan = 0, gainMul = 1) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const baseVol = (typeof window.sfxVolume === 'number' ? window.sfxVolume : 1) * 0.11 * gainMul;
    if (baseVol <= 0.002) return;

    for (let i = 0; i < 4; i++) {
      const t0 = ctx.currentTime + i * 0.09 + Math.random() * 0.04;
      const src = ctx.createBufferSource();
      src.buffer = getNoiseBuffer(ctx);
      const filt = ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(360 + Math.random() * 190, t0);
      filt.Q.setValueAtTime(1.1, t0);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(baseVol * (0.9 - i * 0.15), t0 + 0.03);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);

      src.connect(filt);
      filt.connect(env);
      connectPan(ctx, env, pan);
      src.start(t0);
      src.stop(t0 + 0.13);
    }
  }

  // ================= 3. ԱԳՌԱՎՆԵՐԻ ԵՐԱՄ ԵՎ ՓԵՏՈՒՐՆԵՐ =================
  const Crows = {
    crows: [],
    feathers: [],
    lastBounds: { cx: 0, cy: 0, halfW: 640, halfH: 360 },

    resolveBounds(b) {
      if (b) { this.lastBounds = b; return b; }
      const z = Math.max(0.25, window._villageZoomCurrent || 1);
      const vw = typeof window.viewW === 'number' ? window.viewW : window.innerWidth;
      const vh = typeof window.viewH === 'number' ? window.viewH : window.innerHeight;
      const c = window.cam || { x: 0, y: 0 };
      this.lastBounds = { cx: c.x, cy: c.y, halfW: vw / (2 * z), halfH: vh / (2 * z) };
      return this.lastBounds;
    },

    scatter(direction = 'leftToRight', opts = {}) {
      const b = this.resolveBounds(opts.bounds);
      const dir = direction === 'rightToLeft' ? -1 : 1;
      const count = opts.count || (dir > 0 ? 12 : 16);
      const speedMul = opts.speedMul || 1;
      const centerY = opts.centerY !== undefined ? opts.centerY : b.cy + 40;
      const spreadY = opts.spreadY !== undefined ? opts.spreadY : b.halfH * 1.1;

      const startX = b.cx - dir * (b.halfW + 100);
      const cawTotal = opts.cawCount !== undefined ? opts.cawCount : (dir > 0 ? 4 : 5);
      const cawGap = Math.max(1, Math.floor(count / Math.max(1, cawTotal)));

      playWingBurst(-dir * 0.72, 0.9);
      playCaw(-dir * 0.65, 0.95 + Math.random() * 0.14, 1.0, true);

      for (let i = 0; i < count; i++) {
        const z = 70 + Math.random() * 115;
        const speed = (245 + Math.random() * 115) * speedMul;
        const shouldCaw = cawTotal > 0 && i % cawGap === 0 && i > 0;
        this.crows.push({
          x: startX - dir * (Math.random() * 110),
          y: centerY + (Math.random() - 0.5) * spreadY,
          z,
          baseZ: z,
          dir,
          vx: dir * speed,
          vy: (Math.random() - 0.5) * 48 - 18,
          scale: 0.85 + Math.random() * 0.52,
          flapPhase: Math.random() * Math.PI * 2,
          flapSpeed: 10.5 + Math.random() * 4.5,
          glideTimer: 0,
          delay: i * 0.055 + Math.random() * 0.24,
          swayPhase: Math.random() * Math.PI * 2,
          featherTimer: 0.4 + Math.random() * 1.2,
          cawTimer: shouldCaw ? (0.35 + Math.random() * 0.85) : 999
        });
      }
    },

    dropFeathers(cx, cy, count = 10, spread = 140) {
      for (let i = 0; i < count; i++) {
        this.feathers.push({
          x: cx + (Math.random() - 0.5) * spread,
          y: cy - 30 + (Math.random() - 0.5) * 70,
          z: 55 + Math.random() * 95,
          sway: Math.random() * Math.PI * 2,
          rot: Math.random() * Math.PI * 2,
          size: 4 + Math.random() * 3.5,
          fallSpd: 14 + Math.random() * 12,
          life: 0,
          maxLife: 4.5 + Math.random() * 2.5
        });
      }
    },

    update(rawDt, bounds) {
      const dt = Math.min(0.05, Math.max(0.0001, rawDt || 0.016));
      const b = this.resolveBounds(bounds);

      for (let i = this.crows.length - 1; i >= 0; i--) {
        const cr = this.crows[i];
        if (cr.delay > 0) { cr.delay -= dt; continue; }

        cr.swayPhase += dt * 3.1;
        cr.x += cr.vx * dt;
        cr.y += (cr.vy + Math.sin(cr.swayPhase) * 26) * dt;
        cr.z = cr.baseZ + Math.cos(cr.swayPhase * 0.9) * 16;

        // Թևերի թափահարում և կարճ սահելու պահեր
        if (cr.glideTimer > 0) {
          cr.glideTimer -= dt;
        } else {
          cr.flapPhase += cr.flapSpeed * dt;
          if (Math.random() < dt * 0.45) cr.glideTimer = 0.25 + Math.random() * 0.35;
        }

        // Երամի հետ ստերեո «կռա»
        cr.cawTimer -= dt;
        if (cr.cawTimer <= 0) {
          cr.cawTimer = 1.6 + Math.random() * 1.4;
          const pan = (cr.x - b.cx) / Math.max(1, b.halfW);
          if (Math.abs(pan) < 1.1) {
            playCaw(pan, 0.88 + Math.random() * 0.28, 0.85, Math.random() < 0.4);
          }
        }

        // Թափվող փետուրներ թռիչքի ժամանակ
        cr.featherTimer -= dt;
        if (cr.featherTimer <= 0 && this.feathers.length < 40) {
          cr.featherTimer = 1.3 + Math.random() * 1.8;
          this.feathers.push({
            x: cr.x, y: cr.y, z: cr.z,
            sway: Math.random() * Math.PI * 2,
            rot: Math.random() * Math.PI * 2,
            size: 3.5 + Math.random() * 3,
            fallSpd: 15 + Math.random() * 12,
            life: 0,
            maxLife: 4.0 + Math.random() * 2.0
          });
        }

        if (cr.dir > 0 && cr.x > b.cx + b.halfW + 170) this.crows.splice(i, 1);
        else if (cr.dir < 0 && cr.x < b.cx - b.halfW - 170) this.crows.splice(i, 1);
      }

      for (let i = this.feathers.length - 1; i >= 0; i--) {
        const f = this.feathers[i];
        f.life += dt;
        f.sway += dt * 2.4;
        if (f.z > 0) {
          f.z = Math.max(0, f.z - f.fallSpd * dt);
          f.x += Math.sin(f.sway) * 18 * dt;
          f.rot += Math.cos(f.sway) * 1.4 * dt;
        }
        if (f.life >= f.maxLife) this.feathers.splice(i, 1);
      }
    },

    draw(c) {
      if (!this.crows.length && !this.feathers.length) return;
      c.save();

      // 1. Գետնի ստվերները՝ սալիկների վրա (2.5D խորության զգացում)
      for (const cr of this.crows) {
        if (cr.delay > 0) continue;
        const altRatio = clamp(cr.z / 220, 0.2, 1);
        const sScale = cr.scale * (1.05 - altRatio * 0.35);
        c.fillStyle = `rgba(3, 4, 10, ${(0.34 - altRatio * 0.14).toFixed(3)})`;
        c.beginPath();
        c.ellipse(cr.x, cr.y, 13 * sScale, 5.5 * sScale, 0, 0, Math.PI * 2);
        c.fill();
      }

      // 2. Դանդաղ թափվող փետուրներ
      for (const f of this.feathers) {
        const a = Math.min(1, (f.maxLife - f.life) / 1.2);
        c.save();
        c.translate(f.x, f.y - f.z);
        c.rotate(f.rot);
        c.globalAlpha = a * 0.9;
        c.fillStyle = '#0c0e14';
        c.beginPath();
        c.ellipse(0, 0, f.size, f.size * 0.34, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }

      // 3. Ագռավները (թևերի շարժում + թեթև կապտավուն եզր, որ մութ տանիքներին էլ երևան)
      for (const cr of this.crows) {
        if (cr.delay > 0) continue;
        const flap = cr.glideTimer > 0 ? -0.22 : Math.sin(cr.flapPhase);
        const bob = -flap * 2.4;

        c.save();
        c.translate(cr.x, cr.y - cr.z + bob);
        c.scale(cr.dir * cr.scale, cr.scale);

        // Հետևի թև
        const wingY = -flap * 12;
        const tipX = -8 - Math.abs(flap) * 3;
        const tipY = wingY * 1.45 - 3;
        c.fillStyle = '#11141c';
        c.beginPath();
        c.moveTo(0, -1);
        c.quadraticCurveTo(-2, wingY * 0.8 - 6, tipX, tipY - 3);
        c.quadraticCurveTo(-4, wingY * 0.25, -5, 2);
        c.closePath();
        c.fill();

        // Պոչ
        c.fillStyle = '#0b0d13';
        c.beginPath();
        c.moveTo(-6, 1);
        c.lineTo(-17, -2);
        c.lineTo(-16, 4);
        c.closePath();
        c.fill();

        // Մարմին և կտուց
        c.beginPath();
        c.ellipse(0, 1, 9, 4.2, -0.1, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.arc(8, -1.5, 3.2, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#2d323e';
        c.beginPath();
        c.moveTo(10.5, -2.5);
        c.lineTo(15.5, -1);
        c.lineTo(10.5, 0.2);
        c.closePath();
        c.fill();

        // Առջևի թև + նուրբ փայլ
        c.fillStyle = '#141822';
        c.strokeStyle = 'rgba(92, 110, 148, 0.52)';
        c.lineWidth = 0.85;
        c.beginPath();
        c.moveTo(1, 0);
        c.quadraticCurveTo(0, wingY * 0.9 - 2, tipX + 3, tipY + 1);
        c.quadraticCurveTo(-3, wingY * 0.35 + 3, -4, 2.5);
        c.closePath();
        c.fill();
        c.stroke();

        c.restore();
      }

      c.restore();
    },

    isActive() { return this.crows.length > 0 || this.feathers.length > 0; },
    clear() { this.crows.length = 0; this.feathers.length = 0; }
  };

  window.VillageBellFX = Bell;
  window.VillageCrowsFX = Crows;
})();
