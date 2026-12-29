(() => {
    'use strict';

    // Ensure extended save fields exist
    saveData.selectedHero = saveData.selectedHero || 'hunter';
    if (!Array.isArray(saveData.unlockedHeroes)) saveData.unlockedHeroes = ['hunter'];
    if (!saveData.unlockedHeroes.includes('hunter')) saveData.unlockedHeroes.push('hunter');
    if (!saveData.achievements || typeof saveData.achievements !== 'object') saveData.achievements = {};
    saveData.victories = saveData.victories || 0;
    saveData.bestEndlessTime = saveData.bestEndlessTime || 0;

    // Extend I18N
    Object.assign(I18N.hy, {
        fusionTag: 'ՄԻԱՁՈՒԼՈՒՄ',
        reroll: 'Փոխել',
        banish: 'Ջնջել',
        banishActive: 'Ընտրեք ջնջելու քարտը',
        skip: 'Բաց թողնել',
        achievements: 'Նվաճումներ',
        achUnlocked: 'Նվաճումը բացվեց',
        close: 'Փակել',
        victoryTitle: 'ՀԱՂԹԱՆԱԿ',
        victorySub: 'Գիշերային Կայսրը պարտվեց։ Խավարը նահանջեց (+250 ոսկի)։',
        continueEndless: 'ԱՆՎԵՐՋ ՌԵԺԻՄ',
        endlessTag: 'ԱՆՎԵՐՋ',
        finalBossName: 'ԳԻՇԵՐԱՅԻՆ ԿԱՅՍՐ',
        frostBossName: 'ՍԱՌՑԵ ՎՐԻԺԱՌՈՒ', duskBossName: 'ՄԹՆՇԱՂԻ ԶՈՐԱՎԱՐ', everdarkBossName: 'ԱՆՄԱՀ ԽԱՎԱՐ',
        bossPhase2: 'ՂԵԿԱՎԱՐԸ ՓՈԽՈՒՄ Է ՄԱՐՏԱՎԱՐՈՒԹՅՈՒՆԸ', bossPhase3: 'ՎԵՐՋԻՆ ՓՈՒԼԸ',
        finalBossWarn: 'ԳԻՇԵՐԱՅԻՆ ԿԱՅՍՐԸ ԺԱՄԱՆԵՑ',
        biome0: 'ԱՆԻԾՎԱԾ ԲԱԿ',
        biome1: 'ՍԱՌՑԵ ԳԵՐԵԶՄԱՆՈՑ',
        biome2: 'ԽԱՎԱՐԻ ՄԻՋՆԱԲԵՐԴ',
        biome3: 'ԱՆՄԱՐ ԽԱՎԱՐԻ ՄԱՅՐԱՄՈՒՏ',
        heroLocked: 'Փակ',
        unlockBySurvive: '03:00',
        unlockByEvo: '1 Էվոլ.',
        victoriesLabel: 'Հաղթանակներ',
        heroTag: 'Հերոսներ',
    });

    Object.assign(I18N.en, {
        fusionTag: 'FUSION',
        reroll: 'Reroll',
        banish: 'Banish',
        banishActive: 'Pick a card to banish',
        skip: 'Skip',
        achievements: 'Achievements',
        achUnlocked: 'Achievement Unlocked',
        close: 'Close',
        victoryTitle: 'VICTORY',
        victorySub: 'The Dread Sovereign has fallen (+250 Gold bonus).',
        continueEndless: 'ENDLESS MODE',
        endlessTag: 'ENDLESS',
        finalBossName: 'DREAD SOVEREIGN',
        frostBossName: 'FROST REVENANT', duskBossName: 'DUSK WARLORD', everdarkBossName: 'THE EVERDARK',
        bossPhase2: 'THE BOSS CHANGES ITS PATTERN', bossPhase3: 'FINAL PHASE',
        finalBossWarn: 'THE DREAD SOVEREIGN ARRIVES',
        biome0: 'CURSED COURTYARD',
        biome1: 'FROST GRAVEYARD',
        biome2: 'CITADEL OF DUSK',
        biome3: 'THE EVERDARK ABYSS',
        heroLocked: 'Locked',
        unlockBySurvive: '03:00',
        unlockByEvo: '1 Evo',
        victoriesLabel: 'Victories',
        heroTag: 'Heroes',
    });

    // Heroes
    const HEROES = [
        {
            id: 'hunter', icon: '✦', color: '#3ce3d0', startWeapon: 'bolt',
            cost: 0, achReq: null,
            hpBonus: 0, dmgMult: 1, cdMult: 1, spdMult: 1.08, magnetMult: 1, regenBonus: 0, dashCdMult: 0.88,
            name: { hy: 'Ստվերի Որսորդ', en: 'Shadow Hunter' },
            perk: { hy: '+8% արագ., -12% Dash', en: '+8% speed, -12% Dash' }
        },
        {
            id: 'pyro', icon: '🔥', color: '#ff7b29', startWeapon: 'firetrail',
            cost: 180, achReq: null,
            hpBonus: -10, dmgMult: 1.22, cdMult: 1, spdMult: 1.04, magnetMult: 1, regenBonus: 0, dashCdMult: 1,
            name: { hy: 'Կրակի Քրմուհի', en: 'Pyromancer' },
            perk: { hy: '+22% վնաս, Կրակ', en: '+22% dmg, Fire' }
        },
        {
            id: 'frost', icon: '❄', color: '#7bdff2', startWeapon: 'nova',
            cost: 260, achReq: 'survive_3m',
            hpBonus: 40, dmgMult: 1, cdMult: 0.96, spdMult: 0.98, magnetMult: 1.1, regenBonus: 0.6, dashCdMult: 1,
            name: { hy: 'Սառցե Պահակ', en: 'Frost Warden' },
            perk: { hy: '+40 HP, +0.6/վ', en: '+40 HP, +0.6/s' }
        },
        {
            id: 'storm', icon: '⚡', color: '#b388ff', startWeapon: 'lightning',
            cost: 350, achReq: 'first_evo',
            hpBonus: 0, dmgMult: 1.08, cdMult: 0.85, spdMult: 1.02, magnetMult: 1.15, regenBonus: 0, dashCdMult: 0.92,
            name: { hy: 'Կայծակի Ռունագիր', en: 'Runesmith' },
            perk: { hy: '+15% Haste, Մագն.', en: '+15% Haste, Mag.' }
        }
    ];

    // Add missing evolutions for lightning & firetrail
    EVOLUTIONS.tempestArc = {
        weapon: 'lightning', reqPassive: 'haste', color: '#b388ff', icon: '↯',
        name: { hy: 'Փոթորկի Կամար', en: 'Tempest Arc' },
        desc: { hy: 'Էվոլյուցիա՝ 10 կայծակի ցատկ, արագ կրակ և բարձր վնաս։', en: 'Evolved Lightning: 10 jumps, rapid cooldown & heavy arcs.' }
    };
    EVOLUTIONS.infernoWake = {
        weapon: 'firetrail', reqPassive: 'boots', color: '#ff7b29', icon: '☄',
        name: { hy: 'Դժոխային Հետք', en: 'Inferno Wake' },
        desc: { hy: 'Էվոլյուցիա՝ լայն բոցեր, 2.4× վնաս և պարբերական պայթյուն։', en: 'Evolved Fire Trail: wide blaze, 2.4× damage & longer burn.' }
    };

    // Dual-weapon Fusions
    const FUSIONS = {
        stormBlizzard: {
            weapons: ['lightning', 'nova'], color: '#9be7ff', icon: '☈',
            name: { hy: 'Կայծակնային Փոթորիկ', en: 'Stormblizzard' },
            desc: { hy: 'Միաձուլում՝ Նովան կրակում է 4 սառցե կայծակ, կայծակը սառեցնում է։', en: 'Fusion: Nova fires 4 frost arcs; lightning chills foes.' }
        },
        hellfireVortex: {
            weapons: ['blades', 'firetrail'], color: '#ff9233', icon: '❂',
            name: { hy: 'Դժոխքի Պտույտ', en: 'Hellfire Vortex' },
            desc: { hy: 'Միաձուլում՝ Սայրերն անընդհատ այրվող կրակներ են թողնում։', en: 'Fusion: Orbiting blades spawn burning embers in their wake.' }
        }
    };

    // Biomes
    const BIOMES = [
        { obsidian: '#0d0f17', slateA: '#171c2b', slateB: '#131724', moteA: '#3ce3d0', moteB: '#f5b942', tint: null, key: 'biome0' },
        { obsidian: '#0a121d', slateA: '#142336', slateB: '#0f1c2b', moteA: '#9be7ff', moteB: '#e6f7ff', tint: 'rgba(90, 175, 225, 0.08)', key: 'biome1' },
        { obsidian: '#150b18', slateA: '#27152c', slateB: '#1d1022', moteA: '#ff6b77', moteB: '#f5b942', tint: 'rgba(180, 45, 80, 0.08)', key: 'biome2' },
        { obsidian: '#080611', slateA: '#19102a', slateB: '#100b20', moteA: '#b388ff', moteB: '#ff2e63', tint: 'rgba(105, 55, 170, 0.13)', key: 'biome3' }
    ];

    // 16 Achievements
    const ACHIEVEMENTS = [
        { id: 'first_blood', icon: '†', reward: 15, hy: 'Առաջին արյուն (1 սպանություն)', en: 'First Blood (1 kill)', check: () => kills >= 1 },
        { id: 'kills_100', icon: '⚔', reward: 35, hy: '100 սպանություն մեկ խաղում', en: '100 kills in a run', check: () => kills >= 100 },
        { id: 'kills_300', icon: '☠', reward: 65, hy: '300 սպանություն մեկ խաղում', en: '300 kills in a run', check: () => kills >= 300 },
        { id: 'kills_600', icon: '♛', reward: 120, hy: '600 սպանություն մեկ խաղում', en: '600 kills in a run', check: () => kills >= 600 },
        { id: 'survive_1m', icon: '◷', reward: 25, hy: 'Դիմացիր 01:00', en: 'Survive 01:00', check: () => runTime >= 60 },
        { id: 'survive_3m', icon: '❄', reward: 60, hy: 'Դիմացիր 03:00 (բացում է Պահակին)', en: 'Survive 03:00 (Frost Warden)', check: () => runTime >= 180 },
        { id: 'survive_6m', icon: '☽', reward: 100, hy: 'Դիմացիր 06:00', en: 'Survive 06:00', check: () => runTime >= 360 },
        { id: 'slay_boss', icon: '♚', reward: 80, hy: 'Հաղթիր Պահակ Արքային', en: 'Slay the Crowned Warden', check: () => bossesSlainRun >= 1 },
        { id: 'reach_lv10', icon: '▲', reward: 40, hy: 'Հասիր մակարդակ 10', en: 'Reach Level 10', check: () => player && player.level >= 10 },
        { id: 'reach_lv20', icon: '★', reward: 90, hy: 'Հասիր մակարդակ 20', en: 'Reach Level 20', check: () => player && player.level >= 20 },
        { id: 'first_evo', icon: '⚡', reward: 75, hy: 'Ստացիր առաջին էվոլյուցիան', en: 'Unlock 1st Evolution (Runesmith)', check: () => Object.keys(evolutions).length >= 1 },
        { id: 'first_fusion', icon: '❂', reward: 150, hy: 'Ստացիր երկու զենքի միաձուլում', en: 'Unlock a Dual Fusion', check: () => Object.keys(fusions).length >= 1 },
        { id: 'reach_graveyard', icon: '❅', reward: 50, hy: 'Հասիր Սառցե Գերեզմանոց (3:20)', en: 'Enter Frost Graveyard (3:20)', check: () => biomeIdx >= 1 },
        { id: 'reach_citadel', icon: '🔥', reward: 90, hy: 'Հասիր Խավարի Միջնաբերդ (6:40)', en: 'Enter Citadel of Dusk (6:40)', check: () => biomeIdx >= 2 },
        { id: 'gold_120', icon: '●', reward: 50, hy: 'Հավաքիր 120 ոսկի մեկ խաղում', en: 'Collect 120 Gold in a run', check: () => runGold >= 120 },
        { id: 'win_run', icon: '🏆', reward: 250, hy: 'Հաղթիր Գիշերային Կայսրին (10:00)', en: 'Defeat Dread Sovereign (10:00)', check: () => victoryTriggered },
    ];

    // Retention runtime state
    let fusions = {};
    let banishedIds = new Set();
    let rerollsLeft = 2;
    let banishesLeft = 2;
    let banishMode = false;
    let currentChoices = [];
    let biomeIdx = 0;
    let campaignChapter = 1;
    window.NWCampaign = { selectChapter: (chapter) => { campaignChapter = Math.max(1, Math.min(4, Number(chapter) || 1)); } };
    let endlessMode = false;
    let finalBossSpawned = false;
    let victoryTriggered = false;
    let victoryDelay = 0;
    let bossesSlainRun = 0;
    let vortexTimer = 0;
    let achCheckTimer = 0;
    let finalBossAtkTimer = 5.5;
    let toastQueue = [];
    let toastActive = false;

    // UI nodes
    let heroPickerEl = null;
    let achModalEl = null;
    let achBtnEl = null;
    let victoryModalEl = null;
    let levelActionBarEl = null;
    let toastEl = null;

    function getHero() {
        return HEROES.find(h => h.id === saveData.selectedHero) || HEROES[0];
    }

    function isHeroUnlocked(hero) {
        return hero.cost === 0 || saveData.unlockedHeroes.includes(hero.id);
    }

    function unlockHeroIfEligible(heroId) {
        if (!saveData.unlockedHeroes.includes(heroId)) {
            saveData.unlockedHeroes.push(heroId);
            persistSave();
            renderHeroPicker();
        }
    }

    function applyBiome(idx, announce) {
        biomeIdx = idx;
        const b = BIOMES[idx] || BIOMES[0];
        CONFIG.COLORS.obsidian = b.obsidian;
        CONFIG.COLORS.slateA = b.slateA;
        CONFIG.COLORS.slateB = b.slateB;
        if (Array.isArray(ambientMotes)) {
            ambientMotes.forEach((m, i) => {
                m.color = i % 3 === 0 ? b.moteB : b.moteA;
            });
        }
        if (announce) showBanner(t(b.key), 2500);
    }

    function playAchChime() {
        AudioEngine.playTone(587.33, 587.33, 0.16, 'triangle', 0.06, 0);
        AudioEngine.playTone(880, 880, 0.28, 'triangle', 0.07, 0.08);
    }

    function pushToast(title, sub) {
        toastQueue.push({ title, sub });
        drainToast();
    }

    function drainToast() {
        if (toastActive || toastQueue.length === 0 || !toastEl) return;
        toastActive = true;
        const item = toastQueue.shift();
        toastEl.innerHTML = `<div class="text-[10px] font-extrabold tracking-wide text-[#f5b942] uppercase">${item.title}</div><div class="text-xs font-bold text-white mt-0.5">${item.sub}</div>`;
        toastEl.style.opacity = '1';
        toastEl.style.transform = 'translate(-50%, 0)';
        setTimeout(() => {
            toastEl.style.opacity = '0';
            toastEl.style.transform = 'translate(-50%, -18px)';
            setTimeout(() => {
                toastActive = false;
                drainToast();
            }, 260);
        }, 2800);
    }

    function checkAchievements() {
        let changed = false;
        for (const a of ACHIEVEMENTS) {
            if (saveData.achievements[a.id]) continue;
            if (a.check()) {
                saveData.achievements[a.id] = true;
                saveData.gold += a.reward;
                changed = true;
                if (a.id === 'survive_3m') unlockHeroIfEligible('frost');
                if (a.id === 'first_evo') unlockHeroIfEligible('storm');
                playAchChime();
                pushToast(t('achUnlocked'), `${a.icon} ${a[saveData.lang]} (+${a.reward} ●)`);
                if (achBtnEl) updateAchButton();
                const mg = document.getElementById('menuGold');
                if (mg) mg.textContent = saveData.gold;
            }
        }
        if (changed) persistSave();
    }

    function updateAchButton() {
        if (!achBtnEl) return;
        const done = ACHIEVEMENTS.filter(a => saveData.achievements[a.id]).length;
        achBtnEl.innerHTML = `🏆 ${t('achievements')} <span class="text-[#f5b942]">(${done}/${ACHIEVEMENTS.length})</span>`;
    }

    function renderAchModal() {
        if (!achModalEl) return;
        const title = achModalEl.querySelector('[data-role="title"]');
        const list = achModalEl.querySelector('[data-role="list"]');
        const closeBtn = achModalEl.querySelector('[data-role="close"]');
        const done = ACHIEVEMENTS.filter(a => saveData.achievements[a.id]).length;
        title.textContent = `🏆 ${t('achievements')} (${done}/${ACHIEVEMENTS.length})`;
        closeBtn.textContent = t('close');
        list.innerHTML = '';
        ACHIEVEMENTS.forEach(a => {
            const ok = !!saveData.achievements[a.id];
            const row = document.createElement('div');
            row.className = `flex items-center justify-between gap-2 px-3 py-2 rounded-lg border ${ok ? 'bg-[#f5b942]/12 border-[#f5b942]/45' : 'bg-black/35 border-white/10 opacity-65'}`;
            row.innerHTML = `
              <div class="flex items-center gap-2 min-w-0">
                <span class="w-7 h-7 shrink-0 rounded-md flex items-center justify-center text-sm ${ok ? 'bg-[#f5b942]/25 text-[#f5b942]' : 'bg-white/5 text-gray-400'}">${a.icon}</span>
                <span class="text-xs font-semibold ${ok ? 'text-white' : 'text-gray-300'} truncate">${a[saveData.lang]}</span>
              </div>
              <span class="shrink-0 text-[11px] font-extrabold ${ok ? 'text-[#3ce3d0]' : 'text-[#f5b942]'}">${ok ? '✓' : `+${a.reward} ●`}</span>`;
            list.appendChild(row);
        });
    }

    // Bridge for the main menu (menu.js): the hero used in a run is saveData.selectedHero
    window.NWHeroes = {
        selected: () => getHero().id,
        info(id) {
            const h = HEROES.find(x => x.id === id);
            return h ? { unlocked: isHeroUnlocked(h), cost: h.cost } : null;
        },
        // Adds gold to the real, spendable balance
        addGold(amount) {
            saveData.gold += amount;
            persistSave();
            const mg = document.getElementById('menuGold');
            if (mg) mg.textContent = saveData.gold;
        },
        // Selects an unlocked hero, or buys a locked one if there is enough gold
        select(id) {
            const h = HEROES.find(x => x.id === id);
            if (!h) return false;
            if (!isHeroUnlocked(h)) {
                if (saveData.gold < h.cost) return false;
                saveData.gold -= h.cost;
                saveData.unlockedHeroes.push(h.id);
                const mg = document.getElementById('menuGold');
                if (mg) mg.textContent = saveData.gold;
            }
            saveData.selectedHero = h.id;
            persistSave();
            renderHeroPicker();
            return true;
        }
    };

    function renderHeroPicker() {
        if (!heroPickerEl) return;
        heroPickerEl.innerHTML = '';
        HEROES.forEach(h => {
            const unlocked = isHeroUnlocked(h);
            const selected = unlocked && saveData.selectedHero === h.id;
            const card = document.createElement('button');
            card.type = 'button';
            card.className = `flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl border text-center transition ${selected ? 'bg-white/15 border-[#f5b942] scale-[1.03]' : unlocked ? 'bg-black/35 border-white/15 hover:border-white/40' : 'bg-black/45 border-white/10 opacity-80'}`;
            card.style.cssText = 'min-width:0;flex:1 1 0;';
            if (selected) card.style.boxShadow = `0 0 12px ${h.color}55`;
            const badge = unlocked
                ? `<span class="text-[9px] font-bold" style="color:${h.color}">${h.perk[saveData.lang]}</span>`
                : `<span class="text-[9px] font-bold text-[#f5b942]">🔒 ${h.cost}●${h.achReq ? ` / ${h.achReq === 'survive_3m' ? t('unlockBySurvive') : t('unlockByEvo')}` : ''}</span>`;
            card.innerHTML = `
              <span class="text-base leading-none" style="color:${h.color}">${h.icon}</span>
              <span class="text-[10px] font-extrabold text-white truncate w-full">${h.name[saveData.lang]}</span>
              ${badge}`;
            card.onclick = () => {
                AudioEngine.unlock();
                if (unlocked) {
                    saveData.selectedHero = h.id;
                    persistSave();
                    AudioEngine.playGem();
                    renderHeroPicker();
                } else if (saveData.gold >= h.cost) {
                    saveData.gold -= h.cost;
                    unlockHeroIfEligible(h.id);
                    saveData.selectedHero = h.id;
                    persistSave();
                    AudioEngine.playCoin();
                    const mg = document.getElementById('menuGold');
                    if (mg) mg.textContent = saveData.gold;
                    renderHeroPicker();
                } else {
                    AudioEngine.playHurt();
                }
            };
            heroPickerEl.appendChild(card);
        });
    }

    function injectUI() {
        // Toast notification
        if (!toastEl) {
            toastEl = document.createElement('div');
            toastEl.style.cssText = 'position:fixed;top:max(0.85rem,env(safe-area-inset-top));left:50%;transform:translate(-50%,-18px);opacity:0;pointer-events:none;z-index:60;background:rgba(12,15,25,0.94);border:1px solid rgba(245,185,66,0.7);border-radius:12px;padding:0.45rem 0.9rem;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,0.55);transition:opacity 0.25s ease,transform 0.25s ease;max-width:90vw;';
            document.body.appendChild(toastEl);
        }

        // Hero Picker & Achievements Button inside menuScreen
        const playBtn = document.getElementById('btnPlay');
        const shopBtn = document.getElementById('btnOpenShop');
        if (playBtn && !heroPickerEl) {
            heroPickerEl = document.createElement('div');
            heroPickerEl.id = 'heroPicker';
            heroPickerEl.className = 'flex items-stretch justify-center gap-1.5 w-full max-w-md mx-auto my-2.5';
            const anchor = playBtn.parentElement && playBtn.parentElement.id !== 'menuScreen' ? playBtn.parentElement : playBtn;
            anchor.parentElement.insertBefore(heroPickerEl, anchor);
            renderHeroPicker();
        }

        if (shopBtn && !achBtnEl) {
            achBtnEl = document.createElement('button');
            achBtnEl.type = 'button';
            achBtnEl.className = 'btn-ghost px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1';
            achBtnEl.onclick = () => {
                AudioEngine.unlock();
                renderAchModal();
                achModalEl.classList.remove('hidden');
            };
            shopBtn.parentElement.appendChild(achBtnEl);
            updateAchButton();
        }

        // Achievements Modal
        if (!achModalEl) {
            achModalEl = document.createElement('div');
            achModalEl.className = 'hidden fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/75 backdrop-blur-sm';
            achModalEl.innerHTML = `
              <div class="glass-panel rounded-2xl w-full max-w-md p-4 flex flex-col gap-3 max-h-[88vh]">
                <div class="flex items-center justify-between">
                  <h2 data-role="title" class="text-base sm:text-lg font-extrabold text-[#f5b942]"></h2>
                  <button type="button" data-role="closeX" class="text-gray-400 hover:text-white text-xl leading-none px-1">×</button>
                </div>
                <div data-role="list" class="flex flex-col gap-1.5 overflow-y-auto pr-1" style="max-height:58vh;"></div>
                <button type="button" data-role="close" class="btn-ghost w-full py-2 rounded-xl text-sm font-bold"></button>
              </div>`;
            const closeAch = () => achModalEl.classList.add('hidden');
            achModalEl.querySelector('[data-role="close"]').onclick = closeAch;
            achModalEl.querySelector('[data-role="closeX"]').onclick = closeAch;
            document.body.appendChild(achModalEl);
        }

        // Victory Modal
        if (!victoryModalEl) {
            victoryModalEl = document.createElement('div');
            victoryModalEl.className = 'hidden fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-sm';
            victoryModalEl.innerHTML = `
              <div class="glass-panel rounded-2xl w-full max-w-sm p-5 text-center border-2 border-[#f5b942]" style="box-shadow:0 0 36px rgba(245,185,66,0.35);">
                <div class="text-3xl mb-1">👑</div>
                <h2 data-role="title" class="text-2xl font-black tracking-wide text-[#f5b942]"></h2>
                <p data-role="sub" class="text-xs text-gray-200 mt-1 mb-4"></p>
                <div class="grid grid-cols-3 gap-2 mb-4">
                  <div class="bg-black/45 rounded-lg p-2"><div class="text-[10px] text-gray-400" data-role="lTime"></div><div class="font-extrabold text-sm text-white" data-role="vTime"></div></div>
                  <div class="bg-black/45 rounded-lg p-2"><div class="text-[10px] text-gray-400" data-role="lKills"></div><div class="font-extrabold text-sm text-white" data-role="vKills"></div></div>
                  <div class="bg-black/45 rounded-lg p-2"><div class="text-[10px] text-gray-400" data-role="lGold"></div><div class="font-extrabold text-sm text-[#f5b942]" data-role="vGold"></div></div>
                </div>
                <div class="flex flex-col gap-2">
                  <button type="button" data-role="endless" class="btn-gold w-full py-2.5 rounded-xl text-sm font-extrabold"></button>
                  <button type="button" data-role="menu" class="btn-ghost w-full py-2 rounded-xl text-sm font-bold"></button>
                </div>
              </div>`;
            victoryModalEl.querySelector('[data-role="endless"]').onclick = () => {
                endlessMode = true;
                victoryModalEl.classList.add('hidden');
                player.hp = Math.min(player.maxHp, player.hp + Math.round(player.maxHp * 0.4));
                player.invuln = 2.0;
                enemies = enemies.filter(e => distSq(e.x, e.y, player.x, player.y) > 230 * 230);
                enemyProjectiles = [];
                novas.push({ x: player.x, y: player.y, r: 12, maxR: 250, life: 0.5, maxLife: 0.5, evo: true });
                AudioEngine.playEvolution();
                showBanner(t('endlessTag'), 2200);
                gameState = 'playing';
                lastFrameTime = performance.now();
            };
            victoryModalEl.querySelector('[data-role="menu"]').onclick = () => {
                victoryModalEl.classList.add('hidden');
                document.getElementById('hud').classList.add('hidden');
                document.getElementById('menuScreen').classList.remove('hidden');
                bankRunProgress();
                runGold = 0;
                applyLanguage();
                gameState = 'menu';
            };
            document.body.appendChild(victoryModalEl);
        }

        // Reroll / Banish / Skip bar inside levelUpScreen
        const cards = document.getElementById('upgradeCards');
        if (cards && !levelActionBarEl) {
            levelActionBarEl = document.createElement('div');
            levelActionBarEl.className = 'flex items-center justify-center gap-2 mt-3 flex-wrap';
            levelActionBarEl.innerHTML = `
              <button type="button" data-act="reroll" class="btn-ghost px-3 py-1.5 rounded-lg text-xs font-bold"></button>
              <button type="button" data-act="banish" class="btn-ghost px-3 py-1.5 rounded-lg text-xs font-bold"></button>
              <button type="button" data-act="skip" class="btn-ghost px-3 py-1.5 rounded-lg text-xs font-bold"></button>`;
            cards.parentElement.appendChild(levelActionBarEl);

            levelActionBarEl.querySelector('[data-act="reroll"]').onclick = () => {
                if (gameState !== 'levelup' || rerollsLeft <= 0) return;
                rerollsLeft--;
                banishMode = false;
                AudioEngine.playDash();
                rollLevelUpCards();
            };
            levelActionBarEl.querySelector('[data-act="banish"]').onclick = () => {
                if (gameState !== 'levelup' || banishesLeft <= 0) return;
                banishMode = !banishMode;
                updateLevelActionBar();
            };
            levelActionBarEl.querySelector('[data-act="skip"]').onclick = () => {
                if (gameState !== 'levelup') return;
                banishMode = false;
                runGold += 20;
                player.hp = Math.min(player.maxHp, player.hp + Math.round(player.maxHp * 0.15));
                AudioEngine.playCoin();
                closeLevelUp();
            };
        }
    }

    function updateLevelActionBar() {
        if (!levelActionBarEl) return;
        const rBtn = levelActionBarEl.querySelector('[data-act="reroll"]');
        const bBtn = levelActionBarEl.querySelector('[data-act="banish"]');
        const sBtn = levelActionBarEl.querySelector('[data-act="skip"]');
        rBtn.textContent = `↻ ${t('reroll')} (${rerollsLeft})`;
        rBtn.disabled = rerollsLeft <= 0;
        rBtn.style.opacity = rerollsLeft > 0 ? '1' : '0.45';
        bBtn.textContent = banishMode ? `✕ ${t('banishActive')}` : `✕ ${t('banish')} (${banishesLeft})`;
        bBtn.disabled = banishesLeft <= 0;
        bBtn.style.opacity = banishesLeft > 0 ? '1' : '0.45';
        bBtn.style.borderColor = banishMode ? '#e84855' : '';
        bBtn.style.color = banishMode ? '#ff6b77' : '';
        sBtn.textContent = `» ${t('skip')} (+20●)`;
    }

    // Wrap stat getters with Hero bonuses
    const _origGetDamageMult = getDamageMult;
    getDamageMult = function () { return _origGetDamageMult() * getHero().dmgMult; };

    const _origGetCooldownMult = getCooldownMult;
    getCooldownMult = function () { return _origGetCooldownMult() * getHero().cdMult; };

    const _origGetMoveSpeed = getMoveSpeed;
    getMoveSpeed = function () { return _origGetMoveSpeed() * getHero().spdMult; };

    const _origGetPickupRadius = getPickupRadius;
    getPickupRadius = function () { return _origGetPickupRadius() * getHero().magnetMult; };

    // Wrap resetRun
    const _origResetRun = resetRun;
    resetRun = function () {
        fusions = {};
        banishedIds = new Set();
        rerollsLeft = 2;
        banishesLeft = 2;
        banishMode = false;
        currentChoices = [];
        endlessMode = false;
        finalBossSpawned = false;
        victoryTriggered = false;
        victoryDelay = 0;
        bossesSlainRun = 0;
        vortexTimer = 0;
        achCheckTimer = 0;
        finalBossAtkTimer = 5.5;
        applyBiome(Math.min(3, campaignChapter - 1), false);

        _origResetRun();

        const hero = getHero();
        player.maxHp = Math.max(40, player.maxHp + hero.hpBonus);
        player.hp = player.maxHp;
        player.regen += hero.regenBonus;
        upgrades = { [hero.startWeapon]: 1 };
        if (hero.startWeapon === 'nova') weaponTimers.nova = 0.45;
        if (hero.startWeapon === 'lightning') weaponTimers.lightning = 0.3;
        if (hero.startWeapon === 'firetrail') weaponTimers.firetrail = 0.1;
        dashMaxCooldown = CONFIG.DASH_COOLDOWN * hero.dashCdMult;
        updateWeaponsHUD();
        updateHUD();
        if (victoryModalEl) victoryModalEl.classList.add('hidden');
    };

    // Wrap updateWeaponsHUD to display dual fusion badges
    const _origUpdateWeaponsHUD = updateWeaponsHUD;
    updateWeaponsHUD = function () {
        _origUpdateWeaponsHUD();
        const strip = document.getElementById('hudWeapons');
        if (!strip) return;
        for (const [fId, active] of Object.entries(fusions)) {
            if (!active) continue;
            const def = FUSIONS[fId];
            if (!def) continue;
            const badge = document.createElement('div');
            badge.className = 'flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#2a1d0d]/90 border border-[#f5b942] text-[11px] font-extrabold';
            badge.innerHTML = `<span style="color:${def.color}">${def.icon}</span><span class="text-[#ffe08a]">★★</span>`;
            strip.appendChild(badge);
        }
    };

    // Wrap getAvailableEvolutions to keep all 5 evos active
    getAvailableEvolutions = function () {
        const out = [];
        for (const [evoId, evo] of Object.entries(EVOLUTIONS)) {
            if (!evolutions[evoId] && (upgrades[evo.weapon] || 0) >= CONFIG.MAX_UPGRADE_LVL && (upgrades[evo.reqPassive] || 0) >= 1) {
                out.push(evoId);
            }
        }
        return out;
    };

    function getAvailableFusions() {
        const out = [];
        for (const [fId, f] of Object.entries(FUSIONS)) {
            if (!fusions[fId] && f.weapons.every(w => (upgrades[w] || 0) >= CONFIG.MAX_UPGRADE_LVL)) {
                out.push(fId);
            }
        }
        return out;
    }

    function pickCandidatePool(excludeIds = new Set()) {
        const pool = Object.keys(UPGRADE_DEFS).filter(id =>
            (upgrades[id] || 0) < CONFIG.MAX_UPGRADE_LVL &&
            !banishedIds.has(id) &&
            !excludeIds.has(id)
        );
        for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        return pool;
    }

    function renderLevelUpChoices() {
        const container = document.getElementById('upgradeCards');
        container.innerHTML = '';
        levelUpHandlers = [];

        if (currentChoices.length === 0) {
            const card = document.createElement('button');
            card.className = 'upgrade-card rounded-xl p-4 text-left col-span-full flex items-center gap-4';
            card.innerHTML = `
              <div class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl bg-[#f5b942]/20 border border-[#f5b942]/60 text-[#f5b942]">●</div>
              <div>
                <div class="font-extrabold text-[#f5b942]">${t('goldBonusName')}</div>
                <div class="text-xs text-gray-300 mt-1">${t('goldBonusDesc')}</div>
              </div>`;
            levelUpHandlers.push(() => {
                runGold += 50;
                player.hp = Math.min(player.maxHp, player.hp + Math.round(player.maxHp * 0.3));
                closeLevelUp();
            });
            card.onclick = () => selectLevelUpChoice(0);
            container.appendChild(card);
            updateLevelActionBar();
            return;
        }

        currentChoices.forEach((ch, idx) => {
            const card = document.createElement('button');
            if (ch.kind === 'fusion') {
                const f = FUSIONS[ch.id];
                card.className = 'upgrade-card evo-card rounded-xl p-3.5 sm:p-4 text-left flex flex-col gap-2 border-2 border-[#f5b942]';
                card.style.boxShadow = '0 0 26px rgba(245, 185, 66, 0.45)';
                card.innerHTML = `
                  <div class="flex items-center justify-between w-full">
                    <div class="w-10 h-10 rounded-xl flex items-center justify-center text-xl border border-[#f5b942] bg-[#f5b942]/25" style="color:${f.color}">${f.icon}</div>
                    <div class="flex items-center gap-1">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#ff7b29] text-[#140a02]">${t('fusionTag')}</span>
                      <span class="hidden sm:inline-block px-1.5 py-0.5 rounded bg-black/50 text-[10px] font-bold text-gray-300">${idx + 1}</span>
                    </div>
                  </div>
                  <div class="font-extrabold text-sm sm:text-base text-[#ffe08a]">${f.name[saveData.lang]}</div>
                  <div class="text-xs text-gray-200 leading-relaxed">${f.desc[saveData.lang]}</div>`;
                levelUpHandlers.push(() => {
                    fusions[ch.id] = true;
                    banishMode = false;
                    AudioEngine.playEvolution();
                    addParticles(player.x, player.y, f.color, 26, 200);
                    updateWeaponsHUD();
                    checkAchievements();
                    closeLevelUp();
                });
            } else if (ch.kind === 'evo') {
                const evo = EVOLUTIONS[ch.id];
                card.className = 'upgrade-card evo-card rounded-xl p-3.5 sm:p-4 text-left flex flex-col gap-2 border-2 border-[#f5b942]';
                card.style.boxShadow = '0 0 22px rgba(245, 185, 66, 0.32)';
                card.innerHTML = `
                  <div class="flex items-center justify-between w-full">
                    <div class="w-10 h-10 rounded-xl flex items-center justify-center text-xl border border-[#f5b942] bg-[#f5b942]/25 text-[#f5b942]">${evo.icon}</div>
                    <div class="flex items-center gap-1">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#f5b942] text-[#141006]">${t('evoTag')}</span>
                      <span class="hidden sm:inline-block px-1.5 py-0.5 rounded bg-black/50 text-[10px] font-bold text-gray-300">${idx + 1}</span>
                    </div>
                  </div>
                  <div class="font-extrabold text-sm sm:text-base text-[#ffe08a]">${evo.name[saveData.lang]}</div>
                  <div class="text-xs text-gray-200 leading-relaxed">${evo.desc[saveData.lang]}</div>`;
                levelUpHandlers.push(() => {
                    evolutions[ch.id] = true;
                    banishMode = false;
                    AudioEngine.playEvolution();
                    addParticles(player.x, player.y, CONFIG.COLORS.gold, 22, 180);
                    updateWeaponsHUD();
                    checkAchievements();
                    closeLevelUp();
                });
            } else {
                const id = ch.id;
                const def = UPGRADE_DEFS[id];
                const curLvl = upgrades[id] || 0;
                const nextLvl = curLvl + 1;
                card.className = 'upgrade-card rounded-xl p-3.5 sm:p-4 text-left flex flex-col gap-2';
                card.innerHTML = `
                  <div class="flex items-center justify-between w-full">
                    <div class="w-10 h-10 rounded-xl flex items-center justify-center text-xl border" style="background:${def.color}22; border-color:${def.color}88; color:${def.color}">${def.icon}</div>
                    <div class="flex items-center gap-1">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${curLvl === 0 ? 'bg-[#3ce3d0]/20 text-[#3ce3d0]' : 'bg-white/10 text-[#f5b942]'}">
                        ${curLvl === 0 ? t('newTag') : `${t('lvTag')} ${nextLvl}`}
                      </span>
                      <span class="hidden sm:inline-block px-1.5 py-0.5 rounded bg-black/50 text-[10px] font-bold text-gray-300">${idx + 1}</span>
                    </div>
                  </div>
                  <div class="font-extrabold text-sm sm:text-base text-white">${def.name[saveData.lang]}</div>
                  <div class="text-xs text-gray-300 leading-relaxed">${def.desc[saveData.lang]}</div>`;
                levelUpHandlers.push(() => {
                    if (banishMode && banishesLeft > 0) {
                        banishedIds.add(id);
                        banishesLeft--;
                        banishMode = false;
                        AudioEngine.playBreak();
                        const used = new Set(currentChoices.filter(c => c.kind === 'upgrade').map(c => c.id));
                        const repl = pickCandidatePool(used);
                        if (repl.length > 0) currentChoices[idx] = { kind: 'upgrade', id: repl[0] };
                        else currentChoices.splice(idx, 1);
                        renderLevelUpChoices();
                        return;
                    }
                    upgrades[id] = nextLvl;
                    if (id === 'magnet') {
                        player.maxHp += 15;
                        player.hp += 15;
                        player.regen += 0.6;
                    }
                    updateWeaponsHUD();
                    closeLevelUp();
                });
            }
            card.onclick = () => selectLevelUpChoice(idx);
            container.appendChild(card);
        });
        updateLevelActionBar();
    }

    function rollLevelUpCards() {
        currentChoices = [];
        getAvailableFusions().slice(0, 1).forEach(fId => currentChoices.push({ kind: 'fusion', id: fId }));
        getAvailableEvolutions().slice(0, 2 - currentChoices.length).forEach(eId => currentChoices.push({ kind: 'evo', id: eId }));
        const pool = pickCandidatePool();
        while (currentChoices.length < 3 && pool.length > 0) {
            currentChoices.push({ kind: 'upgrade', id: pool.pop() });
        }
        renderLevelUpChoices();
    }

    triggerLevelUp = function () {
        gameState = 'levelup';
        banishMode = false;
        Input.clear();
        AudioEngine.playLevelUp();
        rollLevelUpCards();
        document.getElementById('levelUpScreen').classList.remove('hidden');
    };

    // Wrap damageEnemy to track boss kills & final boss defeat
    const _origDamageEnemy = damageEnemy;
    damageEnemy = function (e, rawDmg, kbX = 0, kbY = 0, color = '#fff', sourceId = null) {
        const wasAlive = e && e.hp > 0;
        _origDamageEnemy(e, rawDmg, kbX, kbY, color, sourceId);
        if (wasAlive && e.hp <= 0) {
            if (e.type === 'boss') bossesSlainRun++;
            if (e.isFinalBoss && !victoryTriggered && !endlessMode) {
                victoryDelay = 0.55;
                addParticles(e.x, e.y, '#f5b942', 45, 290);
                addParticles(e.x, e.y, '#ff2e63', 30, 240);
                AudioEngine.playEvolution();
            }
            if (sourceId === 'lightning' && fusions.stormBlizzard && e.hp > 0) {
                e.slowTimer = Math.max(e.slowTimer, 2.5);
                e.slowFactor = 0.42;
            }
        } else if (wasAlive && e.hp > 0 && sourceId === 'lightning' && fusions.stormBlizzard) {
            e.slowTimer = Math.max(e.slowTimer, 2.5);
            e.slowFactor = 0.42;
        }
    };

    // Wrap updateWeapons for evolved lightning, evolved firetrail, and dual fusions
    const _origUpdateWeapons = updateWeapons;
    updateWeapons = function (dt) {
        const cdMult = getCooldownMult();
        const hasTempest = !!evolutions.tempestArc && !!upgrades.lightning;
        const hasInferno = !!evolutions.infernoWake && !!upgrades.firetrail;
        const savedL = weaponTimers.lightning;
        const savedF = weaponTimers.firetrail;
        const prevNovas = novas.length;

        if (hasTempest) weaponTimers.lightning = 9999;
        if (hasInferno) weaponTimers.firetrail = 9999;

        _origUpdateWeapons(dt);

        // Stormblizzard fusion: nova triggers 4 frost-lightning arcs
        if (fusions.stormBlizzard && novas.length > prevNovas && enemies.length > 0) {
            const sorted = [...enemies]
                .filter(e => e.hp > 0)
                .sort((a, b) => distSq(a.x, a.y, player.x, player.y) - distSq(b.x, b.y, player.x, player.y));
            const targets = sorted.slice(0, 4);
            targets.forEach(tEn => {
                lightnings.push({ pts: [{ x: player.x, y: player.y }, { x: tEn.x, y: tEn.y }], life: 0.24, maxLife: 0.24 });
                tEn.slowTimer = 3.2;
                tEn.slowFactor = 0.35;
                damageEnemy(tEn, 62, 0, 0, '#9be7ff', 'lightning');
            });
            if (targets.length > 0) AudioEngine.playLightning();
        }

        // Tempest Arc (evolved lightning)
        if (hasTempest) {
            weaponTimers.lightning = savedL - dt;
            if (weaponTimers.lightning <= 0 && enemies.length > 0) {
                const cd = Math.max(0.75, 1.35 * cdMult);
                weaponMaxCd.lightning = cd;
                weaponTimers.lightning = cd;
                const jumps = 10;
                let cx = player.x, cy = player.y;
                const hit = new Set();
                const pts = [{ x: cx, y: cy }];
                const maxSq = 330 * 330;
                for (let j = 0; j < jumps; j++) {
                    let best = null, bestD2 = maxSq;
                    for (const e of enemies) {
                        if (e.hp <= 0 || hit.has(e)) continue;
                        const d2 = distSq(e.x, e.y, cx, cy);
                        if (d2 < bestD2) { bestD2 = d2; best = e; }
                    }
                    if (!best) break;
                    hit.add(best);
                    pts.push({ x: best.x, y: best.y });
                    addParticles(best.x, best.y, '#c7a4ff', 6, 110);
                    damageEnemy(best, 92, 0, 0, '#d0b4ff', 'lightning');
                    cx = best.x; cy = best.y;
                }
                if (pts.length > 1) {
                    lightnings.push({ pts, life: 0.25, maxLife: 0.25 });
                    AudioEngine.playLightning();
                }
            }
        }

        // Inferno Wake (evolved firetrail)
        if (hasInferno) {
            weaponTimers.firetrail = savedF - dt;
            if (weaponTimers.firetrail <= 0) {
                const cd = Math.max(0.14, 0.22 * Math.min(1, cdMult + 0.15));
                weaponMaxCd.firetrail = cd;
                weaponTimers.firetrail = cd;
                if (firePatches.length >= CONFIG.MAX_FIRE_PATCHES) firePatches.shift();
                firePatches.push({
                    x: player.x, y: player.y + 8,
                    r: 44, dmg: 88, life: 3.4, maxLife: 3.4, tick: 0
                });
            }
        }

        // Hellfire Vortex fusion: blades drop fire patches
        if (fusions.hellfireVortex && upgrades.blades) {
            vortexTimer -= dt;
            if (vortexTimer <= 0) {
                vortexTimer = 0.28;
                const radius = evolutions.goldenTempest ? 108 : 64 + upgrades.blades * 6;
                for (let i = 0; i < 2; i++) {
                    if (firePatches.length >= CONFIG.MAX_FIRE_PATCHES) firePatches.shift();
                    const a = bladeAngle + i * Math.PI;
                    firePatches.push({
                        x: player.x + Math.cos(a) * radius,
                        y: player.y + Math.sin(a) * radius,
                        r: 22, dmg: 34, life: 1.35, maxLife: 1.35, tick: 0
                    });
                }
            }
        }
    };

    // Wrap updateSpawning to spawn the 10-minute Dread Sovereign
    const _origUpdateSpawning = updateSpawning;
    updateSpawning = function (dt) {
        const chapterBossTime = Math.max(450, 600 - (campaignChapter - 1) * 45);
        if (!finalBossSpawned && !endlessMode && runTime >= chapterBossTime) {
            finalBossSpawned = true;
            const ang = Math.random() * Math.PI * 2;
            const dist = Math.hypot(viewW, viewH) * 0.45 + 60;
            enemies.push({
                type: 'boss', isFinalBoss: true,
                x: player.x + Math.cos(ang) * dist,
                y: player.y + Math.sin(ang) * dist,
                r: 44, hp: 3200 + (campaignChapter - 1) * 550, maxHp: 3200 + (campaignChapter - 1) * 550,
                speed: 78 + (campaignChapter - 1) * 3, dmg: 32 + (campaignChapter - 1) * 3, xp: 220,
                bossChapter: campaignChapter, v5AttackTimer: 2.8, v5Phase: 0, color: ['#ff2e63','#7bdff2','#f5b942','#b388ff'][campaignChapter - 1],
                hitFlash: 0, slowTimer: 0, slowFactor: 0.5, kbX: 0, kbY: 0,
                shootTimer: 99, phase: 0,
                bossState: 'chase', bossStateTimer: 0, bossSpecialCd: 3.5, bossPause: 0,
                bossNextAtk: 'ring', dashDirX: 1, dashDirY: 0
            });
            AudioEngine.playBossWarning();
            showBanner(t('finalBossWarn'), 3200);
            bossTimer = 999;
            return;
        }
        _origUpdateSpawning(dt);
    };

    function triggerVictory() {
        victoryTriggered = true;
        gameState = 'victory';
        Input.clear();
        saveData.victories++;
        runGold += 250;
        bankRunProgress();
        checkAchievements();
        AudioEngine.playEvolution();
        if (!victoryModalEl) return;
        victoryModalEl.querySelector('[data-role="title"]').textContent = t('victoryTitle');
        victoryModalEl.querySelector('[data-role="sub"]').textContent = t('victorySub');
        victoryModalEl.querySelector('[data-role="lTime"]').textContent = t('statTime');
        victoryModalEl.querySelector('[data-role="lKills"]').textContent = t('statKills');
        victoryModalEl.querySelector('[data-role="lGold"]').textContent = t('statGold');
        victoryModalEl.querySelector('[data-role="vTime"]').textContent = formatTime(runTime);
        victoryModalEl.querySelector('[data-role="vKills"]').textContent = kills;
        victoryModalEl.querySelector('[data-role="vGold"]').textContent = `+${runGold}`;
        victoryModalEl.querySelector('[data-role="endless"]').textContent = t('continueEndless');
        victoryModalEl.querySelector('[data-role="menu"]').textContent = t('mainMenu');
        victoryModalEl.classList.remove('hidden');
    }

    // Wrap update for biomes, final boss extras, victory delay, and achievements
    const _origUpdate = update;
    update = function (dt) {
        if (victoryDelay > 0) {
            victoryDelay -= dt;
            if (victoryDelay <= 0 && !victoryTriggered) {
                triggerVictory();
                return;
            }
        }

        const timeBiome = runTime >= 400 ? 2 : (runTime >= 200 ? 1 : 0);
        const targetBiome = Math.max(Math.min(3, campaignChapter - 1), timeBiome);
        if (targetBiome !== biomeIdx) applyBiome(targetBiome, true);

        const fBoss = enemies.find(e => e.isFinalBoss && e.hp > 0);
        if (fBoss) {
            // V5: chapter-specific boss patterns and escalating phases.
            const chapter = fBoss.bossChapter || campaignChapter;
            const hpRatio = fBoss.hp / Math.max(1, fBoss.maxHp);
            const phase = hpRatio <= 0.25 ? 2 : hpRatio <= 0.55 ? 1 : 0;
            if (phase !== fBoss.v5Phase) {
                fBoss.v5Phase = phase;
                showBanner(phase === 2 ? t('bossPhase3') : t('bossPhase2'), 1800);
                addParticles(fBoss.x, fBoss.y, fBoss.color, 24, 180);
            }
            fBoss.v5AttackTimer = (fBoss.v5AttackTimer || 2.8) - dt;
            if (fBoss.v5AttackTimer <= 0 && enemyProjectiles.length < CONFIG.MAX_ENEMY_PROJECTILES - 8) {
                fBoss.v5AttackTimer = Math.max(1.35, 3.25 - phase * 0.72 - (chapter - 1) * 0.18);
                const px = fBoss.x, py = fBoss.y;
                const targetAngle = Math.atan2(player.y - py, player.x - px);
                const speed = 175 + chapter * 12 + phase * 28;
                const addShot = (angle, velocity = speed, kind = 'boss') => enemyProjectiles.push({
                    x: px, y: py, vx: Math.cos(angle) * velocity, vy: Math.sin(angle) * velocity,
                    r: chapter === 4 ? 8 : 7, dmg: fBoss.dmg * 0.72, life: 3.8, kind
                });
                if (chapter === 1) {
                    // Sovereign: aimed triple volley.
                    [-0.22, 0, 0.22].forEach(offset => addShot(targetAngle + offset));
                } else if (chapter === 2) {
                    // Frost Wraith: two waves of slow, broad radial shards.
                    for (let i = 0; i < 9; i++) addShot((i / 9) * Math.PI * 2 + runTime * 0.35, speed * 0.78, 'ice');
                    addShot(targetAngle, speed * 1.12, 'ice');
                } else if (chapter === 3) {
                    // Dusk Marshal: crossing volleys, alternating orientation.
                    const base = targetAngle + (Math.floor(runTime * 0.5) % 2 ? Math.PI / 4 : 0);
                    for (let i = -2; i <= 2; i++) addShot(base + i * 0.16, speed * 1.08, 'fire');
                    for (let i = 0; i < 4; i++) addShot(base + Math.PI / 2 + i * Math.PI / 2, speed * 0.72, 'fire');
                } else {
                    // Everdark: dense rotating ring plus a focused pursuit bolt.
                    const count = phase === 2 ? 18 : 14;
                    for (let i = 0; i < count; i++) addShot((i / count) * Math.PI * 2 + runTime * (phase === 2 ? 1.15 : 0.72), speed * 0.9, 'void');
                    addShot(targetAngle, speed * 1.28, 'void');
                }
                AudioEngine.playNova();
            }
            // Summoned minions become more frequent in later boss phases.
            finalBossAtkTimer -= dt;
            if (finalBossAtkTimer <= 0) {
                finalBossAtkTimer = Math.max(3.2, 6.2 - phase * 1.1 - (chapter - 1) * 0.25);
                const count = chapter === 4 ? 5 : chapter >= 3 ? 4 : 3;
                for (let b = 0; b < count && enemies.length < CONFIG.MAX_ENEMIES; b++) {
                    const a = (b / count) * Math.PI * 2 + runTime;
                    const minionType = chapter >= 3 && b === 0 ? 'stalker' : 'bat';
                    enemies.push({
                        type: minionType, x: fBoss.x + Math.cos(a) * 58, y: fBoss.y + Math.sin(a) * 58,
                        r: minionType === 'bat' ? 11 : 14, hp: 65 + chapter * 12, maxHp: 65 + chapter * 12,
                        speed: 145 + chapter * 5, dmg: 12 + chapter, xp: 4, color: fBoss.color,
                        hitFlash: 0, slowTimer: 0, slowFactor: 0.5, kbX: 0, kbY: 0, shootTimer: 99, phase: a
                    });
                }
            }
        }

        _origUpdate(dt);

        const bName = document.getElementById('bossName');
        if (bName) {
            const activeFinal = enemies.find(e => e.isFinalBoss && e.hp > 0);
            const names = { 1: t('finalBossName'), 2: t('frostBossName'), 3: t('duskBossName'), 4: t('everdarkBossName') };
            bName.textContent = activeFinal ? (names[activeFinal.bossChapter || campaignChapter] || t('finalBossName')) : t('bossName');
        }

        achCheckTimer -= dt;
        if (achCheckTimer <= 0) {
            achCheckTimer = 0.6;
            checkAchievements();
        }
    };

    // Wrap render to add biome tint, hero color aura, and Dread Sovereign crown glow
    const _origRender = render;
    render = function () {
        _origRender();
        if (gameState === 'playing' || gameState === 'levelup' || gameState === 'paused' || gameState === 'victory') {
            const b = BIOMES[biomeIdx];
            if (b && b.tint) {
                ctx.fillStyle = b.tint;
                ctx.fillRect(0, 0, viewW, viewH);
            }
            // if (player) {
            //     const hero = getHero();
            //     const sx = viewW / 2 + (player.x - cam.x);
            //     const sy = viewH / 2 + (player.y - cam.y);
            //     ctx.save();
            //     ctx.strokeStyle = `${hero.color}88`;
            //     ctx.lineWidth = 2;
            //     ctx.beginPath();
            //     ctx.arc(sx, sy + 13, 18, 0, Math.PI * 2);
            //     ctx.stroke();
            //     ctx.restore();
            // }
            const fBoss = enemies.find(e => e.isFinalBoss && e.hp > 0);
            if (fBoss) {
                const bx = viewW / 2 + (fBoss.x - cam.x);
                const by = viewH / 2 + (fBoss.y - cam.y);
                ctx.save();
                ctx.strokeStyle = 'rgba(255, 46, 99, 0.65)';
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.arc(bx, by, fBoss.r + 12 + Math.sin(runTime * 6) * 3, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
            }
        }
    };

    // Wrap bankRunProgress
    const _origBank = bankRunProgress;
    bankRunProgress = function () {
        if (endlessMode && runTime > (saveData.bestEndlessTime || 0)) {
            saveData.bestEndlessTime = runTime;
        }
        _origBank();
        checkAchievements();
    };

    // Wrap applyLanguage
    const _origApplyLang = applyLanguage;
    applyLanguage = function () {
        _origApplyLang();
        renderHeroPicker();
        updateAchButton();
        if (achModalEl && !achModalEl.classList.contains('hidden')) renderAchModal();
        if (levelActionBarEl && gameState === 'levelup') updateLevelActionBar();
    };

    // R hotkey for Reroll inside Level-Up
    window.addEventListener('keydown', (e) => {
        if (gameState === 'levelup' && !e.repeat && e.code === 'KeyR' && rerollsLeft > 0) {
            rerollsLeft--;
            banishMode = false;
            AudioEngine.playDash();
            rollLevelUpCards();
        }
    });

    // Safe boot hook
    const _origOnload = window.onload;
    window.onload = () => {
        if (typeof _origOnload === 'function') _origOnload();
        injectUI();
        applyLanguage();
    };
})();
