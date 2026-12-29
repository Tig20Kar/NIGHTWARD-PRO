// ============================================================
// NIGHTWARD V_ALL (v6 + v7 + v9 + v10 + v11 + v12 + v13)
// ============================================================

(() => {
  'use strict';

  // NIGHTWARD V6: elite encounters, tactical minimap, and combat streak feedback.
  const KEY = 'nightward_v6_settings';
  let settings = { minimap: true };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    settings = { ...settings, ...saved };
  } catch (_) { }

  const tr = (hy, en) => (typeof saveData !== 'undefined' && saveData.lang === 'en') ? en : hy;
  const notify = (hy, en, ms = 1500) => {
    if (typeof showBanner === 'function') showBanner(tr(hy, en), ms);
  };

  // Elite enemies are uncommon, stronger versions of regular enemies.
  const originalSpawnEnemy = window.spawnEnemy;
  if (typeof originalSpawnEnemy === 'function') {
    window.spawnEnemy = function (type, angle, distance) {
      const before = enemies.length;
      originalSpawnEnemy(type, angle, distance);
      if (enemies.length <= before || type === 'boss') return;
      const enemy = enemies[enemies.length - 1];
      if (!enemy || enemy.type === 'boss' || enemy.isElite) return;

      const chance = Math.min(0.13, 0.055 + Math.max(0, Number(runTime) || 0) / 1800);
      if (Math.random() > chance) return;
      enemy.isElite = true;
      enemy.elitePulse = Math.random() * Math.PI * 2;
      enemy.hp *= 2.15;
      enemy.maxHp = enemy.hp;
      enemy.speed *= 1.12;
      enemy.dmg *= 1.22;
      enemy.xp = Math.ceil(enemy.xp * 2.2);
      enemy.r *= 1.5;
      enemy.color = ['#f5b942', '#ff5c8a', '#b388ff', '#7bdff2'][Math.floor(Math.random() * 4)];
    };
  }

  // Elite defeat bonus: extra gold and a small XP bonus, once per enemy.
  const originalDamageEnemy = window.damageEnemy;
  if (typeof originalDamageEnemy === 'function') {
    window.damageEnemy = function (enemy, ...args) {
      const alive = enemy && enemy.hp > 0;
      originalDamageEnemy(enemy, ...args);
      if (alive && enemy && enemy.hp <= 0 && enemy.isElite && !enemy.v6Rewarded) {
        enemy.v6Rewarded = true;
        if (typeof addPickup === 'function') {
          addPickup({ type: 'coin', x: enemy.x + 8, y: enemy.y, val: 8, r: 6 });
          addPickup({ type: 'xp', x: enemy.x - 8, y: enemy.y, val: 8, color: '#f5b942', r: 7 });
        }
        if (typeof addParticles === 'function') addParticles(enemy.x, enemy.y, '#f5b942', 16, 165);
        notify('ԷԼԻՏ ԹՇՆԱՄԻՆ ՀԱՂԹՎԱԾ Է · ԲՈՆՈՒՍ ՊԱՐԳԵՎ', 'ELITE DEFEATED · BONUS REWARD', 1300);
      }
    };
  }

  // Track kill streaks using the existing kill counter; no gameplay damage changes.
  let previousKills = 0;
  let streak = 0;
  let streakTimer = 0;
  let lastStreakMilestone = 0;
  const originalUpdate = window.update;
  if (typeof originalUpdate === 'function') {
    window.update = function (dt) {
      originalUpdate(dt);
      if (gameState === 'playing') {
        const current = Number(kills) || 0;
        const gained = Math.max(0, current - previousKills);
        if (gained) {
          streak += gained;
          streakTimer = 3.2;
          const milestone = Math.floor(streak / 10) * 10;
          if (milestone >= 10 && milestone > lastStreakMilestone) {
            lastStreakMilestone = milestone;
            if (milestone % 20 === 0) notify(`ԿՈՏՈՐԱԾ ${milestone}`, `KILL STREAK ${milestone}`, 1100);
          }
        }
        if (streakTimer > 0) {
          streakTimer -= dt;
          if (streakTimer <= 0) {
            streak = 0;
            lastStreakMilestone = 0;
          }
        }
        previousKills = current;
      } else if (gameState === 'menu' || gameState === 'gameover') {
        previousKills = Number(kills) || 0;
        streak = 0;
        streakTimer = 0;
        lastStreakMilestone = 0;
      }
    };
  }

  // Tactical minimap is rendered in screen space after the main world frame.
  function drawMinimap() {
    if (!settings.minimap || !player || !['playing', 'paused', 'levelup'].includes(gameState)) return;
    const w = 126, h = 92, pad = 12;
    const x = Math.max(8, viewW - w - pad);
    const y = 72;
    const range = 900;
    ctx.save();
    ctx.globalAlpha = 0.88;
    ctx.fillStyle = 'rgba(5,8,15,0.78)';
    ctx.strokeStyle = 'rgba(245,185,66,0.55)';
    ctx.lineWidth = 1.2;
    if (ctx.roundRect) {
      ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h);
    }
    ctx.beginPath();
    ctx.rect(x + 5, y + 5, w - 10, h - 10);
    ctx.clip();

    // Player at the center.
    const cx = x + w / 2, cy = y + h / 2 + 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath(); ctx.moveTo(cx, y + 7); ctx.lineTo(cx, y + h - 7);
    ctx.moveTo(x + 7, cy); ctx.lineTo(x + w - 7, cy); ctx.stroke();

    for (const enemy of enemies) {
      if (!enemy || enemy.hp <= 0) continue;
      const dx = enemy.x - player.x, dy = enemy.y - player.y;
      if (Math.abs(dx) > range || Math.abs(dy) > range) continue;
      const px = cx + dx / range * (w / 2 - 9);
      const py = cy + dy / range * (h / 2 - 9);
      ctx.fillStyle = enemy.isFinalBoss || enemy.type === 'boss' ? '#ff4d6d' : enemy.isElite ? '#f5b942' : 'rgba(190,205,225,0.75)';
      ctx.beginPath();
      ctx.arc(px, py, enemy.isFinalBoss || enemy.type === 'boss' ? 4.2 : enemy.isElite ? 3.2 : 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#3ce3d0';
    ctx.beginPath(); ctx.arc(cx, cy, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(60,227,208,0.85)';
    ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.stroke();

    ctx.restore();
    ctx.save();
    ctx.font = '700 8px Arial';
    ctx.fillStyle = 'rgba(245,185,66,0.9)';
    ctx.fillText(tr('ՔԱՐՏԵԶ · M', 'MAP · M'), x + 8, y + h - 5);
    ctx.restore();
  }

  const originalRender = window.render;
  if (typeof originalRender === 'function') {
    window.render = function () {
      originalRender();
      // Elite outline uses camera coordinates converted to screen coordinates.
      if (['playing', 'paused', 'levelup'].includes(gameState)) {
        for (const enemy of enemies) {
          if (!enemy || !enemy.isElite || enemy.hp <= 0) continue;
          const sx = viewW / 2 + (enemy.x - cam.x);
          const sy = viewH / 2 + (enemy.y - cam.y);
          if (sx < -60 || sy < -60 || sx > viewW + 60 || sy > viewH + 60) continue;
          ctx.save();
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = '#f5b942';
          ctx.font = 'bold 9px Arial';
          ctx.textAlign = 'center';
          ctx.fillText('ELITE', sx, sy - enemy.r * 1.5 - 6);
          ctx.restore();
        }
      }
      drawMinimap();
    };
  }

  // The HUD button (touch and mouse) and the M key toggle the minimap. The setting persists on this browser.
  const mapButton = document.createElement('button');
  function paintMapButton() {
    mapButton.style.opacity = settings.minimap ? '1' : '0.45';
    mapButton.setAttribute('aria-pressed', String(settings.minimap));
  }
  function toggleMinimap() {
    settings.minimap = !settings.minimap;
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (_) { }
    notify(settings.minimap ? 'ՔԱՐՏԵԶԸ ՄԻԱՑՎԱԾ Է' : 'ՔԱՐՏԵԶԸ ԱՆՋԱՏՎԱԾ Է',
      settings.minimap ? 'MINIMAP ENABLED' : 'MINIMAP DISABLED', 900);
    paintMapButton();
  }
  window.addEventListener('keydown', event => {
    if (event.code !== 'KeyM' || event.repeat || event.target?.tagName === 'INPUT' || event.target?.tagName === 'TEXTAREA') return;
    toggleMinimap();
  });
  const muteButton = document.getElementById('btnMute');
  if (muteButton) {
    mapButton.id = 'btnMinimap';
    mapButton.type = 'button';
    mapButton.className = muteButton.className;
    mapButton.setAttribute('aria-label', 'Minimap');
    mapButton.textContent = '🗺️';
    mapButton.onclick = () => { toggleMinimap(); mapButton.blur(); };
    muteButton.before(mapButton);
    paintMapButton();
  }

  // Small menu note describing V6 additions, without replacing existing UI.
  function addV6Info() {
    const host = document.querySelector('#menuScreen .glass-panel');
    if (!host || document.getElementById('v6InfoPanel')) return;
    const panel = document.createElement('div');
    panel.id = 'v6InfoPanel';
    panel.className = 'mt-3 rounded-xl border border-[#f5b942]/25 bg-black/25 p-3 text-left';
    panel.innerHTML = `
      <div class="text-[10px] font-extrabold tracking-widest text-[#f5b942] mb-1">NIGHTWARD · V6</div>
      <div class="text-[11px] text-gray-200">${tr('Էլիտ թշնամիներ · Մարտավարական քարտեզ · Կոտորածների շարքեր', 'Elite enemies · Tactical minimap · Kill streaks')}</div>
      <div class="text-[10px] text-gray-400 mt-1">${tr('Քարտեզը միացնելու կամ անջատելու համար սեղմեք M։', 'Press M to toggle the minimap.')}</div>`;
    host.append(panel);
  }

  const originalApplyLanguage = window.applyLanguage;
  if (typeof originalApplyLanguage === 'function') {
    window.applyLanguage = function () {
      originalApplyLanguage();
      const panel = document.getElementById('v6InfoPanel');
      if (panel) panel.remove();
      addV6Info();
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addV6Info);
  else addV6Info();
})();

(() => {
  'use strict';

  // NIGHTWARD V7: detailed run recap, personal records, and shareable summary.
  const STORE_KEY = 'nightward_v7_records';
  const stats = { damage: 0, eliteKills: 0, bossKills: 0, crits: 0 };
  let records = { bestKills: 0, bestDamage: 0, bestEliteKills: 0, bestBossKills: 0 };
  try { records = { ...records, ...JSON.parse(localStorage.getItem(STORE_KEY) || '{}') }; } catch (_) { }

  const textFor = (hy, en) => (typeof saveData !== 'undefined' && saveData.lang === 'en') ? en : hy;
  const fmt = value => Math.max(0, Math.round(Number(value) || 0)).toLocaleString();

  const originalResetRun = window.resetRun;
  if (typeof originalResetRun === 'function') {
    window.resetRun = function (...args) {
      stats.damage = 0;
      stats.eliteKills = 0;
      stats.bossKills = 0;
      stats.crits = 0;
      return originalResetRun.apply(this, args);
    };
  }

  const originalAddDamageText = window.addDamageText;
  if (typeof originalAddDamageText === 'function') {
    window.addDamageText = function (x, y, value, color, isCrit) {
      if (isCrit) stats.crits++;
      return originalAddDamageText.call(this, x, y, value, color, isCrit);
    };
  }

  const originalDamageEnemy = window.damageEnemy;
  if (typeof originalDamageEnemy === 'function') {
    window.damageEnemy = function (enemy, rawDamage, ...args) {
      const wasAlive = enemy && enemy.hp > 0;
      const beforeHp = wasAlive ? enemy.hp : 0;
      originalDamageEnemy.call(this, enemy, rawDamage, ...args);
      if (!wasAlive || !enemy) return;
      stats.damage += Math.min(beforeHp, Math.max(0, beforeHp - enemy.hp));
      if (beforeHp > 0 && enemy.hp <= 0) {
        if (enemy.isElite) stats.eliteKills++;
        if (enemy.type === 'boss') stats.bossKills++;
      }
    };
  }

  function getRecap() {
    const seconds = Math.max(1, Number(runTime) || 0);
    const totalKills = Number(kills) || 0;
    const dpm = stats.damage / (seconds / 60);
    return {
      time: typeof window.formatTime === 'function' ? window.formatTime(seconds) : `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`,
      kills: totalKills,
      damage: Math.round(stats.damage),
      dpm: Math.round(dpm),
      eliteKills: stats.eliteKills,
      bossKills: stats.bossKills,
      crits: stats.crits,
      efficiency: (totalKills / (seconds / 60)).toFixed(1)
    };
  }

  function renderRecap() {
    const host = document.querySelector('#gameOverScreen .glass-panel');
    if (!host) return;
    let panel = document.getElementById('v7Recap');
    if (!panel) {
      panel = document.createElement('section');
      panel.id = 'v7Recap';
      panel.className = 'mb-3 rounded-xl border border-[#3ce3d0]/25 bg-black/35 p-3 text-left';
      const anchor = document.getElementById('btnReviveAd');
      host.insertBefore(panel, anchor || host.lastElementChild);
    }
    const r = getRecap();
    const bests = {
      bestKills: Math.max(Number(records.bestKills) || 0, r.kills),
      bestDamage: Math.max(Number(records.bestDamage) || 0, r.damage),
      bestEliteKills: Math.max(Number(records.bestEliteKills) || 0, r.eliteKills),
      bestBossKills: Math.max(Number(records.bestBossKills) || 0, r.bossKills)
    };
    const isNew = {
      kills: r.kills > (Number(records.bestKills) || 0),
      damage: r.damage > (Number(records.bestDamage) || 0),
      elite: r.eliteKills > (Number(records.bestEliteKills) || 0),
      boss: r.bossKills > (Number(records.bestBossKills) || 0)
    };
    records = bests;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(records)); } catch (_) { }

    const row = (label, value, highlight = false) => `<div class="flex items-center justify-between gap-2 py-1 border-b border-white/5"><span class="text-[10px] text-gray-400">${label}</span><strong class="text-xs ${highlight ? 'text-[#f5b942]' : 'text-white'}">${value}</strong></div>`;
    panel.innerHTML = `
      <div class="flex items-center justify-between mb-2">
        <div class="text-[10px] font-extrabold tracking-[.18em] text-[#3ce3d0]">NIGHTWARD · V7 ${textFor('ՎԵՐԼՈՒԾՈՒԹՅՈՒՆ', 'RUN RECAP')}</div>
        <span class="text-[9px] text-gray-500">${textFor('Այս փորձը', 'THIS RUN')}</span>
      </div>
      <div class="grid grid-cols-2 gap-x-4">
        ${row(textFor('Ընդհանուր վնաս', 'TOTAL DAMAGE'), fmt(r.damage), isNew.damage)}
        ${row(textFor('Վնաս / րոպե', 'DAMAGE / MIN'), fmt(r.dpm))}
        ${row(textFor('Էլիտ թշնամիներ', 'ELITES DEFEATED'), fmt(r.eliteKills), isNew.elite)}
        ${row(textFor('Բոսեր', 'BOSSES DEFEATED'), fmt(r.bossKills), isNew.boss)}
        ${row(textFor('Կրիտիկական հարվածներ', 'CRITICAL HITS'), fmt(r.crits))}
        ${row(textFor('Սպանություններ / րոպե', 'KILLS / MIN'), r.efficiency)}
      </div>
      <div class="mt-2 pt-2 border-t border-white/10">
        <div class="text-[9px] font-bold text-gray-500 mb-1">${textFor('ԱՆՁՆԱԿԱՆ ՌԵԿՈՐԴՆԵՐ', 'PERSONAL RECORDS')}</div>
        <div class="flex flex-wrap gap-1.5 text-[9px]">
          <span class="rounded-md bg-white/5 px-2 py-1 text-gray-300">${textFor('Սպանություններ', 'Kills')}: ${fmt(records.bestKills)}</span>
          <span class="rounded-md bg-white/5 px-2 py-1 text-gray-300">${textFor('Վնաս', 'Damage')}: ${fmt(records.bestDamage)}</span>
          <span class="rounded-md bg-white/5 px-2 py-1 text-gray-300">${textFor('Էլիտ', 'Elites')}: ${fmt(records.bestEliteKills)}</span>
          <span class="rounded-md bg-white/5 px-2 py-1 text-gray-300">${textFor('Բոսեր', 'Bosses')}: ${fmt(records.bestBossKills)}</span>
        </div>
      </div>
      <button id="v7CopyRecap" type="button" class="mt-2 w-full rounded-lg border border-[#3ce3d0]/30 bg-[#3ce3d0]/10 px-3 py-2 text-[10px] font-extrabold text-[#8ff8ec] hover:bg-[#3ce3d0]/20">${textFor('ՊԱՏՃԵՆԵԼ ԱՐԴՅՈՒՆՔՆԵՐԸ', 'COPY RUN SUMMARY')}</button>`;

    const copyBtn = document.getElementById('v7CopyRecap');
    copyBtn?.addEventListener('click', async () => {
      const summary = `NIGHTWARD V7 | Time: ${r.time} | Kills: ${r.kills} | Damage: ${fmt(r.damage)} | Damage/min: ${fmt(r.dpm)} | Elites: ${r.eliteKills} | Bosses: ${r.bossKills} | Critical hits: ${r.crits}`;
      try {
        await navigator.clipboard.writeText(summary);
        copyBtn.textContent = textFor('ՊԱՏՃԵՆՎԱԾ Է', 'COPIED');
      } catch (_) {
        copyBtn.textContent = textFor('ՊԱՏՃԵՆՈՒՄԸ ՀԱՍԱՆԵԼԻ ՉԷ', 'COPY UNAVAILABLE');
      }
    }, { once: true });
  }

  const originalGameOver = window.triggerGameOver;
  if (typeof originalGameOver === 'function') {
    window.triggerGameOver = function (...args) {
      const result = originalGameOver.apply(this, args);
      renderRecap();
      return result;
    };
  }

  function addV7MenuInfo() {
    const host = document.querySelector('#menuScreen .glass-panel');
    if (!host || document.getElementById('v7InfoPanel')) return;
    const panel = document.createElement('div');
    panel.id = 'v7InfoPanel';
    panel.className = 'mt-3 rounded-xl border border-[#3ce3d0]/20 bg-black/25 p-3 text-left';
    panel.innerHTML = `<div class="mb-1 text-[10px] font-extrabold tracking-widest text-[#3ce3d0]">NIGHTWARD · V7</div><div class="text-[11px] text-gray-200">${textFor('Run Recap · Անձնական ռեկորդներ · Վնասի վիճակագրություն', 'Run recap · Personal records · Combat analytics')}</div>`;
    host.append(panel);
  }

  const originalLanguage = window.applyLanguage;
  if (typeof originalLanguage === 'function') {
    window.applyLanguage = function (...args) {
      const result = originalLanguage.apply(this, args);
      document.getElementById('v7InfoPanel')?.remove();
      addV7MenuInfo();
      return result;
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addV7MenuInfo);
  else addV7MenuInfo();
})();

(() => {
  'use strict';

  // NIGHTWARD V9 — Advanced Combat System
  const VERSION = 'V9';
  const ELEMENTS = {
    fire: { hy: 'ԿՐԱԿ', en: 'FIRE', color: '#ff8a3d', icon: '🔥' },
    ice: { hy: 'ՍԱՌՈՒՅՑ', en: 'ICE', color: '#7bdff2', icon: '❄' },
    lightning: { hy: 'ԿԱՅԾԱԿ', en: 'LIGHTNING', color: '#c3a0ff', icon: '⚡' },
    poison: { hy: 'ԹՈՒՅՆ', en: 'POISON', color: '#8be28b', icon: '☠' }
  };
  const ABILITIES = {
    warrior: { hy: 'BERSERK', en: 'BERSERK', key: '1', color: '#f5b942', cooldown: 18, duration: 5 },
    guardian: { hy: 'ՎԱՀԱՆ', en: 'AEGIS', key: '2', color: '#3ce3d0', cooldown: 22, duration: 6 },
    ranger: { hy: 'ՍՏՎԵՐԱՅԻՆ DASH', en: 'SHADOW DASH', key: '3', color: '#b388ff', cooldown: 14, duration: 0 }
  };
  const state = {
    element: 'fire',
    cooldowns: { warrior: 0, guardian: 0, ranger: 0 },
    berserk: 0, shield: 0, shieldHp: 0,
    abilityUnlocked: { warrior: false, guardian: false, ranger: false },
    lastUi: 0
  };
  const tr = (hy, en) => ((typeof saveData !== 'undefined' && saveData.lang === 'en') ? en : hy);
  const baseDamageEnemy = window.damageEnemy;
  const baseHurtPlayer = window.hurtPlayer;
  const baseGetDamageMult = window.getDamageMult;
  const baseGetCooldownMult = window.getCooldownMult;
  const baseSpawnEnemy = window.spawnEnemy;
  const baseUpdate = window.update;

  function getSkillRank(id) {
    try {
      const data = JSON.parse(localStorage.getItem('nightward_v8_skill_tree') || '{}');
      return Math.max(0, Math.min(3, Number(data[id]) || 0));
    } catch (_) { return 0; }
  }
  function refreshUnlocks() {
    state.abilityUnlocked.warrior = getSkillRank('warriorEdge') + getSkillRank('warriorPrecision') + getSkillRank('warriorTempo') >= 2;
    state.abilityUnlocked.guardian = getSkillRank('guardianVitality') + getSkillRank('guardianRecovery') + getSkillRank('guardianBulwark') >= 2;
    state.abilityUnlocked.ranger = getSkillRank('rangerSwiftness') + getSkillRank('rangerScavenger') + getSkillRank('rangerEvasion') >= 2;
  }
  let noticeTimer = null;
  function notify(messageHy, messageEn, color = '#3ce3d0') {
    if (typeof showBanner === 'function') showBanner(tr(messageHy, messageEn), 1700);
    const node = document.getElementById('v9Notice');
    if (node) {
      node.textContent = tr(messageHy, messageEn); node.style.color = color; node.classList.remove('hidden');
      clearTimeout(noticeTimer);
      noticeTimer = setTimeout(() => node.classList.add('hidden'), 1700);
    }
  }
  function addFx(x, y, color, count = 10) {
    if (typeof addParticles === 'function') addParticles(x, y, color, count, 150);
  }

  // Elemental effects are applied to normal weapon hits. Damage-over-time and chain hits
  // use protected source IDs so they cannot recursively trigger more elemental procs.
  if (typeof baseDamageEnemy === 'function') {
    window.damageEnemy = function (enemy, rawDamage, ...args) {
      const sourceId = args.length >= 4 ? args[3] : null;
      const result = baseDamageEnemy.call(this, enemy, rawDamage, ...args);
      if (!enemy || enemy.hp <= 0 || ['v9_dot', 'v9_chain'].includes(sourceId)) return result;
      const chance = 0.22;
      if (Math.random() > chance) return result;
      const now = Number(runTime) || 0;
      if (state.element === 'fire') {
        enemy.v9BurnUntil = Math.max(enemy.v9BurnUntil || 0, now + 3.2);
        enemy.v9BurnNext = Math.min(enemy.v9BurnNext || now + 0.4, now + 0.4);
        enemy.v9BurnDamage = Math.max(enemy.v9BurnDamage || 0, Math.max(2, rawDamage * 0.10));
        addFx(enemy.x, enemy.y, ELEMENTS.fire.color, 5);
      } else if (state.element === 'ice') {
        enemy.slowTimer = Math.max(enemy.slowTimer || 0, 1.8);
        enemy.slowFactor = Math.min(enemy.slowFactor || 1, 0.62);
        enemy.v9IceUntil = now + 1.8;
        addFx(enemy.x, enemy.y, ELEMENTS.ice.color, 7);
      } else if (state.element === 'lightning') {
        if (enemy.v9ChainLock && enemy.v9ChainLock > now) return result;
        enemy.v9ChainLock = now + 1.1;
        const nearby = (Array.isArray(enemies) ? enemies : []).filter(other => other !== enemy && other.hp > 0 && Math.hypot(other.x - enemy.x, other.y - enemy.y) < 190)
          .sort((a, b) => Math.hypot(a.x - enemy.x, a.y - enemy.y) - Math.hypot(b.x - enemy.x, b.y - enemy.y)).slice(0, 2);
        nearby.forEach(other => {
          if (typeof baseDamageEnemy === 'function') baseDamageEnemy.call(this, other, rawDamage * 0.38, 0, 0, ELEMENTS.lightning.color, 'v9_chain');
          addFx(other.x, other.y, ELEMENTS.lightning.color, 5);
        });
        addFx(enemy.x, enemy.y, ELEMENTS.lightning.color, 8);
      } else if (state.element === 'poison') {
        enemy.v9PoisonUntil = Math.max(enemy.v9PoisonUntil || 0, now + 4.2);
        enemy.v9PoisonNext = Math.min(enemy.v9PoisonNext || now + 0.55, now + 0.55);
        enemy.v9PoisonDamage = Math.max(enemy.v9PoisonDamage || 0, Math.max(1.5, rawDamage * 0.065));
        addFx(enemy.x, enemy.y, ELEMENTS.poison.color, 5);
      }
      return result;
    };
  }

  // Tick elemental damage after the core update, keeping the original simulation intact.
  function updateStatuses(dt) {
    if (typeof enemies === 'undefined' || !Array.isArray(enemies)) return;
    const now = Number(runTime) || 0;
    for (const enemy of enemies) {
      if (!enemy || enemy.hp <= 0) continue;
      if (enemy.v9BurnUntil > now && now >= (enemy.v9BurnNext || 0)) {
        enemy.v9BurnNext = now + 0.42;
        if (baseDamageEnemy) baseDamageEnemy.call(window, enemy, enemy.v9BurnDamage || 2, 0, 0, ELEMENTS.fire.color, 'v9_dot');
      }
      if (enemy.v9PoisonUntil > now && now >= (enemy.v9PoisonNext || 0)) {
        enemy.v9PoisonNext = now + 0.58;
        if (baseDamageEnemy) baseDamageEnemy.call(window, enemy, enemy.v9PoisonDamage || 1.5, 0, 0, ELEMENTS.poison.color, 'v9_dot');
      }
      if (enemy.v9IceUntil > now) {
        enemy.slowTimer = Math.max(enemy.slowTimer || 0, Math.min(0.12, enemy.v9IceUntil - now));
        enemy.slowFactor = Math.min(enemy.slowFactor || 1, 0.62);
      }
    }
  }

  // Active abilities: each branch unlocks its signature ability after two total branch ranks.
  function useAbility(branch) {
    refreshUnlocks();
    if (typeof gameState !== 'undefined' && gameState !== 'playing') return;
    if (!state.abilityUnlocked[branch]) {
      notify('Բացիր այս ճյուղի առնվազն 2 աստիճան՝ ունակությունն ակտիվացնելու համար։', 'Unlock at least 2 ranks in this branch to use its ability.', '#f5b942');
      return;
    }
    if (state.cooldowns[branch] > 0 || typeof player === 'undefined' || !player) return;
    const ability = ABILITIES[branch];
    state.cooldowns[branch] = ability.cooldown;
    if (branch === 'warrior') {
      state.berserk = ability.duration;
      addFx(player.x, player.y, ability.color, 22);
      notify('BERSERK ԱԿՏԻՎԱՑՎԱԾ Է · +50% վնաս', 'BERSERK ACTIVE · +50% damage', ability.color);
    } else if (branch === 'guardian') {
      state.shield = ability.duration;
      state.shieldHp = Math.max(45, (Number(player.maxHp) || 100) * 0.42);
      addFx(player.x, player.y, ability.color, 24);
      notify('AEGIS ՎԱՀԱՆԸ ԱԿՏԻՎ Է', 'AEGIS SHIELD ACTIVE', ability.color);
    } else if (branch === 'ranger') {
      let mv = { x: 0, y: 0 };
      try { mv = Input.getMoveVector(); } catch (_) { }
      let dx = Number(mv.x) || 0, dy = Number(mv.y) || 0;
      if (!dx && !dy) { dx = (typeof dashDirX !== 'undefined' ? dashDirX : 1); dy = (typeof dashDirY !== 'undefined' ? dashDirY : 0); }
      const len = Math.hypot(dx, dy) || 1;
      const oldX = player.x, oldY = player.y;
      player.x += dx / len * 255;
      player.y += dy / len * 255;
      player.invuln = Math.max(player.invuln || 0, 1.05);
      addFx(oldX, oldY, ability.color, 12);
      addFx(player.x, player.y, ability.color, 18);
      notify('SHADOW DASH · ԽՈՒՍԱՓՈՒՄ', 'SHADOW DASH · PHASE SHIFT', ability.color);
    }
    renderAbilityUI();
  }

  if (typeof baseGetDamageMult === 'function') {
    window.getDamageMult = function (...args) {
      return baseGetDamageMult.apply(this, args) * (state.berserk > 0 ? 1.5 : 1);
    };
  }
  if (typeof baseGetCooldownMult === 'function') {
    window.getCooldownMult = function (...args) {
      return baseGetCooldownMult.apply(this, args) * (state.berserk > 0 ? 0.78 : 1);
    };
  }
  if (typeof baseHurtPlayer === 'function') {
    window.hurtPlayer = function (damage, ...args) {
      if (!(typeof player !== 'undefined' && player && player.invuln > 0) && state.shield > 0 && state.shieldHp > 0) {
        const absorbed = Math.min(state.shieldHp, Math.max(0, Number(damage) || 0));
        state.shieldHp -= absorbed;
        damage = Math.max(0, Number(damage) - absorbed);
        if (typeof addParticles === 'function' && typeof player !== 'undefined') addParticles(player.x, player.y, ABILITIES.guardian.color, 8, 120);
        if (state.shieldHp <= 0) state.shield = 0;
        if (damage <= 0) { renderAbilityUI(); return; }
      }
      return baseHurtPlayer.call(this, damage, ...args);
    };
  }

  // Enemy behavior adjustments: spitters keep distance; brutes telegraph and then rush.
  if (typeof baseSpawnEnemy === 'function') {
    window.spawnEnemy = function (type, ...args) {
      const result = baseSpawnEnemy.call(this, type, ...args);
      const e = Array.isArray(enemies) ? enemies[enemies.length - 1] : null;
      if (e && e.type === type) {
        e.v9BaseSpeed = e.speed;
        e.v9ChargeState = 'idle';
        e.v9ChargeCd = 3.4 + Math.random() * 1.2;
        e.v9ChargeTimer = 0;
        e.v9Strafe = Math.random() < 0.5 ? -1 : 1;
      }
      return result;
    };
  }
  if (typeof baseUpdate === 'function') {
    window.update = function (dt, ...args) {
      const step = Math.max(0, Math.min(0.08, Number(dt) || 0));
      if (typeof enemies !== 'undefined' && Array.isArray(enemies) && typeof player !== 'undefined' && player) {
        for (const e of enemies) {
          if (!e || e.hp <= 0) continue;
          if (e.v9BaseSpeed == null) e.v9BaseSpeed = e.speed;
          const d = Math.hypot(player.x - e.x, player.y - e.y);
          if (e.type === 'spitter') {
            // Retreat at close range, approach slowly when the player is far away.
            e.speed = d < 205 ? -Math.min(48, e.v9BaseSpeed * 0.62) : d > 360 ? e.v9BaseSpeed * 0.78 : 0;
          } else if (e.type === 'brute') {
            e.v9ChargeCd = Math.max(0, (e.v9ChargeCd || 0) - step);
            if (e.v9ChargeState === 'windup') {
              e.v9ChargeTimer -= step;
              e.speed = 0;
              if (e.v9ChargeTimer <= 0) { e.v9ChargeState = 'charge'; e.v9ChargeTimer = 0.48; }
            } else if (e.v9ChargeState === 'charge') {
              e.v9ChargeTimer -= step;
              e.speed = e.v9BaseSpeed * 2.7;
              if (e.v9ChargeTimer <= 0) { e.v9ChargeState = 'idle'; e.v9ChargeCd = 4.2; }
            } else if (d < 285 && e.v9ChargeCd <= 0) {
              e.v9ChargeState = 'windup'; e.v9ChargeTimer = 0.62; e.speed = 0;
              if (typeof showBanner === 'function') showBanner(tr('ԾԱՆՐ ԹՇՆԱՄԻՆ ՊԱՏՐԱՍՏՎՈՒՄ Է ՀԱՐՁԱԿՎԵԼ', 'BRUTE IS WINDING UP'), 650);
            } else e.speed = e.v9BaseSpeed;
          }
        }
      }
      const result = baseUpdate.call(this, dt, ...args);
      updateStatuses(step);
      state.berserk = Math.max(0, state.berserk - step);
      state.shield = Math.max(0, state.shield - step);
      for (const key of Object.keys(state.cooldowns)) state.cooldowns[key] = Math.max(0, state.cooldowns[key] - step);
      renderAbilityUI();
      return result;
    };
  }

  function makeButton(id, text, color, action) {
    const b = document.createElement('button');
    b.id = id; b.type = 'button'; b.textContent = text;
    b.style.cssText = `border:1px solid ${color}88;background:rgba(8,10,18,.88);color:${color};border-radius:10px;padding:7px 10px;font:800 10px system-ui;box-shadow:0 4px 16px #0008;min-width:78px;touch-action:manipulation;`;
    b.addEventListener('click', action);
    return b;
  }
  function ensureUI() {
    if (!document.getElementById('v9CombatPanel')) {
      const panel = document.createElement('div');
      panel.id = 'v9CombatPanel';
      panel.style.cssText = 'position:fixed;right:10px;bottom:12px;z-index:45;display:flex;flex-direction:column;align-items:flex-end;gap:6px;max-width:min(96vw,360px);';
      const abilityRow = document.createElement('div'); abilityRow.style.cssText = 'display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end;';
      abilityRow.append(
        makeButton('v9Warrior', '1 · BERSERK', ABILITIES.warrior.color, () => useAbility('warrior')),
        makeButton('v9Guardian', '2 · AEGIS', ABILITIES.guardian.color, () => useAbility('guardian')),
        makeButton('v9Ranger', '3 · DASH', ABILITIES.ranger.color, () => useAbility('ranger'))
      );
      const elementRow = document.createElement('div'); elementRow.style.cssText = 'display:flex;gap:4px;justify-content:flex-end;';
      Object.entries(ELEMENTS).forEach(([id, el]) => elementRow.append(makeButton(`v9Element_${id}`, `${el.icon} ${el.hy}`, el.color, () => selectElement(id))));
      panel.append(abilityRow, elementRow);
      document.body.append(panel);
    }
    if (!document.getElementById('v9Notice')) {
      const notice = document.createElement('div'); notice.id = 'v9Notice'; notice.className = 'hidden';
      notice.style.cssText = 'position:fixed;top:16%;left:50%;transform:translateX(-50%);z-index:70;background:rgba(5,8,15,.88);border:1px solid #ffffff30;border-radius:12px;padding:9px 14px;font:900 11px system-ui;text-align:center;pointer-events:none;';
      document.body.append(notice);
    }
    renderAbilityUI();
  }
  function selectElement(id) {
    if (!ELEMENTS[id]) return;
    state.element = id;
    try { localStorage.setItem('nightward_v9_element', id); } catch (_) { }
    renderAbilityUI();
    notify(`${ELEMENTS[id].hy} · ԸՆՏՐՎԱԾ Է`, `${ELEMENTS[id].en} · SELECTED`, ELEMENTS[id].color);
  }
  function renderAbilityUI() {
    const names = { warrior: 'v9Warrior', guardian: 'v9Guardian', ranger: 'v9Ranger' };
    refreshUnlocks();
    Object.entries(names).forEach(([branch, id]) => {
      const b = document.getElementById(id); if (!b) return;
      const a = ABILITIES[branch], cd = state.cooldowns[branch];
      const unlocked = state.abilityUnlocked[branch];
      const label = branch === 'warrior' ? 'BERSERK' : branch === 'guardian' ? 'AEGIS' : 'DASH';
      b.textContent = `${a.key} · ${label} ${!unlocked ? '🔒' : cd > 0 ? `${cd.toFixed(1)}s` : 'READY'}`;
      b.style.opacity = unlocked ? '1' : '.58';
      b.style.borderColor = `${a.color}88`;
    });
    Object.entries(ELEMENTS).forEach(([id, el]) => {
      const b = document.getElementById(`v9Element_${id}`); if (!b) return;
      b.style.opacity = state.element === id ? '1' : '.55';
      b.style.outline = state.element === id ? `2px solid ${el.color}` : 'none';
      b.textContent = `${el.icon} ${tr(el.hy, el.en)}`;
    });
    const panel = document.getElementById('v9CombatPanel');
    if (panel) panel.style.display = (typeof gameState === 'undefined' || gameState === 'playing') ? 'flex' : 'none';
  }

  window.addEventListener('keydown', event => {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === '1') useAbility('warrior');
    if (event.key === '2') useAbility('guardian');
    if (event.key === '3') useAbility('ranger');
  });
  try {
    const savedElement = localStorage.getItem('nightward_v9_element');
    if (ELEMENTS[savedElement]) state.element = savedElement;
  } catch (_) { }
  const originalLanguage = window.applyLanguage;
  if (typeof originalLanguage === 'function') {
    window.applyLanguage = function (...args) { const result = originalLanguage.apply(this, args); renderAbilityUI(); return result; };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ensureUI);
  else ensureUI();
  window.NIGHTWARD_V9 = { selectElement, useAbility, getState: () => ({ element: state.element, cooldowns: { ...state.cooldowns }, abilityUnlocked: { ...state.abilityUnlocked } }) };
})();

