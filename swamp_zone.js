(function () {
  'use strict';

  const MUD_DRAG = 0.52;          // ճահճի ջրում դանդաղման ուժգնությունը (0.52 = արագության կեսից քիչ պակաս)
  const BOARDWALK_HALF_W = 36;    // փայտե կամրջակի կես լայնությունը
  const MIN_SWAMP_RX = 360;
  const MAX_SWAMP_RX = 920;       // մեծացված առավելագույն լայնություն՝ երկարացված ճանապարհի համար

  let swamp = null;
  let lastTick = 0;
  let lastPX = null;
  let lastPY = null;
  let rippleCd = 0;
  let allyTrack = new Map();
  let ripples = [];
  let splashes = [];

  function hash(a, b, s) {
    let n = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(s | 0, 1442695041);
    n = (n ^ (n >>> 13)) | 0;
    n = Math.imul(n, 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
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

  function getGameState() {
    return typeof gameState !== 'undefined' ? gameState : window.gameState;
  }

  function boardwalkY(lx, rx) {
    return Math.sin((lx / rx) * Math.PI * 1.25) * 20;
  }

  function isInBridgeGap(lx, rx) {
    return (lx > -rx * 0.44 && lx < -rx * 0.25) || (lx > rx * 0.27 && lx < rx * 0.45);
  }

  // Ճահիճը դինամիկ կառուցվում է sanctuary-ի և village-ի ճիշտ մեջտեղում
  function ensureSwamp() {
    const Z = window.NightwardVillageZones;
    if (!Z || !Z.sanctuary || !Z.village) return null;

    const sx = Z.sanctuary.x, sy = Z.sanctuary.y;
    const vx = Z.village.x, vy = Z.village.y;
    const key = `${sx},${sy}|${vx},${vy}`;
    if (swamp && swamp.key === key) return swamp;

    const dx = vx - sx;
    const dy = vy - sy;
    const dist = Math.hypot(dx, dy) || 1;
    const ang = Math.atan2(dy, dx);
    const cx = sx + dx * 0.5;
    const cy = sy + dy * 0.5;
    const rx = Math.max(MIN_SWAMP_RX, Math.min(MAX_SWAMP_RX, dist * 0.34)); // 0.24-ի փոխարեն
    const ry = Math.max(220, Math.min(460, dist * 0.18));                   // մի փոքր էլ ծավալով


    // Տորֆային մուգ ափերի օրգանական բլոբներ
    const banks = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + (hash(i, 1, 11) - 0.5) * 0.35;
      const rf = 0.25 + hash(i, 2, 12) * 0.46;
      banks.push({
        x: Math.cos(a) * rx * rf,
        y: Math.sin(a) * ry * rf,
        rx: rx * (0.28 + hash(i, 3, 13) * 0.2),
        ry: ry * (0.3 + hash(i, 4, 14) * 0.22),
        rot: (hash(i, 5, 15) - 0.5) * 0.5
      });
    }
    banks.push({ x: 0, y: 0, rx: rx * 0.78, ry: ry * 0.72, rot: 0 });

    // Ճահճային ջրի ավազաններ (ներառյալ կամրջակի տակով անցնող ջուրը)
    const pools = [
      { x: -rx * 0.46, y: -ry * 0.28, rx: rx * 0.36, ry: ry * 0.36 },
      { x: -rx * 0.02, y: -ry * 0.34, rx: rx * 0.4, ry: ry * 0.34 },
      { x: rx * 0.46, y: -ry * 0.22, rx: rx * 0.33, ry: ry * 0.34 },
      { x: -rx * 0.36, y: ry * 0.31, rx: rx * 0.37, ry: ry * 0.34 },
      { x: rx * 0.14, y: ry * 0.34, rx: rx * 0.41, ry: ry * 0.33 },
      { x: rx * 0.5, y: ry * 0.24, rx: rx * 0.28, ry: ry * 0.28 },
      { x: -rx * 0.34, y: 0, rx: rx * 0.24, ry: ry * 0.24 },
      { x: rx * 0.36, y: 0, rx: rx * 0.23, ry: ry * 0.24 }
    ];

    // Փայտե տախտակներ և պակասող հատվածներում մամռապատ քարեր
    const planks = [];
    const stones = [];
    const xStart = -rx * 0.98;
    const xEnd = rx * 0.98;
    let idx = 0;
    for (let lx = xStart; lx <= xEnd; lx += 21) {
      const by = boardwalkY(lx, rx);
      if (isInBridgeGap(lx, rx)) {
        if (idx % 2 === 0) {
          stones.push({
            x: lx + (hash(idx, 1, 21) - 0.5) * 10,
            y: by + (hash(idx, 2, 22) - 0.5) * 16,
            r: 17 + hash(idx, 3, 23) * 8,
            rot: (hash(idx, 4, 24) - 0.5) * 0.8
          });
        }
      } else {
        const edgeFade = Math.min(1, Math.min(lx - xStart, xEnd - lx) / 80);
        planks.push({
          x: lx,
          y: by + (hash(idx, 5, 25) - 0.5) * 3.5,
          w: 15 + hash(idx, 6, 26) * 3.2,
          h: (BOARDWALK_HALF_W * 1.92) * (0.9 + hash(idx, 7, 27) * 0.14),
          rot: (hash(idx, 8, 28) - 0.5) * 0.11 + Math.cos((lx / rx) * Math.PI * 1.25) * 0.08 * edgeFade,
          moss: hash(idx, 9, 29) > 0.62,
          tone: hash(idx, 10, 30)
        });
      }
      idx++;
    }

    // Լողացող ջրաշուշաններ
    const lilies = [];
    for (let i = 0; i < 24; i++) {
      const p = pools[i % pools.length];
      const a = hash(i, 1, 41) * Math.PI * 2;
      const rf = 0.18 + hash(i, 2, 42) * 0.62;
      const lx = p.x + Math.cos(a) * p.rx * rf;
      const ly = p.y + Math.sin(a) * p.ry * rf;
      if (Math.abs(ly - boardwalkY(lx, rx)) < BOARDWALK_HALF_W + 14) continue;
      lilies.push({
        x: lx,
        y: ly,
        r: 7.5 + hash(i, 3, 43) * 6.5,
        ang: hash(i, 4, 44) * Math.PI * 2,
        flower: hash(i, 5, 45) > 0.72,
        phase: hash(i, 6, 46) * Math.PI * 2
      });
    }

    // Պղպջակների կետեր ջրի մեջ
    const bubbles = [];
    for (let i = 0; i < 20; i++) {
      const p = pools[i % pools.length];
      const a = hash(i, 1, 51) * Math.PI * 2;
      const rf = 0.15 + hash(i, 2, 52) * 0.65;
      const lx = p.x + Math.cos(a) * p.rx * rf;
      const ly = p.y + Math.sin(a) * p.ry * rf;
      if (Math.abs(ly - boardwalkY(lx, rx)) < BOARDWALK_HALF_W + 6) continue;
      bubbles.push({
        x: lx,
        y: ly,
        period: 2.4 + hash(i, 3, 53) * 2.8,
        offset: hash(i, 4, 54) * 5,
        size: 3.5 + hash(i, 5, 55) * 4.5
      });
    }

    // Օրորվող եղեգների փնջեր ափի եզրերին
    const reeds = [];
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * Math.PI * 2 + (hash(i, 1, 61) - 0.5) * 0.25;
      const rf = 0.64 + hash(i, 2, 62) * 0.31;
      const lx = Math.cos(a) * rx * rf;
      const ly = Math.sin(a) * ry * rf;
      if (Math.abs(ly - boardwalkY(lx, rx)) < BOARDWALK_HALF_W + 26) continue;
      reeds.push({
        x: lx,
        y: ly,
        blades: 3 + Math.floor(hash(i, 3, 63) * 3),
        h: 20 + hash(i, 4, 64) * 16,
        cattail: hash(i, 5, 65) > 0.45,
        phase: hash(i, 6, 66) * Math.PI * 2
      });
    }

    // Չորացած մամռապատ կոճղեր և ստորջրյա արմատներ
    const stumps = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3 + (hash(i, 1, 71) - 0.5) * 0.4;
      const rf = 0.56 + hash(i, 2, 72) * 0.36;
      const lx = Math.cos(a) * rx * rf;
      const ly = Math.sin(a) * ry * rf;
      if (Math.abs(ly - boardwalkY(lx, rx)) < BOARDWALK_HALF_W + 34) continue;
      stumps.push({
        x: lx,
        y: ly,
        r: 12 + hash(i, 3, 73) * 9,
        seed: i * 17 + 3
      });
    }

    // Ճահճային կրակիկներ (огоньки)
    const wisps = [];
    for (let i = 0; i < 11; i++) {
      const p = pools[i % pools.length];
      wisps.push({
        x: p.x + (hash(i, 1, 81) - 0.5) * p.rx * 1.1,
        y: p.y + (hash(i, 2, 82) - 0.5) * p.ry * 1.0,
        phase: hash(i, 3, 83) * Math.PI * 2,
        spd: 0.45 + hash(i, 4, 84) * 0.45,
        rad: 14 + hash(i, 5, 85) * 20,
        teal: i % 3 !== 0
      });
    }

    // Ցածր ճահճային մշուշի ամպեր
    const fogs = [];
    for (let i = 0; i < 8; i++) {
      fogs.push({
        x: (hash(i, 1, 91) - 0.5) * rx * 1.7,
        y: (hash(i, 2, 92) - 0.5) * ry * 1.35,
        rx: 120 + hash(i, 3, 93) * 110,
        ry: 48 + hash(i, 4, 94) * 44,
        spd: 12 + hash(i, 5, 95) * 14,
        phase: hash(i, 6, 96) * Math.PI * 2
      });
    }

    swamp = {
      key, cx, cy, rx, ry, ang,
      cosA: Math.cos(ang), sinA: Math.sin(ang),
      banks, pools, planks, stones, lilies, bubbles, reeds, stumps, wisps, fogs
    };
    window.NightwardSwampZone = { x: cx, y: cy, rx, ry, ang };
    return swamp;
  }

  function toLocal(wx, wy, sw) {
    const dx = wx - sw.cx;
    const dy = wy - sw.cy;
    return {
      lx: dx * sw.cosA + dy * sw.sinA,
      ly: -dx * sw.sinA + dy * sw.cosA
    };
  }

  function isInSwampWater(wx, wy, sw) {
    const { lx, ly } = toLocal(wx, wy, sw);
    if (Math.abs(lx) > sw.rx * 1.05 || Math.abs(ly) > sw.ry * 1.05) return false;

    const by = boardwalkY(lx, sw.rx);
    if (Math.abs(lx) <= sw.rx * 0.99 && Math.abs(ly - by) <= BOARDWALK_HALF_W && !isInBridgeGap(lx, sw.rx)) {
      return false; // փայտե կամրջակի վրա չոր է
    }
    for (const st of sw.stones) {
      if (Math.hypot(lx - st.x, ly - st.y) <= st.r + 4) return false; // քարի վրա չոր է
    }
    for (const p of sw.pools) {
      if (Math.hypot((lx - p.x) / p.rx, (ly - p.y) / p.ry) <= 0.95) return true;
    }
    return false;
  }

  function tickSwamp(sw) {
    const now = performance.now();
    const dt = lastTick ? Math.min(0.06, Math.max(0, (now - lastTick) / 1000)) : 0.016;
    lastTick = now;

    // Ջրի ալիքների և ցայտերի թարմացում
    for (let i = ripples.length - 1; i >= 0; i--) {
      ripples[i].age += dt;
      if (ripples[i].age >= ripples[i].life) ripples.splice(i, 1);
    }
    for (let i = splashes.length - 1; i >= 0; i--) {
      const sp = splashes[i];
      sp.age += dt;
      if (sp.age >= sp.life) { splashes.splice(i, 1); continue; }
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 120 * dt;
    }

    const p = getPlayer();
    if (!p || getGameState() !== 'playing') {
      lastPX = null;
      lastPY = null;
      return;
    }

    if (lastPX === null || lastPY === null) {
      lastPX = p.x;
      lastPY = p.y;
      return;
    }

    const dx = p.x - lastPX;
    const dy = p.y - lastPY;
    const step = Math.hypot(dx, dy);
    const dashing = typeof dashTimer === 'number' && dashTimer > 0;

    if (step > 0.25 && step < 65 && isInSwampWater(p.x, p.y, sw)) {
      if (!dashing && MUD_DRAG > 0) {
        p.x -= dx * MUD_DRAG;
        p.y -= dy * MUD_DRAG;
      }
      rippleCd -= dt;
      if (rippleCd <= 0) {
        rippleCd = dashing ? 0.06 : 0.16;
        ripples.push({ x: p.x, y: p.y + 8, age: 0, life: 0.72, maxR: dashing ? 32 : 22 });
        if (splashes.length < 36) {
          for (let i = 0; i < (dashing ? 4 : 2); i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 24 + Math.random() * 44;
            splashes.push({
              x: p.x,
              y: p.y + 6,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd * 0.5 - 32 - Math.random() * 26,
              age: 0,
              life: 0.38 + Math.random() * 0.2
            });
          }
        }
      }
    }

    lastPX = p.x;
    lastPY = p.y;

    // === ԲՈՏԵՐԻ ՀԵՏՔԵՐԸ, ԱԼԻՔՆԵՐԸ ԵՎ ՑԱՅՏԵՐԸ ՃԱՀՃՈՒՄ ===
    if (window.NWAllies && typeof window.NWAllies.getAllies === 'function') {
      const alliesList = window.NWAllies.getAllies();
      for (let i = 0; i < alliesList.length; i++) {
        const ally = alliesList[i];
        if (!ally || ally.state === 'DEAD' || ally.state === 'DOWNED') {
          allyTrack.delete(ally ? ally.id : i);
          continue;
        }

        let st = allyTrack.get(ally.id);
        if (!st) {
          st = { lastX: ally.x, lastY: ally.y, cd: 0 };
          allyTrack.set(ally.id, st);
          continue;
        }

        const adx = ally.x - st.lastX;
        const ady = ally.y - st.lastY;
        const astep = Math.hypot(adx, ady);

        if (astep > 0.25 && astep < 65 && isInSwampWater(ally.x, ally.y, sw)) {
          // Նույն ջրի դանդաղումը, ինչ գլխավոր հերոսի մոտ
          if (MUD_DRAG > 0) {
            ally.x -= adx * MUD_DRAG;
            ally.y -= ady * MUD_DRAG;
          }

          st.cd -= dt;
          if (st.cd <= 0) {
            st.cd = 0.16;
            ripples.push({ x: ally.x, y: ally.y + 8, age: 0, life: 0.72, maxR: 22 });
            if (splashes.length < 60) {
              for (let k = 0; k < 2; k++) {
                const ang = Math.random() * Math.PI * 2;
                const spd = 24 + Math.random() * 44;
                splashes.push({
                  x: ally.x,
                  y: ally.y + 6,
                  vx: Math.cos(ang) * spd,
                  vy: Math.sin(ang) * spd * 0.5 - 32 - Math.random() * 26,
                  age: 0,
                  life: 0.38 + Math.random() * 0.2
                });
              }
            }
          }
        }

        st.lastX = ally.x;
        st.lastY = ally.y;
      }
    }
  }

  // ===== ՆԿԱՐՈՒՄ (Հիմնական ճահիճ + կամրջակ + եղեգներ) =====
  function drawSwampFloor(c, sw, t) {
    c.save();
    c.translate(sw.cx, sw.cy);
    c.rotate(sw.ang);

    // 1. Արտաքին մուգ տորֆային և մամռապատ ափեր
    c.fillStyle = '#09100c';
    for (const b of sw.banks) {
      c.beginPath();
      c.ellipse(b.x, b.y, b.rx + 12, b.ry + 10, b.rot, 0, Math.PI * 2);
      c.fill();
    }

    c.fillStyle = '#17231a';
    for (const b of sw.banks) {
      c.beginPath();
      c.ellipse(b.x, b.y, b.rx + 3, b.ry + 2, b.rot, 0, Math.PI * 2);
      c.fill();
    }

    c.fillStyle = '#203123';
    for (const b of sw.banks) {
      c.beginPath();
      c.ellipse(b.x, b.y, b.rx * 0.88, b.ry * 0.86, b.rot, 0, Math.PI * 2);
      c.fill();
    }

    // 2. Խորը պղտոր ջրի ավազաններ
    for (const p of sw.pools) {
      // Թաց ցեխե եզր
      c.fillStyle = '#122119';
      c.beginPath();
      c.ellipse(p.x, p.y, p.rx + 9, p.ry + 8, 0, 0, Math.PI * 2);
      c.fill();

      // Հիմնական ճահճի ջուր
      c.save();
      c.translate(p.x, p.y);
      c.scale(1, p.ry / p.rx);
      const wg = c.createRadialGradient(-p.rx * 0.14, -p.rx * 0.12, p.rx * 0.08, 0, 0, p.rx);
      wg.addColorStop(0, '#244a3a');
      wg.addColorStop(0.55, '#153127');
      wg.addColorStop(1, '#0c1d18');
      c.fillStyle = wg;
      c.beginPath();
      c.arc(0, 0, p.rx, 0, Math.PI * 2);
      c.fill();
      c.restore();

      // Թույլ փայլող ափային ալիք
      c.strokeStyle = `rgba(92, 168, 126, ${0.14 + 0.05 * Math.sin(t * 1.6 + p.x * 0.01)})`;
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(p.x, p.y, p.rx * 0.9, p.ry * 0.89, 0, 0, Math.PI * 2);
      c.stroke();
    }

    // 3. Լողացող ջրաշուշանի տերևներ ու ծաղիկներ
    for (const l of sw.lilies) {
      const bob = Math.sin(t * 1.7 + l.phase) * 1.4;
      c.save();
      c.translate(l.x, l.y + bob);
      c.rotate(l.ang + Math.sin(t * 0.9 + l.phase) * 0.06);

      // Տերևի ստվերը ջրի վրա
      c.fillStyle = 'rgba(4, 12, 9, 0.45)';
      c.beginPath();
      c.arc(1.5, 2.2, l.r, 0.25, Math.PI * 2 - 0.25);
      c.lineTo(1.5, 2.2);
      c.closePath();
      c.fill();

      // Տերևը
      c.fillStyle = '#336847';
      c.strokeStyle = '#12261a';
      c.lineWidth = 1.4;
      c.beginPath();
      c.arc(0, 0, l.r, 0.24, Math.PI * 2 - 0.24);
      c.lineTo(0, 0);
      c.closePath();
      c.fill();
      c.stroke();

      c.fillStyle = '#4e8f61';
      c.beginPath();
      c.arc(-l.r * 0.2, -l.r * 0.16, l.r * 0.48, 0.4, Math.PI * 1.4);
      c.fill();

      if (l.flower) {
        c.fillStyle = '#d7b5c4';
        for (let k = 0; k < 5; k++) {
          const fa = (k / 5) * Math.PI * 2;
          c.beginPath();
          c.ellipse(Math.cos(fa) * 3.1, Math.sin(fa) * 3.1, 3.0, 1.5, fa, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = '#f2d980';
        c.beginPath();
        c.arc(0, 0, 1.8, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }

    // 4. Բարձրացող պղպջակներ ու ալիքներ
    for (const b of sw.bubbles) {
      const q = ((t + b.offset) % b.period) / b.period;
      if (q < 0.45) {
        const k = q / 0.45;
        const br = b.size * (0.28 + 0.72 * k);
        c.fillStyle = `rgba(48, 114, 88, ${0.42 + k * 0.28})`;
        c.strokeStyle = `rgba(140, 218, 178, ${0.48 + k * 0.25})`;
        c.lineWidth = 1.2;
        c.beginPath();
        c.arc(b.x, b.y, br, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        c.fillStyle = `rgba(215, 255, 232, ${0.55 * k})`;
        c.beginPath();
        c.arc(b.x - br * 0.3, b.y - br * 0.3, br * 0.28, 0, Math.PI * 2);
        c.fill();
      } else {
        const k = (q - 0.45) / 0.55;
        const rr = b.size * (0.9 + k * 2.8);
        c.strokeStyle = `rgba(128, 206, 168, ${(1 - k) * 0.48})`;
        c.lineWidth = 1.4;
        c.beginPath();
        c.ellipse(b.x, b.y, rr, rr * 0.56, 0, 0, Math.PI * 2);
        c.stroke();
      }
    }

    // 5. Կամրջակի կողային փայտե գերանները (stringers)
    c.strokeStyle = 'rgba(6, 12, 10, 0.55)';
    c.lineWidth = 11;
    c.lineCap = 'round';
    for (const off of [-BOARDWALK_HALF_W * 0.66, BOARDWALK_HALF_W * 0.66]) {
      c.beginPath();
      for (let lx = -sw.rx * 0.99; lx <= sw.rx * 0.99; lx += 24) {
        const by = boardwalkY(lx, sw.rx) + off;
        if (lx === -sw.rx * 0.99) c.moveTo(lx, by + 5);
        else c.lineTo(lx, by + 5);
      }
      c.stroke();
    }

    // Պակասող հատվածներում մամռապատ հարթ քարեր
    for (const st of sw.stones) {
      c.save();
      c.translate(st.x, st.y);
      c.rotate(st.rot);
      c.fillStyle = 'rgba(5, 14, 11, 0.55)';
      c.beginPath();
      c.ellipse(1.5, 4, st.r + 1.5, st.r * 0.72, 0, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#47544c';
      c.strokeStyle = '#151c18';
      c.lineWidth = 1.8;
      c.beginPath();
      c.ellipse(0, 0, st.r, st.r * 0.68, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      c.fillStyle = '#607066';
      c.beginPath();
      c.ellipse(-st.r * 0.16, -st.r * 0.15, st.r * 0.58, st.r * 0.34, -0.1, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#366143';
      c.beginPath();
      c.ellipse(st.r * 0.34, -st.r * 0.2, st.r * 0.24, st.r * 0.16, 0.3, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    // Փայտե տախտակներ
    for (const pl of sw.planks) {
      c.save();
      c.translate(pl.x, pl.y);
      c.rotate(pl.rot);

      c.fillStyle = 'rgba(6, 12, 10, 0.52)';
      c.fillRect(-pl.w / 2 + 1.5, -pl.h / 2 + 5, pl.w, pl.h);

      c.fillStyle = pl.tone > 0.5 ? '#543c2a' : '#463223';
      c.strokeStyle = '#18100b';
      c.lineWidth = 1.6;
      c.fillRect(-pl.w / 2, -pl.h / 2, pl.w, pl.h);
      c.strokeRect(-pl.w / 2, -pl.h / 2, pl.w, pl.h);

      // Վերին լուսային եզր և գամեր
      c.fillStyle = 'rgba(176, 140, 104, 0.18)';
      c.fillRect(-pl.w / 2 + 1.5, -pl.h / 2 + 1.5, 3, pl.h - 3);

      c.fillStyle = '#252120';
      c.beginPath();
      c.arc(0, -pl.h * 0.34, 1.4, 0, Math.PI * 2);
      c.arc(0, pl.h * 0.34, 1.4, 0, Math.PI * 2);
      c.fill();

      if (pl.moss) {
        c.fillStyle = 'rgba(56, 104, 66, 0.72)';
        c.beginPath();
        c.ellipse(pl.w * 0.18, pl.h * 0.24, 5.2, 6.4, 0.2, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }

    // 6. Չորացած մամռապատ կոճղեր
    for (const s of sw.stumps) {
      c.save();
      c.translate(s.x, s.y);

      c.fillStyle = 'rgba(5, 11, 8, 0.52)';
      c.beginPath();
      c.ellipse(2, 5, s.r * 1.25, s.r * 0.72, 0, 0, Math.PI * 2);
      c.fill();

      // Արմատներ
      c.strokeStyle = '#2b221a';
      c.lineWidth = 4.2;
      c.lineCap = 'round';
      for (let k = 0; k < 4; k++) {
        const ra = (k / 4) * Math.PI * 2 + s.seed;
        c.beginPath();
        c.moveTo(Math.cos(ra) * s.r * 0.4, Math.sin(ra) * s.r * 0.35);
        c.lineTo(Math.cos(ra) * s.r * 1.35, Math.sin(ra) * s.r * 0.95);
        c.stroke();
      }

      c.fillStyle = '#3b2c20';
      c.strokeStyle = '#140e0a';
      c.lineWidth = 1.8;
      c.beginPath();
      c.ellipse(0, 0, s.r, s.r * 0.68, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      c.fillStyle = '#5c4634';
      c.beginPath();
      c.ellipse(0, -3.5, s.r * 0.8, s.r * 0.5, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      c.fillStyle = '#386443';
      c.beginPath();
      c.ellipse(-s.r * 0.28, -2, s.r * 0.32, s.r * 0.2, -0.3, 0, Math.PI * 2);
      c.fill();

      c.restore();
    }

    // 7. Օրորվող եղեգներ (cattails)
    for (const r of sw.reeds) {
      const sway = Math.sin(t * 2.1 + r.phase) * 4.2;
      for (let b = 0; b < r.blades; b++) {
        const bx = r.x + (b - (r.blades - 1) / 2) * 5.2;
        const bh = r.h * (0.78 + (b % 2) * 0.26);
        const lean = (b - (r.blades - 1) / 2) * 3.2 + sway;

        c.strokeStyle = b % 2 === 0 ? '#2f5c3e' : '#4a7f52';
        c.lineWidth = 2.1;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(bx, r.y);
        c.quadraticCurveTo(bx + lean * 0.38, r.y - bh * 0.55, bx + lean, r.y - bh);
        c.stroke();

        if (r.cattail && b === Math.floor(r.blades / 2)) {
          c.strokeStyle = '#3f2618';
          c.lineWidth = 4.6;
          c.beginPath();
          c.moveTo(bx + lean * 0.72, r.y - bh * 0.72);
          c.lineTo(bx + lean * 0.9, r.y - bh * 0.94);
          c.stroke();
        }
      }
    }

    c.restore();

    // 8. Խաղացողի ոտքերի տակ առաջացող ջրի ալիքներն ու ցայտերը
    c.save();
    for (const rp of ripples) {
      const k = rp.age / rp.life;
      const rad = 6 + k * rp.maxR;
      c.strokeStyle = `rgba(148, 224, 188, ${(1 - k) * 0.52})`;
      c.lineWidth = 1.6;
      c.beginPath();
      c.ellipse(rp.x, rp.y, rad, rad * 0.56, 0, 0, Math.PI * 2);
      c.stroke();
    }
    for (const sp of splashes) {
      const k = 1 - sp.age / sp.life;
      c.globalAlpha = k * 0.75;
      c.fillStyle = '#89cfa8';
      c.beginPath();
      c.arc(sp.x, sp.y, 2.3 * k + 0.8, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }

  // ===== ՄԹՈՒԹՅՈՒՆԻՑ ՎԵՐԵՎ (Մշուշ + ճահճային կրակիկներ) =====
  function drawSwampAtmosphere(c, sw, t) {
    c.save();
    c.translate(sw.cx, sw.cy);
    c.rotate(sw.ang);

    // Ցածր սահող մշուշ
    for (const f of sw.fogs) {
      const fx = f.x + Math.sin(t * 0.16 + f.phase) * 58;
      const fy = f.y + Math.cos(t * 0.12 + f.phase) * 14;
      const alpha = 0.055 + 0.03 * Math.sin(t * 0.6 + f.phase);
      c.save();
      c.translate(fx, fy);
      c.scale(1, f.ry / f.rx);
      const fg = c.createRadialGradient(0, 0, f.rx * 0.08, 0, 0, f.rx);
      fg.addColorStop(0, `rgba(116, 178, 146, ${alpha})`);
      fg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      c.fillStyle = fg;
      c.beginPath();
      c.arc(0, 0, f.rx, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    // Ճահճի կրակիկներ (болотные огоньки)
    c.globalCompositeOperation = 'lighter';
    for (const w of sw.wisps) {
      const wx = w.x + Math.cos(t * w.spd + w.phase) * w.rad;
      const wy = w.y + Math.sin(t * w.spd * 1.3 + w.phase) * (w.rad * 0.52) - 8;
      const pulse = 0.45 + 0.55 * Math.sin(t * 2.2 + w.phase * 1.7);
      const r = 16 + pulse * 10;
      const wg = c.createRadialGradient(wx, wy, 1, wx, wy, r);
      wg.addColorStop(0, w.teal ? `rgba(155, 255, 214, ${0.58 * pulse})` : `rgba(218, 255, 138, ${0.52 * pulse})`);
      wg.addColorStop(0.45, w.teal ? `rgba(56, 200, 152, ${0.2 * pulse})` : `rgba(148, 214, 72, ${0.18 * pulse})`);
      wg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      c.fillStyle = wg;
      c.beginPath();
      c.arc(wx, wy, r, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = `rgba(235, 255, 245, ${0.85 * pulse})`;
      c.beginPath();
      c.arc(wx, wy, 2.0, 0, Math.PI * 2);
      c.fill();
    }

    c.restore();
  }

  // ===== Միացում խաղի նկարման շերտերին =====
  const prevDrawFloor = window.drawFloor;
  window.drawFloor = function (c) {
    if (typeof prevDrawFloor === 'function') prevDrawFloor.apply(this, arguments);
    if (!isVillageActive() || !c) return;
    const sw = ensureSwamp();
    if (!sw) return;
    tickSwamp(sw);
    const cm = getCam(getPlayer());
    const { w, h } = getView(c);
    if (Math.hypot(cm.x - sw.cx, cm.y - sw.cy) > Math.max(sw.rx, sw.ry) + Math.max(w, h) * 0.75 + 220) return;
    drawSwampFloor(c, sw, performance.now() / 1000);
  };

  const prevDrawMotes = window.drawAmbientMotes;
  window.drawAmbientMotes = function (c) {
    if (typeof prevDrawMotes === 'function') prevDrawMotes.apply(this, arguments);
    if (!isVillageActive() || !c) return;
    const sw = ensureSwamp();
    if (!sw) return;
    const cm = getCam(getPlayer());
    const { w, h } = getView(c);
    if (Math.hypot(cm.x - sw.cx, cm.y - sw.cy) > Math.max(sw.rx, sw.ry) + Math.max(w, h) * 0.75 + 220) return;
    drawSwampAtmosphere(c, sw, performance.now() / 1000);
  };

  window.getNightwardSwampZone = () => {
    const sw = ensureSwamp();
    return sw ? { cx: Math.round(sw.cx), cy: Math.round(sw.cy), rx: Math.round(sw.rx), ry: Math.round(sw.ry) } : null;
  };
})();
