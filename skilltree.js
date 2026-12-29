(() => {
  'use strict';

  // NIGHTWARD V8: persistent three-branch Skill Tree.
  const STORE_KEY = 'nightward_v8_skill_tree';
  const defaults = {
    warriorEdge: 0, warriorPrecision: 0, warriorTempo: 0,
    guardianVitality: 0, guardianRecovery: 0, guardianBulwark: 0,
    rangerSwiftness: 0, rangerScavenger: 0, rangerEvasion: 0
  };
  let skills = { ...defaults };
  try { skills = { ...defaults, ...JSON.parse(localStorage.getItem(STORE_KEY) || '{}') }; } catch (_) {}

  const lang = () => (typeof saveData !== 'undefined' && saveData.lang === 'en' ? 'en' : 'hy');
  const tr = (hy, en) => lang() === 'en' ? en : hy;
  const rank = id => Math.max(0, Math.min(3, Number(skills[id]) || 0));
  const branches = [
    {
      id: 'warrior', icon: '⚔', color: '#f5b942',
      title: { hy: 'WARRIOR · ՄԱՐՏԻԿ', en: 'WARRIOR · OFFENSE' },
      desc: { hy: 'Բարձրացրու հարձակման ուժն ու արագությունը։', en: 'Increase damage and attack tempo.' },
      nodes: [
        { id: 'warriorEdge', icon: '⚔', max: 3, base: 65, step: 45, name: { hy: 'Սուր հարված', en: 'Sharpened Edge' }, desc: { hy: 'Յուրաքանչյուր աստիճան՝ +8% ընդհանուր վնաս։', en: '+8% total damage per rank.' } },
        { id: 'warriorPrecision', icon: '✦', max: 3, base: 85, step: 55, name: { hy: 'Մահացու ճշգրտություն', en: 'Deadly Precision' }, desc: { hy: 'Յուրաքանչյուր աստիճան՝ +2.5% կրիտիկական հարվածի հավանականություն։', en: '+2.5% critical-hit chance per rank.' } },
        { id: 'warriorTempo', icon: '➤', max: 3, base: 110, step: 65, name: { hy: 'Մարտական ռիթմ', en: 'Combat Tempo' }, desc: { hy: 'Յուրաքանչյուր աստիճան՝ 5% ավելի արագ զենքերի վերալիցքավորում։', en: 'Weapons recharge 5% faster per rank.' } }
      ]
    },
    {
      id: 'guardian', icon: '⬟', color: '#3ce3d0',
      title: { hy: 'GUARDIAN · ՊԱՀԱՊԱՆ', en: 'GUARDIAN · DEFENSE' },
      desc: { hy: 'Դիմացիր ավելի երկար և վերականգնիր ուժերդ։', en: 'Survive longer and recover health.' },
      nodes: [
        { id: 'guardianVitality', icon: '♥', max: 3, base: 65, step: 45, name: { hy: 'Կենսական ուժ', en: 'Vitality' }, desc: { hy: 'Յուրաքանչյուր աստիճան՝ +15 մեկնարկային առավելագույն HP։', en: '+15 starting Max HP per rank.' } },
        { id: 'guardianRecovery', icon: '✚', max: 3, base: 85, step: 55, name: { hy: 'Վերականգնում', en: 'Regeneration' }, desc: { hy: 'Յուրաքանչյուր աստիճան՝ +0.35 HP/վրկ։', en: '+0.35 HP/s regeneration per rank.' } },
        { id: 'guardianBulwark', icon: '⬡', max: 3, base: 110, step: 65, name: { hy: 'Անսասան վահան', en: 'Unyielding Bulwark' }, desc: { hy: 'Յուրաքանչյուր աստիճան՝ 5% պակաս ստացվող վնաս։', en: 'Take 5% less damage per rank.' } }
      ]
    },
    {
      id: 'ranger', icon: '➶', color: '#b388ff',
      title: { hy: 'RANGER · ՈՐՍՈՐԴ', en: 'RANGER · MOBILITY' },
      desc: { hy: 'Շարժվիր արագ և հավաքիր ռեսուրսներն ավելի հեշտ։', en: 'Move faster and gather resources efficiently.' },
      nodes: [
        { id: 'rangerSwiftness', icon: '➶', max: 3, base: 65, step: 45, name: { hy: 'Արագ քայլ', en: 'Fleetfoot' }, desc: { hy: 'Յուրաքանչյուր աստիճան՝ +6% շարժման արագություն։', en: '+6% movement speed per rank.' } },
        { id: 'rangerScavenger', icon: '◉', max: 3, base: 85, step: 55, name: { hy: 'Հոգու մագնիս', en: 'Soul Magnet' }, desc: { hy: 'Յուրաքանչյուր աստիճան՝ +15% հավաքման շառավիղ։', en: '+15% pickup radius per rank.' } },
        { id: 'rangerEvasion', icon: '»', max: 3, base: 110, step: 65, name: { hy: 'Խուսափման վարպետ', en: 'Evasion Mastery' }, desc: { hy: 'Յուրաքանչյուր աստիճան՝ 8% ավելի արագ dash-ի վերալիցքավորում։', en: 'Dash recharges 8% faster per rank.' } }
      ]
    }
  ];

  function persist() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(skills)); } catch (_) {}
    if (typeof persistSave === 'function') persistSave();
  }
  function totalRanks() { return Object.values(skills).reduce((sum, value) => sum + rankValue(value), 0); }
  function rankValue(value) { return Math.max(0, Number(value) || 0); }
  function getNode(id) { for (const branch of branches) { const i = branch.nodes.findIndex(n => n.id === id); if (i >= 0) return { branch, node: branch.nodes[i], index: i }; } return null; }
  function cost(node) { return node.base + rank(node.id) * node.step; }
  function canUnlock(branch, index) { return index === 0 || rank(branch.nodes[index - 1].id) >= 1; }

  function ensureUI() {
    const menu = document.querySelector('#menuScreen .glass-panel');
    if (!menu) return;
    if (!document.getElementById('btnOpenSkillTree')) {
      const shopBtn = document.getElementById('btnOpenShop');
      if (shopBtn) {
        const btn = document.createElement('button');
        btn.id = 'btnOpenSkillTree';
        btn.type = 'button';
        btn.className = 'btn-ghost w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-sm border border-[#3ce3d0]/40 text-[#8ff8ec]';
        btn.textContent = tr('ՀՄՏՈՒԹՅՈՒՆՆԵՐ','SKILL TREE');
        shopBtn.parentElement.appendChild(btn);
        btn.addEventListener('click', open);
      }
    }
    if (!document.getElementById('skillTreeScreen')) {
      const modal = document.createElement('div');
      modal.id = 'skillTreeScreen';
      modal.className = 'hidden fixed inset-0 z-[60] flex items-center justify-center p-3 bg-black/80 backdrop-blur-sm';
      modal.innerHTML = `
        <div class="glass-panel rounded-2xl w-full max-w-5xl max-h-[92dvh] p-4 sm:p-6 flex flex-col overflow-hidden">
          <div class="flex items-start justify-between gap-3 mb-3 shrink-0">
            <div><div class="text-[10px] tracking-[.2em] font-extrabold text-[#3ce3d0]">NIGHTWARD · V8</div><h2 class="text-xl sm:text-2xl font-extrabold text-white">${tr('Հմտությունների ծառ','SKILL TREE')}</h2><p class="text-xs text-gray-400 mt-1">${tr('Ընտրիր զարգացման ուղիդ և բացիր մշտական բոնուսներ։','Choose your path and unlock permanent bonuses.')}</p></div>
            <div class="flex items-center gap-2 shrink-0"><div class="rounded-lg px-3 py-2 bg-[#f5b942]/10 border border-[#f5b942]/30 text-[#f5b942] text-xs font-extrabold">● <span id="skillTreeGold">0</span></div><button id="btnCloseSkillTree" class="btn-ghost w-9 h-9 rounded-lg font-bold">✕</button></div>
          </div>
          <div class="flex items-center justify-between text-[10px] text-gray-400 mb-3 shrink-0"><span id="skillTreeRankCount"></span><span>${tr('Գնումները պահպանվում են ավտոմատ։','Purchases save automatically.')}</span></div>
          <div id="skillTreeBranches" class="grid grid-cols-1 md:grid-cols-3 gap-3 overflow-y-auto pr-1"></div>
          <div class="flex justify-end pt-3 mt-2 border-t border-white/10 shrink-0"><button id="btnCloseSkillTreeBottom" class="btn-gold px-6 py-2 rounded-xl font-bold text-sm">${tr('ՎԵՐԱԴԱՌՆԱԼ','BACK')}</button></div>
        </div>`;
      document.body.appendChild(modal);
      document.getElementById('btnCloseSkillTree').addEventListener('click', close);
      document.getElementById('btnCloseSkillTreeBottom').addEventListener('click', close);
      modal.addEventListener('click', event => { if (event.target === modal) close(); });
    }
  }

  function render() {
    ensureUI();
    const modal = document.getElementById('skillTreeScreen');
    const host = document.getElementById('skillTreeBranches');
    if (!modal || !host) return;
    document.getElementById('skillTreeGold').textContent = Math.max(0, Number(saveData.gold) || 0);
    document.getElementById('skillTreeRankCount').textContent = tr(`Բացված աստիճաններ՝ ${totalRanks()}`, `Unlocked ranks: ${totalRanks()}`);
    host.innerHTML = branches.map(branch => `
      <section class="rounded-xl border bg-black/35 p-3" style="border-color:${branch.color}55">
        <div class="flex items-center gap-2 mb-1"><span class="w-9 h-9 rounded-lg flex items-center justify-center text-lg" style="background:${branch.color}20;color:${branch.color}">${branch.icon}</span><div><h3 class="text-xs font-extrabold tracking-wide" style="color:${branch.color}">${branch.title[lang()]}</h3><p class="text-[10px] text-gray-400">${branch.desc[lang()]}</p></div></div>
        <div class="space-y-2 mt-3">${branch.nodes.map((node, index) => {
          const lvl = rank(node.id), maxed = lvl >= node.max, unlocked = canUnlock(branch, index), price = cost(node), affordable = !maxed && unlocked && Number(saveData.gold) >= price;
          const status = maxed ? tr('ԱՄԲՈՂՋԱԿԱՆ','MAXED') : !unlocked ? tr('ՆԱԽ ՊԵՏՔ Է ԲԱՑԵԼ ՆԱԽՈՐԴԸ','UNLOCK PREVIOUS') : `${price} ●`;
          return `<article class="rounded-lg border border-white/10 bg-white/[.035] p-2.5">
            <div class="flex items-start gap-2"><span class="text-lg mt-0.5" style="color:${branch.color}">${node.icon}</span><div class="min-w-0 flex-1"><div class="flex items-center justify-between gap-2"><strong class="text-[11px] text-white">${node.name[lang()]}</strong><span class="text-[10px] font-bold" style="color:${branch.color}">${lvl}/${node.max}</span></div><p class="text-[10px] leading-relaxed text-gray-400 mt-0.5">${node.desc[lang()]}</p></div></div>
            <div class="flex gap-1 mt-2">${Array.from({length:node.max},(_,i)=>`<span class="h-1.5 flex-1 rounded-full" style="background:${i<lvl?branch.color:'rgba(255,255,255,.12)'}"></span>`).join('')}</div>
            <button type="button" data-skill="${node.id}" class="mt-2 w-full rounded-md py-1.5 text-[10px] font-extrabold ${affordable?'text-black':'text-gray-400 bg-white/5'}" style="${affordable?`background:${branch.color}`:'border:1px solid rgba(255,255,255,.08)'}" ${affordable?'':'disabled'}>${status}</button>
          </article>`;
        }).join('')}</div>
      </section>`).join('');
    host.querySelectorAll('button[data-skill]').forEach(button => button.addEventListener('click', () => buy(button.dataset.skill)));
  }

  function buy(id) {
    const found = getNode(id);
    if (!found) return;
    const { branch, node, index } = found;
    const lvl = rank(id), price = cost(node);
    if (lvl >= node.max || !canUnlock(branch, index) || Number(saveData.gold) < price) return;
    saveData.gold -= price;
    skills[id] = lvl + 1;
    persist();
    applyCritBonus();
    if (typeof AudioEngine !== 'undefined' && AudioEngine.playCoin) AudioEngine.playCoin();
    render();
  }

  function applyCritBonus() {
    if (typeof CONFIG !== 'undefined') CONFIG.CRIT_CHANCE = Math.min(0.6, 0.15 + rank('warriorPrecision') * 0.025);
  }
  function open() { ensureUI(); render(); document.getElementById('skillTreeScreen')?.classList.remove('hidden'); }
  function close() { document.getElementById('skillTreeScreen')?.classList.add('hidden'); }

  // Apply permanent passive bonuses through the game's existing calculation points.
  if (typeof window.getDamageMult === 'function') {
    const original = window.getDamageMult;
    window.getDamageMult = function(...args) { return original.apply(this, args) * (1 + rank('warriorEdge') * 0.08); };
  }
  if (typeof window.getCooldownMult === 'function') {
    const original = window.getCooldownMult;
    window.getCooldownMult = function(...args) { return original.apply(this, args) * Math.pow(0.95, rank('warriorTempo')); };
  }
  if (typeof window.getMoveSpeed === 'function') {
    const original = window.getMoveSpeed;
    window.getMoveSpeed = function(...args) { return original.apply(this, args) * (1 + rank('rangerSwiftness') * 0.06); };
  }
  if (typeof window.getPickupRadius === 'function') {
    const original = window.getPickupRadius;
    window.getPickupRadius = function(...args) { return original.apply(this, args) * (1 + rank('rangerScavenger') * 0.15); };
  }
  if (typeof window.resetRun === 'function') {
    const original = window.resetRun;
    window.resetRun = function(...args) {
      const result = original.apply(this, args);
      const extraHp = rank('guardianVitality') * 15;
      if (typeof player !== 'undefined' && player) {
        player.maxHp += extraHp;
        player.hp += extraHp;
        player.regen += rank('guardianRecovery') * 0.35;
      }
      return result;
    };
  }
  if (typeof window.hurtPlayer === 'function') {
    const original = window.hurtPlayer;
    window.hurtPlayer = function(damage, ...args) {
      const reduced = Math.max(0, Number(damage) || 0) * (1 - rank('guardianBulwark') * 0.05);
      return original.call(this, reduced, ...args);
    };
  }
  if (typeof window.triggerDash === 'function') {
    const original = window.triggerDash;
    window.triggerDash = function(...args) {
      const cooldownBefore = typeof dashCooldown !== 'undefined' ? dashCooldown : 0;
      const result = original.apply(this, args);
      // Apply the passive only when a dash actually starts. Without this guard,
      // blocked dash attempts could repeatedly shrink the active cooldown.
      if (typeof dashCooldown !== 'undefined' && typeof dashMaxCooldown !== 'undefined' && dashCooldown > cooldownBefore) {
        const reduction = Math.pow(0.92, rank('rangerEvasion'));
        dashMaxCooldown *= reduction;
        dashCooldown *= reduction;
      }
      return result;
    };
  }

  const originalLanguage = window.applyLanguage;
  if (typeof originalLanguage === 'function') {
    window.applyLanguage = function(...args) {
      const result = originalLanguage.apply(this, args);
      const button = document.getElementById('btnOpenSkillTree');
      if (button) button.textContent = tr('ՀՄՏՈՒԹՅՈՒՆՆԵՐ','SKILL TREE');
      if (!document.getElementById('skillTreeScreen')?.classList.contains('hidden')) render();
      return result;
    };
  }
  applyCritBonus();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ensureUI);
  else ensureUI();
})();
