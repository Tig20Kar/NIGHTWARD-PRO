(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);

  let traps = [];
  let playerRootTimer = 0;
  let playerRootImmunity = 0;
  let activeBossPhase = 0;

  function reset() {
    traps = [];
    playerRootTimer = 0;
    playerRootImmunity = 0;
    activeBossPhase = 0;
  }

  function createEnemy(kind, x, y, scale = 1, spawnZone = 'forest_wild') {
    if (kind === 'bark_stalker') {
      return {
        type: 'forest_enemy', forestKind: 'bark_stalker',
        x, y, r: 14,
        hp: 40 * scale, maxHp: 40 * scale,
        speed: 96, dmg: 12, xp: 6,
        color: '#6bb86e', spawnZone,
        hitFlash: 0, slowTimer: 0, slowFactor: 0.5, kbX: 0, kbY: 0,
        phase: Math.random() * TAU,
        aiState: 'stalk', aiTimer: 0, lungeX: 1, lungeY: 0
      };
    }
    if (kind === 'spore_spirit') {
      return {
        type: 'forest_enemy', forestKind: 'spore_spirit',
        x, y, r: 15,
        hp: 36 * scale, maxHp: 36 * scale,
        speed: 82, dmg: 16, xp: 8,
        color: '#3ce3d0', spawnZone,
        hitFlash: 0, slowTimer: 0, slowFactor: 0.5, kbX: 0, kbY: 0,
        phase: Math.random() * TAU,
        shootTimer: 1.8 + Math.random() * 0.8
      };
    }
    if (kind === 'thorn_predator') {
      // Էլիտար․ 1.45× մեծ մարմնով, ԱՌԱՆՑ շրջանակի
      return {
        type: 'forest_enemy', forestKind: 'thorn_predator',
        isElite: true, visualScale: 1.45,
        x, y, r: 22,
        hp: 145 * scale, maxHp: 145 * scale,
        speed: 74, dmg: 22, xp: 22,
        color: '#b388ff', spawnZone,
        hitFlash: 0, slowTimer: 0, slowFactor: 0.5, kbX: 0, kbY: 0,
        phase: Math.random() * TAU,
        trapCd: 2.8, castWindup: 0
      };
    }
    // Հին Անտառի Հսկա (2-փուլանոց բոս)
    activeBossPhase = 1;
    return {
      type: 'boss',
      isForestBoss: true,
      forestKind: 'forest_boss',
      x, y, r: 44,
      hp: 1050 * scale, maxHp: 1050 * scale,
      speed: 68, dmg: 28, xp: 160,
      color: '#ff8833', spawnZone,
      hitFlash: 0, slowTimer: 0, slowFactor: 0.65, kbX: 0, kbY: 0,
      phase: 0,
      bossState: 'idle',          // հին գյուղի telegraph-ը չակտիվանա
      forestPhase: 1,
      forestState: 'chase',       // chase | slam_windup | root_wave | phase_pause | ring_cast
      stateTimer: 0,
      specialCd: 3.0,
      summonCd: 7.5,
      nextMove: 'wave',
      waveDirX: 1, waveDirY: 0
    };
  }

  // ================= ՓՇՈՏ ԱՐՄԱՏՆԵՐԻ ԹԱԿԱՐԴ =================
  function spawnTrap(x, y, dmg = 14, opts = {}) {
    if (traps.length > 36) traps.shift();
    traps.push({
      x, y,
      rx: opts.rx || 36,
      ry: opts.ry || 24,
      dmg,
      state: 'warn',     // warn (0.7վ) -> erupt (0.55վ) -> fade (0.45վ)
      timer: opts.warnTime || 0.7,
      maxTimer: opts.warnTime || 0.7,
      didHit: false,
      seed: Math.random() * 100
    });
  }

  function updateTraps(dt, player, api) {
    if (playerRootTimer > 0) playerRootTimer = Math.max(0, playerRootTimer - dt);
    if (playerRootImmunity > 0) playerRootImmunity = Math.max(0, playerRootImmunity - dt);

    for (let i = traps.length - 1; i >= 0; i--) {
      const tr = traps[i];
      tr.timer -= dt;

      if (tr.state === 'warn' && tr.timer <= 0) {
        tr.state = 'erupt';
        tr.timer = 0.55;
        tr.maxTimer = 0.55;
        if (api && api.playTone) api.playTone(135, 58, 0.14, 'sawtooth', 0.055);
        if (api && api.addParticles) api.addParticles(tr.x, tr.y, '#4ad68d', 7, 95);
      } else if (tr.state === 'erupt') {
        if (!tr.didHit && player && !(api && api.isDashing && api.isDashing())) {
          const dx = (player.x - tr.x) / tr.rx;
          const dy = (player.y - tr.y) / tr.ry;
          if (dx * dx + dy * dy <= 1.0) {
            tr.didHit = true;
            if (playerRootImmunity <= 0) {
              playerRootTimer = 0.72;
              playerRootImmunity = 1.6;
            }
            if (api && api.hurtPlayer) api.hurtPlayer(tr.dmg);
          }
        }
        if (tr.timer <= 0) {
          tr.state = 'fade';
          tr.timer = 0.45;
          tr.maxTimer = 0.45;
        }
      } else if (tr.state === 'fade' && tr.timer <= 0) {
        traps.splice(i, 1);
      }
    }
  }

  function drawTraps(c, t) {
    if (!traps.length) return;
    c.save();
    for (const tr of traps) {
      if (tr.state === 'warn') {
        const p = 1 - tr.timer / tr.maxTimer;
        const jx = Math.sin(t * 52 + tr.seed) * (1.2 + p * 2.2);
        const jy = Math.cos(t * 47 + tr.seed) * (0.8 + p * 1.4);

        c.fillStyle = `rgba(12, 24, 18, ${0.42 + p * 0.25})`;
        c.beginPath();
        c.ellipse(tr.x + jx, tr.y + jy, tr.rx, tr.ry, 0, 0, TAU);
        c.fill();

        // Դողացող կանաչավուն նախազգուշացման ճաքեր
        c.strokeStyle = `rgba(88, 255, 168, ${0.4 + p * 0.55})`;
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(tr.x + jx, tr.y + jy, tr.rx * (0.4 + p * 0.6), tr.ry * (0.4 + p * 0.6), 0, 0, TAU);
        c.stroke();

        c.strokeStyle = `rgba(130, 255, 185, ${0.65 + p * 0.35})`;
        c.lineWidth = 1.6;
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * TAU + tr.seed;
          c.beginPath();
          c.moveTo(tr.x + jx, tr.y + jy);
          c.lineTo(tr.x + jx + Math.cos(a) * tr.rx * 0.85, tr.y + jy + Math.sin(a) * tr.ry * 0.85);
          c.stroke();
        }
      } else {
        const a = tr.state === 'erupt' ? 1 : Math.max(0, tr.timer / tr.maxTimer);
        const grow = tr.state === 'erupt'
          ? Math.min(1, (tr.maxTimer - tr.timer) / 0.1)
          : a;

        c.save();
        c.globalAlpha = a;
        c.fillStyle = 'rgba(10, 16, 12, 0.55)';
        c.beginPath(); c.ellipse(tr.x, tr.y, tr.rx, tr.ry, 0, 0, TAU); c.fill();

        // Վեր ցցված փշոտ արմատներ
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * TAU + tr.seed;
          const bx = tr.x + Math.cos(ang) * tr.rx * 0.55;
          const by = tr.y + Math.sin(ang) * tr.ry * 0.55;
          const tipX = tr.x + Math.cos(ang + 0.15) * tr.rx * 0.28;
          const tipY = by - (28 + (k % 2) * 10) * grow;

          c.fillStyle = '#2e211b';
          c.strokeStyle = '#0c0907';
          c.lineWidth = 1.8;
          c.beginPath();
          c.moveTo(bx - 6, by + 4);
          c.lineTo(tipX, tipY);
          c.lineTo(bx + 6, by + 4);
          c.closePath();
          c.fill();
          c.stroke();

          c.strokeStyle = '#52d990';
          c.lineWidth = 1.2;
          c.beginPath();
          c.moveTo(bx - 1, by);
          c.lineTo(tipX, tipY + 2);
          c.stroke();
        }
        c.restore();
      }
    }
    c.restore();
  }

  // ================= ՀԱԿԱՌԱԿՈՐԴՆԵՐԻ ԵՎ ԲՈՍԻ AI =================
  function updateEnemy(e, dt, player, api) {
    const dx = player.x - e.x;
    const dy = player.y - e.y;
    const dist = Math.hypot(dx, dy) || 1;
    const slowMult = e.slowTimer > 0 ? e.slowFactor : 1;

    if (e.forestKind === 'bark_stalker') {
      if (e.aiState === 'windup') {
        e.aiTimer -= dt;
        if (e.aiTimer <= 0) {
          e.aiState = 'lunge';
          e.aiTimer = 0.28;
          e.lungeX = dx / dist;
          e.lungeY = dy / dist;
          if (api.playTone) api.playTone(260, 120, 0.1, 'triangle', 0.04);
        }
      } else if (e.aiState === 'lunge') {
        e.aiTimer -= dt;
        api.move(e, e.lungeX * 320 * slowMult * dt, e.lungeY * 320 * slowMult * dt, dt);
        if (e.aiTimer <= 0) { e.aiState = 'recover'; e.aiTimer = 0.55; }
      } else if (e.aiState === 'recover') {
        e.aiTimer -= dt;
        api.move(e, (dx / dist) * e.speed * 0.45 * slowMult * dt + e.kbX * dt, (dy / dist) * e.speed * 0.45 * slowMult * dt + e.kbY * dt, dt);
        if (e.aiTimer <= 0) e.aiState = 'stalk';
      } else {
        api.move(e, (dx / dist) * e.speed * slowMult * dt + e.kbX * dt, (dy / dist) * e.speed * slowMult * dt + e.kbY * dt, dt);
        if (dist < 215) {
          e.aiState = 'windup';
          e.aiTimer = 0.36;
        }
      }
      return;
    }

    if (e.forestKind === 'spore_spirit') {
      const desired = dist < 210 ? -0.55 : dist > 330 ? 1.0 : 0.12;
      api.move(e, (dx / dist) * e.speed * desired * slowMult * dt + e.kbX * dt, (dy / dist) * e.speed * desired * slowMult * dt + e.kbY * dt, dt);
      e.shootTimer -= dt;
      if (e.shootTimer <= 0 && dist < 440) {
        e.shootTimer = 2.6;
        api.shootEnemyProjectile({
          x: e.x, y: e.y - 6,
          vx: (dx / dist) * 145,
          vy: (dy / dist) * 145,
          r: 8.5, dmg: e.dmg, life: 3.8,
          kind: 'spore'
        });
        if (api.playTone) api.playTone(420, 260, 0.14, 'sine', 0.045);
      }
      return;
    }

    if (e.forestKind === 'thorn_predator') {
      if (e.castWindup > 0) {
        e.castWindup -= dt;
        if (e.castWindup <= 0) {
          // Կանչում է 2–3 արմատային թակարդ խաղացողի ոտքերի տակ
          const count = Math.random() < 0.5 ? 2 : 3;
          for (let i = 0; i < count; i++) {
            const ox = i === 0 ? 0 : (Math.random() - 0.5) * 130;
            const oy = i === 0 ? 0 : (Math.random() - 0.5) * 110;
            spawnTrap(player.x + ox, player.y + oy, 16);
          }
          if (api.addParticles) api.addParticles(e.x, e.y + 8, '#52d990', 12, 130);
        }
        return;
      }
      api.move(e, (dx / dist) * e.speed * slowMult * dt + e.kbX * dt, (dy / dist) * e.speed * slowMult * dt + e.kbY * dt, dt);
      e.trapCd -= dt;
      if (e.trapCd <= 0 && dist < 460) {
        e.trapCd = 4.6;
        e.castWindup = 0.55;
      }
      return;
    }

    if (e.forestKind === 'forest_boss') {
      // ՓՈՒԼ 2-ի ԱՆՑՈՒՄ (50% HP)՝ կարճ լռություն ու կրծքում վառվող բոց
      if (e.forestPhase === 1 && e.hp <= e.maxHp * 0.5) {
        e.forestPhase = 2;
        activeBossPhase = 2;
        e.forestState = 'phase_pause';
        e.stateTimer = 1.45;
        e.speed = 86;
        e.specialCd = 1.6;
        if (api.shake) api.shake(12);
        if (api.showBanner) api.showBanner('ՀԻՆ ԱՆՏԱՌԻ ՀՍԿԱՆ ԶԱՐԹՆԵՑ — ՓՈՒԼ 2', 2600);
        return;
      }

      if (e.forestState === 'phase_pause') {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          e.forestState = 'chase';
          if (api.addParticles) api.addParticles(e.x, e.y, '#ff7b29', 36, 260);
          if (api.playTone) api.playTone(90, 42, 0.7, 'sawtooth', 0.14);
          if (api.shake) api.shake(16);
          // Առաջին շրջանաձև հարվածային ալիքը
          for (let i = 0; i < 12; i++) {
            const ang = (i / 12) * TAU;
            api.shootEnemyProjectile({
              x: e.x, y: e.y,
              vx: Math.cos(ang) * 185, vy: Math.sin(ang) * 185,
              r: 8.5, dmg: 22, life: 3.6, kind: 'fire'
            });
          }
        }
        return;
      }

      if (e.forestState === 'slam_windup') {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          e.forestState = 'chase';
          e.specialCd = e.forestPhase === 2 ? 2.4 : 3.4;
          if (api.shake) api.shake(11);
          if (api.addParticles) api.addParticles(e.x, e.y + 10, e.forestPhase === 2 ? '#ff7b29' : '#52d990', 22, 190);
          if (api.playTone) api.playTone(125, 42, 0.35, 'sawtooth', 0.12);
          if (dist < 135 && api.hurtPlayer) api.hurtPlayer(e.dmg);
        }
        return;
      }

      // Սովորական հալածանք
      api.move(e, (dx / dist) * e.speed * slowMult * dt, (dy / dist) * e.speed * slowMult * dt, dt);
      e.specialCd -= dt;

      if (e.specialCd <= 0) {
        if (e.forestPhase === 1) {
          if (e.nextMove === 'wave') {
            // Ուղիղ գծով առաջ եկող արմատների ալիք
            const nx = dx / dist, ny = dy / dist;
            for (let k = 1; k <= 5; k++) {
              spawnTrap(e.x + nx * (k * 74), e.y + ny * (k * 74), 18, { warnTime: 0.55 + k * 0.12 });
            }
            e.specialCd = 3.2;
            e.nextMove = 'slam';
            if (api.shake) api.shake(6);
          } else {
            e.forestState = 'slam_windup';
            e.stateTimer = 0.72;
            e.nextMove = 'wave';
          }
        } else {
          // ՓՈՒԼ 2․ շրջանաձև հարվածային ալիքներ + արմատային օղակ + ստվերային կանչեր
          if (e.nextMove === 'ring') {
            const count = 12;
            const offset = Math.random() * 0.3;
            for (let i = 0; i < count; i++) {
              const ang = (i / count) * TAU + offset;
              api.shootEnemyProjectile({
                x: e.x, y: e.y,
                vx: Math.cos(ang) * 205, vy: Math.sin(ang) * 205,
                r: 8, dmg: 22, life: 3.5, kind: i % 2 === 0 ? 'fire' : 'spore'
              });
            }
            e.specialCd = 2.6;
            e.nextMove = 'trap_ring';
            if (api.playTone) api.playTone(180, 72, 0.25, 'sawtooth', 0.08);
          } else {
            for (let i = 0; i < 6; i++) {
              const ang = (i / 6) * TAU + e.phase;
              spawnTrap(player.x + Math.cos(ang) * 95, player.y + Math.sin(ang) * 95, 18, { warnTime: 0.65 });
            }
            e.forestState = 'slam_windup';
            e.stateTimer = 0.68;
            e.nextMove = 'ring';
          }
        }
      }

      if (e.forestPhase === 2) {
        e.summonCd -= dt;
        if (e.summonCd <= 0) {
          e.summonCd = 9.0;
          if (api.spawnShadowAdd) {
            api.spawnShadowAdd(e.x - 140, e.y + 40);
            api.spawnShadowAdd(e.x + 140, e.y - 40);
          }
        }
      }
    }
  }

  // ================= 2.5D ՍՊՐԱՅԹՆԵՐ (ՄՈՒԳ ԹԱՆԱՔՈՎ) =================
  function drawEnemy(c, e, player, t) {
    const flash = e.hitFlash > 0;
    const chilled = e.slowTimer > 0;
    const facing = player && e.x > player.x ? -1 : 1;
    const bob = Math.sin(e.phase * 1.1) * (e.forestKind === 'spore_spirit' ? 4.5 : 2.2);
    const ink = '#07090d';

    // Ստվեր գետնին (առանց էլիտար շրջանակի)
    c.fillStyle = 'rgba(0,0,0,0.5)';
    c.beginPath();
    c.ellipse(e.x, e.y + e.r * 0.85, e.r * 1.02, e.r * 0.38, 0, 0, TAU);
    c.fill();

    c.save();
    c.translate(e.x, e.y + bob);

    if (e.forestKind === 'bark_stalker') {
      const hidden = e.aiState === 'stalk' && player && Math.hypot(player.x - e.x, player.y - e.y) > 215;
      if (hidden) c.globalAlpha = 0.56;
      c.scale(facing, 1);

      c.fillStyle = flash ? '#fff' : (chilled ? '#5db8c7' : '#2a241d');
      c.strokeStyle = e.aiState === 'windup' ? '#ffeb6b' : ink;
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(0, 2, 13, 12, 0.2, 0, TAU);
      c.fill();
      c.stroke();

      // Մամռոտ մեջք և փայտե ճանկեր
      if (!flash) {
        c.fillStyle = '#2d5c42';
        c.beginPath();
        c.moveTo(-12, -2); c.lineTo(-9, -14); c.lineTo(-2, -9); c.lineTo(4, -15); c.lineTo(9, -6);
        c.closePath(); c.fill(); c.stroke();
      }
      c.fillStyle = flash ? '#fff' : '#d6f56b';
      c.fillRect(3, -5, 4, 2.8);
      c.fillRect(8, -4.5, 3, 2.5);
    } else if (e.forestKind === 'spore_spirit') {
      // Լողացող թրթռացող սնկային հոգի
      const charge = e.shootTimer < 0.7 ? (1 - e.shootTimer / 0.7) : 0;
      c.fillStyle = flash ? '#fff' : (chilled ? '#8be8ff' : '#2a5f6b');
      c.strokeStyle = ink;
      c.lineWidth = 2;
      c.beginPath();
      c.arc(0, -4, 15, Math.PI, 0);
      c.quadraticCurveTo(0, 4, -15, -4);
      c.closePath();
      c.fill();
      c.stroke();

      // Կախված սպորային թելեր
      c.strokeStyle = charge > 0.2 ? '#73fff0' : '#3ce3d0';
      c.lineWidth = 2;
      for (let i = -1; i <= 1; i++) {
        const sw = Math.sin(t * 7 + i + e.phase) * 3;
        c.beginPath();
        c.moveTo(i * 6, 1);
        c.quadraticCurveTo(i * 6 + sw, 10, i * 5 - sw * 0.5, 16);
        c.stroke();
      }
      if (!flash) {
        c.fillStyle = '#b8fff6';
        c.beginPath(); c.arc(-5, -10, 2.2, 0, TAU); c.arc(4, -12, 1.8, 0, TAU); c.fill();
        if (charge > 0) {
          c.fillStyle = `rgba(60, 227, 208, ${0.25 + charge * 0.5})`;
          c.beginPath(); c.arc(0, 4, 7 + charge * 7, 0, TAU); c.fill();
        }
      }
    } else if (e.forestKind === 'thorn_predator') {
      // 1.45× մեծ մասշտաբով էլիտար գիշատիչ՝ ԱՌԱՆՑ շրջանակի
      const vs = e.visualScale || 1.45;
      c.scale(facing * vs, vs);
      const glow = e.castWindup > 0;

      c.fillStyle = flash ? '#fff' : (chilled ? '#5c9eb5' : '#252126');
      c.strokeStyle = glow ? '#52d990' : ink;
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(0, 1, 15, 16, 0, 0, TAU);
      c.fill();
      c.stroke();

      // Հաստ փայտե ուսեր և փշոտ եղջյուրներ
      c.fillStyle = flash ? '#fff' : '#3a3028';
      c.beginPath();
      c.ellipse(-12, -5, 7, 8, 0.3, 0, TAU);
      c.ellipse(12, -5, 7, 8, -0.3, 0, TAU);
      c.fill(); c.stroke();

      c.fillStyle = flash ? '#fff' : '#574636';
      c.beginPath();
      c.moveTo(-8, -12); c.lineTo(-15, -24); c.lineTo(-4, -15);
      c.moveTo(8, -12); c.lineTo(15, -24); c.lineTo(4, -15);
      c.fill(); c.stroke();

      if (!flash) {
        c.fillStyle = glow ? '#58ffa8' : '#b388ff';
        c.fillRect(2, -6, 4.2, 2.8);
        c.fillRect(7.5, -5.5, 3.6, 2.5);
        c.fillRect(-1, 2, 5, 2.5);
      }
    } else if (e.forestKind === 'forest_boss') {
      const p2 = e.forestPhase === 2;
      const slam = e.forestState === 'slam_windup';
      const shake = slam || e.forestState === 'phase_pause' ? (Math.random() - 0.5) * 5 : 0;

      // Հարվածի վտանգի գոտի գետնին
      if (slam) {
        c.save();
        c.strokeStyle = p2 ? 'rgba(255, 107, 41, 0.8)' : 'rgba(82, 217, 144, 0.75)';
        c.lineWidth = 3.5;
        c.fillStyle = p2 ? 'rgba(255, 107, 41, 0.16)' : 'rgba(82, 217, 144, 0.14)';
        c.beginPath(); c.ellipse(0, 12, 132, 92, 0, 0, TAU); c.fill(); c.stroke();
        c.restore();
      }

      c.translate(shake, 0);
      // Ահռելի ճյուղավոր եղջյուրներ
      c.strokeStyle = '#090708';
      c.lineWidth = 10;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-22, -26); c.lineTo(-48, -68); c.moveTo(-36, -50); c.lineTo(-56, -42);
      c.moveTo(22, -26); c.lineTo(48, -68); c.moveTo(36, -50); c.lineTo(56, -42);
      c.stroke();
      c.strokeStyle = p2 ? '#4d2b22' : '#2e3830';
      c.lineWidth = 5;
      c.stroke();

      // Հսկա բուն-մարմին
      c.fillStyle = flash ? '#fff' : (p2 ? '#2b1e1c' : '#1f2824');
      c.strokeStyle = ink;
      c.lineWidth = 3.2;
      c.beginPath();
      c.moveTo(-38, -22);
      c.quadraticCurveTo(-48, 12, -32, 36);
      c.lineTo(32, 36);
      c.quadraticCurveTo(48, 12, 38, -22);
      c.quadraticCurveTo(0, -44, -38, -22);
      c.closePath();
      c.fill();
      c.stroke();

      // Մամռոտ ուսեր
      if (!flash) {
        c.fillStyle = p2 ? '#59291e' : '#264d3e';
        c.beginPath();
        c.ellipse(-30, -18, 16, 12, -0.35, 0, TAU);
        c.ellipse(30, -18, 16, 12, 0.35, 0, TAU);
        c.fill(); c.stroke();

        // Կրծքի սնամեջ խոռոչը (Փուլ 2-ում՝ վառվող բոց)
        c.fillStyle = '#070506';
        c.beginPath(); c.ellipse(0, 6, 14, 18, 0, 0, TAU); c.fill();
        if (p2) {
          const fl = 0.85 + Math.sin(t * 16) * 0.2;
          c.fillStyle = `rgba(255, 110, 38, ${fl})`;
          c.beginPath(); c.ellipse(0, 8, 10 * fl, 14 * fl, 0, 0, TAU); c.fill();
          c.fillStyle = '#ffe680';
          c.beginPath(); c.ellipse(0, 10, 5, 8, 0, 0, TAU); c.fill();
        } else {
          c.fillStyle = 'rgba(60, 227, 208, 0.45)';
          c.beginPath(); c.ellipse(0, 6, 6, 9, 0, 0, TAU); c.fill();
        }

        // Աչքեր
        c.fillStyle = p2 ? '#ff6b29' : '#6df5b8';
        c.beginPath();
        c.moveTo(-18, -14); c.lineTo(-6, -10); c.lineTo(-16, -6); c.closePath();
        c.moveTo(18, -14); c.lineTo(6, -10); c.lineTo(16, -6); c.closePath();
        c.fill();
      }
    }

    c.restore();
  }

  window.ForestEnemies = {
    reset,
    createEnemy,
    spawnTrap,
    updateTraps,
    drawTraps,
    updateEnemy,
    drawEnemy,
    isPlayerRooted: () => playerRootTimer > 0,
    clearPlayerRoot: () => { playerRootTimer = 0; },
    clearAllTraps: () => { traps = []; },
    getBossPhase: () => activeBossPhase
  };
})();