(() => {
  'use strict';

  // NIGHTWARD V10 — Legendary Loot, Inventory, Equipment & Synergy.
  const STORAGE_KEY = 'nightward_v10_inventory';
  const RARITIES = {
    common: { hy: 'ՍՈՎՈՐԱԿԱՆ', en: 'COMMON', color: '#c5cbd5', mult: 1, value: 8 },
    rare: { hy: 'ՀԱԶՎԱԳՅՈՒՏ', en: 'RARE', color: '#55b7ff', mult: 1.22, value: 18 },
    epic: { hy: 'ԷՊԻԿ', en: 'EPIC', color: '#c18aff', mult: 1.5, value: 38 },
    legendary: { hy: 'ԼԵԳԵՆԴԱՐ', en: 'LEGENDARY', color: '#ffbf4d', mult: 1.9, value: 85 }
  };
  const ITEMS = [
    { id: 'ashen_edge', name: 'Ashen Edge', hy: 'Մոխրագույն Սայր', slot: 'weapon', element: 'fire', icon: '🔥', stat: 'damage', base: .075, desc: 'Increases weapon damage.' },
    { id: 'frostbrand', name: 'Frostbrand', hy: 'Սառցե Սայր', slot: 'weapon', element: 'ice', icon: '❄', stat: 'damage', base: .07, desc: 'A cold-forged blade with extra damage.' },
    { id: 'stormcaller', name: 'Stormcaller', hy: 'Փոթորկաբեր', slot: 'weapon', element: 'lightning', icon: '⚡', stat: 'damage', base: .08, desc: 'Channels storm energy into attacks.' },
    { id: 'venom_fang', name: 'Venom Fang', hy: 'Թունավոր Ժանիք', slot: 'weapon', element: 'poison', icon: '☠', stat: 'damage', base: .075, desc: 'A venomous weapon relic.' },
    { id: 'warden_plate', name: "Warden's Plate", hy: 'Պահակի Զրահ', slot: 'armor', element: null, icon: '🛡', stat: 'reduction', base: .045, desc: 'Reduces incoming damage.' },
    { id: 'ember_mail', name: 'Ember Mail', hy: 'Ածխային Զրահ', slot: 'armor', element: 'fire', icon: '♨', stat: 'reduction', base: .035, desc: 'Protective armor warmed by embers.' },
    { id: 'glacier_heart', name: 'Glacier Heart', hy: 'Սառցադաշտի Սիրտ', slot: 'charm', element: 'ice', icon: '💠', stat: 'regen', base: .32, desc: 'Slowly restores health.' },
    { id: 'swift_rune', name: 'Swift Rune', hy: 'Արագության Ռունա', slot: 'charm', element: null, icon: '➤', stat: 'move', base: .045, desc: 'Increases movement speed.' },
    { id: 'soul_lens', name: 'Soul Lens', hy: 'Հոգու Ոսպնյակ', slot: 'charm', element: 'lightning', icon: '◈', stat: 'pickup', base: .11, desc: 'Extends pickup attraction range.' },
    { id: 'plague_idol', name: 'Plague Idol', hy: 'Ժանտախտի Կուռք', slot: 'charm', element: 'poison', icon: '☣', stat: 'damage', base: .045, desc: 'Adds a small damage bonus.' },
    { id: 'phoenix_core', name: 'Phoenix Core', hy: 'Փյունիկի Միջուկ', slot: 'armor', element: 'fire', icon: '✹', stat: 'regen', base: .42, desc: 'A warm core that restores health.' },
    { id: 'void_guard', name: 'Void Guard', hy: 'Դատարկության Պահակ', slot: 'armor', element: null, icon: '⬟', stat: 'reduction', base: .055, desc: 'A relic shield against incoming hits.' },
    // V13 relic additions — use the existing V10 rarity, inventory and equipment pipeline.
    { id: 'rune_sunderer', name: 'Rune Sunderer', hy: 'Ռունախզող', slot: 'weapon', element: 'arcane', icon: '✧', stat: 'damage', base: .09, desc: 'A weapon relic etched with fractured runes.' },
    { id: 'thorn_aegis', name: 'Thorn Aegis', hy: 'Փշե Վահան', slot: 'armor', element: 'nature', icon: '❖', stat: 'reduction', base: .06, desc: 'Living armor that softens incoming blows.' },
    { id: 'echo_charm', name: 'Echo Charm', hy: 'Արձագանքի Հմայիլ', slot: 'charm', element: 'arcane', icon: '◉', stat: 'move', base: .06, desc: 'A charm that quickens the bearer.' },
    { id: 'soulwell_core', name: 'Soulwell Core', hy: 'Հոգու Աղբյուր', slot: 'charm', element: 'nature', icon: '✿', stat: 'regen', base: .5, desc: 'A core that restores vitality over time.' }
  ];
  const tr = (hy, en) => (typeof saveData !== 'undefined' && saveData.lang === 'en') ? en : hy;
  const rarityName = r => tr(RARITIES[r].hy, RARITIES[r].en);
  const slotName = s => tr(s === 'weapon' ? 'ԶԵՆՔ' : s === 'armor' ? 'ԶՐԱՀ' : 'ՀՄԱՅԻԼ', s.toUpperCase());
  const originalDamageEnemy = window.damageEnemy;
  const originalUpdate = window.update;
  const originalRender = window.render;
  const originalGetDamageMult = window.getDamageMult;
  const originalGetMoveSpeed = window.getMoveSpeed;
  const originalGetPickupRadius = window.getPickupRadius;
  const originalHurtPlayer = window.hurtPlayer;

  let inventory = { items: [], equipped: { weapon: null, armor: null, charm: null } };
  let lootDrops = [];
  let modalOpen = false;
  let pausedByInventory = false;
  let regenClock = 0;
  let noticeTimer = 0;
  let noticeText = '';
  let noticeColor = '#ffbf4d';

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    inventory.items = Array.isArray(saved.items) ? saved.items.slice(0, 100) : [];
    inventory.equipped = { ...inventory.equipped, ...(saved.equipped || {}) };
    for (const slot of ['weapon', 'armor', 'charm']) {
      if (!inventory.items.some(item => item.id === inventory.equipped[slot] && item.slot === slot)) inventory.equipped[slot] = null;
    }
  } catch (_) { }

  function saveInventory() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(inventory)); } catch (_) { }
  }
  function notify(hy, en, color = '#ffbf4d') {
    noticeText = tr(hy, en); noticeColor = color; noticeTimer = 2.4;
    if (typeof showBanner === 'function') showBanner(noticeText, 1500);
  }
  function equippedItems() {
    return ['weapon', 'armor', 'charm'].map(slot => inventory.items.find(item => item.id === inventory.equipped[slot])).filter(Boolean);
  }
  function bonuses() {
    const out = { damage: 0, reduction: 0, move: 0, pickup: 0, regen: 0, synergy: false };
    const worn = equippedItems();
    for (const item of worn) {
      if (item.stat && out[item.stat] !== undefined) out[item.stat] += Number(item.value) || 0;
    }
    const tags = worn.map(item => item.element).filter(Boolean);
    out.synergy = tags.some((tag, i) => tags.indexOf(tag) !== i);
    if (out.synergy) out.damage += .12;
    return out;
  }
  function rollRarity(enemy) {
    const elite = !!enemy.isElite;
    const boss = enemy.type === 'boss';
    const roll = Math.random();
    if (boss && roll < .24) return 'legendary';
    if (elite && roll < .13) return 'legendary';
    if (roll < .035) return 'legendary';
    if (roll < (boss ? .55 : elite ? .42 : .16)) return 'epic';
    if (roll < (boss ? .88 : elite ? .78 : .43)) return 'rare';
    return 'common';
  }
  function createItem(enemy) {
    const template = ITEMS[Math.floor(Math.random() * ITEMS.length)];
    const rarity = rollRarity(enemy);
    const tier = RARITIES[rarity];
    const variance = .9 + Math.random() * .2;
    const value = Math.round(template.base * tier.mult * variance * 1000) / 1000;
    return {
      id: `v10_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
      templateId: template.id, name: template.name, hy: template.hy,
      slot: template.slot, element: template.element, icon: template.icon,
      stat: template.stat, value, rarity, desc: template.desc,
      foundAt: Date.now()
    };
  }
  function spawnLoot(enemy) {
    if (!enemy || !player) return;
    const count = enemy.type === 'boss' ? (Math.random() < .55 ? 2 : 1) : enemy.isElite ? 1 : (Math.random() < .065 ? 1 : 0);
    for (let i = 0; i < count; i++) {
      const item = createItem(enemy);
      lootDrops.push({ item, x: enemy.x + (Math.random() - .5) * 38, y: enemy.y + (Math.random() - .5) * 38, phase: Math.random() * 6.28, age: 0 });
    }
  }

  if (typeof originalDamageEnemy === 'function') {
    window.damageEnemy = function (enemy, ...args) {
      const alive = enemy && enemy.hp > 0;
      const result = originalDamageEnemy.apply(this, [enemy, ...args]);
      if (alive && enemy && enemy.hp <= 0 && !enemy.v10LootRolled) {
        enemy.v10LootRolled = true;
        spawnLoot(enemy);
      }
      return result;
    };
  }
  if (typeof originalGetDamageMult === 'function') {
    window.getDamageMult = function (...args) {
      const b = bonuses();
      return originalGetDamageMult.apply(this, args) * (1 + b.damage);
    };
  }
  if (typeof originalGetMoveSpeed === 'function') {
    window.getMoveSpeed = function (...args) {
      return originalGetMoveSpeed.apply(this, args) * (1 + bonuses().move);
    };
  }
  if (typeof originalGetPickupRadius === 'function') {
    window.getPickupRadius = function (...args) {
      return originalGetPickupRadius.apply(this, args) * (1 + bonuses().pickup);
    };
  }
  if (typeof originalHurtPlayer === 'function') {
    window.hurtPlayer = function (damage, ...args) {
      const reduction = Math.min(.35, Math.max(0, bonuses().reduction));
      return originalHurtPlayer.call(this, Math.max(0, Number(damage) * (1 - reduction)), ...args);
    };
  }

  function updateLoot(dt) {
    if (typeof player === 'undefined' || !player || typeof gameState === 'undefined' || gameState !== 'playing') return;
    const step = Math.max(0, Math.min(.08, Number(dt) || 0));
    const magnetRadius = Math.max(105, (typeof getPickupRadius === 'function' ? getPickupRadius() : 90) * .8);
    for (let i = lootDrops.length - 1; i >= 0; i--) {
      const drop = lootDrops[i]; drop.age += step;
      const dx = player.x - drop.x, dy = player.y - drop.y;
      const distance = Math.hypot(dx, dy) || 1;
      if (distance < magnetRadius) {
        const pull = distance < 70 ? 300 : 190;
        drop.x += dx / distance * pull * step;
        drop.y += dy / distance * pull * step;
      }
      if (distance < (player.r + 15)) {
        if (inventory.items.length < 100) {
          inventory.items.push(drop.item); saveInventory();
          const color = RARITIES[drop.item.rarity].color;
          notify(`${drop.item.icon} ${drop.item.hy} · ${rarityName(drop.item.rarity)}`, `${drop.item.icon} ${drop.item.name} · ${rarityName(drop.item.rarity)}`, color);
          if (typeof addParticles === 'function') addParticles(player.x, player.y, color, 15, 145);
          refreshButton();
          refreshButton();
        } else {
          saveData.gold += 12; if (typeof persistSave === 'function') persistSave();
          notify('ՊԱՀԵՍՏԸ ԼԻ Է · +12 ՈՍԿԻ', 'INVENTORY FULL · +12 GOLD', '#f5b942');
        }
        lootDrops.splice(i, 1);
      }
    }
    const b = bonuses();
    if (b.regen > 0 && player.hp > 0 && player.hp < player.maxHp) {
      regenClock += step;
      if (regenClock >= 1) { player.hp = Math.min(player.maxHp, player.hp + b.regen); regenClock -= 1; }
    } else regenClock = 0;
  }
  if (typeof originalUpdate === 'function') {
    window.update = function (dt, ...args) {
      const result = originalUpdate.call(this, dt, ...args);
      updateLoot(dt);
      noticeTimer = Math.max(0, noticeTimer - Math.max(0, Number(dt) || 0));
      return result;
    };
  }

  function drawLoot() {
    if (typeof ctx === 'undefined' || typeof cam === 'undefined' || typeof viewW === 'undefined' || typeof viewH === 'undefined') return;
    ctx.save();
    for (const drop of lootDrops) {
      const rarity = RARITIES[drop.item.rarity];
      const x = viewW / 2 + drop.x - cam.x;
      const y = viewH / 2 + drop.y - cam.y + Math.sin(drop.age * 3 + drop.phase) * 4;
      if (x < -35 || y < -35 || x > viewW + 35 || y > viewH + 35) continue;
      ctx.globalAlpha = .72 + Math.sin(drop.age * 5 + drop.phase) * .2;
      ctx.fillStyle = rarity.color; ctx.shadowColor = rarity.color; ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = '#111522'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(drop.item.icon, x, y + .5);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
  if (typeof originalRender === 'function') {
    window.render = function (...args) {
      const result = originalRender.apply(this, args);
      drawLoot();
      return result;
    };
  }

  const style = document.createElement('style');
  style.textContent = `
    #v10InventoryBtn{position:fixed;left:12px;top:12px;z-index:48;border:1px solid #f5b94288;background:#101522ee;color:#f5b942;border-radius:10px;padding:9px 12px;font:900 11px system-ui;box-shadow:0 5px 18px #0008;touch-action:manipulation}
    #v10Inventory{position:fixed;inset:0;z-index:100;background:#070a12ed;display:none;align-items:center;justify-content:center;padding:14px;font-family:system-ui;color:#f3f4f6}
    #v10Inventory .panel{width:min(760px,100%);max-height:min(88vh,760px);overflow:auto;background:linear-gradient(145deg,#171d2d,#0d111c);border:1px solid #f5b94266;border-radius:18px;padding:16px;box-shadow:0 20px 70px #000c}
    #v10Inventory .head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}
    #v10Inventory .title{font-size:18px;font-weight:1000;letter-spacing:.06em;color:#f5b942}
    #v10Inventory .close{border:1px solid #ffffff35;background:#ffffff10;color:#fff;border-radius:9px;padding:7px 11px;font-weight:900}
    #v10Inventory .slots{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0}
    #v10Inventory .slot{background:#080c15;border:1px solid #ffffff22;border-radius:10px;padding:9px;min-height:66px;font-size:11px}
    #v10Inventory .items{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}
    #v10Inventory .item{border:1px solid #ffffff25;border-radius:11px;padding:10px;background:#090e19;min-width:0}
    #v10Inventory .item strong{display:block;font-size:12px;overflow-wrap:anywhere}
    #v10Inventory .meta{font-size:10px;color:#aeb8ca;margin:4px 0 8px}
    #v10Inventory .actions{display:flex;gap:6px;flex-wrap:wrap}
    #v10Inventory button.action{border:1px solid #ffffff30;background:#ffffff12;color:#fff;border-radius:7px;padding:6px 9px;font-size:10px;font-weight:900}
    #v10Inventory .synergy{padding:9px;border:1px solid #b388ff66;background:#b388ff12;border-radius:9px;font-size:11px;margin-top:9px}
    @media(max-width:520px){#v10Inventory .items{grid-template-columns:1fr}#v10Inventory .slots{grid-template-columns:1fr}#v10Inventory .panel{padding:12px}}
  `;
  document.head.appendChild(style);

  const inventoryButton = document.createElement('button');
  inventoryButton.id = 'v10InventoryBtn'; inventoryButton.type = 'button';
  inventoryButton.addEventListener('click', openInventory);
  document.body.appendChild(inventoryButton);
  const modal = document.createElement('div'); modal.id = 'v10Inventory';
  modal.innerHTML = `<div class="panel"><div class="head"><div><div class="title" id="v10Title">RELIC INVENTORY</div><div id="v10Count" class="meta"></div></div><button class="close" id="v10Close" type="button">✕</button></div><div id="v10Slots" class="slots"></div><div id="v10Synergy" class="synergy"></div><div id="v10Items" class="items"></div></div>`;
  document.body.appendChild(modal);
  document.getElementById('v10Close').addEventListener('click', closeInventory);
  modal.addEventListener('click', event => { if (event.target === modal) closeInventory(); });

  function openInventory() {
    if (modalOpen) return;
    modalOpen = true;
    pausedByInventory = typeof gameState !== 'undefined' && gameState === 'playing';
    if (pausedByInventory && typeof pauseGame === 'function') pauseGame();
    modal.style.display = 'flex'; renderInventory();
  }
  function closeInventory() {
    if (!modalOpen) return;
    modalOpen = false; modal.style.display = 'none';
    if (pausedByInventory && typeof gameState !== 'undefined' && gameState === 'paused' && typeof resumeGame === 'function') resumeGame();
    pausedByInventory = false;
  }
  function equipItem(id) {
    const item = inventory.items.find(entry => entry.id === id); if (!item) return;
    inventory.equipped[item.slot] = item.id; saveInventory(); renderInventory(); refreshButton();
    notify(`${item.hy} · ՀԱԳՆՎԱԾ Է`, `${item.name} · EQUIPPED`, RARITIES[item.rarity].color);
  }
  function unequipItem(slot) {
    inventory.equipped[slot] = null; saveInventory(); renderInventory(); refreshButton();
  }
  function sellItem(id) {
    const index = inventory.items.findIndex(entry => entry.id === id); if (index < 0) return;
    const item = inventory.items[index];
    if (inventory.equipped[item.slot] === item.id) { notify('ՆԱԽ ՀԱՆԵՔ ԱՅՍ ԻՐԸ', 'UNEQUIP THIS ITEM FIRST', '#ff7b7b'); return; }
    const gold = RARITIES[item.rarity].value;
    inventory.items.splice(index, 1); saveData.gold += gold;
    if (typeof persistSave === 'function') persistSave();
    saveInventory(); renderInventory(); refreshButton();
    notify(`ՎԱՃԱՌՎԵՑ · +${gold} ՈՍԿԻ`, `SOLD · +${gold} GOLD`, '#f5b942');
  }
  function renderInventory() {
    const isEn = typeof saveData !== 'undefined' && saveData.lang === 'en';
    document.getElementById('v10Title').textContent = isEn ? 'RELIC INVENTORY' : 'ԱՐԺԵՔԱՎՈՐ ԻՐԵՐ';
    document.getElementById('v10Count').textContent = isEn ? `${inventory.items.length}/100 items · Equip one item per slot` : `${inventory.items.length}/100 իր · Յուրաքանչյուր դիրքում՝ մեկ իր`;
    const slots = document.getElementById('v10Slots');
    slots.innerHTML = ['weapon', 'armor', 'charm'].map(slot => {
      const item = inventory.items.find(entry => entry.id === inventory.equipped[slot]);
      const label = isEn ? slot.toUpperCase() : slotName(slot);
      return `<div class="slot"><b>${label}</b><div style="margin-top:5px;color:${item ? RARITIES[item.rarity].color : '#8993a5'}">${item ? `${item.icon} ${item.name}` : (isEn ? 'Empty' : 'Դատարկ')}</div></div>`;
    }).join('');
    const b = bonuses();
    document.getElementById('v10Synergy').textContent = b.synergy
      ? (isEn ? '✦ ELEMENTAL SYNERGY ACTIVE · +12% damage' : '✦ ՏԱՐՐԱՅԻՆ ՀԱՄԱԴՐՈՒԹՅՈՒՆԸ ԱԿՏԻՎ Է · +12% վնաս')
      : (isEn ? 'Equip two relics with the same element to activate a +12% damage synergy.' : 'Հագեք նույն տարրի 2 իր՝ +12% վնասի համադրությունը ակտիվացնելու համար։');
    const list = document.getElementById('v10Items');
    if (!inventory.items.length) {
      list.innerHTML = `<div class="item" style="grid-column:1/-1;text-align:center;color:#aeb8ca">${isEn ? 'No relics yet. Defeat enemies and collect glowing loot drops.' : 'Դեռ իրեր չկան։ Հաղթեք թշնամիներին և հավաքեք փայլող թալանը։'}</div>`;
      return;
    }
    list.innerHTML = inventory.items.slice().reverse().map(item => {
      const rarity = RARITIES[item.rarity];
      const equipped = inventory.equipped[item.slot] === item.id;
      const statText = item.stat === 'damage' ? `+${Math.round(item.value * 100)}% ${isEn ? 'damage' : 'վնաս'}`
        : item.stat === 'reduction' ? `-${Math.round(item.value * 100)}% ${isEn ? 'damage taken' : 'ստացվող վնաս'}`
          : item.stat === 'move' ? `+${Math.round(item.value * 100)}% ${isEn ? 'speed' : 'արագություն'}`
            : item.stat === 'pickup' ? `+${Math.round(item.value * 100)}% ${isEn ? 'pickup range' : 'հավաքման շառավիղ'}`
              : `+${item.value.toFixed(1)} ${isEn ? 'HP/sec' : 'HP/վրկ'}`;
      return `<div class="item" style="border-color:${rarity.color}88"><strong style="color:${rarity.color}">${item.icon} ${isEn ? item.name : item.hy}</strong><div class="meta">${rarityName(item.rarity)} · ${slotName(item.slot)} · ${statText}</div><div class="actions"><button class="action" data-equip="${item.id}" type="button">${equipped ? (isEn ? 'EQUIPPED' : 'ՀԱԳՆՎԱԾ Է') : (isEn ? 'EQUIP' : 'ՀԱԳՆԵԼ')}</button>${equipped ? `<button class="action" data-unequip="${item.slot}" type="button">${isEn ? 'UNEQUIP' : 'ՀԱՆԵԼ'}</button>` : ''}<button class="action" data-sell="${item.id}" type="button">${isEn ? `SELL · ${rarity.value}G` : `ՎԱՃԱՌԵԼ · ${rarity.value}Ո`}</button></div></div>`;
    }).join('');
    list.querySelectorAll('[data-equip]').forEach(button => button.addEventListener('click', () => equipItem(button.dataset.equip)));
    list.querySelectorAll('[data-sell]').forEach(button => button.addEventListener('click', () => sellItem(button.dataset.sell)));
    list.querySelectorAll('[data-unequip]').forEach(button => button.addEventListener('click', () => unequipItem(button.dataset.unequip)));
  }
  function refreshButton() {
    const en = typeof saveData !== 'undefined' && saveData.lang === 'en';
    inventoryButton.textContent = `${en ? '✦ RELICS' : '✦ ԱՐԺԵՔԱՎՈՐ ԻՐԵՐ'} (${inventory.items.length})`;
    inventoryButton.style.display = (typeof gameState === 'undefined' || gameState !== 'gameover') ? 'block' : 'none';
    if (modalOpen) renderInventory();
  }
  window.addEventListener('keydown', event => {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key.toLowerCase() === 'i' && !modalOpen) openInventory();
    else if (event.key === 'Escape' && modalOpen) closeInventory();
  });
  const oldApplyLanguage = window.applyLanguage;
  if (typeof oldApplyLanguage === 'function') {
    window.applyLanguage = function (...args) { const result = oldApplyLanguage.apply(this, args); refreshButton(); return result; };
  }
  refreshButton();
  window.NIGHTWARD_V10 = {
    getInventory: () => JSON.parse(JSON.stringify(inventory)),
    getBonuses: () => ({ ...bonuses() }),
    openInventory,
    closeInventory
  };
})();

(() => {
  'use strict';

  // NIGHTWARD V11 — Advanced Combat, Boss Evolution & Enemy Roles.
  const tr = (hy, en) => (typeof saveData !== 'undefined' && saveData.lang === 'en' ? en : hy);
  const baseDamageEnemy = window.damageEnemy;
  const baseHurtPlayer = window.hurtPlayer;
  const baseGetDamageMult = window.getDamageMult;
  const baseSpawnEnemy = window.spawnEnemy;
  const baseUpdate = window.update;
  const baseRender = window.render;
  const state = { combo: 0, comboTimer: 0, comboFlash: 0, dodgeBuff: 0, dodgeLock: 0, kills: 0, lastKillCount: 0, notice: '', noticeTimer: 0 };
  const COMBO_TARGET = 8;
  const ROLE_CHANCE = 0.19;
  let lastUiText = '';

  function announce(hy, en, color = '#f5b942') {
    state.notice = tr(hy, en); state.noticeTimer = 1.8;
    if (typeof showBanner === 'function') showBanner(state.notice, 1300);
    if (typeof addParticles === 'function' && typeof player !== 'undefined' && player) addParticles(player.x, player.y, color, 12, 135);
  }
  function addComboShockwave() {
    if (!Array.isArray(enemies) || !player || !baseDamageEnemy) return;
    const radius = 118;
    const targets = enemies.filter(e => e && e.hp > 0 && Math.hypot(e.x - player.x, e.y - player.y) <= radius);
    for (const enemy of targets) {
      baseDamageEnemy.call(window, enemy, 18 + (Number(player.level) || 1) * 1.8, 0, 0, '#f5b942', 'v11_combo');
    }
    if (typeof addParticles === 'function') addParticles(player.x, player.y, '#f5b942', 28, 210);
    if (typeof screenShake !== 'undefined') screenShake = Math.max(screenShake, 5);
    announce('ԿՈՄԲՈ · ՇՈԿԱՅԻՆ ԱԼԻՔ', 'COMBO · SHOCKWAVE', '#f5b942');
  }

  // Consecutive hits build a combo. Every eighth hit releases a modest area pulse.
  if (typeof baseDamageEnemy === 'function') {
    window.damageEnemy = function (enemy, rawDamage, ...args) {
      const sourceId = args.length >= 4 ? args[3] : null;
      const before = enemy && Number(enemy.hp);
      const result = baseDamageEnemy.call(this, enemy, rawDamage, ...args);
      if (enemy && before > 0 && !['v11_combo', 'v11_role'].includes(sourceId) && Number(enemy.hp) < before) {
        state.combo += 1;
        state.comboTimer = 3.1;
        state.comboFlash = 0.65;
        if (state.combo >= COMBO_TARGET) {
          state.combo = 0;
          addComboShockwave();
        }
      }
      return result;
    };
  }

  // A dash that avoids a hit grants a short counterattack window.
  if (typeof baseHurtPlayer === 'function') {
    window.hurtPlayer = function (damage, ...args) {
      const isDashWindow = typeof dashTimer !== 'undefined' && dashTimer > 0 && player && player.invuln > 0;
      if (isDashWindow && state.dodgeLock <= 0) {
        state.dodgeLock = 0.85;
        state.dodgeBuff = Math.max(state.dodgeBuff, 1.65);
        announce('ԿԱՏԱՐՅԱԼ ԽՈՒՍԱՓՈՒՄ · +20% ՎՆԱՍ', 'PERFECT DODGE · +20% DAMAGE', '#7bdff2');
      }
      return baseHurtPlayer.call(this, damage, ...args);
    };
  }
  if (typeof baseGetDamageMult === 'function') {
    window.getDamageMult = function (...args) {
      return baseGetDamageMult.apply(this, args) * (state.dodgeBuff > 0 ? 1.2 : 1);
    };
  }

  // Add four combat roles to regular enemies while retaining their original renderer/type.
  if (typeof baseSpawnEnemy === 'function') {
    window.spawnEnemy = function (type, ...args) {
      const result = baseSpawnEnemy.call(this, type, ...args);
      const enemy = Array.isArray(enemies) ? enemies[enemies.length - 1] : null;
      if (!enemy || enemy.type === 'boss' || enemy.v11Summoned) return result;
      const eligible = ['bat', 'stalker', 'brute', 'spitter'].includes(type);
      const elapsed = Number(runTime) || 0;
      if (!eligible || elapsed < 35 || Math.random() > ROLE_CHANCE) return result;
      const roles = ['assassin', 'tank', 'summoner', 'phantom'];
      const role = roles[Math.floor(Math.random() * roles.length)];
      enemy.v11Role = role;
      enemy.v11RoleTimer = role === 'summoner' ? 5.5 + Math.random() * 2 : 2.8 + Math.random() * 1.8;
      enemy.v11TeleportLock = 0;
      if (role === 'assassin') {
        enemy.speed *= 1.42; enemy.hp *= 0.88; enemy.maxHp = enemy.hp; enemy.dmg *= 1.12; enemy.color = '#ff6b9a';
      } else if (role === 'tank') {
        enemy.speed *= 0.68; enemy.hp *= 2.05; enemy.maxHp = enemy.hp; enemy.dmg *= 1.18; enemy.r *= 1.18; enemy.color = '#9aa5b5';
      } else if (role === 'summoner') {
        enemy.speed *= 0.82; enemy.hp *= 1.18; enemy.maxHp = enemy.hp; enemy.color = '#7bdff2';
      } else if (role === 'phantom') {
        enemy.speed *= 1.08; enemy.hp *= 0.92; enemy.maxHp = enemy.hp; enemy.color = '#b388ff';
      }
      return result;
    };
  }

  function updateRoles(dt) {
    if (!Array.isArray(enemies) || !player || gameState !== 'playing') return;
    const step = Math.max(0, Math.min(0.08, Number(dt) || 0));
    for (const enemy of enemies) {
      if (!enemy || enemy.hp <= 0 || !enemy.v11Role) continue;
      enemy.v11RoleTimer -= step;
      if (enemy.v11Role === 'assassin' && enemy.v11RoleTimer <= 0) {
        enemy.v11RoleTimer = 3.6;
        const dx = player.x - enemy.x, dy = player.y - enemy.y, d = Math.hypot(dx, dy) || 1;
        if (d > 95 && d < 430) {
          enemy.x += dx / d * 92; enemy.y += dy / d * 92;
          if (typeof addParticles === 'function') addParticles(enemy.x, enemy.y, '#ff6b9a', 9, 120);
        }
      } else if (enemy.v11Role === 'summoner' && enemy.v11RoleTimer <= 0) {
        enemy.v11RoleTimer = 7.2;
        if (enemies.length < 34 && typeof baseSpawnEnemy === 'function') {
          const angle = Math.random() * Math.PI * 2;
          const dist = 48 + Math.random() * 24;
          baseSpawnEnemy.call(window, 'bat', angle, dist);
          const minion = enemies[enemies.length - 1];
          if (minion && minion !== enemy) { minion.v11Summoned = true; minion.hp *= 0.72; minion.maxHp = minion.hp; }
          if (typeof addParticles === 'function') addParticles(enemy.x, enemy.y, '#7bdff2', 10, 130);
        }
      } else if (enemy.v11Role === 'phantom' && enemy.v11RoleTimer <= 0) {
        enemy.v11RoleTimer = 5.1;
        const dx = enemy.x - player.x, dy = enemy.y - player.y, d = Math.hypot(dx, dy) || 1;
        if (d < 245) {
          const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 1.3;
          const oldX = enemy.x, oldY = enemy.y;
          enemy.x = player.x + Math.cos(angle) * (175 + Math.random() * 45);
          enemy.y = player.y + Math.sin(angle) * (175 + Math.random() * 45);
          if (typeof addParticles === 'function') { addParticles(oldX, oldY, '#b388ff', 8, 110); addParticles(enemy.x, enemy.y, '#b388ff', 8, 110); }
        }
      }
    }
  }

  // Evolved boss stages: existing boss attacks remain intact, but each threshold raises pressure.
  function updateBossEvolution() {
    if (!Array.isArray(enemies)) return;
    for (const boss of enemies) {
      if (!boss || boss.type !== 'boss' || boss.hp <= 0) continue;
      const ratio = boss.hp / Math.max(1, boss.maxHp || boss.hp);
      const phase = ratio <= 0.28 ? 2 : ratio <= 0.62 ? 1 : 0;
      if (phase <= (boss.v11Phase || 0)) continue;
      boss.v11Phase = phase;
      if (phase === 1) {
        boss.speed *= 1.12; boss.dmg *= 1.08;
        boss.bossSpecialCd = Math.min(Number(boss.bossSpecialCd) || 3, 2.8);
        announce('ԲՈՍՍԻ ԶԱՐԹՈՆՔ · ՓՈՒԼ II', 'BOSS AWAKENING · PHASE II', '#ff8a3d');
      } else {
        boss.speed *= 1.18; boss.dmg *= 1.12;
        boss.bossSpecialCd = Math.min(Number(boss.bossSpecialCd) || 2, 1.9);
        announce('ՎԵՐՋԻՆ ՓՈՒԼ · ՓՈՒԼ III', 'FINAL PHASE · PHASE III', '#ff4d6d');
      }
    }
  }

  if (typeof baseUpdate === 'function') {
    window.update = function (dt, ...args) {
      const result = baseUpdate.call(this, dt, ...args);
      const step = Math.max(0, Number(dt) || 0);
      if (gameState === 'playing') {
        state.comboTimer = Math.max(0, state.comboTimer - step);
        if (state.comboTimer <= 0) state.combo = 0;
        state.comboFlash = Math.max(0, state.comboFlash - step);
        state.dodgeBuff = Math.max(0, state.dodgeBuff - step);
        state.dodgeLock = Math.max(0, state.dodgeLock - step);
        state.noticeTimer = Math.max(0, state.noticeTimer - step);
        updateRoles(step);
        updateBossEvolution();
        if (typeof kills !== 'undefined' && kills > state.lastKillCount) {
          state.kills += kills - state.lastKillCount;
          state.lastKillCount = kills;
        }
      } else {
        state.combo = 0; state.comboTimer = 0;
      }
      return result;
    };
  }

  // Role halos and boss-stage ring are drawn in world coordinates after the base render.
  function drawV11Fx() {
    if (typeof ctx === 'undefined' || typeof cam === 'undefined' || typeof viewW === 'undefined' || typeof viewH === 'undefined' || !Array.isArray(enemies)) return;
    ctx.save();
    for (const enemy of enemies) {
      if (!enemy || enemy.hp <= 0) continue;
      const sx = viewW / 2 + enemy.x - cam.x;
      const sy = viewH / 2 + enemy.y - cam.y;
      if (sx < -80 || sy < -80 || sx > viewW + 80 || sy > viewH + 80) continue;
      if (enemy.v11Role) {
        const colors = { assassin: '#ff6b9a', tank: '#aab4c4', summoner: '#7bdff2', phantom: '#b388ff' };
        const color = colors[enemy.v11Role] || '#fff';
        ctx.globalAlpha = 0.65 + Math.sin((Number(runTime) || 0) * 5 + enemy.phase) * 0.18;
        ctx.strokeStyle = color; ctx.lineWidth = enemy.v11Role === 'tank' ? 3 : 1.8;
        ctx.setLineDash(enemy.v11Role === 'phantom' ? [3, 4] : []);
        ctx.beginPath(); ctx.arc(sx, sy, enemy.r + 5 + Math.sin((Number(runTime) || 0) * 4) * 2, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]); ctx.globalAlpha = 1;
      }
      if (enemy.type === 'boss' && enemy.v11Phase > 0) {
        const pulse = 1 + Math.sin((Number(runTime) || 0) * 4) * 0.06;
        ctx.strokeStyle = enemy.v11Phase === 2 ? '#ff4d6d' : '#ff9f43';
        ctx.globalAlpha = 0.7; ctx.lineWidth = enemy.v11Phase === 2 ? 4 : 2.5;
        ctx.beginPath(); ctx.arc(sx, sy, (enemy.r + 11) * pulse, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
  }
  function drawCombatHud() {
    if (typeof ctx === 'undefined' || typeof viewW === 'undefined' || typeof viewH === 'undefined' || gameState !== 'playing') return;
    const en = typeof saveData !== 'undefined' && saveData.lang === 'en';
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (state.combo > 0 && state.comboFlash > 0) {
      ctx.globalAlpha = Math.min(1, state.comboFlash * 2);
      ctx.font = '900 13px system-ui'; ctx.fillStyle = '#f5b942';
      ctx.fillText(`${en ? 'COMBO' : 'ԿՈՄԲՈ'} ${state.combo}/${COMBO_TARGET}`, viewW / 2, viewH - 74);
    }
    if (state.dodgeBuff > 0) {
      ctx.globalAlpha = 0.9; ctx.font = '900 11px system-ui'; ctx.fillStyle = '#7bdff2';
      ctx.fillText(`${en ? 'PERFECT DODGE' : 'ԿԱՏԱՐՅԱԼ ԽՈՒՍԱՓՈՒՄ'} · +20%`, viewW / 2, viewH - 94);
    }
    if (state.noticeTimer > 0 && state.notice) {
      ctx.globalAlpha = Math.min(1, state.noticeTimer * 2); ctx.font = '900 12px system-ui'; ctx.fillStyle = '#fff';
      ctx.fillText(state.notice, viewW / 2, 62);
    }
    ctx.restore();
  }
  if (typeof baseRender === 'function') {
    window.render = function (...args) {
      const result = baseRender.apply(this, args);
      drawV11Fx(); drawCombatHud();
      return result;
    };
  }

  window.NIGHTWARD_V11 = {
    getCombatState: () => ({ combo: state.combo, comboTarget: COMBO_TARGET, perfectDodgeBuff: state.dodgeBuff, totalRoleKills: state.kills }),
    version: 'V11'
  };
})();

(() => {
  'use strict';

  // NIGHTWARD V12 — World Map, Hero Progression & Challenge Modes.
  const SAVE_KEY = 'nightward_v12_progression';
  const MAP_KEY = 'nightward_selected_map';
  const MODE_KEY = 'nightward_v12_mode';
  const WORLDS = [
    { id: 'village', hy: 'Գիշերային Գյուղ', en: 'Night Village', descHy: 'Գյուղ, ճանապարհներ և անտառ', descEn: 'Village, roads and forest', color: '#ffb35c', need: 0 },
    // { id: 'sanctuary', hy: 'Հնագույն Տաճար', en: 'Ancient Sanctuary', descHy: 'Սկզբնական տարածք', descEn: 'Starting region', color: '#3ce3d0', need: 0 },
    // { id: 'astral', hy: 'Աստղային Սրբավայր', en: 'Astral Sanctuary', descHy: 'Աստղային ավերակներ', descEn: 'Starlit ruins', color: '#9a9fff', need: 1 },
    // { id: 'emerald', hy: 'Զմրուխտյա Ավերակներ', en: 'Emerald Ruins', descHy: 'Կենդանի արմատներ և հին ուժեր', descEn: 'Living roots and ancient power', color: '#55d89a', need: 3 },
    // { id: 'forge', hy: 'Հրային Դարբնոց', en: 'Infernal Forge', descHy: 'Լավայի և կրակի աշխարհ', descEn: 'A realm of lava and flame', color: '#ff8a42', need: 5 }
  ];
  const MODES = {
    normal: { hy: 'Սովորական', en: 'Standard', descHy: 'Սովորական դժվարություն', descEn: 'Standard difficulty' },
    nightmare: { hy: 'Մղձավանջ', en: 'Nightmare', descHy: 'Թշնամիները՝ ավելի դիմացկուն և ուժեղ', descEn: 'Enemies are tougher and hit harder' },
    bossrush: { hy: 'Բոսսերի հարձակում', en: 'Boss Rush', descHy: 'Լրացուցիչ Բոսսեր՝ յուրաքանչյուր 70 վայրկյանը մեկ', descEn: 'Extra bosses approximately every 70 seconds' }
  };
  const tr = (hy, en) => (typeof saveData !== 'undefined' && saveData.lang === 'en' ? en : hy);
  const defaults = { heroLevel: 1, heroXp: 0, skillPoints: 0, kills: 0, bossKills: 0, skills: { power: 0, vitality: 0, agility: 0 } };
  let progress = { ...defaults, skills: { ...defaults.skills } };
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    progress = {
      ...defaults, ...raw,
      skills: { ...defaults.skills, ...(raw.skills || {}) }
    };
    progress.heroLevel = Math.max(1, Number(progress.heroLevel) || 1);
    progress.heroXp = Math.max(0, Number(progress.heroXp) || 0);
    progress.skillPoints = Math.max(0, Number(progress.skillPoints) || 0);
    progress.kills = Math.max(0, Number(progress.kills) || 0);
    progress.bossKills = Math.max(0, Number(progress.bossKills) || 0);
    for (const key of Object.keys(defaults.skills)) progress.skills[key] = Math.max(0, Math.min(10, Number(progress.skills[key]) || 0));
  } catch (_) { }

  let selectedMode = 'normal';
  try { if (MODES[localStorage.getItem(MODE_KEY)]) selectedMode = localStorage.getItem(MODE_KEY); } catch (_) { }
  let nextBossRushAt = 70;
  let lastKills = 0;
  let modalOpen = false;
  let pausedByModal = false;
  let toastTimer = 0;
  let toastText = '';
  let uiTimer = 0;

  function saveProgress() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch (_) { }
  }
  function unlockedWorldCount() {
    return WORLDS.filter(world => progress.bossKills >= world.need).length;
  }

  function isWorldUnlocked(id) {
    const world = WORLDS.find(entry => entry.id === id);
    return Boolean(world && progress.bossKills >= world.need);
  }

  function selectedWorldId() {
    try {
      const fromMap = localStorage.getItem(MAP_KEY);
      if (WORLDS.some(world => world.id === fromMap)) return fromMap;
      const fromMenu = localStorage.getItem('nw_world_id');
      if (WORLDS.some(world => world.id === fromMenu)) return fromMenu;
    } catch (_) { }
    return 'village';
  }

  let worldUiSignature = '';
  function renderWorldsUi(force = false) {
    const worlds = document.getElementById('v12Worlds');
    if (!worlds) return;
    const activeMap = selectedWorldId();
    const lang = typeof saveData !== 'undefined' && saveData.lang === 'en' ? 'en' : 'hy';
    const signature = `${progress.bossKills}|${activeMap}|${lang}`;
    if (!force && signature === worldUiSignature && worlds.children.length === WORLDS.length) return;
    worldUiSignature = signature;

    worlds.innerHTML = WORLDS.map((world, index) => {
      const unlocked = isWorldUnlocked(world.id);
      const active = activeMap === world.id;
      const desc = unlocked
        ? tr(world.descHy, world.descEn)
        : tr(`Բացվում է ${world.need} Բոսս հաղթելուց հետո`, `Unlock after ${world.need} boss defeats`);
      return `<button type="button" class="v12-world ${unlocked ? '' : 'locked'} ${active ? 'active' : ''}" data-v12-world="${world.id}" ${unlocked ? '' : 'disabled aria-disabled="true"'} aria-pressed="${active}" style="--world:${world.color}"><span class="v12-world-icon">${unlocked ? ['⌂', '✧', '☄', '❖', '♨'][index] : '🔒'}</span><span class="v12-world-name">${tr(world.hy, world.en)}</span><small>${desc}</small>${active ? `<i>${tr('ԸՆՏՐՎԱԾ', 'SELECTED')}</i>` : ''}</button>`;
    }).join('');

    worlds.querySelectorAll('[data-v12-world]').forEach(button => button.addEventListener('click', () => {
      const id = button.dataset.v12World;
      if (!isWorldUnlocked(id)) return;
      let selected = false;
      if (typeof window.setNightwardMap === 'function') {
        selected = window.setNightwardMap(id) !== false;
      } else {
        try {
          localStorage.setItem(MAP_KEY, id);
          localStorage.setItem('nw_world_id', id);
          selected = true;
        } catch (_) { }
      }
      if (!selected) return;
      renderWorldsUi(true);
      announce('ԱՇԽԱՐՀԸ ԸՆՏՐՎԱԾ Է', 'WORLD SELECTED', WORLDS.find(world => world.id === id)?.color || '#f5b942');
    }));
  }

  window.addEventListener('nightward:world-selected', () => renderWorldsUi(true));
  function xpNeeded() { return 30 + (progress.heroLevel - 1) * 14; }
  function announce(hy, en, color = '#f5b942') {
    toastText = tr(hy, en); toastTimer = 2.3;
    if (typeof showBanner === 'function') showBanner(toastText, 1500);
    if (typeof addParticles === 'function' && typeof player !== 'undefined' && player) addParticles(player.x, player.y, color, 14, 145);
  }
  function addHeroXp(amount) {
    progress.heroXp += Math.max(0, amount | 0);
    let levelled = false;
    while (progress.heroXp >= xpNeeded()) {
      progress.heroXp -= xpNeeded();
      progress.heroLevel++;
      progress.skillPoints++;
      levelled = true;
    }
    if (levelled) announce('ՀԵՐՈՍԻ ՄԱԿԱՐԴԱԿԸ ԲԱՐՁՐԱՑԱՎ · +1 ՀՄՏՈՒԹՅԱՆ ՄԻԱՎՈՐ', 'HERO LEVEL UP · +1 SKILL POINT', '#7bdff2');
    saveProgress();
    renderProgressUi();
  }

  const baseDamageMult = window.getDamageMult;
  if (typeof baseDamageMult === 'function') {
    window.getDamageMult = function (...args) {
      return baseDamageMult.apply(this, args) * (1 + progress.skills.power * 0.03);
    };
  }
  const baseMoveSpeed = window.getMoveSpeed;
  if (typeof baseMoveSpeed === 'function') {
    window.getMoveSpeed = function (...args) {
      return baseMoveSpeed.apply(this, args) * (1 + progress.skills.agility * 0.02);
    };
  }
  const baseStartNewGame = window.startNewGame;
  if (typeof baseStartNewGame === 'function') {
    window.startNewGame = function (...args) {
      const result = baseStartNewGame.apply(this, args);
      if (typeof player !== 'undefined' && player) {
        const bonusHp = progress.skills.vitality * 5;
        player.maxHp += bonusHp;
        player.hp += bonusHp;
      }
      lastKills = typeof kills !== 'undefined' ? kills : 0;
      nextBossRushAt = 70;
      return result;
    };
  }

  const baseSpawnEnemy = window.spawnEnemy;
  if (typeof baseSpawnEnemy === 'function') {
    window.spawnEnemy = function (type, ...args) {
      const result = baseSpawnEnemy.call(this, type, ...args);
      if (selectedMode === 'nightmare' && Array.isArray(enemies)) {
        const enemy = enemies[enemies.length - 1];
        if (enemy && enemy.type === type) {
          const hpMult = type === 'boss' ? 1.18 : 1.32;
          const dmgMult = type === 'boss' ? 1.15 : 1.2;
          enemy.hp *= hpMult; enemy.maxHp *= hpMult; enemy.dmg *= dmgMult;
          if (type !== 'boss') enemy.speed *= 1.06;
        }
      }
      return result;
    };
  }

  const baseUpdate = window.update;
  if (typeof baseUpdate === 'function') {
    window.update = function (dt, ...args) {
      const livingBosses = Array.isArray(enemies) ? enemies.filter(e => e && e.type === 'boss' && e.hp > 0) : [];
      const beforeKills = typeof kills !== 'undefined' ? kills : lastKills;
      const result = baseUpdate.call(this, dt, ...args);
      const afterKills = typeof kills !== 'undefined' ? kills : beforeKills;
      const gainedKills = Math.max(0, afterKills - beforeKills);
      if (gainedKills) {
        progress.kills += gainedKills;
        addHeroXp(gainedKills);
        lastKills = afterKills;
      }
      for (const boss of livingBosses) {
        // Count a Boss only after an actual defeat. Despawning/removing a live
        // Boss must not grant XP, progression, or unlock a region.
        if (boss.hp <= 0) {
          progress.bossKills++;
          addHeroXp(25);
          announce('ԲՈՍՍԸ ՀԱՂԹՎԱԾ Է · +25 ՀԵՐՈՍԻ XP', 'BOSS DEFEATED · +25 HERO XP', '#ffbf4d');
          if (selectedMode === 'bossrush' && typeof runGold !== 'undefined') runGold += 25;
        }
      }
      if (gameState === 'playing' && selectedMode === 'bossrush' && (Number(runTime) || 0) >= nextBossRushAt) {
        const activeBosses = Array.isArray(enemies) ? enemies.filter(e => e && e.type === 'boss' && e.hp > 0).length : 0;
        if (activeBosses < 2 && typeof window.spawnEnemy === 'function') {
          window.spawnEnemy('boss');
          nextBossRushAt = (Number(runTime) || 0) + 70;
        } else {
          nextBossRushAt = (Number(runTime) || 0) + 8;
        }
      }
      const step = Math.max(0, Math.min(0.08, Number(dt) || 0));
      toastTimer = Math.max(0, toastTimer - step);
      return result;
    };
  }

  function spendSkill(skill) {
    if (!['power', 'vitality', 'agility'].includes(skill) || progress.skillPoints < 1 || progress.skills[skill] >= 10) return;
    progress.skillPoints--;
    progress.skills[skill]++;
    if (skill === 'vitality' && typeof player !== 'undefined' && player && gameState === 'playing') {
      player.maxHp += 5; player.hp = Math.min(player.maxHp, player.hp + 5);
    }
    saveProgress(); renderProgressUi();
    if (typeof AudioEngine !== 'undefined') AudioEngine.playGem();
  }

  function renderProgressUi() {
    document.querySelectorAll('#v12HeroLevel').forEach(el => { el.textContent = String(progress.heroLevel); });
    document.querySelectorAll('#v12HeroXp').forEach(el => { el.textContent = `${progress.heroXp}/${xpNeeded()} XP`; });
    document.querySelectorAll('#v12SkillPoints').forEach(el => { el.textContent = String(progress.skillPoints); });
    document.querySelectorAll('#v12WorldStatus').forEach(el => { el.textContent = `${unlockedWorldCount()}/${WORLDS.length}`; });
    renderWorldsUi();
    window.dispatchEvent(new CustomEvent('nightward:progress-updated', { detail: { bossKills: progress.bossKills } }));
    const mode = document.getElementById('v12Mode');
    if (mode) mode.value = selectedMode;
    const body = document.getElementById('v12Skills');
    if (body) {
      const isEn = typeof saveData !== 'undefined' && saveData.lang === 'en';
      const skills = [
        { id: 'power', hy: 'Ուժ', en: 'Power', descHy: '+3% վնաս յուրաքանչյուր աստիճանի համար', descEn: '+3% damage per rank', color: '#ff8a42' },
        { id: 'vitality', hy: 'Կենսունակություն', en: 'Vitality', descHy: '+5 մեկնարկային HP յուրաքանչյուր աստիճանի համար', descEn: '+5 starting HP per rank', color: '#ff647c' },
        { id: 'agility', hy: 'Ճարպկություն', en: 'Agility', descHy: '+2% շարժման արագություն յուրաքանչյուր աստիճանի համար', descEn: '+2% movement speed per rank', color: '#7bdff2' }
      ];
      body.innerHTML = skills.map(skill => {
        const rank = progress.skills[skill.id];
        return `<div class="v12-skill"><div><strong style="color:${skill.color}">${isEn ? skill.en : skill.hy}</strong><div class="v12-muted">${isEn ? skill.descEn : skill.descHy}</div><div class="v12-rank">${isEn ? 'Rank' : 'Աստիճան'} ${rank}/10</div></div><button type="button" data-v12-skill="${skill.id}" ${progress.skillPoints < 1 || rank >= 10 ? 'disabled' : ''}>${isEn ? 'UPGRADE' : 'ԲԱՐԵԼԱՎԵԼ'}</button></div>`;
      }).join('');
      body.querySelectorAll('[data-v12-skill]').forEach(button => button.addEventListener('click', () => spendSkill(button.dataset.v12Skill)));
    }
  }

  function buildMenuPanel() {
    const host = document.querySelector('#menuScreen .glass-panel');
    if (!host || document.getElementById('v12Panel')) return;
    const panel = document.createElement('section');
    panel.id = 'v12Panel';
    panel.innerHTML = `
      <div class="v12-head"><span>✦ NIGHTWARD · V12</span><span>${tr('ԱՇԽԱՐՀԻ ԶԱՐԳԱՑՈՒՄ', 'WORLD EXPANSION')}</span></div>
      <div class="v12-stats"><div><small>${tr('ՀԵՐՈՍԻ ՄԱԿԱՐԴԱԿ', 'HERO LEVEL')}</small><b id="v12HeroLevel">1</b></div><div><small>XP</small><b id="v12HeroXp">0/30 XP</b></div><div><small>${tr('ՀՄՏՈՒԹՅԱՆ ՄԻԱՎՈՐՆԵՐ', 'SKILL POINTS')}</small><b id="v12SkillPoints">0</b></div><div><small>${tr('ԲԱՑ ԱՇԽԱՐՀՆԵՐ', 'WORLDS OPEN')}</small><b id="v12WorldStatus">2/5</b></div></div>
      <div class="v12-section-title">${tr('ԱՇԽԱՐՀԻ ՔԱՐՏԵԶ', 'WORLD MAP')}</div>
      <div class="v12-worlds" id="v12Worlds"></div>
      <div class="v12-mode-row"><label for="v12Mode">${tr('ԽԱՂԱՅԻՆ ՌԵԺԻՄ', 'CHALLENGE MODE')}</label><select id="v12Mode"><option value="normal">${tr('Սովորական', 'Standard')}</option><option value="nightmare">${tr('Մղձավանջ', 'Nightmare')}</option><option value="bossrush">${tr('Բոսսերի հարձակում', 'Boss Rush')}</option></select></div>
      <button type="button" id="v12HeroBtn" class="v12-hero-btn">✧ ${tr('ՀԵՐՈՍԻ ԶԱՐԳԱՑՈՒՄ', 'HERO PROGRESSION')}</button>
      <div class="v12-foot">${tr('Նոր աշխարհները բացվում են Բոսսերին հաղթելով։', 'Defeat bosses to unlock new regions.')}</div>`;
    const controls = host.querySelector('.border-t');
    if (controls) host.insertBefore(panel, controls);
    else host.appendChild(panel);

    renderWorldsUi(true);
    panel.querySelector('#v12Mode').addEventListener('change', event => {
      selectedMode = MODES[event.target.value] ? event.target.value : 'normal';
      try { localStorage.setItem(MODE_KEY, selectedMode); } catch (_) { }
    });
    panel.querySelector('#v12HeroBtn').addEventListener('click', openHeroModal);
    renderProgressUi();
  }

  function openHeroModal() {
    const modal = document.getElementById('v12HeroModal');
    if (!modal) return;
    if (modalOpen) return;
    modalOpen = true;
    pausedByModal = typeof gameState !== 'undefined' && gameState === 'playing';
    if (pausedByModal && typeof pauseGame === 'function') pauseGame();
    modal.style.display = 'flex'; renderProgressUi();
  }
  function closeHeroModal() {
    const modal = document.getElementById('v12HeroModal');
    if (!modalOpen || !modal) return;
    modalOpen = false; modal.style.display = 'none';
    if (pausedByModal && typeof gameState !== 'undefined' && gameState === 'paused' && typeof resumeGame === 'function') resumeGame();
    pausedByModal = false;
  }

  function addStylesAndModal() {
    const style = document.createElement('style');
    style.textContent = `
      #mapSelectorPanel{display:none!important}
      #v12Panel{margin:14px auto 12px;padding:12px;border:1px solid #7bdff244;border-radius:14px;background:linear-gradient(145deg,#0b1521dd,#111322dd);text-align:left}
      .v12-head{display:flex;justify-content:space-between;gap:8px;color:#7bdff2;font:900 9px system-ui;letter-spacing:.12em}
      .v12-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:10px 0}
      .v12-stats>div{padding:7px 4px;background:#050912aa;border:1px solid #ffffff14;border-radius:8px;text-align:center;min-width:0}
      .v12-stats small{display:block;font:800 8px system-ui;color:#94a3b8;min-height:20px}
      .v12-stats b{display:block;color:#fff;font:900 12px system-ui;overflow-wrap:anywhere}
      .v12-section-title{font:900 9px system-ui;color:#f5b942;letter-spacing:.12em;margin:10px 0 6px}
      .v12-worlds{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
      .v12-world{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;padding:8px;border:1px solid color-mix(in srgb,var(--world),transparent 48%);border-radius:9px;background:color-mix(in srgb,var(--world),#080d18 90%);color:#fff;min-width:0}
      .v12-world.active{outline:1px solid var(--world);background:color-mix(in srgb,var(--world),#080d18 82%)}
      .v12-world.locked{opacity:.5;filter:saturate(.45)}
      .v12-world-icon{font-size:16px;color:var(--world);line-height:1}
      .v12-world-name{font:900 10px system-ui;overflow-wrap:anywhere}
      .v12-world small{font:9px system-ui;color:#aeb8ca;line-height:1.25}
      .v12-world i{font:900 7px system-ui;color:var(--world);font-style:normal;letter-spacing:.1em}
      .v12-mode-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:9px;color:#cbd5e1;font:800 9px system-ui}
      .v12-mode-row select{max-width:58%;background:#090f1b;color:#f5b942;border:1px solid #f5b94266;border-radius:7px;padding:6px;font:800 10px system-ui}
      .v12-hero-btn{width:100%;margin-top:8px;padding:9px;border:1px solid #7bdff266;border-radius:8px;background:#7bdff214;color:#7bdff2;font:900 10px system-ui;letter-spacing:.08em}
      .v12-foot{margin-top:7px;text-align:center;color:#8793a8;font:9px system-ui}
      #v12HeroModal{position:fixed;inset:0;z-index:130;display:none;align-items:center;justify-content:center;padding:14px;background:#050811ed;color:#fff;font-family:system-ui}
      #v12HeroModal .v12-modal{width:min(520px,100%);max-height:86vh;overflow:auto;padding:16px;border:1px solid #7bdff266;border-radius:16px;background:linear-gradient(145deg,#172033,#090e18);box-shadow:0 20px 70px #000c}
      #v12HeroModal .v12-modal-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;color:#7bdff2;font-weight:1000}
      #v12HeroModal .v12-close{border:1px solid #ffffff33;background:#ffffff12;color:#fff;border-radius:8px;padding:5px 9px}
      #v12HeroModal .v12-skill{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:11px;margin-top:8px;border:1px solid #ffffff1c;border-radius:10px;background:#050a13aa}
      #v12HeroModal .v12-skill strong{font-size:13px}.v12-muted{font-size:10px;color:#aeb8ca;margin-top:3px}.v12-rank{font-size:9px;color:#f5b942;margin-top:4px;font-weight:900}
      #v12HeroModal .v12-skill button{flex:0 0 auto;border:1px solid #7bdff266;background:#7bdff21a;color:#7bdff2;border-radius:7px;padding:7px 9px;font-size:9px;font-weight:1000}
      #v12HeroModal .v12-skill button:disabled{opacity:.35}
      @media(max-width:420px){.v12-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.v12-world-name{font-size:9px}#v12HeroModal .v12-skill{align-items:flex-start;flex-direction:column}#v12HeroModal .v12-skill button{width:100%}}
    `;
    document.head.appendChild(style);
    const modal = document.createElement('div');
    modal.id = 'v12HeroModal';
    modal.innerHTML = `<div class="v12-modal"><div class="v12-modal-head"><span>✧ ${tr('ՀԵՐՈՍԻ ԶԱՐԳԱՑՈՒՄ', 'HERO PROGRESSION')}</span><button type="button" class="v12-close" id="v12HeroClose">✕</button></div><div class="v12-stats"><div><small>${tr('ՄԱԿԱՐԴԱԿ', 'LEVEL')}</small><b id="v12HeroLevel">1</b></div><div><small>XP</small><b id="v12HeroXp">0/30 XP</b></div><div><small>${tr('ՄԻԱՎՈՐՆԵՐ', 'POINTS')}</small><b id="v12SkillPoints">0</b></div><div><small>${tr('ԲԱՑ ԱՇԽԱՐՀՆԵՐ', 'WORLDS')}</small><b id="v12WorldStatus">2/5</b></div></div><div id="v12Skills"></div><p class="v12-muted" style="margin-top:10px">${tr('Յուրաքանչյուր հերոսի մակարդակ տալիս է 1 հմտության միավոր։ Առավելագույն աստիճանը՝ 10։', 'Each hero level grants 1 skill point. Maximum rank: 10.')}</p></div>`;
    document.body.appendChild(modal);
    modal.querySelector('#v12HeroClose').addEventListener('click', closeHeroModal);
    modal.addEventListener('click', event => { if (event.target === modal) closeHeroModal(); });
    window.addEventListener('keydown', event => { if (event.key === 'Escape' && modalOpen) closeHeroModal(); });
  }

  function drawHud() {
    if (typeof ctx === 'undefined' || typeof viewW === 'undefined' || typeof viewH === 'undefined' || gameState !== 'playing') return;
    ctx.save(); ctx.textAlign = 'right'; ctx.textBaseline = 'top';
    ctx.fillStyle = '#7bdff2'; ctx.font = '900 11px system-ui';
    ctx.fillText(`${tr('ՀԵՐՈՍ', 'HERO')} ${progress.heroLevel} · ${progress.heroXp}/${xpNeeded()} XP`, viewW - 16, 54);
    if (selectedMode !== 'normal') {
      ctx.fillStyle = selectedMode === 'nightmare' ? '#ff647c' : '#f5b942';
      ctx.font = '900 9px system-ui'; ctx.fillText(MODES[selectedMode][typeof saveData !== 'undefined' && saveData.lang === 'en' ? 'en' : 'hy'].toUpperCase(), viewW - 16, 70);
    }
    if (toastTimer > 0 && toastText) {
      ctx.globalAlpha = Math.min(1, toastTimer * 2); ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = '900 12px system-ui'; ctx.fillText(toastText, viewW / 2, 84);
    }
    ctx.restore();
  }
  const baseRender = window.render;
  if (typeof baseRender === 'function') {
    window.render = function (...args) { const result = baseRender.apply(this, args); drawHud(); return result; };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { addStylesAndModal(); buildMenuPanel(); });
  } else {
    addStylesAndModal(); buildMenuPanel();
  }
  const baseApplyLanguage = window.applyLanguage;
  if (typeof baseApplyLanguage === 'function') {
    window.applyLanguage = function (...args) {
      const result = baseApplyLanguage.apply(this, args);
      const panel = document.getElementById('v12Panel');
      if (panel) { panel.remove(); buildMenuPanel(); }
      renderProgressUi();
      return result;
    };
  }

  window.NIGHTWARD_V12 = {
    version: 'V12',
    getProgress: () => JSON.parse(JSON.stringify(progress)),
    getSelectedMode: () => selectedMode,
    getUnlockedWorlds: () => WORLDS.filter(world => isWorldUnlocked(world.id)).map(world => world.id),
    isWorldUnlocked,
    refreshWorlds: () => renderWorldsUi(true),
    openHeroProgression: openHeroModal,
    closeHeroProgression: closeHeroModal
  };
})();

(() => {
  'use strict';

  // NIGHTWARD V13 — Dungeon Expedition, enemy specialists, boss mutations & achievements.
  const SAVE_KEY = 'nightward_v13_progress';
  const MODE_KEY = 'nightward_v13_mode';
  const defaults = { totalKills: 0, totalBosses: 0, runs: 0, expeditions: 0, bestRoom: 1, achievements: [], relicShards: 0 };
  let saved = { ...defaults };
  try { saved = { ...defaults, ...JSON.parse(localStorage.getItem(SAVE_KEY) || '{}') }; } catch (_) { }
  saved.totalKills = Math.max(0, Number(saved.totalKills) || 0);
  saved.totalBosses = Math.max(0, Number(saved.totalBosses) || 0);
  saved.runs = Math.max(0, Number(saved.runs) || 0);
  saved.expeditions = Math.max(0, Number(saved.expeditions) || 0);
  saved.bestRoom = Math.max(1, Number(saved.bestRoom) || 1);
  saved.relicShards = Math.max(0, Number(saved.relicShards) || 0);
  saved.achievements = Array.isArray(saved.achievements) ? saved.achievements : [];

  const ACHIEVEMENTS = [
    { id: 'first_blood', hy: 'Առաջին հաղթանակը', en: 'First Blood', descHy: 'Հաղթեք 25 թշնամու', descEn: 'Defeat 25 enemies', test: () => saved.totalKills >= 25, reward: 1 },
    { id: 'slayer', hy: 'Ստվերների որսորդ', en: 'Shadow Slayer', descHy: 'Հաղթեք 250 թշնամու', descEn: 'Defeat 250 enemies', test: () => saved.totalKills >= 250, reward: 2 },
    { id: 'boss_one', hy: 'Բոսսի հաղթող', en: 'Boss Breaker', descHy: 'Հաղթեք 1 Բոսսի', descEn: 'Defeat 1 Boss', test: () => saved.totalBosses >= 1, reward: 2 },
    { id: 'boss_ten', hy: 'Բոսսերի պատուհաս', en: 'Boss Bane', descHy: 'Հաղթեք 10 Բոսսի', descEn: 'Defeat 10 Bosses', test: () => saved.totalBosses >= 10, reward: 4 },
    { id: 'expedition', hy: 'Արշավախումբ', en: 'Expeditionary', descHy: 'Ավարտեք Dungeon Expedition-ը', descEn: 'Complete a Dungeon Expedition', test: () => saved.expeditions >= 1, reward: 5 },
    { id: 'veteran', hy: 'Վետերան', en: 'Veteran', descHy: 'Սկսեք 10 խաղ', descEn: 'Start 10 runs', test: () => saved.runs >= 10, reward: 2 }
  ];
  const tr = (hy, en) => (typeof saveData !== 'undefined' && saveData.lang === 'en' ? en : hy);
  const isEn = () => typeof saveData !== 'undefined' && saveData.lang === 'en';
  const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(saved)); } catch (_) { } };
  let mode = 'standard';
  try { mode = localStorage.getItem(MODE_KEY) === 'expedition' ? 'expedition' : 'standard'; } catch (_) { }
  let runKillBase = 0, lastKillSeen = 0, room = 1, roomKills = 0, roomBossPending = false, expeditionDone = false;
  let bossSeen = new WeakSet();
  let toast = '', toastTime = 0, achievementsOpen = false;
  let dungeonNodes = [];

  function notify(hy, en, color = '#f5b942') {
    toast = tr(hy, en); toastTime = 2.5;
    if (typeof showBanner === 'function') showBanner(toast, 1700);
    if (typeof addParticles === 'function' && typeof player !== 'undefined' && player) addParticles(player.x, player.y, color, 16, 150);
  }
  function generateDungeon() {
    // Five connected rooms with deterministic progression and small visual branches.
    const anchors = [{ x: 0, y: 0 }, { x: 1, y: -1 }, { x: 2, y: 0 }, { x: 3, y: -1 }, { x: 4, y: 0 }];
    dungeonNodes = anchors.map((p, i) => ({ x: p.x, y: p.y, room: i + 1, cleared: i + 1 < room }));
    if (Math.random() > 0.5) dungeonNodes.splice(2, 0, { x: 2, y: 1, room: 0, branch: true, cleared: false });
    else dungeonNodes.splice(3, 0, { x: 3, y: -2, room: 0, branch: true, cleared: false });
  }
  function unlockAchievements() {
    const before = saved.achievements.length;
    for (const a of ACHIEVEMENTS) {
      if (!saved.achievements.includes(a.id) && a.test()) {
        saved.achievements.push(a.id); saved.relicShards += a.reward;
        notify(`ՁԵՌՔԲԵՐՈՒՄ · ${a.hy} · +${a.reward} ԲԱՂԱԴՐԻՉ`, `ACHIEVEMENT · ${a.en} · +${a.reward} SHARDS`, '#f5b942');
      }
    }
    persist();
    // was rebuilt on every kill although the menu is hidden during a run
    if (saved.achievements.length !== before || gameState !== 'playing') renderAchievements();
  }
  function startExpedition() {
    room = 1; roomKills = 0; roomBossPending = false; expeditionDone = false;
    runKillBase = typeof kills === 'number' ? kills : 0;
    lastKillSeen = runKillBase;
    generateDungeon();
  }
  function completeRoom() {
    if (roomBossPending || expeditionDone) return;
    roomBossPending = true;
    notify(`ՍԵՆՅԱԿ ${room}-Ը ՄԱՔՐՎԱԾ Է · ՊԱՏՐԱՍՏՎԵՔ ԲՈՍՍԻՆ`, `ROOM ${room} CLEARED · PREPARE FOR THE BOSS`, '#7bdff2');
    if (typeof player !== 'undefined' && player) player.hp = Math.min(player.maxHp, player.hp + player.maxHp * 0.08);
    if (typeof runGold === 'number') runGold += 10;
    const activeBoss = Array.isArray(enemies) && enemies.some(e => e && e.type === 'boss' && e.hp > 0);
    if (!activeBoss && typeof window.spawnEnemy === 'function') window.spawnEnemy('boss');
  }
  function nextRoom() {
    roomBossPending = false;
    if (room >= 5) {
      expeditionDone = true; saved.expeditions++; saved.relicShards += 5; persist();
      notify('DUNGEON ԱՐՇԱՎԸ ԱՎԱՐՏՎԱԾ Է · +5 ԲԱՂԱԴՐԻՉ', 'DUNGEON EXPEDITION COMPLETE · +5 SHARDS', '#f5b942');
      unlockAchievements(); return;
    }
    room++; roomKills = 0; saved.bestRoom = Math.max(saved.bestRoom, room); generateDungeon(); persist();
    notify(`ՀԱՋՈՐԴ ՍԵՆՅԱԿ · ${room}/5`, `NEXT ROOM · ${room}/5`, '#7bdff2');
  }

  const baseStart = window.startNewGame;
  if (typeof baseStart === 'function') window.startNewGame = function (...args) {
    const result = baseStart.apply(this, args);
    saved.runs++; persist();
    startExpedition();
    return result;
  };

  // Two specialist variants are layered onto existing enemy archetypes, so original
  // collision, damage, animation and targeting code remains compatible.
  const baseSpawn = window.spawnEnemy;
  if (typeof baseSpawn === 'function') window.spawnEnemy = function (type, ...args) {
    const result = baseSpawn.call(this, type, ...args);
    const enemy = Array.isArray(enemies) ? enemies[enemies.length - 1] : null;
    if (!enemy || enemy.type === 'boss' || enemy.v11Summoned || enemy.v13Role) return result;
    if (!['stalker', 'brute', 'spitter'].includes(type) || (Number(runTime) || 0) < 55 || Math.random() > 0.13) return result;
    const role = Math.random() < 0.52 ? 'berserker' : 'necromancer';
    enemy.v13Role = role; enemy.v13Timer = role === 'berserker' ? 4.2 : 6.5;
    if (role === 'berserker') {
      enemy.hp *= 1.28; enemy.maxHp = enemy.hp; enemy.speed *= 0.9; enemy.dmg *= 1.28;
      enemy.v13BaseSpeed = enemy.speed; enemy.v13BaseDmg = enemy.dmg; enemy.color = '#ff684d'; enemy.r *= 1.08;
    } else {
      enemy.hp *= 0.9; enemy.maxHp = enemy.hp; enemy.speed *= 0.78; enemy.color = '#70d6d0';
    }
    return result;
  };

  const baseUpdate = window.update;
  if (typeof baseUpdate === 'function') window.update = function (dt, ...args) {
    const bossesBefore = Array.isArray(enemies) ? enemies.filter(e => e && e.type === 'boss' && e.hp > 0) : [];
    const result = baseUpdate.call(this, dt, ...args);
    const step = Math.max(0, Math.min(0.1, Number(dt) || 0));
    toastTime = Math.max(0, toastTime - step);
    const currentKills = typeof kills === 'number' ? kills : lastKillSeen;
    const gained = Math.max(0, currentKills - lastKillSeen);
    if (gained) {
      saved.totalKills += gained; roomKills += gained; lastKillSeen = currentKills;
      unlockAchievements();
      if (mode === 'expedition' && !expeditionDone && !roomBossPending && roomKills >= 12) completeRoom();
    }
    for (const boss of bossesBefore) {
      if (!bossSeen.has(boss) && boss.hp <= 0) {
        bossSeen.add(boss); saved.totalBosses++;
        if (mode === 'expedition' && roomBossPending && !expeditionDone) nextRoom();
        unlockAchievements();
      }
    }
    if (gameState === 'playing' && Array.isArray(enemies)) {
      for (const enemy of enemies) {
        if (!enemy || enemy.hp <= 0 || !enemy.v13Role) continue;
        enemy.v13Timer -= step;
        if (enemy.v13Role === 'berserker' && enemy.v13RushUntil && (Number(runTime) || 0) >= enemy.v13RushUntil) {
          enemy.speed = enemy.v13BaseSpeed; enemy.dmg = enemy.v13BaseDmg; enemy.v13RushUntil = 0;
        }
        if (enemy.v13Role === 'berserker' && enemy.v13Timer <= 0) {
          enemy.v13Timer = 5.2;
          enemy.speed = enemy.v13BaseSpeed * 1.32; enemy.dmg = enemy.v13BaseDmg * 1.18; enemy.v13RushUntil = (Number(runTime) || 0) + 1.7;
          if (typeof addParticles === 'function') addParticles(enemy.x, enemy.y, '#ff684d', 12, 145);
        } else if (enemy.v13Role === 'necromancer' && enemy.v13Timer <= 0) {
          enemy.v13Timer = 7.5;
          if (enemies.length < 30 && typeof window.spawnEnemy === 'function') {
            const angle = Math.random() * Math.PI * 2;
            // Spawn through the base archetype and tag it to avoid recursive specialist rolls.
            const oldLength = enemies.length;
            baseSpawn.call(window, 'bat', angle, 70);
            const minion = enemies[oldLength];
            if (minion) { minion.v11Summoned = true; minion.v11Role = null; minion.v13Role = null; minion.hp *= 0.65; minion.maxHp = minion.hp; minion.color = '#70d6d0'; }
            if (typeof addParticles === 'function') addParticles(enemy.x, enemy.y, '#70d6d0', 10, 120);
          }
        }
      }
    }
    // V13 adds a final 12% boss mutation after V11's two existing phases.
    for (const boss of (Array.isArray(enemies) ? enemies : [])) {
      if (!boss || boss.type !== 'boss' || boss.hp <= 0) continue;
      const ratio = boss.hp / Math.max(1, boss.maxHp || boss.hp);
      if (ratio <= 0.12 && !boss.v13FinalPhase) {
        boss.v13FinalPhase = true; boss.speed *= 1.16; boss.dmg *= 1.14; boss.bossSpecialCd = Math.min(Number(boss.bossSpecialCd) || 2, 1.55);
        notify('ԲՈՍՍԻ ՎԵՐՋԻՆ ԶԱՐԹՈՆՔ', 'BOSS FINAL AWAKENING', '#ff4d6d');
      }
      if (boss.v13FinalPhase) {
        boss.v13Pulse = (boss.v13Pulse || 0) - step;
        if (boss.v13Pulse <= 0 && enemies.length < 34 && Array.isArray(enemyProjectiles)) {
          boss.v13Pulse = 4.8;
          const n = 8;
          for (let i = 0; i < n && enemyProjectiles.length < CONFIG.MAX_ENEMY_PROJECTILES; i++) {
            const a = (i / n) * Math.PI * 2 + (Number(runTime) || 0) * 0.35;
            enemyProjectiles.push({ x: boss.x, y: boss.y, vx: Math.cos(a) * 145, vy: Math.sin(a) * 145, r: 6.5, dmg: boss.dmg * 0.72, life: 3.2, kind: 'v13' });
          }
          if (typeof addParticles === 'function') addParticles(boss.x, boss.y, '#ff4d6d', 16, 160);
        }
      }
    }
    if (mode === 'expedition' && expeditionDone && gameState === 'playing') { /* completion remains playable */ }
    return result;
  };

  const baseRender = window.render;
  function drawDungeonMap() {
    if (typeof ctx === 'undefined' || typeof viewW !== 'number' || typeof viewH !== 'number' || gameState !== 'playing' || mode !== 'expedition') return;
    const x0 = viewW - 112, y0 = 88, scale = 18;
    ctx.save(); ctx.globalAlpha = 0.9;
    ctx.fillStyle = 'rgba(5,9,18,.72)'; ctx.strokeStyle = 'rgba(123,223,242,.3)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.rect(x0 - 12, y0 - 23, 108, 116); ctx.fill(); ctx.stroke();
    ctx.font = '800 8px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#7bdff2';
    ctx.fillText(isEn() ? 'DUNGEON' : 'ԶՆԴԱՆ', x0 + 42, y0 - 10);
    const main = dungeonNodes.filter(n => !n.branch);
    ctx.strokeStyle = 'rgba(190,205,230,.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < main.length - 1; i++) { ctx.beginPath(); ctx.moveTo(x0 + main[i].x * scale, y0 + main[i].y * scale + 16); ctx.lineTo(x0 + main[i + 1].x * scale, y0 + main[i + 1].y * scale + 16); ctx.stroke(); }
    for (const n of dungeonNodes) {
      const px = x0 + n.x * scale, py = y0 + n.y * scale + 16;
      ctx.beginPath(); ctx.arc(px, py, n.branch ? 3.2 : 5.2, 0, Math.PI * 2);
      ctx.fillStyle = n.branch ? '#64748b' : (n.room < room || expeditionDone ? '#55d89a' : n.room === room ? '#f5b942' : '#344155'); ctx.fill();
      if (!n.branch) { ctx.fillStyle = '#07101c'; ctx.font = '800 6px system-ui'; ctx.fillText(String(n.room), px, py + 2); }
    }
    ctx.textAlign = 'left'; ctx.font = '800 8px system-ui'; ctx.fillStyle = '#fff';
    ctx.fillText(expeditionDone ? (isEn() ? 'CLEARED' : 'ԱՎԱՐՏՎԱԾ') : `${isEn() ? 'ROOM' : 'ՍԵՆՅԱԿ'} ${room}/5`, x0 - 3, y0 + 78);
    ctx.restore();
  }
  function drawSpecialistMarks() {
    if (typeof ctx === 'undefined' || typeof cam === 'undefined' || typeof viewW !== 'number' || typeof viewH !== 'number' || gameState !== 'playing' || !Array.isArray(enemies)) return;
    ctx.save();
    for (const e of enemies) {
      if (!e || e.hp <= 0 || !e.v13Role) continue;
      const x = viewW / 2 + e.x - cam.x, y = viewH / 2 + e.y - cam.y;
      if (x < -40 || y < -40 || x > viewW + 40 || y > viewH + 40) continue;
      ctx.strokeStyle = e.v13Role === 'berserker' ? '#ff684d' : '#70d6d0';
      ctx.globalAlpha = 0.7 + Math.sin((Number(runTime) || 0) * 5 + (e.phase || 0)) * 0.2;
      ctx.lineWidth = 2; ctx.setLineDash(e.v13Role === 'necromancer' ? [3, 3] : []);
      ctx.beginPath(); ctx.arc(x, y, e.r + 7 + Math.sin((Number(runTime) || 0) * 4) * 1.5, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
  if (typeof baseRender === 'function') window.render = function (...args) {
    const result = baseRender.apply(this, args);
    drawSpecialistMarks();
    drawDungeonMap();
    if (toastTime > 0 && typeof ctx !== 'undefined' && typeof viewW === 'number') {
      ctx.save(); ctx.globalAlpha = Math.min(1, toastTime * 2); ctx.textAlign = 'center'; ctx.font = '900 11px system-ui'; ctx.fillStyle = '#f5b942'; ctx.fillText(toast, viewW / 2, 84); ctx.restore();
    }
    return result;
  };

  function renderAchievements() {
    const host = document.getElementById('v13AchievementList'); if (!host) return;
    host.innerHTML = ACHIEVEMENTS.map(a => {
      const done = saved.achievements.includes(a.id);
      return `<div class="v13-ach ${done ? 'done' : ''}"><div><b>${done ? '✦' : '◇'} ${tr(a.hy, a.en)}</b><small>${tr(a.descHy, a.descEn)}</small></div><span>+${a.reward} ✧</span></div>`;
    }).join('');
    const shards = document.getElementById('v13Shards'); if (shards) shards.textContent = String(saved.relicShards);
    const count = document.getElementById('v13AchievementCount'); if (count) count.textContent = String(saved.achievements.length);
    const killsEl = document.getElementById('v13TotalKills'); if (killsEl) killsEl.textContent = String(saved.totalKills);
    const bossesEl = document.getElementById('v13TotalBosses'); if (bossesEl) bossesEl.textContent = String(saved.totalBosses);
    const bestEl = document.getElementById('v13BestRoom'); if (bestEl) bestEl.textContent = `${saved.bestRoom}/5`;
  }
  function addMenuPanel() {
    const host = document.querySelector('#menuScreen .glass-panel');
    if (!host || document.getElementById('v13Panel')) return;
    const panel = document.createElement('section'); panel.id = 'v13Panel';
    panel.innerHTML = `<div class="v13-head"><span>✦ NIGHTWARD · V13</span><span>${tr('ԶՆԴԱՆԱՅԻՆ ԱՐՇԱՎ', 'DUNGEON EXPEDITION')}</span></div>
      <div class="v13-mode"><label for="v13Mode">${tr('ԽԱՂԱՅԻՆ ԱՐՇԱՎ', 'GAMEPLAY MODE')}</label><select id="v13Mode"><option value="standard">${tr('Սովորական խաղ', 'Standard Run')}</option><option value="expedition">${tr('Զնդանային արշավ · 5 սենյակ', 'Dungeon Expedition · 5 Rooms')}</option></select></div>
      <div class="v13-stats"><div><small>${tr('ԸՆԴՀԱՆՈՒՐ ՀԱՂԹԱՆԱԿՆԵՐ', 'TOTAL KILLS')}</small><b id="v13TotalKills">${saved.totalKills}</b></div><div><small>${tr('ԲՈՍՍԵՐ', 'BOSSES')}</small><b id="v13TotalBosses">${saved.totalBosses}</b></div><div><small>${tr('ԼԱՎԱԳՈՒՅՆ ՍԵՆՅԱԿ', 'BEST ROOM')}</small><b id="v13BestRoom">${saved.bestRoom}/5</b></div><div><small>${tr('ԲԱՂԱԴՐԻՉՆԵՐ', 'SHARDS')}</small><b id="v13Shards">${saved.relicShards}</b></div></div>
      <button type="button" id="v13AchievementsBtn">✧ ${tr('ՁԵՌՔԲԵՐՈՒՄՆԵՐ', 'ACHIEVEMENTS')} (<span id="v13AchievementCount">${saved.achievements.length}</span>/${ACHIEVEMENTS.length})</button>
      <div id="v13AchievementList" class="v13-ach-list" hidden></div>
      <p class="v13-foot">${tr('Արշավում յուրաքանչյուր 12 հաղթանակից հետո հայտնվում է Բոսս։ Հաղթեք 5 սենյակների Բոսսերին՝ արշավն ավարտելու համար։', 'In Expedition, every 12 kills summon a Boss. Defeat the Boss in all 5 rooms to complete the run.')}</p>`;
    const v12 = document.getElementById('v12Panel');
    if (v12) v12.insertAdjacentElement('afterend', panel); else host.appendChild(panel);
    const select = panel.querySelector('#v13Mode'); select.value = mode;
    select.addEventListener('change', () => { mode = select.value === 'expedition' ? 'expedition' : 'standard'; try { localStorage.setItem(MODE_KEY, mode); } catch (_) { } });
    panel.querySelector('#v13AchievementsBtn').addEventListener('click', () => {
      achievementsOpen = !achievementsOpen; const list = panel.querySelector('#v13AchievementList'); list.hidden = !achievementsOpen; renderAchievements();
    });
    renderAchievements();
  }
  function addStyles() {
    const style = document.createElement('style'); style.textContent = `
      #v13Panel{margin:10px auto 12px;padding:12px;border:1px solid #f5b94244;border-radius:14px;background:linear-gradient(145deg,#171323e8,#0b111eee);text-align:left;color:#fff}
      .v13-head{display:flex;justify-content:space-between;gap:8px;color:#f5b942;font:900 9px system-ui;letter-spacing:.12em}
      .v13-mode{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:10px 0;color:#cbd5e1;font:800 9px system-ui}
      .v13-mode select{max-width:62%;background:#090f1b;color:#f5b942;border:1px solid #f5b94266;border-radius:7px;padding:7px;font:800 10px system-ui}
      .v13-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:8px 0}
      .v13-stats>div{padding:7px 3px;border:1px solid #ffffff14;background:#050912aa;border-radius:8px;text-align:center;min-width:0}
      .v13-stats small{display:block;min-height:18px;color:#94a3b8;font:800 7px system-ui}.v13-stats b{font:900 12px system-ui;color:#fff}
      #v13AchievementsBtn{width:100%;padding:8px;border:1px solid #f5b94255;border-radius:8px;background:#f5b94213;color:#f5d27b;font:900 10px system-ui}
      .v13-ach-list{display:grid;gap:5px;margin-top:8px}.v13-ach{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px;border:1px solid #ffffff16;border-radius:8px;background:#060b14}.v13-ach b{display:block;font:900 10px system-ui;color:#aeb8ca}.v13-ach small{display:block;margin-top:2px;font:9px system-ui;color:#77849a}.v13-ach>span{white-space:nowrap;color:#f5b942;font:900 9px system-ui}.v13-ach.done{border-color:#55d89a55}.v13-ach.done b{color:#55d89a}.v13-foot{margin:8px 0 0;color:#8793a8;text-align:center;font:9px/1.4 system-ui}
      @media(max-width:420px){.v13-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
    `; document.head.appendChild(style);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { addStyles(); addMenuPanel(); });
  else { addStyles(); addMenuPanel(); }
  const oldApplyLanguage = window.applyLanguage;
  if (typeof oldApplyLanguage === 'function') window.applyLanguage = function (...args) { const r = oldApplyLanguage.apply(this, args); const p = document.getElementById('v13Panel'); if (p) { p.remove(); addMenuPanel(); } return r; };

  window.NIGHTWARD_V13 = {
    version: 'V13',
    getProgress: () => JSON.parse(JSON.stringify(saved)),
    getDungeonState: () => ({ mode, room, roomKills, roomBossPending, completed: expeditionDone, nodes: dungeonNodes.map(n => ({ ...n })) }),
    getAchievements: () => ACHIEVEMENTS.map(a => ({ id: a.id, unlocked: saved.achievements.includes(a.id), reward: a.reward }))
  };
})();
