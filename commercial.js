/* NIGHTWARD PRO v3 - local-first progression foundation */
(() => {
  'use strict';
  const STORE = 'nightward_pro_v3';
  // Use the player's local calendar date; ISO strings are UTC and reset daily missions
  // several hours away from midnight in many time zones (including Armenia).
  const today = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  const defaults = {
    schema: 1, selectedChapter: 1, day: today(), daily: { kills: 0, runs: 0, survival: 0, gold: 0, claimed: [] },
    campaign: { chapter: 1, completed: [] },
    cosmetics: { owned: ['aura_default'], equipped: 'aura_default' },
    processedRuns: []
  };
  const read = () => {
    try { return { ...defaults, ...JSON.parse(localStorage.getItem(STORE) || '{}'),
      daily: { ...defaults.daily, ...(JSON.parse(localStorage.getItem(STORE) || '{}').daily || {}) },
      campaign: { ...defaults.campaign, ...(JSON.parse(localStorage.getItem(STORE) || '{}').campaign || {}) },
      cosmetics: { ...defaults.cosmetics, ...(JSON.parse(localStorage.getItem(STORE) || '{}').cosmetics || {}) } }; }
    catch { return structuredClone(defaults); }
  };
  const pro = read();
  const persist = () => { try { localStorage.setItem(STORE, JSON.stringify(pro)); } catch {} };
  if (pro.day !== today()) { pro.day = today(); pro.daily = { kills: 0, runs: 0, survival: 0, gold: 0, claimed: [] }; }
  if (!Array.isArray(pro.cosmetics.owned)) pro.cosmetics.owned = ['aura_default'];
  if (!pro.cosmetics.owned.includes('aura_default')) pro.cosmetics.owned.unshift('aura_default');
  const missions = [
    { id: 'kills', target: 60, reward: 35, hy: 'Հաղթեք 60 թշնամու', en: 'Defeat 60 enemies', value: () => pro.daily.kills },
    { id: 'survival', target: 300, reward: 45, hy: 'Գոյատևեք ընդհանուր 5 րոպե', en: 'Survive for 5 total minutes', value: () => pro.daily.survival },
    { id: 'runs', target: 2, reward: 30, hy: 'Ավարտեք 2 խաղային փորձ', en: 'Complete 2 runs', value: () => pro.daily.runs }
  ];
  const cosmetics = [
    { id: 'aura_default', cost: 0, color: '#3ce3d0', hy: 'Արկան փայլ', en: 'Arcane Glow' },
    { id: 'aura_gold', cost: 180, color: '#f5b942', hy: 'Ոսկե աուրա', en: 'Golden Aura' },
    { id: 'aura_crimson', cost: 240, color: '#e84855', hy: 'Կարմիր աուրա', en: 'Crimson Aura' },
    { id: 'aura_violet', cost: 300, color: '#b388ff', hy: 'Մանուշակագույն աուրա', en: 'Violet Aura' }
  ];
  const chapters = [
    { id: 1, hy: 'Անիծված բակ', en: 'Cursed Courtyard', req: 0, descHy: 'Գիշերային Կայսր․ նպատակային եռակի հարվածներ։', descEn: 'Dread Sovereign: aimed triple volleys.' },
    { id: 2, hy: 'Սառցե գերեզմանոց', en: 'Frost Graveyard', req: 1, descHy: 'Սառցե Վրիժառու․ սառցե շրջանաձև ալիքներ։', descEn: 'Frost Revenant: radial frost-shard waves.' },
    { id: 3, hy: 'Մթնշաղի միջնաբերդ', en: 'Citadel of Dusk', req: 3, descHy: 'Մթնշաղի Զորավար․ խաչաձև կրակային հարվածներ։', descEn: 'Dusk Warlord: crossing fire volleys.' },
    { id: 4, hy: 'Անմար խավար', en: 'The Everdark', req: 5, descHy: 'Անմահ Խավար․ պտտվող խիտ ալիքներ և արագ փուլեր։', descEn: 'The Everdark: rotating volleys and faster phases.' }
  ];
  let session = "";
  const lang = () => (typeof saveData !== 'undefined' && saveData.lang === 'en' ? 'en' : 'hy');
  const tr = (hy, en) => lang() === 'en' ? en : hy;
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html !== undefined) n.innerHTML = html; return n; };
  function render() {
    const host = document.querySelector('#menuScreen .glass-panel'); if (!host) return;
    let panel = document.getElementById('proProgressPanel');
    if (!panel) { panel = el('section', 'mt-4 pt-4 border-t border-white/10 text-left'); panel.id = 'proProgressPanel'; host.append(panel); }
    const wins = Number(saveData.victories || 0);
    const unlocked = chapters.filter(c => wins >= c.req).length;
    panel.innerHTML = `
      <div class="grid grid-cols-2 gap-2 mb-3">
        <div class="rounded-xl bg-black/35 border border-white/10 p-3"><div class="text-[10px] uppercase tracking-wider text-gray-400">${tr('Քարոզարշավ','Campaign')}</div><div class="text-lg font-extrabold text-[#f5b942]">${unlocked}/${chapters.length} ${tr('գլուխ','chapters')}</div></div>
        <div class="rounded-xl bg-black/35 border border-white/10 p-3"><div class="text-[10px] uppercase tracking-wider text-gray-400">${tr('Այսօրվա առաջադրանքներ','Daily missions')}</div><div class="text-lg font-extrabold text-[#3ce3d0]">${pro.daily.claimed.length}/3 ${tr('ավարտված','claimed')}</div></div>
      </div>
      <div class="flex gap-2 mb-3"><button id="proMissionsTab" class="btn-ghost flex-1 rounded-lg py-2 text-xs font-bold">${tr('ՕՐԱԿԱՆ ԱՌԱՋԱԴՐԱՆՔՆԵՐ','DAILY MISSIONS')}</button><button id="proCampaignTab" class="btn-ghost flex-1 rounded-lg py-2 text-xs font-bold">${tr('ՔԱՐՈԶԱՐՇԱՎ','CAMPAIGN')}</button><button id="proCosmeticsTab" class="btn-ghost flex-1 rounded-lg py-2 text-xs font-bold">${tr('ՏԵՍՔԵՐ','SKINS')}</button></div>
      <div id="proTabBody"></div>`;
    const body = panel.querySelector('#proTabBody');
    function showMissions() {
      body.innerHTML = missions.map(m => { const v = Math.min(m.target, m.value()); const done = v >= m.target; const claimed = pro.daily.claimed.includes(m.id); return `<div class="rounded-xl bg-black/30 border border-white/10 p-3 mb-2"><div class="flex justify-between gap-2"><b class="text-xs text-white">${tr(m.hy,m.en)}</b><span class="text-[10px] text-[#f5b942]">+${m.reward} ◉</span></div><div class="h-1.5 bg-white/10 rounded-full mt-2 overflow-hidden"><div class="h-full bg-[#3ce3d0]" style="width:${Math.min(100,v/m.target*100)}%"></div></div><div class="flex justify-between items-center mt-2"><span class="text-[10px] text-gray-400">${v}/${m.target}</span><button data-claim="${m.id}" class="${done&&!claimed?'btn-gold':'btn-ghost'} rounded-md px-3 py-1 text-[10px] font-bold" ${!done||claimed?'disabled':''}>${claimed?tr('ՍՏԱՑՎԱԾ','CLAIMED'):tr('ՍՏԱՆԱԼ','CLAIM')}</button></div></div>`; }).join('');
      body.querySelectorAll('[data-claim]').forEach(b => b.onclick = () => { const m = missions.find(x => x.id === b.dataset.claim); if (!m || pro.daily.claimed.includes(m.id) || m.value() < m.target) return; pro.daily.claimed.push(m.id); saveData.gold += m.reward; persist(); persistSave(); render(); showMissions(); });
    }
    function showCampaign() {
      body.innerHTML = `<p class="text-[10px] text-gray-400 mb-2">${tr('Ընտրեք բացված գլուխը։ Բարձր գլուխները բերում են ավելի վաղ և ավելի ուժեղ վերջնական ղեկավարի։','Choose an unlocked chapter. Higher chapters bring an earlier, stronger final boss.')}</p>` + chapters.map(c => { const open = wins >= c.req; const selected = Number(pro.selectedChapter || 1) === c.id; return `<div class="rounded-xl border ${selected?'border-[#3ce3d0]/60 bg-[#3ce3d0]/10':open?'border-[#f5b942]/40 bg-[#f5b942]/5':'border-white/10 bg-black/25'} p-3 mb-2"><div class="flex justify-between"><b class="text-xs ${open?'text-[#f5b942]':'text-gray-400'}">${c.id}. ${tr(c.hy,c.en)}</b><span class="text-[10px]">${selected?tr('ԸՆՏՐՎԱԾ','SELECTED'):open?'🔓':'🔒'}</span></div><p class="text-[10px] text-gray-400 mt-1">${tr(c.descHy,c.descEn)}</p><p class="text-[10px] text-gray-400 mt-1">${tr('Վերջնական ղեկավար՝','Final boss:')} ${Math.floor((600-(c.id-1)*45)/60)}:${String((600-(c.id-1)*45)%60).padStart(2,'0')} · HP ${3200+(c.id-1)*550}</p><button data-chapter="${c.id}" class="${open?'btn-ghost':'btn-ghost opacity-40'} rounded-md px-3 py-1 mt-2 text-[10px] font-bold" ${!open||selected?'disabled':''}>${tr('ԸՆՏՐԵԼ ԳԼՈՒԽԸ','SELECT CHAPTER')}</button></div>`; }).join('');
      body.querySelectorAll('[data-chapter]').forEach(b => b.onclick = () => { const id = Number(b.dataset.chapter); if (wins < chapters.find(c=>c.id===id).req) return; pro.selectedChapter=id; if (window.NWCampaign) window.NWCampaign.selectChapter(id); persist(); showCampaign(); });
    }
    function showCosmetics() {
      body.innerHTML = `<div class="text-[10px] text-gray-400 mb-2">${tr('Գնեք և ընտրեք խաղային աուրաները՝ հավաքած ոսկով։','Unlock and equip visual auras with earned in-game gold.')}</div>` + cosmetics.map(c => { const own = pro.cosmetics.owned.includes(c.id); const equipped = pro.cosmetics.equipped === c.id; return `<div class="flex items-center gap-3 rounded-xl bg-black/30 border border-white/10 p-3 mb-2"><span class="w-7 h-7 rounded-full border-2" style="border-color:${c.color};box-shadow:0 0 14px ${c.color}"></span><div class="flex-1"><b class="text-xs">${tr(c.hy,c.en)}</b><div class="text-[10px] text-gray-400">${own?tr('Բացված է','Unlocked'):`${c.cost} ◉`}</div></div><button data-cosmetic="${c.id}" class="${equipped?'btn-gold':'btn-ghost'} rounded-md px-3 py-1 text-[10px] font-bold">${equipped?tr('ԸՆՏՐՎԱԾ','EQUIPPED'):own?tr('ԸՆՏՐԵԼ','EQUIP'):tr('ԲԱՑԵԼ','UNLOCK')}</button></div>`; }).join('');
      body.querySelectorAll('[data-cosmetic]').forEach(b => b.onclick = () => { const c = cosmetics.find(x => x.id === b.dataset.cosmetic); if (!c) return; if (pro.cosmetics.owned.includes(c.id)) pro.cosmetics.equipped = c.id; else if (saveData.gold >= c.cost) { saveData.gold -= c.cost; pro.cosmetics.owned.push(c.id); pro.cosmetics.equipped = c.id; persistSave(); } else { b.textContent = tr('ՔԻՉ ՈՍԿԻ','NEED GOLD'); return; } persist(); render(); showCosmetics(); });
    }
    panel.querySelector('#proMissionsTab').onclick = showMissions;
    panel.querySelector('#proCampaignTab').onclick = showCampaign;
    panel.querySelector('#proCosmeticsTab').onclick = showCosmetics;
    showMissions();
  }
  const originalApply = applyLanguage;
  applyLanguage = function() { originalApply(); render(); };
  const originalStart = startNewGame;
  startNewGame = function() { if (window.NWCampaign) window.NWCampaign.selectChapter(Number(pro.selectedChapter || 1)); session = `run_${Date.now()}_${Math.random().toString(36).slice(2,8)}`; originalStart(); };
  const originalBank = bankRunProgress;
  bankRunProgress = function() {
    const key = session;
    if (session && !pro.processedRuns.includes(key)) {
      pro.processedRuns.push(key); if (pro.processedRuns.length > 30) pro.processedRuns.shift();
      pro.daily.runs++; pro.daily.kills += Math.max(0, Number(kills)||0);
      pro.daily.survival += Math.max(0, Math.floor(Number(runTime)||0));
      pro.daily.gold += Math.max(0, Number(runGold)||0);
      persist();
    }
    originalBank(); render();
  };
  // Cosmetic aura is visual-only and is drawn after the base game frame.
  // const baseRender = window.render;
  // if (typeof baseRender === 'function') {
  //   window.render = function() {
  //     baseRender();
  //     if (player && ['playing','paused','levelup'].includes(gameState)) {
  //       const skin = cosmetics.find(c => c.id === pro.cosmetics.equipped);
  //       if (skin) {
  //         const sx = viewW / 2, sy = viewH / 2;
  //         ctx.save(); ctx.globalAlpha = 0.42; ctx.strokeStyle = skin.color; ctx.lineWidth = 3;
  //         ctx.beginPath(); ctx.arc(sx, sy + 12, 23 + Math.sin(performance.now()/230)*2, 0, Math.PI*2); ctx.stroke(); ctx.restore();
  //       }
  //     }
  //   };
  // }
  if (window.NWCampaign) window.NWCampaign.selectChapter(Number(pro.selectedChapter || 1));
  persist();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
})();
