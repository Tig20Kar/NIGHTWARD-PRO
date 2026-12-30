
const DEBUG_ENEMIES_PASSIVE = false; // true = թշնամիները ընդհանրապես չեն հարձակվում

const CONFIG = {
    STORAGE_KEY: 'nightward_save_v1',
    TILE_SIZE: 64,
    MAX_DT: 0.05,
    BOSS_INTERVAL: 90,
    WAVE_INTERVAL: 35,
    MAX_UPGRADE_LVL: 5,
    MAX_ENEMIES: 180,        // 80-ի փոխարեն
    MAX_PICKUPS: 220,        // ավելի շատ բյուրեղներ հորդայի համար
    MAX_PARTICLES: 200,
    MAX_DAMAGE_TEXTS: 65,
    MAX_FIRE_PATCHES: 40,
    MAX_PROJECTILES: 140,
    MAX_ENEMY_PROJECTILES: 95,
    MAX_PROPS: 16,
    DASH_COOLDOWN: 2.8,
    DASH_DURATION: 0.18,
    DASH_SPEED: 620,
    CRIT_CHANCE: 0.15,
    COLORS: {
        obsidian: '#0d0f17',
        slateA: '#171c2b',
        slateB: '#131724',
        gold: '#f5b942',
        crimson: '#e84855',
        teal: '#3ce3d0',
        frost: '#7bdff2',
        violet: '#b388ff',
        fire: '#ff7b29',
    }
};

const I18N = {
    hy: {
        gameTitle: 'ԳԻՇԵՐԱՅԻՆ ԱՆՑՈՒՄ',
        gameSubtitle: 'NIGHTWARD • 2D Action Roguelike',
        menuDesc: 'Գոյատևեք ստվերների հորդաների դեմ, հավաքեք հոգու բյուրեղներ, կառուցեք հզոր զենքերի համադրություն և հաղթեք Պահակ Արքային։',
        play: 'ՍԿՍԵԼ ԽԱՂԸ',
        shop: 'ԽԱՆՈՒԹ',
        back: 'ՎԵՐԱԴԱՌՆԱԼ',
        controlsHint: 'WASD / Սլաքներ • Space՝ Թռիչք • 1/2/3՝ Ընտրություն',
        bestTimeLabel: 'Լավագույն ժամանակ',
        lvlShort: 'ՄԿ',
        shopTitle: 'Մշտական Բարելավումներ',
        shopSub: 'Պահպանվում են բոլոր խաղերի միջև',
        levelUpBadge: 'ՆՈՐ ՄԱԿԱՐԴԱԿ',
        chooseUpgrade: 'Ընտրեք բարելավում',
        paused: 'ԴԱԴԱՐ',
        resume: 'ՇԱՐՈՒՆԱԿԵԼ',
        restart: 'ՍԿՍԵԼ ՆՈՐԻՑ',
        mainMenu: 'ԳԼԽԱՎՈՐ ՄԵՆՅՈՒ',
        gameOver: 'ԽԱՂՆ ԱՎԱՐՏՎԵՑ',
        gameOverSub: 'Ստվերները հաղթեցին, բայց ձեր ոսկին պահպանված է։',
        statTime: 'Ժամանակ',
        statBest: 'Լավագույնը',
        statKills: 'Սպանվածներ',
        statGold: 'Վաստակած ոսկի',
        reviveAd: 'ՎԵՐԱԿԵՆԴԱՆԱԼ (ԴԵՄՈ ԳՈՎԱԶԴ)',
        playAgain: 'ԿՐԿԻՆ ԽԱՂԱԼ',
        demoAdLabel: 'Դեմո Գովազդային Տեսահոլովակ',
        demoAdDesc: 'Պարգևը պատրաստ է՝ վերականգնել 50% HP և մաքրել մոտակա թշնամիներին։',
        bossName: 'ՊԱՀԱԿ ԱՐՔԱ',
        bossWarning: 'ՊԱՀԱԿ ԱՐՔԱՆ ՄՈՏԵՆՈՒՄ Է',
        waveSwarm: 'ՉՂՋԻԿՆԵՐԻ ՊՈՌԹԿՈՒՄ',
        waveRing: 'ՍՏՎԵՐՆԵՐԻ ՇՐՋԱՓԱԿՈՒՄ',
        magnetBurst: 'ԲՈԼՈՐ ԲՅՈՒՐԵՂՆԵՐԸ ՁԳՎԵՑԻՆ',
        overdriveBuff: 'ԱՐԱԳՈՒԹՅԱՆ ՊՈՌԹԿՈՒՄ (5վ)',
        rotateTitle: 'Պտտեք սարքը հորիզոնական դիրքի',
        rotateSub: 'Ավելի լավ խաղային փորձի համար օգտագործեք էկրանի հորիզոնական (Landscape) ռեժիմը։',
        maxed: 'ՄԱՔՍ',
        newTag: 'ՆՈՐ',
        lvTag: 'Մկ.',
        evoTag: 'ԷՎՈԼՅՈՒՑԻԱ',
        goldBonusName: 'Ոսկու Պարգև',
        goldBonusDesc: 'Բոլոր բարելավումները լի են։ Ստացեք +50 ոսկի և վերականգնեք 30% HP։',
        damageBreakdown: 'Զենքերի Վնաս',
        dashLabel: 'Թռիչք',
    },
    en: {
        gameTitle: 'NIGHTWARD',
        gameSubtitle: 'ԳԻՇԵՐԱՅԻՆ ԱՆՑՈՒՄ • 2D Action Roguelike',
        menuDesc: 'Survive endless shadow hordes, collect arcane XP gems, forge deadly weapon synergies, and slay the Crowned Warden.',
        play: 'PLAY',
        shop: 'SHOP',
        back: 'BACK',
        controlsHint: 'WASD / Arrows • Space: Dash • 1/2/3: Pick',
        bestTimeLabel: 'Best Time',
        lvlShort: 'LV',
        shopTitle: 'Permanent Upgrades',
        shopSub: 'Saved automatically across all runs',
        levelUpBadge: 'LEVEL UP',
        chooseUpgrade: 'Choose an Upgrade',
        paused: 'PAUSED',
        resume: 'RESUME',
        restart: 'RESTART',
        mainMenu: 'MAIN MENU',
        gameOver: 'RUN ENDED',
        gameOverSub: 'The shadows prevailed, but your gold is safe.',
        statTime: 'Time',
        statBest: 'Best Time',
        statKills: 'Kills',
        statGold: 'Gold Earned',
        reviveAd: 'REVIVE (DEMO AD)',
        playAgain: 'PLAY AGAIN',
        demoAdLabel: 'Demo Rewarded Ad',
        demoAdDesc: 'Reward ready: restore 50% HP and banish nearby foes.',
        bossName: 'CROWNED WARDEN',
        bossWarning: 'CROWNED WARDEN APPROACHES',
        waveSwarm: 'BAT SWARM INCOMING',
        waveRing: 'SHADOW RING',
        magnetBurst: 'MAGNET BURST!',
        overdriveBuff: 'OVERDRIVE! (5s)',
        rotateTitle: 'Rotate your device to landscape',
        rotateSub: 'For the best experience, please play in landscape orientation.',
        maxed: 'MAX',
        newTag: 'NEW',
        lvTag: 'Lv.',
        evoTag: 'EVOLUTION',
        goldBonusName: 'Gold Bounty',
        goldBonusDesc: 'All upgrades maxed! Gain +50 Gold and heal 30% HP.',
        damageBreakdown: 'Damage Breakdown',
        dashLabel: 'Dash',
    }
};

const UPGRADE_DEFS = {
    bolt: {
        type: 'weapon', color: '#3ce3d0', icon: '✦',
        name: { hy: 'Լուսային Նետեր', en: 'Bolt Volley' },
        desc: { hy: 'Ավտոմատ կրակում է մոտակա թշնամիներին։ +նետ, +վնաս, +թափանցում։', en: 'Auto-fires arcane bolts at nearest foes. Adds bolts, damage & pierce.' }
    },
    blades: {
        type: 'weapon', color: '#f5b942', icon: '⚔',
        name: { hy: 'Ռունային Սայրեր', en: 'Runic Blades' },
        desc: { hy: 'Պտտվող սայրեր՝ թշնամիներին հետ հրող։ +սայր, +արագություն։', en: 'Orbiting blades with knockback. Adds more blades and spin speed.' }
    },
    nova: {
        type: 'weapon', color: '#7bdff2', icon: '❄',
        name: { hy: 'Սառցե Ալիք', en: 'Frost Nova' },
        desc: { hy: 'Պարբերական սառցե պայթյուն՝ դանդաղեցնում և վնասում է թշնամիներին։', en: 'Expanding icy shockwave that damages and slows nearby enemies.' }
    },
    lightning: {
        type: 'weapon', color: '#b388ff', icon: '⚡',
        name: { hy: 'Շղթայական Կայծակ', en: 'Chain Lightning' },
        desc: { hy: 'Կայծակը ցատկում է թշնամիների միջև՝ մեծ վնաս հասցնելով։', en: 'Jagged arcane arcs jumping between nearby enemies.' }
    },
    firetrail: {
        type: 'weapon', color: '#ff7b29', icon: '🔥',
        name: { hy: 'Կրակի Հետք', en: 'Fire Trail' },
        desc: { hy: 'Ձեր քայլերի հետևում այրվող կրակներ է թողնում։', en: 'Leaves burning embers behind you that deal continuous damage.' }
    },
    might: {
        type: 'passive', color: '#e84855', icon: '▲',
        name: { hy: 'Հզորություն', en: 'Might' },
        desc: { hy: '+18% բոլոր զենքերի վնաս։', en: '+18% damage for all weapons.' }
    },
    haste: {
        type: 'passive', color: '#7bdff2', icon: '⏱',
        name: { hy: 'Արագահարություն', en: 'Haste' },
        desc: { hy: '+14% հարձակման արագություն։', en: '+14% attack speed / faster cooldowns.' }
    },
    boots: {
        type: 'passive', color: '#f5b942', icon: '»',
        name: { hy: 'Արագ Կոշիկներ', en: 'Swift Boots' },
        desc: { hy: '+12% շարժման արագություն։', en: '+12% movement speed.' }
    },
    magnet: {
        type: 'passive', color: '#3ce3d0', icon: '◉',
        name: { hy: 'Արկան Մագնիս', en: 'Arcane Magnet' },
        desc: { hy: '+28% հավաքելու շառավիղ, +15 HP և թեթև վերականգնում։', en: '+28% pickup radius, +15 Max HP & slight regen.' }
    }
};

const EVOLUTIONS = {
    arcaneStorm: {
        weapon: 'bolt', reqPassive: 'haste', color: '#3ce3d0', icon: '✧',
        name: { hy: 'Արկան Փոթորիկ', en: 'Arcane Storm' },
        desc: { hy: 'Էվոլյուցիա՝ +2 նետ, շատ արագ կրակ և բարձր թափանցում։', en: 'Evolved Bolt Volley: +2 bolts, rapid fire & deep pierce.' }
    },
    goldenTempest: {
        weapon: 'blades', reqPassive: 'might', color: '#f5b942', icon: '✺',
        name: { hy: 'Ոսկե Մրրիկ', en: 'Golden Tempest' },
        desc: { hy: 'Էվոլյուցիա՝ 8 հզոր սայր, մեծ շառավիղ և արագ պտույտ։', en: 'Evolved Runic Blades: 8 massive blades with rapid spin.' }
    },
    permafrost: {
        weapon: 'nova', reqPassive: 'magnet', color: '#7bdff2', icon: '❅',
        name: { hy: 'Հավերժական Սառնամանիք', en: 'Permafrost' },
        desc: { hy: 'Էվոլյուցիա՝ հսկայական շառավիղ, ուժեղ սառեցում և կրկնակի վնաս։', en: 'Evolved Frost Nova: huge blast, 65% slow & heavy damage.' }
    }
};

const SHOP_DEFS = [
    { id: 'maxHp', icon: '♥', baseCost: 40, step: 45, maxLvl: 5, name: { hy: 'Առավելագույն HP', en: 'Max Health' }, desc: { hy: '+20 մեկնարկային HP', en: '+20 starting Max HP' } },
    { id: 'damage', icon: '⚔', baseCost: 50, step: 55, maxLvl: 5, name: { hy: 'Բազային Վնաս', en: 'Base Damage' }, desc: { hy: '+12% հիմնական վնաս', en: '+12% base damage' } },
    { id: 'goldBonus', icon: '●', baseCost: 45, step: 50, maxLvl: 5, name: { hy: 'Ոսկու Բոնուս', en: 'Gold Bonus' }, desc: { hy: '+20% հավաքած ոսկի', en: '+20% gold earned' } },
    { id: 'magnet', icon: '◉', baseCost: 35, step: 40, maxLvl: 5, name: { hy: 'Մագնիսի Շառավիղ', en: 'Magnet Radius' }, desc: { hy: '+20% բյուրեղների ձգում', en: '+20% pickup radius' } },
    { id: 'regen', icon: '✚', baseCost: 55, step: 60, maxLvl: 5, name: { hy: 'HP Վերականգնում', en: 'Health Regen' }, desc: { hy: '+0.5 HP/վրկ մշտական բուժում', en: '+0.5 HP/s passive regen' } },
    { id: 'moveSpeed', icon: '»', baseCost: 45, step: 50, maxLvl: 5, name: { hy: 'Շարժման Արագություն', en: 'Swiftness' }, desc: { hy: '+6% վազքի արագություն', en: '+6% base move speed' } },
];

function movePlayerWithMountains(p, dx, dy) {
    const r = p.radius || p.r || 15;
    if (window.NightwardMountains && typeof window.NightwardMountains.moveWithCollision === 'function') {
        window.NightwardMountains.moveWithCollision(p, dx, dy, r);
        return;
    }
    if (window.NightwardMountains && typeof window.NightwardMountains.resolveCircle === 'function') {
        const totalDist = Math.hypot(dx, dy);
        const steps = Math.max(1, Math.ceil(totalDist / Math.max(4, r * 0.45)));
        const stepX = dx / steps;
        const stepY = dy / steps;
        for (let i = 0; i < steps; i++) {
            p.x += stepX;
            p.y += stepY;
            window.NightwardMountains.resolveCircle(p, r);
        }
        return;
    }
    p.x += dx;
    p.y += dy;
}

function moveEnemySmart(e, desiredDx, desiredDy, dt) {
    const step = Math.hypot(desiredDx, desiredDy);
    if (step < 0.001) return;

    const oldX = e.x;
    const oldY = e.y;

    // 1. Տեղափոխում ենք բախման ստուգումով (պատերի/սարերի մեջ չմտնելու համար)
    if (window.NightwardMountains && typeof window.NightwardMountains.moveWithCollision === 'function') {
        window.NightwardMountains.moveWithCollision(e, desiredDx, desiredDy, e.r);
    } else {
        e.x += desiredDx;
        e.y += desiredDy;
        if (window.NightwardMountains && typeof window.NightwardMountains.resolveCircle === 'function') {
            window.NightwardMountains.resolveCircle(e, e.r);
        }
    }

    // 2. Ստուգում ենք՝ արդյոք թշնամին պատին է դիպել և կանգնել
    const moved = Math.hypot(e.x - oldX, e.y - oldY);
    if (moved < step * 0.25) {
        if (!e._avoidSide) e._avoidSide = Math.random() < 0.5 ? 1 : -1;
        e._avoidTimer = 0.65; // 0.65 վայրկյան շրջանցում է պատը

        // Կողային սահք՝ 90° անկյան տակ
        const nx = -desiredDy / step * e._avoidSide;
        const ny = desiredDx / step * e._avoidSide;
        const slideX = nx * step * 0.9;
        const slideY = ny * step * 0.9;

        if (window.NightwardMountains && typeof window.NightwardMountains.moveWithCollision === 'function') {
            window.NightwardMountains.moveWithCollision(e, slideX, slideY, e.r);
        } else {
            e.x += slideX;
            e.y += slideY;
            if (window.NightwardMountains && typeof window.NightwardMountains.resolveCircle === 'function') {
                window.NightwardMountains.resolveCircle(e, e.r);
            }
        }
    }
}


// =========================================================================
// 2. PERSISTENCE (localStorage)
// =========================================================================
const defaultSave = {
    lang: 'hy',
    selectedHero: 'hunter',
    gold: 0,
    bestTime: 0,
    meta: { maxHp: 0, damage: 0, goldBonus: 0, magnet: 0, regen: 0, moveSpeed: 0 },
    muted: false
};


function loadSave() {
    try {
        const raw = localStorage.getItem(CONFIG.STORAGE_KEY);
        if (!raw) return structuredClone(defaultSave);
        const parsed = JSON.parse(raw);
        return {
            ...structuredClone(defaultSave),
            ...parsed,
            meta: { ...defaultSave.meta, ...(parsed.meta || {}) }
        };
    } catch {
        return structuredClone(defaultSave);
    }
}

function persistSave() {
    try {
        localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(saveData));
    } catch { /* ignore storage quota errors */ }
}

const saveData = loadSave();

function t(key) {
    return (I18N[saveData.lang] && I18N[saveData.lang][key]) || I18N.hy[key] || key;
}

function lt(hy, en) {
    return saveData.lang === 'en' ? en : hy;
}


function distSq(ax, ay, bx, by) {
    const dx = ax - bx;
    const dy = ay - by;
    return dx * dx + dy * dy;
}

// =========================================================================
// 3. AUDIO ENGINE (Procedural Web Audio API)
// =========================================================================
const AudioEngine = {
    ctx: null,
    gemStreak: 0,
    gemStreakTime: 0,
    lastHitTime: 0,
    lastCritTime: 0,
    lastGemTime: 0,
    lastCoinTime: 0,

    unlock() {
        if (!this.ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (AC) this.ctx = new AC();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => { });
        }
    },

    playTone(freq, endFreq, duration, type = 'sine', vol = 0.08, delay = 0) {
        if (saveData.muted || !this.ctx || this.ctx.state !== 'running') return;
        const now = this.ctx.currentTime + delay;
        const attack = Math.min(0.006, duration * 0.25);
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(vol, now + attack);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.015);
    },

    playGem() {
        const now = performance.now();
        if (now - this.gemStreakTime < 450) this.gemStreak = Math.min(10, this.gemStreak + 1);
        else this.gemStreak = 0;
        this.gemStreakTime = now;
        if (now - this.lastGemTime < 35) return;
        this.lastGemTime = now;
        const base = 520 + this.gemStreak * 55;
        this.playTone(base, base * 1.25, 0.08, 'triangle', 0.06);
    },

    playCoin() {
        const now = performance.now();
        if (now - this.lastCoinTime < 45) return;
        this.lastCoinTime = now;
        this.playTone(880, 1320, 0.11, 'sine', 0.07);
    },

    playHit() {
        const now = performance.now();
        if (now - this.lastHitTime < 55) return;
        this.lastHitTime = now;
        this.playTone(180 + Math.random() * 60, 75, 0.05, 'triangle', 0.035);
    },

    playCrit() {
        const now = performance.now();
        if (now - this.lastCritTime < 70) return;
        this.lastCritTime = now;
        this.playTone(980, 1380, 0.06, 'triangle', 0.05);
    },

    playDash() {
        this.playTone(540, 150, 0.15, 'triangle', 0.08);
    },

    playBreak() {
        this.playTone(165, 58, 0.09, 'sawtooth', 0.06);
    },

    playMagnet() {
        this.playTone(300, 1080, 0.34, 'sine', 0.08);
    },

    playHurt() {
        this.playTone(140, 48, 0.18, 'sawtooth', 0.11);
    },

    playNova() {
        this.playTone(420, 120, 0.35, 'sine', 0.09);
        this.playTone(680, 220, 0.25, 'triangle', 0.05);
    },

    playLightning() {
        this.playTone(900, 180, 0.12, 'sawtooth', 0.045);
    },

    playLevelUp() {
        const notes = [440, 554.37, 659.25, 880];
        notes.forEach((n, i) => {
            this.playTone(n, n, 0.28, 'triangle', 0.07, i * 0.065);
        });
    },

    playEvolution() {
        const notes = [392, 493.88, 587.33, 783.99, 987.77];
        notes.forEach((n, i) => {
            this.playTone(n, n * 1.02, 0.36, 'triangle', 0.085, i * 0.06);
        });
    },

    playBossWarning() {
        this.playTone(110, 82, 0.65, 'sawtooth', 0.09, 0);
        this.playTone(104, 78, 0.7, 'sawtooth', 0.09, 0.4);
    }
};

// =========================================================================
// 4. INPUT HANDLER (Keyboard + Dynamic Floating Touch Joystick)
// =========================================================================
const Input = {
    keys: new Set(),
    joyActive: false,
    joyId: null,
    joyOriginX: 0,
    joyOriginY: 0,
    joyCurX: 0,
    joyCurY: 0,
    joyMaxRadius: 54,

    clear() {
        this.keys.clear();
        this.joyActive = false;
        this.joyId = null;
    },

    init(canvas) {
        window.addEventListener('keydown', (e) => {
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', ' '].includes(e.key) || e.code === 'Space') {
                e.preventDefault();
            }
            AudioEngine.unlock();
            this.keys.add(e.code);
            this.keys.add(e.key.toLowerCase());

            if (!e.repeat) {
                if (e.code === 'KeyP' || e.code === 'Escape' || e.key.toLowerCase() === 'p') {
                    if (gameState === 'playing') pauseGame();
                    else if (gameState === 'paused') resumeGame();
                } else if (gameState === 'playing' && (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight')) {
                    triggerDash();
                } else if (gameState === 'levelup') {
                    if (e.code === 'Digit1' || e.code === 'Numpad1') selectLevelUpChoice(0);
                    else if (e.code === 'Digit2' || e.code === 'Numpad2') selectLevelUpChoice(1);
                    else if (e.code === 'Digit3' || e.code === 'Numpad3') selectLevelUpChoice(2);
                }
            }
        }, { passive: false });

        window.addEventListener('keyup', (e) => {
            this.keys.delete(e.code);
            this.keys.delete(e.key.toLowerCase());
        });

        window.addEventListener('blur', () => {
            this.clear();
            if (gameState === 'playing') pauseGame();
        });

        canvas.addEventListener('touchstart', (e) => {
            AudioEngine.unlock();
            if (gameState !== 'playing' || portraitMq.matches || this.joyActive) return;
            const touch = e.changedTouches[0];
            this.joyActive = true;
            this.joyId = touch.identifier;
            this.joyOriginX = touch.clientX;
            this.joyOriginY = touch.clientY;
            this.joyCurX = touch.clientX;
            this.joyCurY = touch.clientY;
        }, { passive: true });

        canvas.addEventListener('touchmove', (e) => {
            if (!this.joyActive) return;
            for (const touch of e.changedTouches) {
                if (touch.identifier === this.joyId) {
                    this.joyCurX = touch.clientX;
                    this.joyCurY = touch.clientY;
                    break;
                }
            }
        }, { passive: true });

        const endTouch = (e) => {
            for (const touch of e.changedTouches) {
                if (touch.identifier === this.joyId) {
                    this.joyActive = false;
                    this.joyId = null;
                    break;
                }
            }
        };
        canvas.addEventListener('touchend', endTouch, { passive: true });
        canvas.addEventListener('touchcancel', endTouch, { passive: true });
    },

    getMoveVector() {
        let vx = 0, vy = 0;
        if (this.keys.has('KeyW') || this.keys.has('w') || this.keys.has('ArrowUp') || this.keys.has('arrowup')) vy -= 1;
        if (this.keys.has('KeyS') || this.keys.has('s') || this.keys.has('ArrowDown') || this.keys.has('arrowdown')) vy += 1;
        if (this.keys.has('KeyA') || this.keys.has('a') || this.keys.has('ArrowLeft') || this.keys.has('arrowleft')) vx -= 1;
        if (this.keys.has('KeyD') || this.keys.has('d') || this.keys.has('ArrowRight') || this.keys.has('arrowright')) vx += 1;

        if (vx !== 0 || vy !== 0) {
            const len = Math.hypot(vx, vy);
            return { x: vx / len, y: vy / len };
        }

        if (this.joyActive) {
            const dx = this.joyCurX - this.joyOriginX;
            const dy = this.joyCurY - this.joyOriginY;
            const dist = Math.hypot(dx, dy);
            if (dist > 6) {
                const clamped = Math.min(dist, this.joyMaxRadius) / this.joyMaxRadius;
                return { x: (dx / dist) * clamped, y: (dy / dist) * clamped };
            }
        }
        return { x: 0, y: 0 };
    }
};

// =========================================================================
// 5. GAME STATE & ENTITIES
// =========================================================================
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
let viewW = window.innerWidth;
let viewH = window.innerHeight;

let gameState = 'menu'; // menu | playing | levelup | paused | gameover | ad
let runTime = 0;
let kills = 0;
let runGold = 0;
let reviveUsed = false;
let bossTimer = CONFIG.BOSS_INTERVAL;
let waveTimer = CONFIG.WAVE_INTERVAL;
let waveAlternator = 0;
let spawnTimer = 0;
let propTimer = 4;
let screenShake = 0;
let hitstopTimer = 0;
let dustTimer = 0;
let overdriveTimer = 0;
let dashTimer = 0;
let dashCooldown = 0;
let dashMaxCooldown = CONFIG.DASH_COOLDOWN;
let dashDirX = 1;
let dashDirY = 0;
let dashGhostTimer = 0;
let bankedGold = 0;
let pendingLevelUps = 0;
let bannerTimer = null;
let cachedVig = null;
let cachedDangerVig = null;
let levelUpHandlers = [];
const portraitMq = window.matchMedia('(max-width: 767px) and (orientation: portrait)');
const isTouchDevice = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window || navigator.maxTouchPoints > 0;

const cam = { x: 0, y: 0 };

// =========================================================================
// ZONE SYSTEM (Safe Start • Swamp 2m • Forests Endless + Kill-based Bosses)
// =========================================================================
const ZONES = {
    swamp: { x: -2100, y: -120, r: 820, difficulty: 1.0 }, // Ձախ (Բալոտա - միջին)
    forest1: { x: -3400, y: -800, r: 950, difficulty: 1.55 }, // Անտառ 1 - բարդ
    forest2: { x: -450, y: 3100, r: 950, difficulty: 1.55 }  // Անտառ 2 - բարդ
};

const zoneSystem = {
    activeZone: null,        // null | 'swamp' | 'forest1' | 'forest2'
    lastCombatZone: null,
    swampStarted: false,
    swampSpawnStopped: false,
    swampTimer: 120,         // 2 րոպե
    swampPenaltyUsed: false, // +1.5 րոպե միայն մեկ անգամ
    swampCleared: false,
    swampVictorySpoken: false,
    isFleeing: false,
    forestKills: 0,
    nextBossKillTarget: 50,  // 50, 100, 150...
    bossWaveCount: 1,
    playerStartX: 0,
    playerStartY: 0,
    hasMovedFromSpawn: false
};

function getActiveMapId() {
    if (typeof window.getNightwardMap === 'function') {
        return window.getNightwardMap() || 'village';
    }
    try {
        return localStorage.getItem('nightward_selected_map') ||
            localStorage.getItem('nw_world_id') ||
            'village';
    } catch {
        return 'village';
    }
}

function isForestZone(zone) {
    return zone === 'forest1' || zone === 'forest2' || zone === 'cursed_forest';
}

function isCombatZone(zone) {
    return zone === 'swamp' || isForestZone(zone);
}


function resetZoneSystem() {
    const startX = player ? player.x : 0;
    const startY = player ? player.y : 0;
    zoneSystem.activeZone = getPlayerZone(startX, startY);
    zoneSystem.lastCombatZone = isCombatZone(zoneSystem.activeZone) ? zoneSystem.activeZone : null;
    zoneSystem.swampStarted = false;
    zoneSystem.swampSpawnStopped = false;
    zoneSystem.swampTimer = 120;
    zoneSystem.swampPenaltyUsed = false;
    zoneSystem.swampCleared = false;
    zoneSystem.swampVictorySpoken = false;
    zoneSystem.isFleeing = false;
    zoneSystem.forestKills = 0;
    zoneSystem.nextBossKillTarget = 50;
    zoneSystem.bossWaveCount = 1;
    zoneSystem.playerStartX = startX;
    zoneSystem.playerStartY = startY;
    zoneSystem.hasMovedFromSpawn = false;
}

function isPointInEllipse(px, py, z) {
    if (!z) return false;
    const rx = z.rx || z.r || 800;
    const ry = z.ry || z.r || 600;
    const ang = z.ang || 0;
    const dx = px - z.x;
    const dy = py - z.y;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    const lx = dx * cos + dy * sin;
    const ly = -dx * sin + dy * cos;
    return (lx * lx) / (rx * rx) + (ly * ly) / (ry * ry) <= 1;
}

function getPlayerZone(x, y) {

    if (getActiveMapId() === 'cursed_forest') {
        return 'cursed_forest';
    }
    const hasSwamp = !!window.NightwardSwampZone;
    const VZ = window.NightwardVillageZones;
    const hasForests = !!(VZ && (VZ.forest1 || VZ.forest2));



    // 1. Իրական Բալոտան (swamp_zone.js-ից)
    if (hasSwamp && isPointInEllipse(x, y, window.NightwardSwampZone)) {
        return 'swamp';
    }

    // 2. Իրական Անտառները (village_zones-ից՝ forest1, forest2)
    if (VZ) {
        if (VZ.forest1 && isPointInEllipse(x, y, VZ.forest1)) return 'forest1';
        if (VZ.forest2 && isPointInEllipse(x, y, VZ.forest2)) return 'forest2';
    }

    // Եթե իրական գոտիներն արդեն բեռնված են, հին պահեստային կոորդինատները չօգտագործել
    if (hasSwamp || hasForests) {
        return null;
    }

    // 3. Պահեստային տարբերակ (եթե ուրիշ քարտեզում ենք)
    for (const [key, z] of Object.entries(ZONES)) {
        if (Math.hypot(x - z.x, y - z.y) <= z.r) return key;
    }
    return null;
}


let player = null;
let enemies = [];
let projectiles = [];
let enemyProjectiles = [];
let pickups = [];
let props = [];
let urnDebris = [];
let particles = [];
let dashGhosts = [];
let damageTexts = [];
let novas = [];
let lightnings = [];
let firePatches = [];
let ambientMotes = [];

let upgrades = {};
let evolutions = {};
let damageStats = { bolt: 0, blades: 0, nova: 0, lightning: 0, firetrail: 0 };
const weaponTimers = { bolt: 0, nova: 0, lightning: 0, firetrail: 0 };
const weaponMaxCd = { bolt: 0.72, nova: 4.2, lightning: 2.8, firetrail: 0.34 };
const weaponCooldownEls = {};
let bladeAngle = 0;

// Reusable spatial hash grid for enemy separation
const SEP_CELL = 56;
const spatialGrid = new Map();
const usedGridKeys = [];

// Dynamic UI elements injected safely without editing index.html
let btnDashTouch = null;
let dashTouchCdEl = null;
let damageBreakdownWrap = null;

function ensureDynamicUI() {
    if (!btnDashTouch) {
        const hud = document.getElementById('hud');
        if (hud) {
            btnDashTouch = document.createElement('button');
            btnDashTouch.id = 'btnDashTouch';
            btnDashTouch.type = 'button';
            btnDashTouch.className = 'dash-btn pointer-events-auto relative overflow-hidden rounded-full flex items-center justify-center font-extrabold text-xs shadow-2xl';
            btnDashTouch.style.cssText = 'position:fixed;right:max(1.2rem,env(safe-area-inset-right));bottom:max(1.2rem,env(safe-area-inset-bottom));width:64px;height:64px;background:rgba(14,26,38,0.82);border:2px solid rgba(60,227,208,0.75);color:#3ce3d0;backdrop-filter:blur(6px);z-index:15;touch-action:none;';
            if (!isTouchDevice) btnDashTouch.classList.add('hidden');
            btnDashTouch.innerHTML = `<span style="position:relative;z-index:2;font-size:20px;line-height:1;">»</span><div class="dash-cd-overlay" style="position:absolute;inset:0;background:rgba(0,0,0,0.68);transform-origin:bottom;transform:scaleY(0);pointer-events:none;"></div>`;
            dashTouchCdEl = btnDashTouch.querySelector('.dash-cd-overlay');
            btnDashTouch.addEventListener('touchstart', (e) => {
                e.preventDefault();
                e.stopPropagation();
                AudioEngine.unlock();
                triggerDash();
            }, { passive: false });
            btnDashTouch.addEventListener('click', (e) => {
                e.stopPropagation();
                AudioEngine.unlock();
                triggerDash();
            });
            hud.appendChild(btnDashTouch);
        }
    }

    if (!damageBreakdownWrap) {
        const reviveBtn = document.getElementById('btnReviveAd');
        if (reviveBtn && reviveBtn.parentElement) {
            damageBreakdownWrap = document.createElement('div');
            damageBreakdownWrap.id = 'damageBreakdown';
            damageBreakdownWrap.className = 'hidden bg-black/40 border border-white/10 rounded-xl p-2.5 mb-3 text-left';
            reviveBtn.parentElement.insertBefore(damageBreakdownWrap, reviveBtn);
        }
    }
}

let bannerShownAt = 0;
function showBanner(text, duration = 2600) {
    const warn = document.getElementById('bossWarning');
    const warnText = document.getElementById('bossWarningText');
    // Many enemies can raise the same warning at once: don't restart (and reflow) every time.
    if (warnText.textContent === text && !warn.classList.contains('hidden') && performance.now() - bannerShownAt < 600) return;
    bannerShownAt = performance.now();
    warnText.textContent = text;
    warn.classList.remove('hidden', 'boss-banner-anim');
    void warn.offsetWidth;
    warn.classList.add('boss-banner-anim');
    if (bannerTimer) clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => {
        warn.classList.add('hidden');
        bannerTimer = null;
    }, duration);
}

function getActiveBiomeKind() {
    const a = (CONFIG.COLORS.slateA || '').toLowerCase();
    if (a === '#142336') return 'frost';
    if (a === '#27152c') return 'citadel';
    return 'courtyard';
}

function createAmbientMotes() {
    ambientMotes = [];
    const halfW = viewW * 0.55;
    const halfH = viewH * 0.55;
    for (let i = 0; i < 56; i++) {
        ambientMotes.push({
            x: cam.x + (Math.random() * 2 - 1) * halfW,
            y: cam.y + (Math.random() * 2 - 1) * halfH,
            r: 1.1 + Math.random() * 2.4,
            speed: 0.65 + Math.random() * 0.9,
            vx: (Math.random() - 0.5) * 16,
            vy: -10 - Math.random() * 14,
            a: 0.2 + Math.random() * 0.42,
            phase: Math.random() * Math.PI * 2,
            color: i % 3 === 0 ? CONFIG.COLORS.gold : CONFIG.COLORS.teal
        });
    }
}


function wrapMoteCoord(val, center, halfSpan) {
    const span = halfSpan * 2;
    if (span <= 0) return center;
    return center - halfSpan + ((((val - (center - halfSpan)) % span) + span) % span);
}

function updateAmbientMotes(dt) {
    const halfW = viewW * 0.55;
    const halfH = viewH * 0.55;
    const biome = getActiveBiomeKind();
    const tNow = gameState === 'menu' ? performance.now() * 0.001 : runTime;

    for (const m of ambientMotes) {
        const sp = m.speed || 1;
        if (biome === 'frost') {
            // Gentle diagonal falling snow & crystalline frost dust
            const sway = Math.sin(tNow * 1.4 + (m.phase || 0)) * 20;
            m.x += (m.vx * 0.65 + 14 + sway) * dt;
            m.y += (24 + m.r * 9) * sp * dt;
        } else if (biome === 'citadel') {
            // Faster rising turbulent ash & crimson-gold embers
            const curl = Math.sin(tNow * 3.1 + (m.phase || 0)) * 28;
            m.x += (m.vx * 0.5 + curl) * dt;
            m.y -= (34 + m.r * 10) * sp * dt;
        } else {
            // Calm drifting arcane fireflies in Cursed Courtyard
            const sway = Math.sin(tNow * 1.1 + (m.phase || 0)) * 12;
            m.x += (m.vx + sway) * dt;
            m.y += m.vy * sp * dt;
        }

        m.x = wrapMoteCoord(m.x, cam.x, halfW);
        m.y = wrapMoteCoord(m.y, cam.y, halfH);
    }
}


function resetRun() {
    const meta = saveData.meta;
    const baseHp = 100 + (meta.maxHp || 0) * 20;
    player = {
        x: 0, y: 0, r: 15,
        hp: baseHp, maxHp: baseHp,
        baseSpeed: 195,
        xp: 0, nextXp: 12, level: 1,
        facing: 1, tilt: 0, bob: 0, moving: false,
        invuln: 0, hurtFlash: 0,
        regen: (meta.regen || 0) * 0.5,
        lastAtkTime: -9,
        lastCastTime: -9
    };

    upgrades = { bolt: 1 };
    evolutions = {};
    damageStats = { bolt: 0, blades: 0, nova: 0, lightning: 0, firetrail: 0 };
    weaponTimers.bolt = 0;
    weaponTimers.nova = 1.5;
    weaponTimers.lightning = 2;
    weaponTimers.firetrail = 0.2;
    weaponMaxCd.bolt = 0.72;
    weaponMaxCd.nova = 4.2;
    weaponMaxCd.lightning = 2.8;
    weaponMaxCd.firetrail = 0.34;
    bladeAngle = 0;

    enemies = [];
    projectiles = [];
    enemyProjectiles = [];
    pickups = [];
    props = [];
    urnDebris = [];
    particles = [];
    dashGhosts = [];
    damageTexts = [];
    novas = [];
    lightnings = [];
    firePatches = [];

    runTime = 0;
    kills = 0;
    runGold = 0;
    bankedGold = 0;
    pendingLevelUps = 0;
    reviveUsed = false;
    bossTimer = CONFIG.BOSS_INTERVAL;
    waveTimer = CONFIG.WAVE_INTERVAL;
    waveAlternator = 0;
    spawnTimer = 0.2;
    propTimer = 3.5;
    screenShake = 0;
    hitstopTimer = 0;
    dustTimer = 0;
    overdriveTimer = 0;
    dashTimer = 0;
    dashCooldown = 0;
    dashMaxCooldown = CONFIG.DASH_COOLDOWN;
    dashGhostTimer = 0;
    levelUpHandlers = [];
    cam.x = 0;
    cam.y = 0;

    if (bannerTimer) {
        clearTimeout(bannerTimer);
        bannerTimer = null;
    }
    document.getElementById('bossWarning').classList.add('hidden');
    Input.clear();

    // Seed initial nearby urns for immediate exploration feedback
    for (let i = 0; i < 4; i++) spawnProp(true);

    updateWeaponsHUD();
    updateHUD();
    resetZoneSystem();
    if (typeof window.setNightwardVillageLit === 'function') {
        const heroKey = saveData.selectedHero || 'hunter';
        const done = !!(window.VillageCutscene && window.VillageCutscene.isDoneForHero(heroKey));
        window.setNightwardVillageLit(done, true);
    }
}

function getDamageMult() {
    const metaMult = 1 + (saveData.meta.damage || 0) * 0.12;
    const passMult = 1 + (upgrades.might || 0) * 0.18;
    return metaMult * passMult;
}

function getCooldownMult() {
    const base = Math.pow(0.86, upgrades.haste || 0);
    return overdriveTimer > 0 ? base * 0.65 : base;
}

function getMoveSpeed() {
    const metaMult = 1 + (saveData.meta.moveSpeed || 0) * 0.06;
    const passMult = 1 + (upgrades.boots || 0) * 0.12;
    const buffMult = overdriveTimer > 0 ? 1.2 : 1;
    return player.baseSpeed * metaMult * passMult * buffMult;
}

function getPickupRadius() {
    const base = 78;
    const metaMult = 1 + (saveData.meta.magnet || 0) * 0.2;
    const passMult = 1 + (upgrades.magnet || 0) * 0.28;
    return base * metaMult * passMult;
}

function triggerDash() {
    if (gameState !== 'playing' || !player || dashCooldown > 0) return;
    const mv = Input.getMoveVector();
    if (mv.x !== 0 || mv.y !== 0) {
        const len = Math.hypot(mv.x, mv.y) || 1;
        dashDirX = mv.x / len;
        dashDirY = mv.y / len;
    } else {
        dashDirX = player.facing || 1;
        dashDirY = 0;
    }
    dashTimer = CONFIG.DASH_DURATION;
    const heroMult = (window.getHeroDashCooldownMult ? window.getHeroDashCooldownMult() : (player.dashCooldownMult || 1));
    dashMaxCooldown = Math.max(1.2, CONFIG.DASH_COOLDOWN * heroMult * Math.pow(0.92, upgrades.haste || 0));
    dashCooldown = dashMaxCooldown;
    dashGhostTimer = 0;
    player.invuln = Math.max(player.invuln, CONFIG.DASH_DURATION + 0.08);
    if (dashDirX !== 0) player.facing = dashDirX > 0 ? 1 : -1;
    addParticles(player.x, player.y + 6, CONFIG.COLORS.teal, 10, 140);
    AudioEngine.playDash();
}


// =========================================================================
// 6. ENEMIES, WAVES, PROPS & SPAWNING
// =========================================================================
function spawnEnemy(type, customAngle = null, customDist = null, spawnZone = null) {
    const angle = customAngle !== null ? customAngle : Math.random() * Math.PI * 2;
    const dist = customDist !== null ? customDist : Math.hypot(viewW, viewH) * 0.52 + 45;
    const x = player.x + Math.cos(angle) * dist;
    const y = player.y + Math.sin(angle) * dist;
    const tScale = 1 + runTime / 140;

    const specs = {
        bat: { r: 11, hp: 16 * tScale, speed: 124, dmg: 8, xp: 3, color: '#a864fd' },
        stalker: { r: 14, hp: 32 * tScale, speed: 94, dmg: 12, xp: 5, color: '#e84855' },
        brute: { r: 21, hp: 92 * tScale, speed: 64, dmg: 20, xp: 12, color: '#b53a4a' },
        spitter: { r: 15, hp: 40 * tScale, speed: 78, dmg: 12, xp: 8, color: '#64dfdf' },
        boss: { r: 34, hp: 640 * tScale, speed: 76, dmg: 28, xp: 95, color: '#f5b942' }
    };

    const s = specs[type];
    enemies.push({
        type, x, y, r: s.r,
        hp: s.hp, maxHp: s.hp,
        speed: s.speed, dmg: s.dmg, xp: s.xp,
        color: s.color,
        spawnZone: spawnZone !== null ? spawnZone : zoneSystem.activeZone,
        hitFlash: 0, slowTimer: 0, slowFactor: 0.5,
        kbX: 0, kbY: 0,
        shootTimer: type === 'spitter' ? 2.2 : 99,
        phase: Math.random() * Math.PI * 2,
        bossState: 'chase',
        bossStateTimer: 0,
        bossSpecialCd: 4.0,
        bossPause: 0,
        bossNextAtk: 'ring',
        dashDirX: 1,
        dashDirY: 0
    });

    if (type === 'boss') {
        AudioEngine.playBossWarning();
        showBanner(t('bossWarning'), 3000);
    }
}

function spawnProp(close = false) {
    if (props.length >= CONFIG.MAX_PROPS) return;
    const angle = Math.random() * Math.PI * 2;
    const dist = close ? 190 + Math.random() * 200 : Math.hypot(viewW, viewH) * 0.48 + 110 + Math.random() * 140;
    props.push({
        x: player.x + Math.cos(angle) * dist,
        y: player.y + Math.sin(angle) * dist,
        r: 13,
        hp: 10,
        hitFlash: 0
    });
}


function triggerWaveEvent() {
    if (enemies.length >= CONFIG.MAX_ENEMIES - 4) return;
    const dist = Math.min(Math.max(viewW, viewH) * 0.52, 520) + 40;
    if (waveAlternator % 2 === 0) {
        // Bat swarm arc
        const baseAngle = Math.random() * Math.PI * 2;
        const count = Math.min(16, CONFIG.MAX_ENEMIES - enemies.length);
        for (let i = 0; i < count; i++) {
            const offset = (i - count / 2) * 0.08 + (Math.random() - 0.5) * 0.04;
            spawnEnemy('bat', baseAngle + offset, dist + Math.random() * 55);
        }
        showBanner(t('waveSwarm'), 2400);
    } else {
        // Stalker ring
        const count = Math.min(14, CONFIG.MAX_ENEMIES - enemies.length);
        for (let i = 0; i < count; i++) {
            spawnEnemy('stalker', (i / count) * Math.PI * 2, dist);
        }
        showBanner(t('waveRing'), 2400);
    }
    waveAlternator++;
    AudioEngine.playBossWarning();
}

function updateSpawning(dt) {
    // Եթե անվտանգ գոտում ենք, կամ Ճահճում ենք և սփաունը կանգնեցված է / Ճահիճը մաքրված է
    if (
        !isCombatZone(zoneSystem.activeZone) ||
        (zoneSystem.activeZone === 'swamp' && zoneSystem.swampStarted && !zoneSystem.swampCleared && zoneSystem.swampSpawnStopped) ||
        (zoneSystem.activeZone === 'swamp' && zoneSystem.swampCleared)
    ) {
        return;
    }




    // Մնացած հին լոգիկան.
    const inForest = zoneSystem.activeZone === 'forest1' || zoneSystem.activeZone === 'forest2';
    if (inForest) {
        if (zoneSystem.forestKills >= zoneSystem.nextBossKillTarget) {
            const activeBosses = enemies.reduce((n, e) => n + (e.type === 'boss' ? 1 : 0), 0);
            if (activeBosses < 2) {
                zoneSystem.nextBossKillTarget += 50;
                zoneSystem.bossWaveCount++;
                spawnEnemy('boss', null, null, zoneSystem.activeZone);
            }
        }
    } else {
        bossTimer -= dt;
        if (bossTimer <= 0) {
            const activeBosses = enemies.reduce((n, e) => n + (e.type === 'boss' ? 1 : 0), 0);
            if (activeBosses < 2) {
                bossTimer = CONFIG.BOSS_INTERVAL;
                spawnEnemy('boss');
            } else {
                bossTimer = 10;
            }
        }
    }


    waveTimer -= dt;
    if (waveTimer <= 0) {
        waveTimer = CONFIG.WAVE_INTERVAL;
        triggerWaveEvent();
    }

    propTimer -= dt;
    if (propTimer <= 0) {
        propTimer = 7.5;
        spawnProp(false);
    }

    spawnTimer -= dt;
    if (spawnTimer <= 0 && enemies.length < CONFIG.MAX_ENEMIES) {
        const rate = Math.max(0.24, 1.05 - runTime / 240);
        spawnTimer = rate;
        const swarmCount = runTime > 45 ? 3 : 2;
        const roll = Math.random();

        if (runTime > 60 && roll < 0.14) {
            spawnEnemy('brute');
        } else if (runTime > 30 && roll < 0.30) {
            spawnEnemy('spitter');
        } else if (roll < 0.58) {
            for (let i = 0; i < swarmCount; i++) spawnEnemy('bat');
        } else {
            spawnEnemy('stalker');
        }
    }
}



// =========================================================================
// 7. WEAPONS, COMBAT, SEPARATION & PARTICLES
// =========================================================================
function addParticles(x, y, color, count = 7, speed = 130) {
    if (particles.length + count > CONFIG.MAX_PARTICLES) {
        particles.splice(0, Math.min(particles.length, particles.length + count - CONFIG.MAX_PARTICLES));
    }
    for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = (0.35 + Math.random() * 0.75) * speed;
        const life = 0.25 + Math.random() * 0.25;
        particles.push({
            x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
            r: 2 + Math.random() * 3, color,
            life, maxLife: life
        });
    }
}

function addDamageText(x, y, val, color = '#fff', isCrit = false) {
    if (damageTexts.length >= CONFIG.MAX_DAMAGE_TEXTS) damageTexts.shift();
    const maxLife = isCrit ? 0.72 : 0.55;
    damageTexts.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y - 10,
        text: isCrit ? `${Math.round(val)}!` : Math.round(val).toString(),
        color,
        isCrit,
        life: maxLife,
        maxLife,
        vy: isCrit ? -62 : -42
    });
}

function addPickup(pk) {
    if ((pk.type === 'xp' || pk.type === 'coin') && pickups.length >= 90) {
        // Merge nearby matching pickup to keep ground crisp & fast
        const mergeR2 = pickups.length >= CONFIG.MAX_PICKUPS ? 1e12 : 48 * 48;
        for (let i = 0; i < pickups.length; i++) {
            const existing = pickups[i];
            if (existing.type === pk.type && !existing.magnetized && distSq(existing.x, existing.y, pk.x, pk.y) < mergeR2) {
                existing.val += pk.val;
                if (pk.type === 'xp') {
                    if (existing.val >= 15) {
                        existing.color = CONFIG.COLORS.gold;
                        existing.r = 8.5;
                    } else if (existing.val >= 8) {
                        existing.color = '#64dfdf';
                        existing.r = 7;
                    }
                }
                return;
            }
        }
    }
    pickups.push(pk);
}

function damageProp(pr, rawDmg) {
    if (pr.hp <= 0) return;
    pr.hp -= rawDmg;
    pr.hitFlash = 0.08;
    if (pr.hp <= 0) {
        addParticles(pr.x, pr.y, '#c9935b', 10, 140);
        addUrnDebris(pr.x, pr.y);
        AudioEngine.playBreak();
        const roll = Math.random();
        if (roll < 0.55) {
            addPickup({ type: 'coin', x: pr.x, y: pr.y, val: 6, r: 6 });
        } else if (roll < 0.80) {
            addPickup({ type: 'heart', x: pr.x, y: pr.y, val: 25, r: 7.5 });
        } else if (roll < 0.92) {
            addPickup({ type: 'magnet', x: pr.x, y: pr.y, val: 1, r: 8.5 });
        } else {
            addPickup({ type: 'overdrive', x: pr.x, y: pr.y, val: 5, r: 8.5 });
        }
    }
}

function damageEnemy(e, rawDmg, kbX = 0, kbY = 0, color = '#fff', sourceId = null) {
    if (e.hp <= 0) return;
    const isCrit = Math.random() < CONFIG.CRIT_CHANCE;
    const dmg = rawDmg * getDamageMult() * (isCrit ? 2 : 1);
    const actual = Math.min(dmg, e.hp);
    if (sourceId && damageStats[sourceId] !== undefined) {
        damageStats[sourceId] += actual;
    }
    e.hp -= dmg;
    e.hitFlash = 0.09;
    if (e.type !== 'boss') {
        e.kbX += kbX;
        e.kbY += kbY;
    } else {
        e.kbX += kbX * 0.1;
        e.kbY += kbY * 0.1;
    }
    addDamageText(e.x, e.y, dmg, isCrit ? CONFIG.COLORS.gold : color, isCrit);
    if (isCrit) AudioEngine.playCrit();
    else AudioEngine.playHit();

    if (e.hp <= 0) {
        kills++;
        if (e.spawnZone === 'forest1' || e.spawnZone === 'forest2') {
            zoneSystem.forestKills++;
        }
        addParticles(e.x, e.y, e.color, e.type === 'boss' ? 34 : 9, e.type === 'boss' ? 250 : 120);
        if (e.type === 'boss') {
            screenShake = 12;
            hitstopTimer = 0.048;
        }

        // Drop XP gem
        const gemColor = e.type === 'boss' ? CONFIG.COLORS.gold : (e.xp >= 8 ? '#64dfdf' : CONFIG.COLORS.teal);
        addPickup({ type: 'xp', x: e.x, y: e.y, val: e.xp, color: gemColor, r: e.type === 'boss' ? 9 : 6 });

        // Boss drops guaranteed Magnet Orb + Gold + Heart
        if (e.spawnZone !== 'swamp') {
            if (e.type === 'boss') {
                for (let i = 0; i < 6; i++) {
                    addPickup({ type: 'coin', x: e.x + (Math.random() - 0.5) * 44, y: e.y + (Math.random() - 0.5) * 44, val: 12, r: 6 });
                }
                addPickup({ type: 'heart', x: e.x - 10, y: e.y, val: 35, r: 8 });
                addPickup({ type: 'magnet', x: e.x + 12, y: e.y + 4, val: 1, r: 8.5 });
            } else {
                if (Math.random() < (e.type === 'brute' ? 0.42 : 0.18)) {
                    addPickup({ type: 'coin', x: e.x + 6, y: e.y - 4, val: e.type === 'brute' ? 5 : 2, r: 5.5 });
                }
                if (e.type === 'brute' && Math.random() < 0.18) {
                    addPickup({ type: 'heart', x: e.x - 6, y: e.y + 4, val: 25, r: 7.5 });
                }
            }
        }

    }
}

function separateEnemies() {
    for (let k = 0; k < usedGridKeys.length; k++) {
        spatialGrid.get(usedGridKeys[k]).length = 0;
    }
    usedGridKeys.length = 0;

    for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i];
        const cx = Math.floor(e.x / SEP_CELL);
        const cy = Math.floor(e.y / SEP_CELL);
        const key = cx * 100003 + cy;
        let bucket = spatialGrid.get(key);
        if (!bucket) {
            bucket = [];
            spatialGrid.set(key, bucket);
        }
        if (bucket.length === 0) usedGridKeys.push(key);
        bucket.push(i);
    }

    for (let i = 0; i < enemies.length; i++) {
        const a = enemies[i];
        const cx = Math.floor(a.x / SEP_CELL);
        const cy = Math.floor(a.y / SEP_CELL);
        for (let oy = -1; oy <= 1; oy++) {
            for (let ox = -1; ox <= 1; ox++) {
                const bucket = spatialGrid.get((cx + ox) * 100003 + (cy + oy));
                if (!bucket) continue;
                for (let bi = 0; bi < bucket.length; bi++) {
                    const j = bucket[bi];
                    if (j <= i) continue;
                    const b = enemies[j];
                    const dx = b.x - a.x;
                    const dy = b.y - a.y;
                    const minD = (a.r + b.r) * 0.9;
                    const d2 = dx * dx + dy * dy;
                    if (d2 < minD * minD) {
                        const d = Math.sqrt(d2);
                        const nx = d > 0.001 ? dx / d : (i % 2 === 0 ? 1 : -1);
                        const ny = d > 0.001 ? dy / d : 0;
                        const push = (minD - d) * 0.45;
                        const wa = a.type === 'boss' ? 0.1 : 1;
                        const wb = b.type === 'boss' ? 0.1 : 1;
                        a.x -= nx * push * wa;
                        a.y -= ny * push * wa;
                        b.x += nx * push * wb;
                        b.y += ny * push * wb;
                    }
                }
            }
        }
    }
}

function isEnemyVisible(e) {
    if (!e || e.hp <= 0 || !player) return false;
    // 1. Ստուգում ենք, որ թշնամին էկրանի տեսանելի սահմաններում է
    const inScreen = Math.abs(e.x - cam.x) < viewW / 2 - 15 &&
        Math.abs(e.y - cam.y) < viewH / 2 - 15;
    if (!inScreen) return false;

    // 2. Ստուգում ենք, որ թշնամին խաղացողի լույսի/տեսադաշտի շառավղում է (ոչ թե մթության մեջ)
    const visionRadius = 260;
    return distSq(e.x, e.y, player.x, player.y) <= visionRadius * visionRadius;
}


function updateWeapons(dt) {
    const cdMult = getCooldownMult();

    // 1. Bolt Volley / Arcane Storm
    if (upgrades.bolt) {
        const lvl = upgrades.bolt;
        const evo = !!evolutions.arcaneStorm;
        weaponTimers.bolt -= dt;
        if (weaponTimers.bolt <= 0 && enemies.length > 0) {
            const visibleEnemies = enemies.filter(isEnemyVisible);
            if (visibleEnemies.length > 0) {
                const cd = evo
                    ? Math.max(0.18, 0.34 * cdMult)
                    : Math.max(0.28, (0.78 - lvl * 0.06) * cdMult);
                weaponMaxCd.bolt = cd;
                weaponTimers.bolt = cd;
                const count = 1 + Math.floor((lvl + 1) / 2) + (evo ? 2 : 0);
                const sorted = visibleEnemies.sort((a, b) =>
                    distSq(a.x, a.y, player.x, player.y) - distSq(b.x, b.y, player.x, player.y)
                );
                let firedBolt = false;
                for (let i = 0; i < Math.min(count, sorted.length); i++) {
                    if (projectiles.length >= CONFIG.MAX_PROJECTILES) break;
                    const target = sorted[i];
                    const a = Math.atan2(target.y - player.y, target.x - player.x);
                    const spread = (i - (count - 1) / 2) * (evo ? 0.1 : 0.08);
                    projectiles.push({
                        x: player.x, y: player.y,
                        vx: Math.cos(a + spread) * (evo ? 520 : 440),
                        vy: Math.sin(a + spread) * (evo ? 520 : 440),
                        r: evo ? 6.5 : 5.5,
                        dmg: evo ? 42 : 18 + lvl * 5,
                        pierce: evo ? 4 : Math.floor(lvl / 2),
                        evo,
                        hitSet: new Set(),
                        life: 1.5
                    });
                    firedBolt = true;
                }
                if (firedBolt && player) {
                    player.lastAtkTime = runTime;
                }
            } else {
                weaponTimers.bolt = 0.08;
            }
        }
    }


    // 2. Orbiting Runic Blades / Golden Tempest
    if (upgrades.blades) {
        const lvl = upgrades.blades;
        const evo = !!evolutions.goldenTempest;
        const bladeCount = evo ? 8 : lvl + 1;
        const radius = evo ? 108 : 64 + lvl * 6;
        const hitR = evo ? 18 : 13;
        bladeAngle += (evo ? 5.6 : 2.8 + lvl * 0.4) * dt;
        for (let i = 0; i < bladeCount; i++) {
            const a = bladeAngle + (i * Math.PI * 2) / bladeCount;
            const bx = player.x + Math.cos(a) * radius;
            const by = player.y + Math.sin(a) * radius;
            for (const e of enemies) {
                if (e.hp <= 0) continue;
                const thresh = e.r + hitR;
                if (distSq(e.x, e.y, bx, by) < thresh * thresh) {
                    const key = 'b_' + i;
                    if (!e[key] || runTime > e[key]) {
                        e[key] = runTime + (evo ? 0.24 : 0.35);
                        const push = evo ? 210 : 160;
                        const distP = Math.max(1, Math.hypot(e.x - player.x, e.y - player.y));
                        const nx = (e.x - player.x) / distP;
                        const ny = (e.y - player.y) / distP;
                        damageEnemy(e, evo ? 56 : 14 + lvl * 6, nx * push, ny * push, CONFIG.COLORS.gold, 'blades');
                    }
                }
            }
            for (const pr of props) {
                if (pr.hp > 0 && distSq(pr.x, pr.y, bx, by) < (pr.r + hitR) * (pr.r + hitR)) {
                    damageProp(pr, 15);
                }
            }
        }
    }

    // 3. Frost Nova / Permafrost
    if (upgrades.nova) {
        const lvl = upgrades.nova;
        const evo = !!evolutions.permafrost;
        weaponTimers.nova -= dt;
        if (weaponTimers.nova <= 0) {
            const cd = evo
                ? Math.max(1.5, 2.3 * cdMult)
                : Math.max(1.8, (4.2 - lvl * 0.35) * cdMult);
            weaponMaxCd.nova = cd;
            weaponTimers.nova = cd;
            const maxR = evo ? 275 : 115 + lvl * 22;
            novas.push({ x: player.x, y: player.y, r: 12, maxR, life: 0.48, maxLife: 0.48, evo });
            if (evo) {
                novas.push({ x: player.x, y: player.y, r: 4, maxR: maxR * 0.72, life: 0.36, maxLife: 0.36, evo: true });
            }
            if (player) player.lastCastTime = runTime;
            AudioEngine.playNova();
            screenShake = Math.max(screenShake, evo ? 5 : 3);
            for (const e of enemies) {
                const thresh = maxR + e.r;
                if (distSq(e.x, e.y, player.x, player.y) <= thresh * thresh) {
                    const d = Math.max(1, Math.hypot(e.x - player.x, e.y - player.y));
                    e.slowTimer = evo ? 3.8 : 2.6;
                    e.slowFactor = evo ? 0.35 : 0.5;
                    damageEnemy(e, evo ? 95 : 22 + lvl * 9, (e.x - player.x) / d * 150, (e.y - player.y) / d * 150, CONFIG.COLORS.frost, 'nova');
                }
            }
            for (const pr of props) {
                if (pr.hp > 0 && distSq(pr.x, pr.y, player.x, player.y) <= (maxR + pr.r) * (maxR + pr.r)) {
                    damageProp(pr, 20);
                }
            }
        }
    }

    // 4. Chain Lightning
    if (upgrades.lightning) {
        const lvl = upgrades.lightning;
        weaponTimers.lightning -= dt;
        if (weaponTimers.lightning <= 0 && enemies.length > 0) {
            const cd = Math.max(1.1, (2.8 - lvl * 0.25) * cdMult);
            const jumps = 2 + lvl;
            let curX = player.x, curY = player.y;
            const hit = new Set();
            const pts = [{ x: curX, y: curY }];
            const maxJumpSq = 265 * 265;

            for (let j = 0; j < jumps; j++) {
                let best = null, bestD2 = maxJumpSq;
                for (const e of enemies) {
                    if (!isEnemyVisible(e) || hit.has(e)) continue;
                    const d2 = distSq(e.x, e.y, curX, curY);
                    if (d2 < bestD2) { bestD2 = d2; best = e; }
                }
                if (!best) break;
                hit.add(best);
                pts.push({ x: best.x, y: best.y });
                damageEnemy(best, 24 + lvl * 10, 0, 0, CONFIG.COLORS.violet, 'lightning');
                curX = best.x;
                curY = best.y;
            }
            if (pts.length > 1) {
                weaponMaxCd.lightning = cd;
                weaponTimers.lightning = cd;
                lightnings.push({ pts, life: 0.2, maxLife: 0.2 });
                if (player) player.lastCastTime = runTime;
                AudioEngine.playLightning();
            } else {
                weaponTimers.lightning = 0.08;
            }
        }
    }


    // 5. Fire Trail
    if (upgrades.firetrail) {
        const lvl = upgrades.firetrail;
        weaponTimers.firetrail -= dt;
        if (weaponTimers.firetrail <= 0) {
            const cd = Math.max(0.18, 0.34 - lvl * 0.025);
            weaponMaxCd.firetrail = cd;
            weaponTimers.firetrail = cd;
            if (firePatches.length >= CONFIG.MAX_FIRE_PATCHES) firePatches.shift();
            firePatches.push({
                x: player.x, y: player.y + 8,
                r: 18 + lvl * 3,
                dmg: 12 + lvl * 5,
                life: 2.2 + lvl * 0.3,
                maxLife: 2.2 + lvl * 0.3,
                tick: 0
            });
        }
    }
}


// =========================================================================
// 8. UPDATE LOOP
// =========================================================================
function update(dt) {
    runTime += dt;
    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 28);
    if (overdriveTimer > 0) overdriveTimer = Math.max(0, overdriveTimer - dt);
    if (dashCooldown > 0) dashCooldown = Math.max(0, dashCooldown - dt);

    // Player movement / Dash
    if (dashTimer > 0) {
        dashTimer -= dt;
        movePlayerWithMountains(player, dashDirX * CONFIG.DASH_SPEED * dt, dashDirY * CONFIG.DASH_SPEED * dt);
        player.moving = true;
        const targetTilt = dashDirX * 0.28;
        player.tilt = (player.tilt || 0) + (targetTilt - (player.tilt || 0)) * Math.min(1, dt * 18);
        dashGhostTimer -= dt;
        if (dashGhostTimer <= 0) {
            dashGhostTimer = 0.032;
            dashGhosts.push({
                x: player.x,
                y: player.y,
                facing: player.facing || 1,
                tilt: player.tilt || 0,
                bob: Math.sin(player.bob || 0) * 2.4,
                life: 0.24,
                maxLife: 0.24
            });
        }
    } else {
        const mv = Input.getMoveVector();
        const spd = getMoveSpeed();
        movePlayerWithMountains(player, mv.x * spd * dt, mv.y * spd * dt);
        player.moving = mv.x !== 0 || mv.y !== 0;
        if (mv.x !== 0) player.facing = mv.x > 0 ? 1 : -1;
        const targetTilt = mv.x * 0.16;
        player.tilt = (player.tilt || 0) + (targetTilt - (player.tilt || 0)) * Math.min(1, dt * 14);
    }

    if (player.moving) {
        player.bob += dt * 11;
        dustTimer -= dt;
        if (dustTimer <= 0 && dashTimer <= 0) {
            dustTimer = 0.16;
            particles.push({
                x: player.x + (Math.random() - 0.5) * 10,
                y: player.y + 14,
                vx: (Math.random() - 0.5) * 20,
                vy: -8 - Math.random() * 10,
                r: 2.2 + Math.random() * 2,
                color: 'rgba(180, 195, 220, 0.55)',
                life: 0.28, maxLife: 0.28
            });
        }
    }

    if (player.invuln > 0) player.invuln -= dt;
    if (player.hurtFlash > 0) player.hurtFlash -= dt;
    if (player.regen > 0 && player.hp < player.maxHp) {
        player.hp = Math.min(player.maxHp, player.hp + player.regen * dt);
    }

    // Smooth camera follow
    cam.x += (player.x - cam.x) * Math.min(1, dt * 8);
    cam.y += (player.y - cam.y) * Math.min(1, dt * 8);

    // Smooth village cutscene zoom (սահուն, իրատեսական մոտեցում/հեռացում)
    const zTarget = window._villageZoomTarget || 1;
    const zCurrent = window._villageZoomCurrent || 1;
    const zSpeed = zTarget < zCurrent ? 1.35 : 2.1; // Հետ գնալը ավելի դանդաղ ու ծանր, վերադարձը՝ սահուն
    window._villageZoomCurrent = zCurrent + (zTarget - zCurrent) * Math.min(1, dt * zSpeed);

    // Եթե կատսցենը գնում է՝ խաղացողը լրիվ կանգնած է իր տեղում, ոչինչ չի անում
    if (window.VillageCutscene && window.VillageCutscene.active && window.VillageCutscene.active()) {
        player.moving = false;
        player.tilt = 0;
        cam.x += (player.x - cam.x) * Math.min(1, dt * 3.5);
        cam.y += (player.y - cam.y) * Math.min(1, dt * 3.5);
        updateAmbientMotes(dt);
        return;
    }

    // Թարմացնում ենք խաղացողի ընթացիկ գոտին (null = անվտանգ տարածք)
    const currentZone = getPlayerZone(player.x, player.y);
    zoneSystem.activeZone = currentZone;

    if (isCombatZone(currentZone)) {
        if (currentZone !== zoneSystem.lastCombatZone) {
            spawnTimer = 0.6;
            waveTimer = CONFIG.WAVE_INTERVAL;
            bossTimer = CONFIG.BOSS_INTERVAL;
        }
        zoneSystem.lastCombatZone = currentZone;
    }

    // Գլխավոր հրապարակի ճշգրիտ սահմանները (village_4.js-ի սալաքարերով կենտրոնը)
    const vz = window.NightwardVillageZones && window.NightwardVillageZones.village;
    const inVillageSquare = !!vz && isPointInEllipse(player.x, player.y, {
        x: vz.x,
        y: vz.y,
        rx: 300,
        ry: 240
    });

    // Միանում է ՄԻԱՅՆ երբ Բալոտան հաղթահարված է և խաղացողը մտել է գլխավոր հրապարակ
    const heroKey = saveData.selectedHero || 'hunter';
    if (
        zoneSystem.swampCleared &&
        inVillageSquare &&
        window.VillageCutscene &&
        !window.VillageCutscene.isDoneForHero(heroKey)
    ) {
        Input.clear();
        player.moving = false;
        player.tilt = 0;

        window.VillageCutscene.play({
            heroKey,
            onStart: () => {
                Input.clear();
                player.moving = false;
                player.tilt = 0;
                if (typeof window.revealNightwardVillage === 'function') {
                    window.revealNightwardVillage(true);
                }
            },
            onZoomOut: () => {
                window._villageZoomTarget = 0.68; // Կամերան սահուն բարձրանում/հեռանում է
            },
            onSilence: () => {
                // Կարճ լռություն 3-րդ զանգից հետո
            },
            onZoomIn: () => {
                window._villageZoomTarget = 1; // Կամերան վերադառնում է սովորական դիրքին
            },
            onAttackStart: () => {
                for (let i = 0; i < 10; i++) {
                    const a = (i / 10) * Math.PI * 2;
                    spawnEnemy(i % 4 === 0 ? 'brute' : 'stalker', a, 460, 'village_cutscene');
                }
            }
        });
    }


    // === ՍՎԱՊ ԶՈՆԱՅԻ ՍՑԵՆԱՐ ===
    if (zoneSystem.swampStarted && !zoneSystem.swampCleared) {
        if (!zoneSystem.swampSpawnStopped) {
            if (currentZone === 'swamp') {
                zoneSystem.isFleeing = false;
                zoneSystem.swampTimer -= dt;
            } else if (!zoneSystem.swampPenaltyUsed) {
                // Փախուստի դեպքում՝ +1.5 րոպե մեկ անգամ
                zoneSystem.swampPenaltyUsed = true;
                zoneSystem.swampTimer += 90;
                zoneSystem.isFleeing = true;
                showBanner('ՎԵՐԱԴԱՐՁԻՐ ՃԱՀԻՃ (+1:30)', 2800);
            } else {
                // Եթե արդեն տուգանվել է, թայմերը շարունակում է հաշվել
                zoneSystem.swampTimer -= dt;
            }

            // Երբ ժամանակը լրանում է՝ կանգնեցնում ենք սփաունը, բայց թշնամիներին ՉԵՆՔ ջնջում
            if (zoneSystem.swampTimer <= 0) {
                zoneSystem.swampTimer = 0;
                zoneSystem.swampSpawnStopped = true;
                showBanner('ՍՊԱՆԻՐ ՄՆԱՑԱԾ ԹՇՆԱՄԻՆԵՐԻՆ', 3000);
            }
        } else {
            // Սպասում ենք մինչև Ճահճի բոլոր ողջ մնացած թշնամիները սպանվեն
            const aliveCount = enemies.filter(e => e.hp > 0 && e.spawnZone === 'swamp').length;
            if (aliveCount === 0) {
                zoneSystem.swampCleared = true;
                enemyProjectiles = [];
                showBanner('ՃԱՀԻՃԸ ՄԱՔՐՎԵՑ', 3200);
                AudioEngine.playLevelUp();

                if (!zoneSystem.swampVictorySpoken) {
                    zoneSystem.swampVictorySpoken = true;
                    if (window.NWAllies && typeof window.NWAllies.saySwampVictory === 'function') {
                        window.NWAllies.saySwampVictory();
                    }
                }
            }
        }
    } else if (currentZone === 'swamp' && !zoneSystem.swampCleared && !zoneSystem.swampStarted) {
        zoneSystem.swampStarted = true;
        zoneSystem.swampSpawnStopped = false;
        zoneSystem.swampTimer = 120; // 2 րոպե
        showBanner('ՃԱՀՃԻ ԿՌԻՎ՝ ԳՈՅԱՏԵՎԻՐ 2 ՐՈՊԵ', 2600);
    }


    updateSpawning(dt);
    updateWeapons(dt);

    // Projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        let remove = p.life <= 0;

        for (const e of enemies) {
            if (e.hp <= 0 || p.hitSet.has(e)) continue;
            const thresh = e.r + p.r;
            if (distSq(e.x, e.y, p.x, p.y) < thresh * thresh) {
                p.hitSet.add(e);
                const sp = Math.hypot(p.vx, p.vy) || 1;
                damageEnemy(e, p.dmg, (p.vx / sp) * 85, (p.vy / sp) * 85, p.evo ? CONFIG.COLORS.gold : CONFIG.COLORS.teal, 'bolt');
                addParticles(p.x, p.y, p.evo ? '#ffe08a' : CONFIG.COLORS.teal, 5, 145);
                if (p.pierce <= 0) { remove = true; break; }
                p.pierce--;
            }
        }
        if (!remove) {
            for (const pr of props) {
                if (pr.hp <= 0 || p.hitSet.has(pr)) continue;
                const thresh = pr.r + p.r;
                if (distSq(pr.x, pr.y, p.x, p.y) < thresh * thresh) {
                    p.hitSet.add(pr);
                    damageProp(pr, p.dmg);
                    if (p.pierce <= 0) { remove = true; break; }
                    p.pierce--;
                }
            }
        }
        if (remove) projectiles.splice(i, 1);
    }

    // Enemy Projectiles
    for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
        const p = enemyProjectiles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        const thresh = player.r + p.r;
        if (distSq(p.x, p.y, player.x, player.y) < thresh * thresh) {
            enemyProjectiles.splice(i, 1);
            hurtPlayer(p.dmg);
            if (gameState !== 'playing') return;
            continue;
        }
        if (p.life <= 0) enemyProjectiles.splice(i, 1);
    }

    // Fire Patches
    for (let i = firePatches.length - 1; i >= 0; i--) {
        const f = firePatches[i];
        f.life -= dt;
        f.tick -= dt;
        if (f.tick <= 0) {
            f.tick = 0.35;
            for (const e of enemies) {
                if (e.hp > 0) {
                    const thresh = e.r + f.r;
                    if (distSq(e.x, e.y, f.x, f.y) < thresh * thresh) {
                        damageEnemy(e, f.dmg * 0.6, 0, 0, CONFIG.COLORS.fire, 'firetrail');
                    }
                }
            }
            for (const pr of props) {
                if (pr.hp > 0 && distSq(pr.x, pr.y, f.x, f.y) < (pr.r + f.r) * (pr.r + f.r)) {
                    damageProp(pr, f.dmg * 0.6);
                }
            }
        }
        if (f.life <= 0) firePatches.splice(i, 1);
    }

    // Cleanup dead props & overly distant props
    for (let i = props.length - 1; i >= 0; i--) {
        const pr = props[i];
        if (pr.hitFlash > 0) pr.hitFlash -= dt;
        if (pr.hp <= 0 || distSq(pr.x, pr.y, player.x, player.y) > 1350 * 1350) {
            props.splice(i, 1);
        }
    }

    // Fade shattered urn debris
    for (let i = urnDebris.length - 1; i >= 0; i--) {
        const d = urnDebris[i];
        d.life -= dt;
        if (d.life <= 0 || distSq(d.x, d.y, player.x, player.y) > 1350 * 1350) {
            urnDebris.splice(i, 1);
        }
    }

    // Enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        if (e.hp <= 0) {
            enemies.splice(i, 1);
            continue;
        }
        if (e.hitFlash > 0) e.hitFlash -= dt;
        if (e.slowTimer > 0) e.slowTimer -= dt;
        e.phase += dt * 7;

        if (DEBUG_ENEMIES_PASSIVE) {
            e.kbX *= Math.pow(0.05, dt);
            e.kbY *= Math.pow(0.05, dt);
            continue;
        }

        const dx = player.x - e.x;
        const dy = player.y - e.y;
        const dist = Math.hypot(dx, dy) || 1;
        const slowMult = e.slowTimer > 0 ? e.slowFactor : 1;

        if (e.type === 'boss') {
            if (e.bossPause > 0) {
                e.bossPause -= dt;
            } else if (e.bossState === 'dash_windup') {
                e.bossStateTimer -= dt;
                if (e.bossStateTimer <= 0) {
                    e.bossState = 'dash';
                    e.bossStateTimer = 0.42;
                    AudioEngine.playDash();
                }
            } else if (e.bossState === 'dash') {
                e.bossStateTimer -= dt;
                moveEnemySmart(e, e.dashDirX * 375 * slowMult * dt, e.dashDirY * 375 * slowMult * dt, dt);
                if (Math.random() < 0.7) {
                    particles.push({
                        x: e.x + (Math.random() - 0.5) * 24,
                        y: e.y + (Math.random() - 0.5) * 24,
                        vx: 0, vy: 0, r: 6, color: '#ff4d6d', life: 0.25, maxLife: 0.25
                    });
                }
                if (e.bossStateTimer <= 0) {
                    e.bossState = 'chase';
                    e.bossSpecialCd = 4.2;
                }
            } else {
                moveEnemySmart(e, (dx / dist) * e.speed * slowMult * dt + e.kbX * dt, (dy / dist) * e.speed * slowMult * dt + e.kbY * dt, dt);
                e.bossSpecialCd -= dt;
                if (e.bossSpecialCd <= 0 && dist < 560) {
                    if (e.bossNextAtk === 'ring') {
                        const bolts = 10;
                        for (let b = 0; b < bolts; b++) {
                            if (enemyProjectiles.length >= CONFIG.MAX_ENEMY_PROJECTILES) break;
                            const ang = (b / bolts) * Math.PI * 2 + e.phase;
                            enemyProjectiles.push({
                                x: e.x, y: e.y,
                                vx: Math.cos(ang) * 190,
                                vy: Math.sin(ang) * 190,
                                r: 6.5, dmg: e.dmg, life: 3.2
                            });
                        }
                        e.bossPause = 0.45;
                        e.bossSpecialCd = 4.0;
                        e.bossNextAtk = 'dash';
                        screenShake = Math.max(screenShake, 4);
                        AudioEngine.playNova();
                    } else {
                        e.bossState = 'dash_windup';
                        e.bossStateTimer = 0.72;
                        e.dashDirX = dx / dist;
                        e.dashDirY = dy / dist;
                        e.bossNextAtk = 'ring';
                    }
                }
            }
        } else {
            moveEnemySmart(e, (dx / dist) * e.speed * slowMult * dt + e.kbX * dt, (dy / dist) * e.speed * slowMult * dt + e.kbY * dt, dt);


            // Spitter ranged attack
            if (e.type === 'spitter') {
                e.shootTimer -= dt;
                if (e.shootTimer <= 0 && dist < 420 && enemyProjectiles.length < CONFIG.MAX_ENEMY_PROJECTILES) {
                    e.shootTimer = 2.8;
                    enemyProjectiles.push({
                        x: e.x, y: e.y,
                        vx: (dx / dist) * 165,
                        vy: (dy / dist) * 165,
                        r: 6, dmg: e.dmg, life: 3,
                        kind: 'acid'
                    });
                }
            }
        }

        e.kbX *= Math.pow(0.05, dt);
        e.kbY *= Math.pow(0.05, dt);

        // Player contact damage
        if (dist < player.r + e.r - 3) {
            hurtPlayer(e.dmg);
            if (gameState !== 'playing') return;
        }
    }

    // Spatial separation so hordes fan out organically
    separateEnemies();

    if (gameState !== 'playing') return;

    // Pickups & Magnetization
    const magnetR = getPickupRadius();
    const magnetR2 = magnetR * magnetR;
    const collectR2 = (player.r + 12) * (player.r + 12);
    for (let i = pickups.length - 1; i >= 0; i--) {
        const pk = pickups[i];
        const dx = player.x - pk.x;
        const dy = player.y - pk.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < magnetR2 || pk.magnetized) {
            pk.magnetized = true;
            const d = Math.sqrt(d2) || 1;
            const pull = pk.superPull ? 680 : 370;
            pk.x += (dx / d) * pull * dt;
            pk.y += (dy / d) * pull * dt;
        }
        if (d2 < collectR2) {
            if (pk.type === 'xp') {
                player.xp += pk.val;
                AudioEngine.playGem();
                while (player.xp >= player.nextXp) {
                    player.xp -= player.nextXp;
                    player.level++;
                    player.nextXp = Math.round(player.nextXp * 1.32 + 6);
                    pendingLevelUps++;
                }
            } else if (pk.type === 'coin') {
                const gain = Math.round(pk.val * (1 + (saveData.meta.goldBonus || 0) * 0.2));
                runGold += gain;
                AudioEngine.playCoin();
            } else if (pk.type === 'heart') {
                player.hp = Math.min(player.maxHp, player.hp + pk.val);
                addParticles(player.x, player.y, '#ff6b77', 8, 90);
            } else if (pk.type === 'magnet') {
                AudioEngine.playMagnet();
                showBanner(t('magnetBurst'), 1700);
                for (const other of pickups) {
                    if (other.type === 'xp' || other.type === 'coin') {
                        other.magnetized = true;
                        other.superPull = true;
                    }
                }
            } else if (pk.type === 'overdrive') {
                overdriveTimer = Math.max(overdriveTimer, pk.val);
                AudioEngine.playLevelUp();
                showBanner(t('overdriveBuff'), 1800);
                addParticles(player.x, player.y, CONFIG.COLORS.gold, 14, 150);
            }
            pickups.splice(i, 1);
        }
    }

    // FX updates
    for (let i = novas.length - 1; i >= 0; i--) {
        const n = novas[i];
        n.life -= dt;
        n.r = n.maxR * (1 - n.life / n.maxLife);
        if (n.life <= 0) novas.splice(i, 1);
    }
    for (let i = lightnings.length - 1; i >= 0; i--) {
        lightnings[i].life -= dt;
        if (lightnings[i].life <= 0) lightnings.splice(i, 1);
    }
    for (let i = dashGhosts.length - 1; i >= 0; i--) {
        dashGhosts[i].life -= dt;
        if (dashGhosts[i].life <= 0) dashGhosts.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = damageTexts.length - 1; i >= 0; i--) {
        const tx = damageTexts[i];
        tx.y += tx.vy * dt;
        tx.life -= dt;
        if (tx.life <= 0) damageTexts.splice(i, 1);
    }

    updateAmbientMotes(dt);

    if (pendingLevelUps > 0 && gameState === 'playing') {
        pendingLevelUps--;
        triggerLevelUp();
    }

    if (!zoneSystem.hasMovedFromSpawn && player) {
        const movedDist = Math.hypot(player.x - zoneSystem.playerStartX, player.y - zoneSystem.playerStartY);
        if (movedDist > 6) {
            zoneSystem.hasMovedFromSpawn = true;
            if (window.NWAllies && window.NWAllies.onPlayerFirstMove) {
                window.NWAllies.onPlayerFirstMove(player.x - zoneSystem.playerStartX);
            }
        }
    }

    if (window.NWAllies) {
        player.currentSpeed = getMoveSpeed();
        window.NWAllies.updateAllies(dt, player, enemies.filter(isEnemyVisible), {
            hazards: typeof swamps !== 'undefined' ? swamps : [],
            bounds: (typeof worldW !== 'undefined' && typeof worldH !== 'undefined') ? { w: worldW, h: worldH } : null
        });
    }

    updateHUD();
}

function hurtPlayer(dmg) {
    if (player.invuln > 0) return;
    player.hp -= dmg;
    player.invuln = 0.6;
    player.hurtFlash = 0.2;
    screenShake = 6;
    AudioEngine.playHurt();
    if (player.hp <= 0) {
        player.hp = 0;
        triggerGameOver();
    }
}

// =======================================
// OPTION 4: ANCIENT RUNIC SANCTUARY FLOOR 
// =======================================

const FLOOR_TILES_PER_CHUNK = 8;
let floorCacheCanvas = null;
let floorCacheKey = '';

function tileHash(x, y, seed = 0) {
    const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
    return n - Math.floor(n);
}

function shadeHex(hex, delta) {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return hex;
    const num = parseInt(clean, 16);
    const r = Math.min(255, Math.max(0, ((num >> 16) & 255) + delta));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 255) + delta));
    const b = Math.min(255, Math.max(0, (num & 255) + delta));
    return `rgb(${r},${g},${b})`;
}

function getFloorRunePalette() {
    const a = (CONFIG.COLORS.slateA || '').toLowerCase();
    if (a === '#142336') {
        return { primary: '155, 231, 255', secondary: '220, 244, 255' }; // Frost Graveyard
    }
    if (a === '#27152c') {
        return { primary: '255, 107, 119', secondary: '245, 185, 66' };  // Citadel of Dusk
    }
    return { primary: '60, 227, 208', secondary: '245, 185, 66' };      // Cursed Courtyard
}


// Քարե սալերի նկարում՝ 2.5D փորագրությամբ, ճաքերով և հնագույն ռունագրերով
function drawSanctuarySlab(c, x, y, w, h, baseHex, seedX, seedY) {
    const r = 5;
    const shade = Math.round((tileHash(seedX, seedY, 1) - 0.5) * 18);
    const stoneCol = shadeHex(baseHex, shade);

    // Հիմք
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
    c.fillStyle = stoneCol;
    c.fill();

    // 2.5D Ծավալ և անկյունային ստվերներ
    c.save();
    c.clip();
    const grad = c.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
    grad.addColorStop(0.4, 'rgba(255, 255, 255, 0)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0.45)');
    c.fillStyle = grad;
    c.fillRect(x, y, w, h);

    // Քարի հնեցված մակերեսի կետեր և ճաքեր
    const speckles = 3;
    for (let i = 0; i < speckles; i++) {
        const sx = x + 6 + tileHash(seedX, seedY, 10 + i) * (w - 12);
        const sy = y + 6 + tileHash(seedX, seedY, 20 + i) * (h - 12);
        c.fillStyle = i === 0 ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.04)';
        c.beginPath();
        c.arc(sx, sy, 1 + tileHash(seedX, seedY, 30 + i) * 2, 0, Math.PI * 2);
        c.fill();
    }

    // Հնագույն ճաքեր
    if (tileHash(seedX, seedY, 7) > 0.68) {
        c.strokeStyle = 'rgba(5, 7, 12, 0.55)';
        c.lineWidth = 1.5;
        c.beginPath();
        const cx = x + w * 0.35;
        const cy = y + h * 0.25;
        c.moveTo(cx, cy);
        c.lineTo(cx + (tileHash(seedX, seedY, 8) - 0.5) * 16, cy + 12);
        c.lineTo(cx + (tileHash(seedX, seedY, 9) - 0.5) * 24, cy + 24);
        c.stroke();
    }

    // Փորագրված մանր ռունագրեր սալերի վրա
    if (tileHash(seedX, seedY, 12) < 0.14) {
        c.strokeStyle = 'rgba(60, 227, 208, 0.22)';
        c.lineWidth = 1.4;
        const rx = x + w / 2;
        const ry = y + h / 2;
        c.beginPath();
        c.moveTo(rx - 5, ry - 7);
        c.lineTo(rx + 5, ry);
        c.lineTo(rx - 5, ry + 7);
        c.moveTo(rx, ry - 7);
        c.lineTo(rx, ry + 7);
        c.stroke();
    }

    // Բաց երանգով 2.5D եզրագծեր (Bevel)
    c.strokeStyle = 'rgba(255, 255, 255, 0.07)';
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(x + r, y + 1);
    c.lineTo(x + w - r, y + 1);
    c.moveTo(x + 1, y + r);
    c.lineTo(x + 1, y + h - r);
    c.stroke();

    c.strokeStyle = 'rgba(4, 5, 8, 0.6)';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(x + r, y + h - 1);
    c.lineTo(x + w - r, y + h - 1);
    c.moveTo(x + w - 1, y + r);
    c.lineTo(x + w - 1, y + h - r);
    c.stroke();

    c.restore();

    // Սևաներկ մուգ եզրագիծ
    c.strokeStyle = 'rgba(5, 7, 12, 0.78)';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
    c.stroke();
}

// Կառուցում է տաճարի քարե սալերի հավաքածուն (Tile Cache)
function buildFloorTileCache() {
    const ts = CONFIG.TILE_SIZE;
    const size = ts * FLOOR_TILES_PER_CHUNK;
    if (!floorCacheCanvas) {
        floorCacheCanvas = document.createElement('canvas');
        floorCacheCanvas.width = size;
        floorCacheCanvas.height = size;
    }
    const c = floorCacheCanvas.getContext('2d');

    // Մութ հիմք (շաղախ)
    c.fillStyle = '#0a0d14';
    c.fillRect(0, 0, size, size);

    const gap = 3.5;
    for (let ty = 0; ty < FLOOR_TILES_PER_CHUNK; ty++) {
        for (let tx = 0; tx < FLOOR_TILES_PER_CHUNK; tx++) {
            const px = tx * ts + gap / 2;
            const py = ty * ts + gap / 2;
            const tw = ts - gap;
            const th = ts - gap;
            const baseHex = (tx + ty) % 2 === 0 ? '#151b29' : '#111521';
            const roll = tileHash(tx, ty, 3);

            if (roll > 0.82) {
                // 2 հորիզոնական սալ
                const h1 = Math.floor(th * 0.48);
                drawSanctuarySlab(c, px, py, tw, h1 - 1.5, baseHex, tx, ty * 2);
                drawSanctuarySlab(c, px, py + h1 + 1.5, tw, th - h1 - 1.5, baseHex, tx + 13, ty * 2 + 1);
            } else if (roll < 0.18) {
                // 2 ուղղահայաց սալ
                const w1 = Math.floor(tw * 0.48);
                drawSanctuarySlab(c, px, py, w1 - 1.5, th, baseHex, tx * 2, ty + 23);
                drawSanctuarySlab(c, px + w1 + 1.5, py, tw - w1 - 1.5, th, baseHex, tx * 2 + 1, ty + 53);
            } else if (roll > 0.45 && roll < 0.55) {
                // Երկրաչափական խաչաձև փոքր քարեր
                const halfW = tw * 0.5 - 1;
                const halfH = th * 0.5 - 1;
                drawSanctuarySlab(c, px, py, halfW, halfH, baseHex, tx + 5, ty + 5);
                drawSanctuarySlab(c, px + halfW + 2, py, halfW, halfH, baseHex, tx + 15, ty + 5);
                drawSanctuarySlab(c, px, py + halfH + 2, halfW, halfH, baseHex, tx + 5, ty + 15);
                drawSanctuarySlab(c, px + halfW + 2, py + halfH + 2, halfW, halfH, baseHex, tx + 15, ty + 15);
            } else {
                drawSanctuarySlab(c, px, py, tw, th, baseHex, tx, ty);
            }

            // Կելտական/Ռունական եզրագծային նախշ (Border trim)
            if (tx === 0 || ty === 0) {
                c.strokeStyle = 'rgba(245, 185, 66, 0.06)';
                c.lineWidth = 2;
                c.strokeRect(px + 2, py + 2, tw - 4, th - 4);
            }
        }
    }

    // Մամուռ սալերի արանքներում (կարերի հատման կետերում, կրկնվում է եզրերով՝ առանց կարի)
    const mossBlob = (mx, my, mr, a) => {
        c.fillStyle = `rgba(74, 96, 34, ${a})`;
        c.beginPath();
        c.arc(mx, my, mr, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = `rgba(112, 136, 52, ${a * 0.55})`;
        c.beginPath();
        c.arc(mx - mr * 0.25, my - mr * 0.25, mr * 0.5, 0, Math.PI * 2);
        c.fill();
    };
    for (let ty = 0; ty < FLOOR_TILES_PER_CHUNK; ty++) {
        for (let tx = 0; tx < FLOOR_TILES_PER_CHUNK; tx++) {
            if (tileHash(tx, ty, 41) > 0.5) continue;
            const mx = tx * ts + (tileHash(tx, ty, 42) - 0.5) * 6;
            const my = ty * ts + (tileHash(tx, ty, 43) - 0.5) * 6;
            const mr = 3 + tileHash(tx, ty, 44) * 5;
            const a = 0.28 + tileHash(tx, ty, 45) * 0.22;
            for (const ox of (tx === 0 ? [0, size] : [0])) {
                for (const oy of (ty === 0 ? [0, size] : [0])) {
                    mossBlob(mx + ox, my + oy, mr, a);
                }
            }
        }
    }

    floorCacheKey = `${CONFIG.COLORS.obsidian}|${CONFIG.COLORS.slateA}|${CONFIG.COLORS.slateB}`;
}

// =======================================================================
// 4-ՐԴ ՏԱՐԲԵՐԱԿ՝ ՀՆԱԳՈՒՅՆ ՌՈՒՆԱԿԱՆ ՏԱՃԱՐ
// Խաչաձև ռունական ճանապարհներ + կենտրոնական մեդալիոն + կելտական հանգույցներ
// Ստատիկ մասը մեկ անգամ նկարվում է cache-ում, լույսերը՝ ամեն կադրին (additive)
// =======================================================================
const SANCT_HALF = 450;
const SANCT_K = 2;
const SANCT_TAU = Math.PI * 2;
let sanctCache = null;
let sanctCacheKey = '';

const SANCT_ARMS = [
    { ang: 0, from: 196, to: 338 },
    { ang: Math.PI, from: 196, to: 338 },
    { ang: -Math.PI / 2, from: 196, to: 442 },
    { ang: Math.PI / 2, from: 196, to: 442 }
];

function sanctRoundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
}

// Բարձրացված քարե բլոկ՝ ծավալով և մուգ եզրագծով
function sanctBlock(c, x, y, w, h, r, light, dark) {
    sanctRoundRect(c, x, y, w, h, r);
    const g = c.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, light);
    g.addColorStop(1, dark);
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = 'rgba(4, 5, 9, 0.88)';
    c.lineWidth = 2;
    c.stroke();
    sanctRoundRect(c, x + 1.8, y + 1.8, w - 3.6, h - 3.6, Math.max(1, r - 1.5));
    c.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    c.lineWidth = 1.2;
    c.stroke();
}

// Ռունա-նման նշան (չի կախված տառատեսակից)
function sanctRunePath(c, x, y, s, seed) {
    const k = Math.floor(tileHash(seed, 7, 5) * 7);
    c.moveTo(x, y - s);
    c.lineTo(x, y + s);
    switch (k) {
        case 0:
            c.moveTo(x, y - s); c.lineTo(x + s * 0.7, y - s * 0.35);
            c.moveTo(x, y - s * 0.15); c.lineTo(x + s * 0.7, y + s * 0.45);
            break;
        case 1:
            c.moveTo(x, y - s); c.lineTo(x + s * 0.7, y - s * 0.4); c.lineTo(x, y + s * 0.2);
            break;
        case 2:
            c.moveTo(x - s * 0.6, y - s * 0.65); c.lineTo(x, y - s * 0.05); c.lineTo(x + s * 0.6, y - s * 0.65);
            break;
        case 3:
            c.moveTo(x - s * 0.6, y - s * 0.1); c.lineTo(x + s * 0.6, y + s * 0.55);
            c.moveTo(x - s * 0.6, y + s * 0.55); c.lineTo(x + s * 0.6, y - s * 0.1);
            break;
        case 4:
            c.moveTo(x, y - s * 0.7); c.lineTo(x + s * 0.65, y - s * 0.1); c.lineTo(x, y + s * 0.5);
            c.lineTo(x - s * 0.65, y - s * 0.1); c.lineTo(x, y - s * 0.7);
            break;
        case 5:
            c.moveTo(x - s * 0.65, y - s * 0.5); c.lineTo(x, y + s * 0.15); c.lineTo(x + s * 0.65, y - s * 0.5);
            c.moveTo(x - s * 0.65, y + s * 0.2); c.lineTo(x, y + s * 0.85);
            break;
        default:
            c.moveTo(x - s * 0.6, y - s * 0.3); c.lineTo(x + s * 0.6, y - s * 0.3);
            c.moveTo(x - s * 0.6, y + s * 0.4); c.lineTo(x + s * 0.6, y + s * 0.4);
            break;
    }
}

// Խաչի թևը՝ հանդերձված ռունական ալիքով (նկարվում է +X ուղղությամբ)
function sanctArmStatic(c, from, to, hw, pal, seed) {
    sanctBlock(c, from, -hw, to - from, hw * 2, 4, '#242a3b', '#141824');

    const ih = hw - 8;
    c.fillStyle = '#080b12';
    c.fillRect(from + 6, -ih, to - from - 12, ih * 2);
    c.strokeStyle = 'rgba(0, 0, 0, 0.85)';
    c.lineWidth = 1.8;
    c.strokeRect(from + 6, -ih, to - from - 12, ih * 2);

    // Ներքին ստվեր վերևից
    const sh = c.createLinearGradient(0, -ih, 0, ih);
    sh.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
    sh.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
    sh.addColorStop(1, 'rgba(255, 255, 255, 0.04)');
    c.fillStyle = sh;
    c.fillRect(from + 6, -ih, to - from - 12, ih * 2);

    // Ռունաներ՝ բաժանարար գծերով
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const step = 46;
    let i = 0;
    for (let x = from + 34; x < to - 24; x += step, i++) {
        c.beginPath();
        sanctRunePath(c, x, 0, 9.5, seed + i * 3);
        c.strokeStyle = `rgba(${pal.primary}, 0.62)`;
        c.lineWidth = 2.4;
        c.stroke();

        c.beginPath();
        c.moveTo(x + step / 2, -ih + 3);
        c.lineTo(x + step / 2, ih - 3);
        c.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        c.lineWidth = 1.2;
        c.stroke();
    }
}

// Կելտական հանգույցով քարե վահանակ
function sanctKnotPanel(c, cx, cy, w, h, pal) {
    c.save();
    c.translate(cx, cy);
    sanctBlock(c, -w / 2, -h / 2, w, h, 8, '#2a3043', '#141926');

    sanctRoundRect(c, -w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 5);
    c.fillStyle = '#0c0f18';
    c.fill();
    c.strokeStyle = 'rgba(0, 0, 0, 0.88)';
    c.lineWidth = 1.8;
    c.stroke();

    const A = (w - 36) / 2;
    const B = (h - 36) / 2;
    const pts = [];
    for (let i = 0; i <= 320; i++) {
        const t = (i / 320) * SANCT_TAU;
        pts.push([A * Math.sin(3 * t + 0.9), B * Math.sin(2 * t + 0.35)]);
    }
    const trace = (dx, dy) => {
        c.beginPath();
        c.moveTo(pts[0][0] + dx, pts[0][1] + dy);
        for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0] + dx, pts[i][1] + dy);
        c.closePath();
    };
    c.lineJoin = 'round';
    c.lineCap = 'round';
    trace(0, 0);
    c.strokeStyle = '#04050a';
    c.lineWidth = 12;
    c.stroke();
    trace(0, 0);
    c.strokeStyle = '#4b5369';
    c.lineWidth = 8;
    c.stroke();
    trace(-0.8, -0.8);
    c.strokeStyle = '#8e97ae';
    c.lineWidth = 2.2;
    c.stroke();
    trace(1, 1.2);
    c.strokeStyle = 'rgba(0, 0, 0, 0.45)';
    c.lineWidth = 1.6;
    c.stroke();

    // Անկյունային պտուտակներ
    const studs = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    for (const [sx, sy] of studs) {
        c.fillStyle = `rgba(${pal.secondary}, 0.55)`;
        c.strokeStyle = '#04050a';
        c.lineWidth = 1.2;
        c.beginPath();
        c.arc(sx * (w / 2 - 5), sy * (h / 2 - 5), 2.4, 0, SANCT_TAU);
        c.fill();
        c.stroke();
    }
    c.restore();
}

// Անկյունային քառակուսի սալ՝ ոսկե շրջանակով և ադամանդով
function sanctCornerPlate(c, x, y, pal) {
    c.save();
    c.translate(x, y);
    sanctBlock(c, -34, -34, 68, 68, 6, '#262c3e', '#131724');
    c.strokeStyle = `rgba(${pal.secondary}, 0.6)`;
    c.lineWidth = 2.2;
    c.strokeRect(-24, -24, 48, 48);
    c.fillStyle = '#0a0d15';
    c.fillRect(-18, -18, 36, 36);
    c.strokeStyle = 'rgba(0, 0, 0, 0.85)';
    c.lineWidth = 1.4;
    c.strokeRect(-18, -18, 36, 36);

    c.fillStyle = `rgba(${pal.secondary}, 0.8)`;
    c.strokeStyle = '#2a1a05';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(0, -10); c.lineTo(10, 0); c.lineTo(0, 10); c.lineTo(-10, 0);
    c.closePath();
    c.fill();
    c.stroke();

    c.strokeStyle = `rgba(${pal.primary}, 0.55)`;
    c.lineWidth = 1.6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-5, -5); c.lineTo(5, 5);
    c.moveTo(5, -5); c.lineTo(-5, 5);
    c.stroke();
    c.restore();
}

// Կենտրոնական մեդալիոն՝ քարե օղակ, ոսկե և փիրուզագույն օղակներ, ռունաներ, աստղ
function sanctMedallionStatic(c, pal) {
    const P = pal.primary;
    const S = pal.secondary;

    // Մութ հիմք
    c.fillStyle = 'rgba(4, 6, 11, 0.55)';
    c.beginPath();
    c.arc(0, 5, 216, 0, SANCT_TAU);
    c.fill();

    // Արտաքին քարե օղակ
    const rg = c.createLinearGradient(-204, -204, 204, 204);
    rg.addColorStop(0, '#2c3347');
    rg.addColorStop(0.5, '#1a2030');
    rg.addColorStop(1, '#0d111b');
    c.fillStyle = rg;
    c.beginPath();
    c.arc(0, 0, 204, 0, SANCT_TAU);
    c.moveTo(166, 0);
    c.arc(0, 0, 166, 0, SANCT_TAU, true);
    c.fill();

    // Քարե սեգմենտների բաժանարար գծեր
    c.strokeStyle = 'rgba(4, 5, 10, 0.85)';
    c.lineWidth = 2.2;
    for (let i = 0; i < 28; i++) {
        const a = (i / 28) * SANCT_TAU;
        c.beginPath();
        c.moveTo(Math.cos(a) * 166, Math.sin(a) * 166);
        c.lineTo(Math.cos(a) * 204, Math.sin(a) * 204);
        c.stroke();
    }
    c.lineWidth = 2.4;
    c.beginPath(); c.arc(0, 0, 204, 0, SANCT_TAU); c.stroke();
    c.beginPath(); c.arc(0, 0, 166, 0, SANCT_TAU); c.stroke();
    c.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    c.lineWidth = 1.6;
    c.beginPath(); c.arc(0, 0, 201.5, Math.PI * 0.95, Math.PI * 1.7); c.stroke();

    // Ոսկե գամեր
    c.fillStyle = `rgba(${S}, 0.4)`;
    for (let i = 0; i < 28; i++) {
        const a = ((i + 0.5) / 28) * SANCT_TAU;
        c.beginPath();
        c.arc(Math.cos(a) * 185, Math.sin(a) * 185, 2.2, 0, SANCT_TAU);
        c.fill();
    }

    // Ներքին փորված սկավառակ
    const dg = c.createRadialGradient(0, 0, 10, 0, 0, 166);
    dg.addColorStop(0, '#141a29');
    dg.addColorStop(1, '#080b12');
    c.fillStyle = dg;
    c.beginPath();
    c.arc(0, 0, 166, 0, SANCT_TAU);
    c.fill();

    // Ոսկե օղակ
    c.strokeStyle = '#0a0703';
    c.lineWidth = 7;
    c.beginPath(); c.arc(0, 0, 158, 0, SANCT_TAU); c.stroke();
    c.strokeStyle = `rgba(${S}, 0.85)`;
    c.lineWidth = 3.2;
    c.beginPath(); c.arc(0, 0, 158, 0, SANCT_TAU); c.stroke();

    // Ռունական գոտի
    c.strokeStyle = `rgba(${P}, 0.55)`;
    c.lineWidth = 2;
    c.beginPath(); c.arc(0, 0, 146, 0, SANCT_TAU); c.stroke();
    c.beginPath(); c.arc(0, 0, 122, 0, SANCT_TAU); c.stroke();

    c.lineCap = 'round';
    c.lineJoin = 'round';
    const runeCount = 32;
    for (let i = 0; i < runeCount; i++) {
        const a = (i / runeCount) * SANCT_TAU;
        c.save();
        c.translate(Math.cos(a) * 134, Math.sin(a) * 134);
        c.rotate(a + Math.PI / 2);
        c.beginPath();
        sanctRunePath(c, 0, 0, 6, i * 5 + 11);
        c.strokeStyle = `rgba(${P}, 0.7)`;
        c.lineWidth = 1.7;
        c.stroke();
        c.restore();
    }

    // Երկրորդ ոսկե օղակ
    c.strokeStyle = `rgba(${S}, 0.7)`;
    c.lineWidth = 2.2;
    c.beginPath(); c.arc(0, 0, 112, 0, SANCT_TAU); c.stroke();

    // 8 փոքր շրջան՝ նշաններով
    for (let i = 0; i < 8; i++) {
        const a = (i / 8) * SANCT_TAU - Math.PI / 2;
        const px = Math.cos(a) * 88;
        const py = Math.sin(a) * 88;
        c.fillStyle = '#0a0d15';
        c.strokeStyle = `rgba(${P}, 0.75)`;
        c.lineWidth = 2;
        c.beginPath();
        c.arc(px, py, 15, 0, SANCT_TAU);
        c.fill();
        c.stroke();
        c.save();
        c.translate(px, py);
        c.rotate(a + Math.PI / 2);
        c.beginPath();
        sanctRunePath(c, 0, 0, 5.5, i * 9 + 3);
        c.strokeStyle = `rgba(${P}, 0.8)`;
        c.lineWidth = 1.6;
        c.stroke();
        c.restore();
    }

    // Աստղ
    c.strokeStyle = `rgba(${P}, 0.8)`;
    c.fillStyle = `rgba(${P}, 0.1)`;
    c.lineWidth = 1.8;
    c.beginPath();
    for (let i = 0; i < 16; i++) {
        const a = (i / 16) * SANCT_TAU - Math.PI / 2;
        const r = i % 2 === 0 ? 56 : 30;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
    c.fill();
    c.stroke();

    // Կենտրոնական դատարկություն
    c.fillStyle = '#03050a';
    c.beginPath();
    c.arc(0, 0, 32, 0, SANCT_TAU);
    c.fill();
    c.strokeStyle = `rgba(${P}, 0.85)`;
    c.lineWidth = 2.6;
    c.beginPath(); c.arc(0, 0, 34, 0, SANCT_TAU); c.stroke();
    c.strokeStyle = `rgba(${S}, 0.4)`;
    c.lineWidth = 1.6;
    c.beginPath(); c.arc(0, 0, 21, 0, SANCT_TAU); c.stroke();
}

function ensureSanctCache(pal) {
    const key = pal.primary + '|' + pal.secondary;
    if (sanctCache && sanctCacheKey === key) return;
    const size = SANCT_HALF * 2 * SANCT_K;
    if (!sanctCache) {
        sanctCache = document.createElement('canvas');
        sanctCache.width = size;
        sanctCache.height = size;
    }
    const c = sanctCache.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, size, size);
    c.setTransform(SANCT_K, 0, 0, SANCT_K, SANCT_HALF * SANCT_K, SANCT_HALF * SANCT_K);

    // Խաչի թևեր
    SANCT_ARMS.forEach((arm, i) => {
        c.save();
        c.rotate(arm.ang);
        sanctArmStatic(c, arm.from, arm.to, 31, pal, 17 + i * 41);
        c.restore();
    });

    // Կելտական հանգույցների վահանակներ (հորիզոնական թևերի ծայրերում)
    sanctKnotPanel(c, -392, 0, 108, 176, pal);
    sanctKnotPanel(c, 392, 0, 108, 176, pal);

    // Անկյունային սալեր
    for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
            sanctCornerPlate(c, sx * 252, sy * 252, pal);
        }
    }

    sanctMedallionStatic(c, pal);

    c.setTransform(1, 0, 0, 1, 0, 0);
    sanctCacheKey = key;
}

// Լուսավոր անիմացիա՝ pulse օղակներ, շարժվող կայծեր թևերի երկայնքով
function drawSanctGlow(c, seed, pal, t) {
    const P = pal.primary;
    const S = pal.secondary;
    const pulse = 0.5 + Math.sin(t * 1.8 + seed) * 0.5;

    c.save();
    c.globalCompositeOperation = 'lighter';

    // Օղակների փայլ
    c.lineWidth = 4;
    c.strokeStyle = `rgba(${P}, ${0.1 + pulse * 0.16})`;
    c.beginPath(); c.arc(0, 0, 146, 0, SANCT_TAU); c.stroke();
    c.beginPath(); c.arc(0, 0, 122, 0, SANCT_TAU); c.stroke();
    c.strokeStyle = `rgba(${S}, ${0.1 + pulse * 0.14})`;
    c.lineWidth = 5;
    c.beginPath(); c.arc(0, 0, 158, 0, SANCT_TAU); c.stroke();

    // Պտտվող կետագծային օղակ
    c.save();
    c.setLineDash([3, 14]);
    c.lineDashOffset = -t * 22;
    c.strokeStyle = `rgba(${S}, ${0.3 + pulse * 0.2})`;
    c.lineWidth = 2;
    c.beginPath(); c.arc(0, 0, 176, 0, SANCT_TAU); c.stroke();
    c.restore();

    // Կենտրոնական լուսավոր կորիզ
    const cg = c.createRadialGradient(0, 0, 4, 0, 0, 62);
    cg.addColorStop(0, `rgba(${P}, ${0.28 + pulse * 0.28})`);
    cg.addColorStop(1, `rgba(${P}, 0)`);
    c.fillStyle = cg;
    c.beginPath();
    c.arc(0, 0, 62, 0, SANCT_TAU);
    c.fill();

    // Թևերի շողք և շարժվող կայծ
    SANCT_ARMS.forEach((arm, i) => {
        c.save();
        c.rotate(arm.ang);
        c.fillStyle = `rgba(${P}, ${0.04 + pulse * 0.06})`;
        c.fillRect(arm.from + 6, -23, arm.to - arm.from - 12, 46);

        const span = arm.to - arm.from - 40;
        const phase = ((t * 0.28 + i * 0.25 + seed * 0.05) % 1 + 1) % 1;
        const sx = arm.from + 20 + phase * span;
        const sg = c.createRadialGradient(sx, 0, 0, sx, 0, 26);
        sg.addColorStop(0, `rgba(${P}, 0.5)`);
        sg.addColorStop(1, `rgba(${P}, 0)`);
        c.fillStyle = sg;
        c.beginPath();
        c.arc(sx, 0, 26, 0, SANCT_TAU);
        c.fill();
        c.restore();
    });

    // Անկյունային ադամանդների շողք
    c.fillStyle = `rgba(${S}, ${0.1 + pulse * 0.12})`;
    for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
            c.beginPath();
            c.arc(sx * 252, sy * 252, 14, 0, SANCT_TAU);
            c.fill();
        }
    }

    c.restore();
}

function drawSanctuary(targetCtx, cx, cy, seed, pal, glowTime) {
    ensureSanctCache(pal);
    targetCtx.drawImage(sanctCache, cx - SANCT_HALF, cy - SANCT_HALF, SANCT_HALF * 2, SANCT_HALF * 2);
    targetCtx.save();
    targetCtx.translate(cx, cy);
    drawSanctGlow(targetCtx, seed, pal, glowTime);
    targetCtx.restore();
}

// Տեղադրում է հատակը և պարբերաբար կրկնվող սրբավայրի շրջանները խաղադաշտում
function drawFloor(targetCtx) {
    const key = `${CONFIG.COLORS.obsidian}|${CONFIG.COLORS.slateA}|${CONFIG.COLORS.slateB}`;
    if (!floorCacheCanvas || floorCacheKey !== key) {
        buildFloorTileCache();
    }

    const chunk = floorCacheCanvas.width;
    const pad = 24;
    const startCx = Math.floor((cam.x - viewW / 2 - pad) / chunk);
    const endCx = Math.floor((cam.x + viewW / 2 + pad) / chunk);
    const startCy = Math.floor((cam.y - viewH / 2 - pad) / chunk);
    const endCy = Math.floor((cam.y + viewH / 2 + pad) / chunk);

    for (let cy = startCy; cy <= endCy; cy++) {
        for (let cx = startCx; cx <= endCx; cx++) {
            targetCtx.drawImage(floorCacheCanvas, cx * chunk, cy * chunk);
        }
    }

    // Սրբավայրի շրջանները՝ տեղադրված աշխարհի կոորդինատներով (896px քայլով)
    const runePal = getFloorRunePalette();
    const glowTime = gameState === 'menu' ? performance.now() * 0.001 : runTime;
    const spacing = 1100;
    const sPad = SANCT_HALF + 20;
    const sgx0 = Math.floor((cam.x - viewW / 2 - sPad) / spacing);
    const sgx1 = Math.floor((cam.x + viewW / 2 + sPad) / spacing);
    const sgy0 = Math.floor((cam.y - viewH / 2 - sPad) / spacing);
    const sgy1 = Math.floor((cam.y + viewH / 2 + sPad) / spacing);

    for (let gy = sgy0; gy <= sgy1; gy++) {
        for (let gx = sgx0; gx <= sgx1; gx++) {
            if ((gx === 0 && gy === 0) || tileHash(gx, gy, 19) > 0.52) {
                drawSanctuary(targetCtx, gx * spacing, gy * spacing, Math.abs(gx * 7 + gy * 13), runePal, glowTime);
            }
        }
    }
}


// =========================================================================
// VFX Helpers (Fast Layered Additive Glow — No shadowBlur)
// =========================================================================
function buildNovaShards(evo) {
    const count = evo ? 18 : 12;
    const shards = [];
    for (let i = 0; i < count; i++) {
        const baseA = (i / count) * Math.PI * 2;
        shards.push({
            angle: baseA + (Math.random() - 0.5) * 0.22,
            distMul: 0.72 + Math.random() * 0.32,
            len: (evo ? 18 : 13) + Math.random() * 10,
            wid: 4 + Math.random() * 3.5,
            tilt: (Math.random() - 0.5) * 0.3
        });
    }
    return shards;
}

function buildLightningVfx(pts) {
    const main = [];
    const branches = [];

    for (let i = 1; i < pts.length; i++) {
        const prev = pts[i - 1];
        const cur = pts[i];
        const dx = cur.x - prev.x;
        const dy = cur.y - prev.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 1) continue;

        const nx = -dy / dist;
        const ny = dx / dist;
        const segs = Math.max(4, Math.min(9, Math.floor(dist / 34)));
        const poly = [{ x: prev.x, y: prev.y }];

        for (let s = 1; s < segs; s++) {
            const t = s / segs;
            const amp = Math.sin(t * Math.PI) * 26;
            const jitter = (Math.random() - 0.5) * 2 * amp;
            const px = prev.x + dx * t + nx * jitter;
            const py = prev.y + dy * t + ny * jitter;
            poly.push({ x: px, y: py });

            // Occasional short forked side-arc
            if (Math.random() < 0.34 && branches.length < 14) {
                const bAng = Math.atan2(dy, dx) + (Math.random() < 0.5 ? 1 : -1) * (0.45 + Math.random() * 0.65);
                const bLen = 18 + Math.random() * 26;
                const mx = px + Math.cos(bAng) * (bLen * 0.55) + (Math.random() - 0.5) * 8;
                const my = py + Math.sin(bAng) * (bLen * 0.55) + (Math.random() - 0.5) * 8;
                const ex = mx + Math.cos(bAng + (Math.random() - 0.5) * 0.5) * (bLen * 0.45);
                const ey = my + Math.sin(bAng + (Math.random() - 0.5) * 0.5) * (bLen * 0.45);
                branches.push([{ x: px, y: py }, { x: mx, y: my }, { x: ex, y: ey }]);
            }
        }
        poly.push({ x: cur.x, y: cur.y });
        main.push(poly);
    }

    return { main, branches };
}

function drawFirePatch(c, f, tNow) {
    if (f._seed === undefined) f._seed = Math.random() * 100;
    const maxLife = f.maxLife || 2.5;
    const lifeFrac = Math.max(0, Math.min(1, f.life / maxLife));
    const a = Math.min(1, f.life / 0.65);
    const pulse = 0.92 + Math.sin(tNow * 11 + f._seed) * 0.08;
    const r = f.r * (0.78 + 0.22 * lifeFrac) * pulse;

    // Scorched dark stone patch underneath
    c.fillStyle = `rgba(14, 7, 5, ${0.42 * a})`;
    c.beginPath();
    c.ellipse(f.x, f.y + 3, r * 1.12, r * 0.72, 0, 0, Math.PI * 2);
    c.fill();

    // Warm additive fire glow
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = `rgba(255, 85, 22, ${0.24 * a})`;
    c.beginPath();
    c.ellipse(f.x, f.y + 1, r * 1.25, r * 0.85, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();

    // Stylized cel-shaded flickering flame tongues
    const tongues = r > 30 ? 5 : 3;
    for (let i = 0; i < tongues; i++) {
        const ang = f._seed + i * 2.15;
        const ox = Math.cos(ang) * r * (i === 0 ? 0.08 : 0.42);
        const oy = Math.sin(ang) * r * (i === 0 ? 0.05 : 0.24);
        const sway = Math.sin(tNow * 14 + f._seed + i * 1.7) * 4;
        const fw = (i === 0 ? r * 0.56 : r * 0.36);
        const fh = (i === 0 ? r * 1.05 : r * 0.72) * (0.85 + Math.sin(tNow * 17 + i * 3 + f._seed) * 0.2);

        const bx = f.x + ox;
        const by = f.y + oy + 4;

        // Outer crimson-orange tongue with crisp dark ink contour
        c.fillStyle = `rgba(232, 72, 32, ${0.9 * a})`;
        c.strokeStyle = `rgba(38, 10, 6, ${0.75 * a})`;
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(bx - fw * 0.6, by);
        c.quadraticCurveTo(bx - fw * 0.75, by - fh * 0.55, bx + sway, by - fh);
        c.quadraticCurveTo(bx + fw * 0.75, by - fh * 0.55, bx + fw * 0.6, by);
        c.quadraticCurveTo(bx, by + fw * 0.35, bx - fw * 0.6, by);
        c.closePath();
        c.fill();
        c.stroke();

        // Bright golden-yellow inner core
        c.fillStyle = `rgba(255, 224, 110, ${0.92 * a})`;
        c.beginPath();
        c.moveTo(bx - fw * 0.3, by - 1);
        c.quadraticCurveTo(bx - fw * 0.35, by - fh * 0.35, bx + sway * 0.5, by - fh * 0.62);
        c.quadraticCurveTo(bx + fw * 0.35, by - fh * 0.35, bx + fw * 0.3, by - 1);
        c.closePath();
        c.fill();
    }

    // Rising embers (zero particle-array overhead)
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let e = 0; e < 3; e++) {
        const phase = (tNow * (1.2 + e * 0.35) + f._seed * 0.3 + e * 0.37) % 1;
        const ex = f.x + Math.sin(tNow * 5 + e * 2.2 + f._seed) * (r * 0.55);
        const ey = f.y - phase * (r * 1.45);
        const ea = (1 - phase) * a * 0.9;
        c.fillStyle = e === 0 ? `rgba(255, 240, 150, ${ea})` : `rgba(255, 130, 40, ${ea})`;
        c.beginPath();
        c.arc(ex, ey, 1.5 + (1 - phase) * 1.5, 0, Math.PI * 2);
        c.fill();
    }
    c.restore();
}

function drawFrostNova(c, n) {
    if (!n._shards) n._shards = buildNovaShards(n.evo);
    const a = Math.max(0, n.life / n.maxLife);
    const prog = 1 - a;

    // Soft icy floor wash
    c.fillStyle = n.evo
        ? `rgba(145, 232, 255, ${a * 0.22})`
        : `rgba(123, 223, 242, ${a * 0.16})`;
    c.beginPath();
    c.arc(n.x, n.y, n.r, 0, Math.PI * 2);
    c.fill();

    // Expanding double glowing shockwave rings
    c.save();
    c.globalCompositeOperation = 'lighter';

    c.strokeStyle = n.evo
        ? `rgba(120, 225, 255, ${a * 0.85})`
        : `rgba(90, 210, 240, ${a * 0.78})`;
    c.lineWidth = (n.evo ? 10 : 7) + prog * 4;
    c.beginPath();
    c.arc(n.x, n.y, n.r, 0, Math.PI * 2);
    c.stroke();

    c.strokeStyle = `rgba(235, 252, 255, ${a * 0.95})`;
    c.lineWidth = n.evo ? 3.5 : 2.5;
    c.beginPath();
    c.arc(n.x, n.y, n.r, 0, Math.PI * 2);
    c.stroke();

    if (n.r > 24) {
        c.strokeStyle = `rgba(180, 245, 255, ${a * 0.45})`;
        c.lineWidth = 2;
        c.beginPath();
        c.arc(n.x, n.y, n.r * 0.72, 0, Math.PI * 2);
        c.stroke();
    }
    c.restore();

    // Faceted ice crystal shards flying outward
    for (const sh of n._shards) {
        const sr = n.r * sh.distMul;
        const sx = n.x + Math.cos(sh.angle) * sr;
        const sy = n.y + Math.sin(sh.angle) * sr;
        const scale = 0.65 + (1 - prog * 0.4) * 0.55;
        const len = sh.len * scale;
        const wid = sh.wid * scale;

        c.save();
        c.globalAlpha = Math.min(1, a * 1.35);
        c.translate(sx, sy);
        c.rotate(sh.angle + Math.PI / 2 + sh.tilt);

        // Crystal body with crisp dark teal outline
        c.fillStyle = n.evo ? '#c4f5ff' : '#8ce4f7';
        c.strokeStyle = '#0e364d';
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(0, -len);
        c.lineTo(wid, -len * 0.15);
        c.lineTo(wid * 0.55, len * 0.55);
        c.lineTo(0, len * 0.35);
        c.lineTo(-wid * 0.55, len * 0.55);
        c.lineTo(-wid, -len * 0.15);
        c.closePath();
        c.fill();
        c.stroke();

        // Bright white ice facet highlight
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.moveTo(0, -len + 2);
        c.lineTo(-wid * 0.65, -len * 0.15);
        c.lineTo(0, len * 0.2);
        c.closePath();
        c.fill();
        c.restore();
    }
}

function drawRunicBlades(c) {
    if (!upgrades.blades || !player) return;
    const lvl = upgrades.blades;
    const evo = !!evolutions.goldenTempest;
    const bladeCount = evo ? 8 : lvl + 1;
    const radius = evo ? 108 : 64 + lvl * 6;
    const bLen = evo ? 23 : 17;
    const bWid = evo ? 8.5 : 6.5;

    // 1. Sweeping golden motion rings & curved sword trails
    c.save();
    c.globalCompositeOperation = 'lighter';

    // Outer broad energy aura band
    c.strokeStyle = evo ? 'rgba(255, 200, 75, 0.24)' : 'rgba(245, 185, 66, 0.17)';
    c.lineWidth = evo ? 22 : 16;
    c.beginPath();
    c.arc(player.x, player.y, radius, 0, Math.PI * 2);
    c.stroke();

    // Inner bright crisp vortex ring
    c.strokeStyle = evo ? 'rgba(255, 240, 175, 0.45)' : 'rgba(245, 185, 66, 0.34)';
    c.lineWidth = evo ? 4.5 : 3;
    c.beginPath();
    c.arc(player.x, player.y, radius, 0, Math.PI * 2);
    c.stroke();

    // Concentric subtle inner swoosh ring
    c.strokeStyle = evo ? 'rgba(255, 210, 100, 0.22)' : 'rgba(245, 185, 66, 0.16)';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(player.x, player.y, radius - (evo ? 14 : 11), 0, Math.PI * 2);
    c.stroke();

    // Individual bright trailing arc behind every blade
    const arcSpan = evo ? 0.58 : 0.72;
    for (let i = 0; i < bladeCount; i++) {
        const a = bladeAngle + (i * Math.PI * 2) / bladeCount;
        c.strokeStyle = evo ? 'rgba(255, 232, 145, 0.55)' : 'rgba(255, 210, 95, 0.45)';
        c.lineWidth = evo ? 6 : 4.5;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(player.x, player.y, radius, a - arcSpan, a - 0.05);
        c.stroke();

        c.strokeStyle = 'rgba(255, 250, 220, 0.72)';
        c.lineWidth = 1.8;
        c.beginPath();
        c.arc(player.x, player.y, radius + 2, a - arcSpan * 0.65, a - 0.04);
        c.stroke();
    }
    c.restore();

    // 2. Ornate illustrated runic swords pointing radially outward
    for (let i = 0; i < bladeCount; i++) {
        const a = bladeAngle + (i * Math.PI * 2) / bladeCount;
        const bx = player.x + Math.cos(a) * radius;
        const by = player.y + Math.sin(a) * radius;

        c.save();
        c.translate(bx, by);
        c.rotate(a + Math.PI / 2);

        // Soft warm sword halo
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.fillStyle = evo ? 'rgba(255, 218, 110, 0.34)' : 'rgba(245, 185, 66, 0.25)';
        c.beginPath();
        c.ellipse(0, -bLen * 0.15, bWid * 1.9, bLen * 1.15, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();

        // Blade body (tip points outward along -Y)
        c.fillStyle = evo ? '#ffe994' : CONFIG.COLORS.gold;
        c.strokeStyle = '#2d1805';
        c.lineWidth = 1.8;
        c.beginPath();
        c.moveTo(0, -bLen);
        c.lineTo(bWid * 0.78, -bLen * 0.32);
        c.lineTo(bWid * 0.62, bLen * 0.36);
        c.lineTo(-bWid * 0.62, bLen * 0.36);
        c.lineTo(-bWid * 0.78, -bLen * 0.32);
        c.closePath();
        c.fill();
        c.stroke();

        // Shaded right bevel for cel-shaded metal volume
        c.fillStyle = evo ? '#e39a24' : '#c97e14';
        c.beginPath();
        c.moveTo(0, -bLen + 2);
        c.lineTo(bWid * 0.7, -bLen * 0.32);
        c.lineTo(bWid * 0.55, bLen * 0.32);
        c.lineTo(0, bLen * 0.32);
        c.closePath();
        c.fill();

        // Glowing central rune fuller
        c.strokeStyle = '#fffce6';
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(0, -bLen + 4);
        c.lineTo(0, bLen * 0.28);
        c.stroke();

        // Ornate crossguard
        c.fillStyle = '#d49122';
        c.strokeStyle = '#2d1805';
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(-bWid * 1.45, bLen * 0.34);
        c.lineTo(bWid * 1.45, bLen * 0.34);
        c.lineTo(bWid * 1.1, bLen * 0.54);
        c.lineTo(-bWid * 1.1, bLen * 0.54);
        c.closePath();
        c.fill();
        c.stroke();

        // Hilt grip & pommel jewel
        c.fillStyle = '#3d2211';
        c.fillRect(-2.2, bLen * 0.54, 4.4, bLen * 0.34);
        c.strokeRect(-2.2, bLen * 0.54, 4.4, bLen * 0.34);

        c.fillStyle = evo ? '#fff3b0' : '#3ce3d0';
        c.beginPath();
        c.arc(0, bLen * 0.96, evo ? 3.2 : 2.5, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        c.restore();
    }
}

function drawBoltProjectile(c, p) {
    const ang = Math.atan2(p.vy, p.vx);
    const tailLen = p.evo ? 46 : 34;
    const coreCol = p.evo ? '#fff3b0' : '#b8fff6';
    const rimCol = p.evo ? '#f5b942' : CONFIG.COLORS.teal;
    const trailRgb = p.evo ? '245, 185, 66' : '60, 227, 208';

    c.save();
    c.translate(p.x, p.y);
    c.rotate(ang);

    // Tapered additive streak tail
    c.save();
    c.globalCompositeOperation = 'lighter';
    const grad = c.createLinearGradient(-tailLen, 0, p.r, 0);
    grad.addColorStop(0, `rgba(${trailRgb}, 0)`);
    grad.addColorStop(0.55, `rgba(${trailRgb}, 0.38)`);
    grad.addColorStop(1, `rgba(255, 255, 255, 0.85)`);
    c.fillStyle = grad;
    c.beginPath();
    c.moveTo(-tailLen, 0);
    c.lineTo(0, -p.r * 1.1);
    c.lineTo(p.r * 1.2, 0);
    c.lineTo(0, p.r * 1.1);
    c.closePath();
    c.fill();
    c.restore();

    // Sharp arcane arrow/bolt tip with dark ink edge
    c.fillStyle = rimCol;
    c.strokeStyle = p.evo ? '#3a2104' : '#082c30';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(p.r * 2.1, 0);
    c.lineTo(-p.r * 0.9, -p.r * 0.95);
    c.lineTo(-p.r * 0.25, 0);
    c.lineTo(-p.r * 0.9, p.r * 0.95);
    c.closePath();
    c.fill();
    c.stroke();

    // Inner white-hot ridge
    c.fillStyle = coreCol;
    c.beginPath();
    c.moveTo(p.r * 1.5, 0);
    c.lineTo(-p.r * 0.35, -p.r * 0.42);
    c.lineTo(-p.r * 0.35, p.r * 0.42);
    c.closePath();
    c.fill();

    c.restore();
}

function drawLightningArc(c, l) {
    if (!l._vfx) l._vfx = buildLightningVfx(l.pts);
    const a = Math.max(0, l.life / l.maxLife);
    const vfx = l._vfx;

    c.save();
    c.globalCompositeOperation = 'lighter';
    c.lineCap = 'round';
    c.lineJoin = 'round';

    const strokePoly = (poly) => {
        c.beginPath();
        c.moveTo(poly[0].x, poly[0].y);
        for (let i = 1; i < poly.length; i++) c.lineTo(poly[i].x, poly[i].y);
        c.stroke();
    };

    // Pass 1: Wide electric violet halo
    c.strokeStyle = `rgba(155, 92, 255, ${0.38 * a})`;
    c.lineWidth = 12;
    for (const poly of vfx.main) strokePoly(poly);
    c.lineWidth = 6;
    for (const br of vfx.branches) strokePoly(br);

    // Pass 2: Bright lavender core sheath
    c.strokeStyle = `rgba(204, 165, 255, ${0.92 * a})`;
    c.lineWidth = 4.6;
    for (const poly of vfx.main) strokePoly(poly);
    c.lineWidth = 2.4;
    for (const br of vfx.branches) strokePoly(br);

    // Pass 3: White-hot inner core
    c.strokeStyle = `rgba(255, 255, 255, ${a})`;
    c.lineWidth = 1.9;
    for (const poly of vfx.main) strokePoly(poly);
    c.lineWidth = 1.0;
    for (const br of vfx.branches) strokePoly(br);

    // Impact starburst flares at jumped target nodes
    for (let i = 1; i < l.pts.length; i++) {
        const pt = l.pts[i];
        c.fillStyle = `rgba(185, 130, 255, ${0.55 * a})`;
        c.beginPath();
        c.arc(pt.x, pt.y, 13 * a + 4, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = `rgba(255, 255, 255, ${0.95 * a})`;
        c.beginPath();
        c.arc(pt.x, pt.y, 5 * a + 1.5, 0, Math.PI * 2);
        c.fill();
    }

    c.restore();
}

// Outlined text is one of the slowest canvas operations: each distinct label is drawn once.
const damageLabelCache = new Map();
function damageLabel(text, isCrit, color, withCrit) {
    const key = `${text}|${isCrit ? 1 : 0}|${color}|${withCrit ? 1 : 0}`;
    let cv = damageLabelCache.get(key);
    if (cv) return cv;
    const k = 3;
    const font = size => `800 ${size}px "Noto Sans Armenian", sans-serif`;
    cv = document.createElement('canvas');
    let c = cv.getContext('2d');
    c.font = font(isCrit ? 18 : 13);
    const w = Math.ceil(Math.max(c.measureText(String(text)).width, isCrit ? 44 : 0) + 12);
    const h = 48;
    cv.width = w * k;
    cv.height = h * k;
    c = cv.getContext('2d');
    c.scale(k, k);
    c.translate(w / 2, h / 2);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    c.font = font(isCrit ? 18 : 13);
    c.strokeStyle = 'rgba(8, 5, 14, 0.92)';
    c.lineWidth = isCrit ? 4.4 : 3.0;
    c.strokeText(text, 0, 0);
    c.fillStyle = isCrit ? '#ffe169' : color;
    c.fillText(text, 0, 0);
    if (withCrit) {
        c.font = font(9.5);
        c.lineWidth = 3.0;
        c.strokeText('CRIT!', 0, 12.5);
        c.fillStyle = '#ff9824';
        c.fillText('CRIT!', 0, 12.5);
    }
    cv.w = w;
    cv.h = h;
    if (damageLabelCache.size >= 160) damageLabelCache.delete(damageLabelCache.keys().next().value);
    damageLabelCache.set(key, cv);
    return cv;
}
// drop labels drawn with the fallback font once the web font has arrived
if (document.fonts) document.fonts.addEventListener('loadingdone', () => damageLabelCache.clear());

function drawDamageTexts(c) {
    c.save();
    for (const tx of damageTexts) {
        if (Math.abs(tx.x - cam.x) > viewW / 2 + 60 || Math.abs(tx.y - cam.y) > viewH / 2 + 60) continue;
        const maxLife = tx.maxLife || (tx.isCrit ? 0.72 : 0.55);
        const age = Math.max(0, maxLife - tx.life);
        const fade = Math.min(1, tx.life / (maxLife * 0.42));

        // Snappy pop-in scale curve
        let scale = 1;
        if (age < 0.08) {
            const p = age / 0.08;
            scale = tx.isCrit ? (0.55 + p * 0.85) : (0.78 + p * 0.36);
        } else if (age < 0.2) {
            const p = (age - 0.08) / 0.12;
            scale = tx.isCrit ? (1.4 - p * 0.38) : (1.14 - p * 0.14);
        } else if (tx.isCrit) {
            scale = 1.02;
        }

        const img = damageLabel(tx.text, tx.isCrit, tx.color, tx.isCrit && tx.life > maxLife * 0.24);
        const w = img.w * scale, h = img.h * scale;
        c.globalAlpha = Math.max(0, fade);
        c.drawImage(img, tx.x - w / 2, tx.y - h / 2, w, h);
    }
    c.restore();
}

// =========================================================================
// Character, Enemy & Boss Renderers (Cel-Shaded Dark Ink)
// =========================================================================
function getHeroPalette() {
    const id = (typeof saveData !== 'undefined' && saveData.selectedHero) || 'hunter';
    switch (id) {
        case 'pyro':
            return { accent: '#ff7b29', rgb: '255, 123, 41', cloak: '#3d1d1a', cloakDark: '#240f0d', hood: '#2b1210', eye: '#ffd166' };
        case 'frost':
            return { accent: '#7bdff2', rgb: '123, 223, 242', cloak: '#1a324a', cloakDark: '#0f1e2e', hood: '#122436', eye: '#d9fbff' };
        case 'storm':
            return { accent: '#b388ff', rgb: '179, 136, 255', cloak: '#2c1e47', cloakDark: '#19102c', hood: '#1d1333', eye: '#efe6ff' };
        default:
            return { accent: '#3ce3d0', rgb: '60, 227, 208', cloak: '#1f304d', cloakDark: '#111a2c', hood: '#131d30', eye: '#70fff0' };
    }
}

function drawBossTelegraph(c, e, tNow) {
    const len = e.isFinalBoss ? 265 : 235;
    const halfW = e.r * 0.72;
    const ang = Math.atan2(e.dashDirY, e.dashDirX);
    const pulse = 0.55 + Math.sin(tNow * 24) * 0.35;

    c.save();
    c.translate(e.x, e.y);
    c.rotate(ang);

    // Translucent danger corridor
    const grad = c.createLinearGradient(0, 0, len, 0);
    grad.addColorStop(0, `rgba(255, 46, 99, ${0.32 * pulse})`);
    grad.addColorStop(1, 'rgba(255, 46, 99, 0.04)');
    c.fillStyle = grad;
    c.fillRect(0, -halfW, len, halfW * 2);

    // Dashed glowing outer rails
    c.strokeStyle = `rgba(255, 77, 109, ${0.75 * pulse})`;
    c.lineWidth = 2.6;
    c.setLineDash([12, 8]);
    c.beginPath();
    c.moveTo(0, -halfW);
    c.lineTo(len, -halfW);
    c.moveTo(0, halfW);
    c.lineTo(len, halfW);
    c.stroke();

    // Animated directional chevrons
    c.setLineDash([]);
    c.strokeStyle = `rgba(255, 200, 120, ${0.75 * pulse})`;
    c.lineWidth = 2.8;
    const shift = (tNow * 140) % 44;
    for (let x = 28 + shift; x < len - 18; x += 44) {
        c.beginPath();
        c.moveTo(x - 10, -10);
        c.lineTo(x + 4, 0);
        c.lineTo(x - 10, 10);
        c.stroke();
    }

    c.restore();
}

function drawDashGhosts(c) {
    if (dashGhosts.length === 0) return;
    const pal = getHeroPalette();

    c.save();
    c.globalCompositeOperation = 'lighter';

    // Sleek streak ribbon linking afterimages to the player
    if (player && dashGhosts.length > 0) {
        const oldest = dashGhosts[0];
        const grad = c.createLinearGradient(oldest.x, oldest.y, player.x, player.y);
        grad.addColorStop(0, `rgba(${pal.rgb}, 0)`);
        grad.addColorStop(1, `rgba(${pal.rgb}, 0.42)`);
        c.strokeStyle = grad;
        c.lineWidth = 18;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(oldest.x, oldest.y);
        for (let i = 1; i < dashGhosts.length; i++) {
            c.lineTo(dashGhosts[i].x, dashGhosts[i].y);
        }
        c.lineTo(player.x, player.y);
        c.stroke();
    }

    // Translucent hooded dash silhouettes
    for (const g of dashGhosts) {
        const a = Math.max(0, (g.life / g.maxLife) * 0.48);
        c.save();
        c.globalAlpha = a;
        c.translate(g.x, g.y + (g.bob || 0));
        c.rotate(g.tilt || 0);
        c.scale(g.facing || 1, 1);

        c.fillStyle = pal.accent;
        c.beginPath();
        c.moveTo(-2, -16);
        c.quadraticCurveTo(-18, -2, -20, 11);
        c.lineTo(-10, 14);
        c.lineTo(8, 13);
        c.lineTo(12, 2);
        c.lineTo(6, -15);
        c.closePath();
        c.fill();

        c.beginPath();
        c.arc(1, -10, 8.5, 0, Math.PI * 2);
        c.fill();
        c.restore();
    }

    c.restore();
}

function drawPlayer(c) {
    if (!player) return;
    const pal = getHeroPalette();
    const tNow = runTime;
    const bobY = Math.sin(player.bob || 0) * (player.moving ? 2.6 : 0.9);
    const moveAmp = player.moving ? 1 : 0.35;
    const capeWave = Math.sin(tNow * (player.moving ? 15 : 4.5)) * 4.2 * moveAmp;
    const legSwing = player.moving ? Math.sin(player.bob || 0) * 5.2 : 0;
    const hurt = player.hurtFlash > 0;
    const dashing = !player._ref && dashTimer > 0;
    const blinking = player.invuln > 0 && !hurt && !dashing && Math.floor(player.invuln * 16) % 2 === 0;

    // 1. Pulsing Hero Arcane Foot Aura (drawn UNDER player)
    const auraPulse = 0.5 + Math.sin(tNow * 3.8) * 0.5;
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = `rgba(${pal.rgb}, ${0.09 + auraPulse * 0.05})`;
    c.beginPath();
    c.ellipse(player.x, player.y + 13, 21 + auraPulse * 3, 10.5 + auraPulse * 1.5, 0, 0, Math.PI * 2);
    c.fill();

    c.strokeStyle = `rgba(${pal.rgb}, ${0.38 + auraPulse * 0.25})`;
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(player.x, player.y + 13, 18.5, 9, 0, 0, Math.PI * 2);
    c.stroke();

    c.strokeStyle = `rgba(${pal.rgb}, 0.22)`;
    c.lineWidth = 1.2;
    c.setLineDash([7, 7]);
    c.beginPath();
    c.ellipse(player.x, player.y + 13, 23, 11.2, 0, 0, Math.PI * 2);
    c.stroke();
    c.restore();

    // 2. Overdrive Golden Ring
    if (overdriveTimer > 0) {
        const p = 0.35 + Math.sin(tNow * 16) * 0.14;
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.strokeStyle = `rgba(245, 185, 66, ${p + 0.28})`;
        c.lineWidth = 3;
        c.beginPath();
        c.arc(player.x, player.y, 26 + Math.sin(tNow * 14) * 3, 0, Math.PI * 2);
        c.stroke();
        c.restore();
    }

    // 3. Soft Ground Shadow
    c.fillStyle = blinking ? 'rgba(0,0,0,0.28)' : 'rgba(0,0,0,0.58)';
    c.beginPath();
    c.ellipse(player.x, player.y + 15, 15, 6, 0, 0, Math.PI * 2);
    c.fill();

    // 4. Hooded Hero Body
    c.save();
    if (blinking) c.globalAlpha = 0.48;
    c.translate(player.x, player.y + bobY);
    c.rotate(player.tilt || 0);
    c.scale(player.facing || 1, 1);

    const ink = '#060911';
    const cloakCol = hurt ? '#ffffff' : (dashing ? pal.accent : pal.cloak);
    const cloakDark = hurt ? '#e5e7eb' : (dashing ? pal.accent : pal.cloakDark);
    const hoodCol = hurt ? '#ffffff' : (dashing ? pal.accent : pal.hood);

    // Flowing back cape
    c.fillStyle = cloakDark;
    c.strokeStyle = ink;
    c.lineWidth = 1.9;
    c.beginPath();
    c.moveTo(-4, -9);
    c.quadraticCurveTo(-18 - capeWave * 0.6, -1, -20 - capeWave, 10);
    c.quadraticCurveTo(-11, 15, -5, 10);
    c.closePath();
    c.fill();
    c.stroke();

    // Agile legs & boots
    c.fillStyle = hurt ? '#ffffff' : '#161b28';
    c.strokeStyle = ink;
    c.lineWidth = 1.6;
    c.beginPath();
    c.ellipse(-4 - legSwing * 0.5, 12.5, 3.8, 4.6, 0.25, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.beginPath();
    c.ellipse(4.5 + legSwing * 0.5, 12.5, 3.8, 4.6, -0.2, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    // Armored tunic & sash
    c.fillStyle = cloakCol;
    c.strokeStyle = ink;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-7, -7);
    c.lineTo(8, -7);
    c.lineTo(10, 9);
    c.lineTo(-9, 10);
    c.closePath();
    c.fill();
    c.stroke();

    // Shoulder mantle highlight
    if (!hurt) {
        c.fillStyle = 'rgba(255,255,255,0.1)';
        c.beginPath();
        c.moveTo(-6, -6);
        c.lineTo(7, -6);
        c.lineTo(5, 1);
        c.lineTo(-4, 0);
        c.closePath();
        c.fill();
    }

    // Glowing belt buckle / scarf trim
    c.strokeStyle = hurt ? '#fff' : pal.accent;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-8, 4);
    c.lineTo(9, 3);
    c.stroke();

    // Arcane Dagger held forward

    const hasVisibleEnemy = !dashing && enemies.some(isEnemyVisible);
    const targetDaggerWave = hasVisibleEnemy ? Math.sin(tNow * 6) * 0.06 : 0;
    const daggerOwner = player._ref || player;
    const prevWave = daggerOwner._daggerWave || 0;
    daggerOwner._daggerWave = prevWave + (targetDaggerWave - prevWave) * 0.2;
    if (!hasVisibleEnemy && Math.abs(daggerOwner._daggerWave) < 0.001) {
        daggerOwner._daggerWave = 0;
    }

    c.save();
    c.translate(10, 3);
    c.rotate(0.28 + daggerOwner._daggerWave);
    c.fillStyle = '#e8f4f8';
    c.strokeStyle = ink;
    c.lineWidth = 1.3;
    c.beginPath();
    c.moveTo(0, -2);
    c.lineTo(11, 0);
    c.lineTo(0, 2.2);
    c.closePath();
    c.fill();
    c.stroke();
    c.strokeStyle = pal.accent;
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(2, 0);
    c.lineTo(10, 0);
    c.stroke();
    c.restore();

    // Pointed Dark Hood with rim trim
    c.fillStyle = hoodCol;
    c.strokeStyle = ink;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-11, -6);
    c.quadraticCurveTo(-13, -18, -2, -20);
    c.quadraticCurveTo(9, -19, 10, -7);
    c.quadraticCurveTo(2, -3, -11, -6);
    c.closePath();
    c.fill();
    c.stroke();

    // Hood hero rim highlight
    c.strokeStyle = hurt ? '#ffffff' : pal.accent;
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(-8, -12);
    c.quadraticCurveTo(0, -19.5, 8.5, -10);
    c.stroke();

    // Deep face shadow void
    if (!hurt) {
        c.fillStyle = '#05070d';
        c.beginPath();
        c.ellipse(2.5, -10, 5.2, 5.6, 0.1, 0, Math.PI * 2);
        c.fill();

        // Piercing glowing eyes
        c.fillStyle = pal.eye;
        c.beginPath();
        c.ellipse(1.2, -10.5, 1.8, 1.3, 0.25, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.ellipse(5.4, -10.5, 1.6, 1.2, -0.2, 0, Math.PI * 2);
        c.fill();
    }

    c.restore();
}

function drawEnemy(c, e, tNow) {
    const flash = e.hitFlash > 0;
    const chilled = e.slowTimer > 0;
    const hitPop = flash ? Math.min(1, e.hitFlash / 0.09) : 0;
    const sx = 1 + hitPop * 0.2;
    const sy = 1 - hitPop * 0.16;
    const facing = player && e.x > player.x ? -1 : 1;
    const bob = e.type === 'bat'
        ? Math.sin(e.phase * 1.4) * 3.5
        : Math.abs(Math.sin(e.phase * 0.85)) * -2.6;
    const ink = '#09060e';

    // Ground contact shadow
    c.fillStyle = 'rgba(0, 0, 0, 0.48)';
    c.beginPath();
    c.ellipse(e.x, e.y + e.r * 0.88, e.r * 0.98, e.r * 0.36, 0, 0, Math.PI * 2);
    c.fill();

    // Subtle chill aura underfoot if slowed
    if (chilled && !flash) {
        c.strokeStyle = 'rgba(123, 223, 242, 0.55)';
        c.lineWidth = 1.6;
        c.beginPath();
        c.ellipse(e.x, e.y + e.r * 0.85, e.r * 1.05, e.r * 0.4, 0, 0, Math.PI * 2);
        c.stroke();
    }

    c.save();
    c.translate(e.x, e.y + bob);

    if (e.type === 'boss') {
        const s = e.r / 34;
        const isFinal = !!e.isFinalBoss;
        const windup = e.bossState === 'dash_windup';
        const dashing = e.bossState === 'dash';
        const shakeX = windup ? (Math.random() - 0.5) * 4.5 : 0;
        const bossRgb = isFinal ? ({ '#7bdff2': '123, 223, 242', '#f5b942': '245, 185, 66', '#b388ff': '179, 136, 255' }[e.color] || '255, 46, 99') : null;
        const flameCol = isFinal ? bossRgb : (windup ? '255, 65, 95' : '255, 115, 38');

        c.translate(shakeX, 0);
        c.scale(s * sx, s * sy);

        // Rising cloak embers / flame aura behind boss
        for (let i = 0; i < 6; i++) {
            const p = (tNow * (1.2 + i * 0.18) + i * 0.21) % 1;
            const ex = Math.sin(tNow * 3.5 + i * 1.4) * (24 + p * 8) * (i % 2 === 0 ? 1 : -1);
            const ey = 14 - p * 54;
            c.fillStyle = `rgba(${flameCol}, ${(1 - p) * 0.72})`;
            c.beginPath();
            c.arc(ex, ey, 2.5 + (1 - p) * 4.2, 0, Math.PI * 2);
            c.fill();
        }

        // Billowing tattered cape
        const capeSway = Math.sin(tNow * 5 + e.phase * 0.3) * 4;
        c.fillStyle = flash ? '#ffffff' : (isFinal ? ({ '#7bdff2': '#102b3b', '#f5b942': '#3a2810', '#b388ff': '#24143c' }[e.color] || '#2a0918') : '#24141d');
        c.strokeStyle = ink;
        c.lineWidth = 2.4;
        c.beginPath();
        c.moveTo(-24, -14);
        c.lineTo(-34 - capeSway * 0.5, 22);
        c.lineTo(-22, 30);
        c.lineTo(-10, 24);
        c.lineTo(0, 32);
        c.lineTo(12, 24);
        c.lineTo(22, 30);
        c.lineTo(34 + capeSway * 0.5, 22);
        c.lineTo(24, -14);
        c.closePath();
        c.fill();
        c.stroke();

        // Crimson inner cape lining glow
        if (!flash) {
            c.fillStyle = isFinal ? ({ '#7bdff2': '#23617a', '#f5b942': '#8a5a16', '#b388ff': '#603c9b' }[e.color] || '#8f1238') : '#631426';
            c.beginPath();
            c.moveTo(-20, -6);
            c.lineTo(-26, 20);
            c.lineTo(26, 20);
            c.lineTo(20, -6);
            c.closePath();
            c.fill();
        }

        // Heavy armored torso & tabard
        c.fillStyle = flash ? '#ffffff' : (windup ? '#5c1424' : '#292230');
        c.strokeStyle = dashing ? '#ff4d6d' : ink;
        c.lineWidth = 2.4;
        c.beginPath();
        c.moveTo(-18, -14);
        c.lineTo(18, -14);
        c.lineTo(14, 20);
        c.lineTo(0, 26);
        c.lineTo(-14, 20);
        c.closePath();
        c.fill();
        c.stroke();

        // Golden chest plate trim & diamond crest
        c.fillStyle = flash ? '#fff' : CONFIG.COLORS.gold;
        c.fillRect(-4, -10, 8, 28);
        c.strokeStyle = ink;
        c.lineWidth = 1.4;
        c.strokeRect(-4, -10, 8, 28);

        // Spiked ornate pauldrons (shoulders)
        const drawPauldron = (dir) => {
            c.fillStyle = flash ? '#fff' : (isFinal ? '#4a1226' : '#382a38');
            c.strokeStyle = CONFIG.COLORS.gold;
            c.lineWidth = 2.2;
            c.beginPath();
            c.arc(dir * 21, -10, 12, Math.PI * 0.9, Math.PI * 2.1);
            c.lineTo(dir * 26, 1);
            c.lineTo(dir * 13, 2);
            c.closePath();
            c.fill();
            c.stroke();

            // Shoulder spike
            c.fillStyle = flash ? '#fff' : '#d6dae6';
            c.strokeStyle = ink;
            c.lineWidth = 1.6;
            c.beginPath();
            c.moveTo(dir * 22, -20);
            c.lineTo(dir * 31, -30);
            c.lineTo(dir * 27, -14);
            c.closePath();
            c.fill();
            c.stroke();
        };
        drawPauldron(-1);
        drawPauldron(1);

        // Hooded head & dark void face
        c.fillStyle = flash ? '#fff' : '#1b1420';
        c.strokeStyle = ink;
        c.lineWidth = 2.4;
        c.beginPath();
        c.arc(0, -18, 16, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        if (!flash) {
            c.fillStyle = '#07040a';
            c.beginPath();
            c.ellipse(0, -17, 10.5, 11.5, 0, 0, Math.PI * 2);
            c.fill();

            // Blazing angry eyes
            c.fillStyle = isFinal ? '#ff2e63' : '#ff9f1c';
            c.beginPath();
            c.moveTo(-8, -19); c.lineTo(-2, -16); c.lineTo(-7, -14); c.closePath();
            c.moveTo(8, -19); c.lineTo(2, -16); c.lineTo(7, -14); c.closePath();
            c.fill();
        }

        // 5-Point Ornate Golden Crown
        c.fillStyle = flash ? '#fff' : (isFinal ? '#ffbe0b' : CONFIG.COLORS.gold);
        c.strokeStyle = '#3b2104';
        c.lineWidth = 1.8;
        c.beginPath();
        c.moveTo(-15, -28);
        c.lineTo(-19, -43);
        c.lineTo(-8, -34);
        c.lineTo(0, -48);
        c.lineTo(8, -34);
        c.lineTo(19, -43);
        c.lineTo(15, -28);
        c.closePath();
        c.fill();
        c.stroke();

        if (!flash) {
            c.fillStyle = isFinal ? '#ff2e63' : '#e84855';
            c.beginPath();
            c.arc(0, -33, 2.8, 0, Math.PI * 2);
            c.fill();
        }
    } else if (e.type === 'bat') {
        const wing = Math.sin(e.phase * 2.1) * 6;
        const isCrimson = e.color === '#ff4d6d';
        const bodyCol = flash ? '#ffffff' : (chilled ? '#5ec2e6' : (isCrimson ? '#b82545' : '#4a286e'));
        const membraneCol = flash ? '#ffffff' : (chilled ? '#8be2fa' : (isCrimson ? '#ff4d6d' : '#7b42b8'));

        c.scale(sx, sy);

        // Outstretched scalloped bat wings with dark ink linework
        const drawWing = (dir) => {
            c.fillStyle = membraneCol;
            c.strokeStyle = ink;
            c.lineWidth = 1.6;
            c.beginPath();
            c.moveTo(dir * 4, -2);
            c.quadraticCurveTo(dir * 12, -11 - wing * 0.6, dir * 21, -5 - wing);
            c.quadraticCurveTo(dir * 15, 1 - wing * 0.3, dir * 14, 5 - wing * 0.2);
            c.quadraticCurveTo(dir * 9, 1, dir * 7, 6);
            c.quadraticCurveTo(dir * 4, 3, dir * 2, 4);
            c.closePath();
            c.fill();
            c.stroke();
        };
        drawWing(-1);
        drawWing(1);

        // Body & pointed ears
        c.fillStyle = bodyCol;
        c.strokeStyle = ink;
        c.lineWidth = 1.6;
        c.beginPath();
        c.ellipse(0, 1, 6.5, 8, 0, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        c.beginPath();
        c.moveTo(-5, -4); c.lineTo(-7, -12); c.lineTo(-1, -6);
        c.moveTo(5, -4); c.lineTo(7, -12); c.lineTo(1, -6);
        c.fill();
        c.stroke();

        if (!flash) {
            c.fillStyle = isCrimson ? '#ffe066' : '#ff6b77';
            c.fillRect(-3.5, -2.5, 2.2, 2.2);
            c.fillRect(1.5, -2.5, 2.2, 2.2);
        }
    } else if (e.type === 'brute') {
        c.scale(facing * sx, sy);
        const skinCol = flash ? '#ffffff' : (chilled ? '#66b9d9' : '#3a2b3d');
        const armorCol = flash ? '#ffffff' : '#524b5c';

        // Massive horned armored body
        c.fillStyle = skinCol;
        c.strokeStyle = ink;
        c.lineWidth = 2.2;
        c.beginPath();
        c.ellipse(0, 2, 18, 19, 0, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        // Dark cel-shaded lower half
        if (!flash) {
            c.fillStyle = 'rgba(0,0,0,0.28)';
            c.beginPath();
            c.arc(0, 5, 16, 0.2, Math.PI - 0.2);
            c.fill();
        }

        // Curved ivory horns
        c.fillStyle = flash ? '#fff' : '#dfd8c8';
        c.strokeStyle = ink;
        c.lineWidth = 1.8;
        c.beginPath();
        c.moveTo(-9, -12);
        c.quadraticCurveTo(-20, -18, -19, -28);
        c.quadraticCurveTo(-12, -20, -4, -15);
        c.closePath();
        c.fill();
        c.stroke();

        c.beginPath();
        c.moveTo(9, -12);
        c.quadraticCurveTo(20, -18, 19, -28);
        c.quadraticCurveTo(12, -20, 4, -15);
        c.closePath();
        c.fill();
        c.stroke();

        // Spiked steel shoulder pauldrons
        c.fillStyle = armorCol;
        c.beginPath();
        c.ellipse(-15, -3, 7, 8, 0.35, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.beginPath();
        c.ellipse(15, -3, 7, 8, -0.35, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        // Leather war belt
        c.fillStyle = flash ? '#fff' : '#5e3a24';
        c.fillRect(-14, 9, 28, 5.5);
        c.strokeRect(-14, 9, 28, 5.5);
        c.fillStyle = CONFIG.COLORS.gold;
        c.fillRect(-3.5, 8.5, 7, 6.5);

        // Glowing fierce eyes & tusks
        if (!flash) {
            c.fillStyle = chilled ? '#c9f6ff' : '#ff4d6d';
            c.fillRect(-2, -6, 4.5, 3.2);
            c.fillRect(5, -6, 4, 3.2);

            c.fillStyle = '#efe9dc';
            c.beginPath();
            c.moveTo(1, 2); c.lineTo(3, -1); c.lineTo(5, 2);
            c.fill();
        }
    } else if (e.type === 'spitter') {
        c.scale(facing * sx, sy);
        const charge = e.shootTimer < 0.9 ? Math.max(0, Math.min(1, 1 - e.shootTimer / 0.9)) : 0;
        const bodyCol = flash ? '#ffffff' : (chilled ? '#66c9e0' : '#2a333c');

        // Hunched beast body
        c.fillStyle = bodyCol;
        c.strokeStyle = ink;
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(-1, 2, 13, 12, -0.15, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        // Spiky toxic ridge on back
        c.fillStyle = flash ? '#fff' : (chilled ? '#9be7ff' : '#3a4a52');
        c.beginPath();
        c.moveTo(-12, -4); c.lineTo(-10, -13); c.lineTo(-4, -8);
        c.lineTo(-1, -15); c.lineTo(4, -8);
        c.closePath();
        c.fill();
        c.stroke();

        // Glowing toxic acid sac & snarling mouth telegraph
        if (!flash) {
            c.fillStyle = `rgba(118, 255, 3, ${0.3 + charge * 0.45})`;
            c.beginPath();
            c.arc(11, 2, 5 + charge * 4.5, 0, Math.PI * 2);
            c.fill();

            c.fillStyle = charge > 0.35 ? '#c6ff00' : '#64dd17';
            c.beginPath();
            c.ellipse(10, 2, 4.5 + charge * 1.8, 3 + charge * 1.4, 0, 0, Math.PI * 2);
            c.fill();

            c.fillStyle = '#ccff90';
            c.fillRect(3, -5, 3.2, 2.8);
            c.fillRect(8, -4.5, 2.6, 2.5);
        }
    } else {
        // Stalker — hunched shadow wolf-fiend
        c.scale(facing * sx, sy);
        const bodyCol = flash ? '#ffffff' : (chilled ? '#5dbbe0' : '#2d2236');
        const maneCol = flash ? '#ffffff' : (chilled ? '#9be7ff' : '#4a1c30');

        // Jagged fur mane along back
        c.fillStyle = maneCol;
        c.strokeStyle = ink;
        c.lineWidth = 1.8;
        c.beginPath();
        c.moveTo(-13, 2);
        c.lineTo(-16, -6);
        c.lineTo(-9, -7);
        c.lineTo(-8, -14);
        c.lineTo(-1, -10);
        c.lineTo(5, -15);
        c.lineTo(9, -6);
        c.closePath();
        c.fill();
        c.stroke();

        // Muscular body
        c.fillStyle = bodyCol;
        c.strokeStyle = ink;
        c.lineWidth = 1.9;
        c.beginPath();
        c.ellipse(0, 2, 12.5, 11, 0.12, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        // Clawed reaching arm
        const clawReach = Math.sin(e.phase * 1.2) * 2.5;
        c.strokeStyle = flash ? '#fff' : '#806b8e';
        c.lineWidth = 2.6;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(6, 3);
        c.lineTo(14 + clawReach, 6);
        c.stroke();

        // Glowing crimson-amber eyes & sharp grin
        if (!flash) {
            c.fillStyle = chilled ? '#c9f6ff' : '#ff4d6d';
            c.beginPath();
            c.moveTo(1, -5); c.lineTo(5, -3); c.lineTo(2, -1.5); c.closePath();
            c.moveTo(7, -5); c.lineTo(10, -3.5); c.lineTo(7, -2); c.closePath();
            c.fill();

            c.fillStyle = '#f3f4f6';
            c.beginPath();
            c.moveTo(5, 3); c.lineTo(7, 6); c.lineTo(8.5, 3);
            c.moveTo(9, 3); c.lineTo(10.5, 5.5); c.lineTo(11.5, 3);
            c.fill();
        }
    }

    c.restore();
}

function drawEnemyProjectile(c, p, tNow) {
    const isAcid = p.kind === 'acid';
    const projectilePalette = p.kind === 'ice' ? ['rgba(123, 223, 242, 0.32)', '#7bdff2', '#123b4b', '#e6fbff'] : p.kind === 'fire' ? ['rgba(245, 185, 66, 0.32)', '#f5b942', '#4b260b', '#fff0c2'] : p.kind === 'void' ? ['rgba(179, 136, 255, 0.36)', '#b388ff', '#241044', '#f3eaff'] : ['rgba(255, 46, 99, 0.32)', '#ff2e63', '#360412', '#ffe0ea'];
    const pulse = 0.9 + Math.sin(tNow * 18 + p.x * 0.05) * 0.12;

    c.save();
    c.translate(p.x, p.y);

    if (isAcid) {
        c.fillStyle = 'rgba(118, 255, 3, 0.28)';
        c.beginPath();
        c.arc(0, 0, p.r * 1.75 * pulse, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = '#76ff03';
        c.strokeStyle = '#1b4004';
        c.lineWidth = 1.6;
        c.beginPath();
        c.arc(0, 0, p.r * pulse, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        c.fillStyle = '#e8ffbd';
        c.beginPath();
        c.arc(-p.r * 0.25, -p.r * 0.25, p.r * 0.35, 0, Math.PI * 2);
        c.fill();
    } else {
        c.fillStyle = projectilePalette[0];
        c.beginPath();
        c.arc(0, 0, p.r * 1.8 * pulse, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = projectilePalette[1];
        c.strokeStyle = projectilePalette[2];
        c.lineWidth = 1.6;
        c.beginPath();
        c.arc(0, 0, p.r * pulse, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        c.fillStyle = projectilePalette[3];
        c.beginPath();
        c.arc(-p.r * 0.2, -p.r * 0.2, p.r * 0.4, 0, Math.PI * 2);
        c.fill();
    }

    c.restore();
}

// =========================================================================
// Props, Pickups & Biome Atmosphere Renderers
// =========================================================================
function addUrnDebris(x, y) {
    if (urnDebris.length >= 14) urnDebris.shift();
    const pieces = [];
    const count = 4 + Math.floor(Math.random() * 2);
    for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.55;
        const dist = 5 + Math.random() * 11;
        pieces.push({
            dx: Math.cos(ang) * dist,
            dy: Math.sin(ang) * dist * 0.72 + 4,
            rot: Math.random() * Math.PI * 2,
            w: 4.5 + Math.random() * 3.5,
            h: 3.5 + Math.random() * 2.5,
            col: i === 0 ? '#8c5d3c' : (i % 2 === 0 ? '#5c3a23' : '#b5844a')
        });
    }
    urnDebris.push({
        x, y,
        life: 12,
        maxLife: 12,
        pieces
    });
}

function drawUrnDebris(c) {
    if (urnDebris.length === 0) return;
    for (const d of urnDebris) {
        const a = Math.min(1, d.life / 3);
        c.save();
        c.globalAlpha = a * 0.92;
        c.translate(d.x, d.y);

        // Dark spilled residue shadow
        c.fillStyle = 'rgba(0, 0, 0, 0.36)';
        c.beginPath();
        c.ellipse(0, 6, 15, 7, 0, 0, Math.PI * 2);
        c.fill();

        // Scattered broken terracotta sherds
        for (const sh of d.pieces) {
            c.save();
            c.translate(sh.dx, sh.dy);
            c.rotate(sh.rot);
            c.fillStyle = sh.col;
            c.strokeStyle = '#170d08';
            c.lineWidth = 1.2;
            c.beginPath();
            c.moveTo(-sh.w, -sh.h * 0.5);
            c.lineTo(sh.w * 0.7, -sh.h);
            c.lineTo(sh.w, sh.h * 0.65);
            c.lineTo(-sh.w * 0.4, sh.h);
            c.closePath();
            c.fill();
            c.stroke();
            c.restore();
        }

        // Tiny glowing rune splinter
        c.fillStyle = 'rgba(60, 227, 208, 0.75)';
        c.beginPath();
        c.arc(2, 5, 1.8, 0, Math.PI * 2);
        c.fill();

        c.restore();
    }
}

function drawUrn(c, pr, tNow) {
    if (pr._seed === undefined) pr._seed = Math.random() * 100;
    const flash = pr.hitFlash > 0;
    const damaged = pr.hp < 10;
    const shake = flash ? Math.sin(tNow * 65 + pr._seed) * 2.4 : 0;
    const tilt = ((pr._seed % 1) - 0.5) * 0.14;
    const pulse = 0.55 + Math.sin(tNow * 3.8 + pr._seed) * 0.45;
    const ink = '#170d08';

    // Ground contact shadow
    c.fillStyle = 'rgba(0, 0, 0, 0.5)';
    c.beginPath();
    c.ellipse(pr.x, pr.y + 11.5, 12.5, 5.2, 0, 0, Math.PI * 2);
    c.fill();

    c.save();
    c.translate(pr.x + shake, pr.y);
    c.rotate(tilt);

    // Twin curved amphora handles
    c.strokeStyle = ink;
    c.lineWidth = 4.6;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(-9.5, -4, 4.5, Math.PI * 0.55, Math.PI * 1.55);
    c.stroke();
    c.beginPath();
    c.arc(9.5, -4, 4.5, -Math.PI * 0.55, Math.PI * 0.45);
    c.stroke();

    c.strokeStyle = flash ? '#ffffff' : '#85583a';
    c.lineWidth = 2.4;
    c.beginPath();
    c.arc(-9.5, -4, 4.5, Math.PI * 0.55, Math.PI * 1.55);
    c.stroke();
    c.beginPath();
    c.arc(9.5, -4, 4.5, -Math.PI * 0.55, Math.PI * 0.45);
    c.stroke();

    // Terracotta jar body path
    const bodyPath = () => {
        c.beginPath();
        c.moveTo(-6, -10);
        c.quadraticCurveTo(-13, -3, -10.5, 6);
        c.quadraticCurveTo(-7.5, 12, 0, 12);
        c.quadraticCurveTo(7.5, 12, 10.5, 6);
        c.quadraticCurveTo(13, -3, 6, -10);
        c.closePath();
    };

    bodyPath();
    c.fillStyle = flash ? '#ffffff' : '#6e472d';
    c.fill();

    // Cel-shaded directional light + brass bands clipped inside
    if (!flash) {
        c.save();
        bodyPath();
        c.clip();

        // Warm lit top-left highlight
        c.fillStyle = '#9c6c45';
        c.beginPath();
        c.ellipse(-5.5, -2, 6.5, 10.5, 0.25, 0, Math.PI * 2);
        c.fill();

        // Cool dark right shadow crescent
        c.fillStyle = 'rgba(24, 10, 5, 0.36)';
        c.beginPath();
        c.ellipse(7.5, 4, 8, 12, -0.2, 0, Math.PI * 2);
        c.fill();

        // Decorative antique gold bands
        c.strokeStyle = CONFIG.COLORS.gold;
        c.lineWidth = 2.2;
        c.beginPath();
        c.moveTo(-12, -5.5);
        c.quadraticCurveTo(0, -3, 12, -5.5);
        c.moveTo(-11, 7.2);
        c.quadraticCurveTo(0, 9.5, 11, 7.2);
        c.stroke();

        // Crack lines if partially chipped
        if (damaged) {
            c.strokeStyle = '#1d0d06';
            c.lineWidth = 1.5;
            c.beginPath();
            c.moveTo(-2, -9);
            c.lineTo(1, -2);
            c.lineTo(-3, 4);
            c.stroke();
        }
        c.restore();
    }

    // Crisp outer dark ink contour
    bodyPath();
    c.strokeStyle = ink;
    c.lineWidth = 1.9;
    c.stroke();

    // Flared gold-rimmed mouth lip & hollow opening
    c.fillStyle = flash ? '#ffffff' : '#b58432';
    c.strokeStyle = ink;
    c.lineWidth = 1.6;
    c.beginPath();
    c.ellipse(0, -10.5, 7.5, 3.2, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    if (!flash) {
        c.fillStyle = '#1b0f08';
        c.beginPath();
        c.ellipse(0, -10.6, 5.2, 1.8, 0, 0, Math.PI * 2);
        c.fill();

        // Glowing carved arcane teal rune on belly
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.fillStyle = `rgba(60, 227, 208, ${0.22 + pulse * 0.24})`;
        c.beginPath();
        c.arc(0, 1.5, 5.5 + pulse * 1.5, 0, Math.PI * 2);
        c.fill();
        c.restore();

        c.fillStyle = '#73fff0';
        c.beginPath();
        c.moveTo(0, -2.5);
        c.lineTo(3.2, 1.5);
        c.lineTo(0, 5.5);
        c.lineTo(-3.2, 1.5);
        c.closePath();
        c.fill();
    }

    c.restore();
}

function drawPickup(c, pk, tNow) {
    const seed = pk._seed !== undefined
        ? pk._seed
        : (pk._seed = ((pk.x * 0.13 + pk.y * 0.07) % 6.28 + 6.28) % 6.28);
    const bob = pk.magnetized ? 0 : Math.sin(tNow * 4.2 + seed) * 2.2;
    const py = pk.y + bob;

    // Fast pull-trail behind magnetized gems & coins
    if (pk.magnetized && player && (pk.type === 'xp' || pk.type === 'coin')) {
        const dx = pk.x - player.x;
        const dy = pk.y - player.y;
        const d = Math.hypot(dx, dy) || 1;
        const tailLen = pk.superPull ? 26 : 14;
        const rgb = pk.type === 'coin' || pk.color === CONFIG.COLORS.gold
            ? '245, 185, 66'
            : '60, 227, 208';
        c.save();
        c.globalCompositeOperation = 'lighter';
        const grad = c.createLinearGradient(pk.x, py, pk.x + (dx / d) * tailLen, py + (dy / d) * tailLen);
        grad.addColorStop(0, `rgba(${rgb}, 0.65)`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        c.strokeStyle = grad;
        c.lineWidth = pk.superPull ? 4.2 : 2.6;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(pk.x, py);
        c.lineTo(pk.x + (dx / d) * tailLen, py + (dy / d) * tailLen);
        c.stroke();
        c.restore();
    }

    // Contact shadow
    c.fillStyle = 'rgba(0, 0, 0, 0.48)';
    c.beginPath();
    c.ellipse(pk.x, pk.y + (pk.type === 'coin' ? 5.5 : 8), pk.r * 0.9, pk.r * 0.36, 0, 0, Math.PI * 2);
    c.fill();

    if (pk.type === 'xp') {
        const isGold = pk.color === CONFIG.COLORS.gold || pk.val >= 15;
        const isCyan = !isGold && (pk.color === '#64dfdf' || pk.val >= 8);
        const h = pk.r * 1.42;
        const w = pk.r * 0.92;
        const haloRgb = isGold ? '245, 185, 66' : (isCyan ? '100, 223, 255' : '60, 227, 208');
        const colBase = isGold ? '#f5b942' : (isCyan ? '#33c9e8' : '#24bfb6');
        const colLit = isGold ? '#fff0a6' : (isCyan ? '#b5f8ff' : '#85fff4');
        const colDark = isGold ? '#b56e12' : (isCyan ? '#146b8f' : '#106875');
        const ink = isGold ? '#331c03' : '#06202e';

        // Soft arcane glow halo
        c.fillStyle = `rgba(${haloRgb}, ${isGold ? 0.3 : 0.22})`;
        c.beginPath();
        c.arc(pk.x, py, pk.r * 1.5, 0, Math.PI * 2);
        c.fill();

        // Faceted crystal silhouette
        c.beginPath();
        c.moveTo(pk.x, py - h);
        c.lineTo(pk.x + w, py - h * 0.14);
        c.lineTo(pk.x + w * 0.72, py + h * 0.52);
        c.lineTo(pk.x, py + h * 0.96);
        c.lineTo(pk.x - w * 0.72, py + h * 0.52);
        c.lineTo(pk.x - w, py - h * 0.14);
        c.closePath();
        c.fillStyle = colBase;
        c.fill();

        // Lit top-left facet
        c.fillStyle = colLit;
        c.beginPath();
        c.moveTo(pk.x, py - h + 1);
        c.lineTo(pk.x - w + 1, py - h * 0.14);
        c.lineTo(pk.x, py + h * 0.08);
        c.closePath();
        c.fill();

        // Shaded bottom-right facet
        c.fillStyle = colDark;
        c.beginPath();
        c.moveTo(pk.x + w - 0.8, py - h * 0.14);
        c.lineTo(pk.x + w * 0.68, py + h * 0.5);
        c.lineTo(pk.x, py + h * 0.92);
        c.lineTo(pk.x, py + h * 0.08);
        c.closePath();
        c.fill();

        // Crisp dark ink outline
        c.strokeStyle = ink;
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(pk.x, py - h);
        c.lineTo(pk.x + w, py - h * 0.14);
        c.lineTo(pk.x + w * 0.72, py + h * 0.52);
        c.lineTo(pk.x, py + h * 0.96);
        c.lineTo(pk.x - w * 0.72, py + h * 0.52);
        c.lineTo(pk.x - w, py - h * 0.14);
        c.closePath();
        c.stroke();

        // Tiny bright top glint
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(pk.x - w * 0.28, py - h * 0.36, 1.35, 0, Math.PI * 2);
        c.fill();
    } else if (pk.type === 'coin') {
        const r = pk.r * 1.15;
        const ry = r * 0.76;
        const shine = Math.sin(tNow * 5 + seed);

        // Soft warm glint halo
        c.fillStyle = 'rgba(245, 185, 66, 0.22)';
        c.beginPath();
        c.ellipse(pk.x, py, r * 1.5, ry * 1.5, 0, 0, Math.PI * 2);
        c.fill();

        // Beveled 3D bronze side edge underneath
        c.fillStyle = '#8c550a';
        c.strokeStyle = '#2b1604';
        c.lineWidth = 1.4;
        c.beginPath();
        c.ellipse(pk.x, py + 2.2, r, ry, 0, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        // Bright gold coin top face
        c.fillStyle = CONFIG.COLORS.gold;
        c.beginPath();
        c.ellipse(pk.x, py, r, ry, 0, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        // Stamped inner highlight bevel ring
        c.strokeStyle = '#fff0a6';
        c.lineWidth = 1.2;
        c.beginPath();
        c.ellipse(pk.x, py, r * 0.66, ry * 0.64, 0, 0, Math.PI * 2);
        c.stroke();

        // Periodic coin sparkle
        if (shine > 0.45) {
            c.fillStyle = '#ffffff';
            c.beginPath();
            c.arc(pk.x - r * 0.32, py - ry * 0.28, 1.5, 0, Math.PI * 2);
            c.fill();
        }
    } else if (pk.type === 'magnet') {
        const pulse = 1 + Math.sin(tNow * 7 + seed) * 0.14;
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.fillStyle = 'rgba(60, 227, 208, 0.28)';
        c.beginPath();
        c.arc(pk.x, py, 14 * pulse, 0, Math.PI * 2);
        c.fill();
        c.restore();

        // Dark-outlined teal rune medallion
        c.fillStyle = '#0e2d38';
        c.strokeStyle = CONFIG.COLORS.teal;
        c.lineWidth = 2.2;
        c.beginPath();
        c.arc(pk.x, py, 8.5, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        // Inner crisp horseshoe / arcane ring icon
        c.strokeStyle = '#c8fff9';
        c.lineWidth = 2.4;
        c.beginPath();
        c.arc(pk.x, py, 4.4, Math.PI * 0.85, Math.PI * 2.15);
        c.stroke();

        c.fillStyle = '#ff6b77';
        c.fillRect(pk.x - 5.2, py + 1.2, 2.6, 3.2);
        c.fillStyle = '#ffffff';
        c.fillRect(pk.x + 2.6, py + 1.2, 2.6, 3.2);
    } else if (pk.type === 'overdrive') {
        const pulse = 1 + Math.sin(tNow * 10 + seed) * 0.16;
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.fillStyle = 'rgba(245, 185, 66, 0.3)';
        c.beginPath();
        c.arc(pk.x, py, 15 * pulse, 0, Math.PI * 2);
        c.fill();
        c.restore();

        c.save();
        c.translate(pk.x, py);
        c.rotate(Math.sin(tNow * 3 + seed) * 0.18);

        // Radiant 4-point star behind relic
        c.fillStyle = '#ffe58f';
        c.beginPath();
        for (let i = 0; i < 8; i++) {
            const ang = (i / 8) * Math.PI * 2 + tNow * 2;
            const rad = i % 2 === 0 ? 11.5 : 4;
            if (i === 0) c.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
            else c.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        }
        c.closePath();
        c.fill();

        // Ink-outlined golden core diamond
        c.fillStyle = CONFIG.COLORS.gold;
        c.strokeStyle = '#331c03';
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(0, -8.5);
        c.lineTo(7, 0);
        c.lineTo(0, 8.5);
        c.lineTo(-7, 0);
        c.closePath();
        c.fill();
        c.stroke();

        c.fillStyle = '#fffbe0';
        c.beginPath();
        c.arc(-1.5, -2, 2, 0, Math.PI * 2);
        c.fill();
        c.restore();
    } else {
        // Cel-shaded ruby Healing Heart
        const pulse = 1 + Math.sin(tNow * 5.2 + seed) * 0.08;
        c.fillStyle = 'rgba(232, 72, 85, 0.28)';
        c.beginPath();
        c.arc(pk.x, py + 1, 11.5 * pulse, 0, Math.PI * 2);
        c.fill();

        c.save();
        c.translate(pk.x, py);
        c.scale(pulse, pulse);
        c.fillStyle = CONFIG.COLORS.crimson;
        c.strokeStyle = '#33080e';
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(0, 7.5);
        c.bezierCurveTo(-9.5, 2, -9.5, -6.5, -3.5, -6.5);
        c.bezierCurveTo(-1, -6.5, 0, -4.4, 0, -3.4);
        c.bezierCurveTo(0, -4.4, 1, -6.5, 3.5, -6.5);
        c.bezierCurveTo(9.5, -6.5, 9.5, 2, 0, 7.5);
        c.closePath();
        c.fill();
        c.stroke();

        // Specular ruby highlight
        c.fillStyle = '#ffd1d6';
        c.beginPath();
        c.ellipse(-3.2, -3.2, 2.2, 1.3, -0.5, 0, Math.PI * 2);
        c.fill();
        c.restore();
    }
}

function drawAmbientMotes(c) {
    if (ambientMotes.length === 0) return;
    const biome = getActiveBiomeKind();
    const tNow = gameState === 'menu' ? performance.now() * 0.001 : runTime;

    c.save();
    if (biome !== 'frost') c.globalCompositeOperation = 'lighter';

    for (const m of ambientMotes) {
        const mx = m.x;
        const my = m.y;
        const twinkle = 0.72 + Math.sin(tNow * 2.6 + (m.phase || 0)) * 0.28;
        c.globalAlpha = m.a * twinkle;

        if (biome === 'frost') {
            c.fillStyle = m.r > 2.2 ? '#e6f7ff' : (m.color || '#9be7ff');
            if (m.r > 2.2) {
                // Crisp 6-ray falling snowflake
                c.strokeStyle = '#d9f4ff';
                c.lineWidth = 1.1;
                const sr = m.r * 1.4;
                c.beginPath();
                c.moveTo(mx - sr, my); c.lineTo(mx + sr, my);
                c.moveTo(mx, my - sr); c.lineTo(mx, my + sr);
                c.moveTo(mx - sr * 0.7, my - sr * 0.7); c.lineTo(mx + sr * 0.7, my + sr * 0.7);
                c.moveTo(mx + sr * 0.7, my - sr * 0.7); c.lineTo(mx - sr * 0.7, my + sr * 0.7);
                c.stroke();
            } else {
                c.beginPath();
                c.arc(mx, my, m.r, 0, Math.PI * 2);
                c.fill();
            }
        } else if (biome === 'citadel') {
            // Elongated glowing rising ember streak
            c.strokeStyle = m.color || '#ff6b77';
            c.lineWidth = m.r * 1.1;
            c.lineCap = 'round';
            c.beginPath();
            c.moveTo(mx, my);
            c.lineTo(mx - Math.sin(tNow * 3 + (m.phase || 0)) * 2.2, my + 5 + m.r * 2.2);
            c.stroke();
        } else {
            // Layered arcane firefly halo
            c.fillStyle = m.color || CONFIG.COLORS.teal;
            c.beginPath();
            c.arc(mx, my, m.r * 1.9, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#ffffff';
            c.beginPath();
            c.arc(mx, my, m.r * 0.65, 0, Math.PI * 2);
            c.fill();
        }
    }

    c.restore();
}

// =========================================================================
// 9. RENDERER (Fast Layered Glow — No Expensive shadowBlur Loops)
// =========================================================================
function render() {
    ctx.save();
    const sx = screenShake > 0 ? (Math.random() - 0.5) * screenShake : 0;
    const sy = screenShake > 0 ? (Math.random() - 0.5) * screenShake : 0;

    // Clear background
    ctx.fillStyle = CONFIG.COLORS.obsidian;
    ctx.fillRect(0, 0, viewW, viewH);

    // World transform + smooth village cutscene zoom
    const z = window._villageZoomCurrent || 1;
    if (z !== 1) {
        ctx.translate(viewW / 2, viewH / 2);
        ctx.scale(z, z);
        ctx.translate(-viewW / 2, -viewH / 2);
    }
    ctx.translate(viewW / 2 - cam.x + sx, viewH / 2 - cam.y + sy);



    // 1. Cached 2.5D cobblestone arena + glowing sanctuary rune circles
    drawFloor(ctx);

    // Skip everything that is outside the screen (with a safety margin)
    const halfW = viewW / 2 + 90, halfH = viewH / 2 + 90;
    const seen = o => Math.abs(o.x - cam.x) < halfW && Math.abs(o.y - cam.y) < halfH;

    // 2. Fire patches
    for (const f of firePatches) {
        if (seen(f)) drawFirePatch(ctx, f, runTime);
    }

    // 3. Frost Novas
    for (const n of novas) {
        drawFrostNova(ctx, n);
    }

    // 4. Shattered Urn Debris & Destructible Arcane Urns
    drawUrnDebris(ctx);
    for (const pr of props) {
        if (seen(pr)) drawUrn(ctx, pr, runTime);
    }

    // 5. Pickups (faceted XP crystals, beveled coins, glowing relics)
    for (const pk of pickups) {
        if (seen(pk)) drawPickup(ctx, pk, runTime);
    }

    // 6. Boss Dash Telegraph Lines
    for (const e of enemies) {
        if (e.type === 'boss' && e.bossState === 'dash_windup') {
            drawBossTelegraph(ctx, e, runTime);
        }
    }

    // 7. Enemies (cel-shaded ink sprites + squash & stretch)
    for (const e of enemies) {
        drawEnemy(ctx, e, runTime);
    }

    // 8. Dash Afterimages
    drawDashGhosts(ctx);

    // 9. Player + Hero Aura + Overdrive Ring + Runic Blades
    if (player) {
        if (window.NWAllies) {
            window.NWAllies.drawAllies(ctx, (c, ally) => {
                const realPlayer = player;
                const prevHero = (typeof saveData !== 'undefined') ? saveData.selectedHero : null;

                const allySpeed = Math.hypot(ally.vx || 0, ally.vy || 0);
                const allyMoving = allySpeed > 18;

                let allyFacing = ally.facing;
                if (!allyFacing) {
                    if ((ally.vx || 0) < -12) ally._lastFacing = -1;
                    else if ((ally.vx || 0) > 12) ally._lastFacing = 1;
                    allyFacing = ally._lastFacing || realPlayer.facing || 1;
                }

                player = Object.assign({}, realPlayer, {
                    _ref: ally,
                    x: ally.x,
                    y: ally.y,
                    radius: ally.radius,
                    color: ally.color,
                    moving: allyMoving,
                    bob: ally.bob || 0,
                    facing: allyFacing,
                    tilt: (ally.vx || 0) * 0.0008,
                    hurtFlash: 0,
                    invuln: 0,
                    lastAtkTime: ally.lastAtkTime !== undefined ? ally.lastAtkTime : -9,
                    lastCastTime: ally.lastCastTime !== undefined ? ally.lastCastTime : -9
                });

                if (typeof saveData !== 'undefined') {
                    saveData.selectedHero = ally.id;
                }

                drawPlayer(c);

                player = realPlayer;
                if (typeof saveData !== 'undefined' && prevHero !== null) {
                    saveData.selectedHero = prevHero;
                }
            });
        }

        drawPlayer(ctx);
        drawRunicBlades(ctx);
    }


    // 10. Projectiles (elongated trails + dark-ink bolts)
    for (const p of projectiles) {
        drawBoltProjectile(ctx, p);
    }

    for (const p of enemyProjectiles) {
        drawEnemyProjectile(ctx, p, runTime);
    }

    // 11. Chain Lightning Arcs
    for (const l of lightnings) {
        drawLightningArc(ctx, l);
    }

    // 12. Particles
    for (const p of particles) {
        if (!seen(p)) continue;
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 13. Floating Damage Numbers (Crit highlight)
    drawDamageTexts(ctx);

    // 14. Biome-Adaptive Ambient Motes (wisps / snow / embers)
    drawAmbientMotes(ctx);

    ctx.restore();

    // 15. Faint Moonlight Vignette (cached)
    if (cachedVig) {
        ctx.drawImage(cachedVig, 0, 0, viewW, viewH);
    }

    // 16. Low-HP Danger Vignette (cached pulsing)
    if (player && gameState === 'playing' && player.hp > 0 && player.hp / player.maxHp < 0.25 && cachedDangerVig) {
        ctx.save();
        ctx.globalAlpha = 0.45 + Math.sin(runTime * 7) * 0.25;
        ctx.drawImage(cachedDangerVig, 0, 0, viewW, viewH);
        ctx.restore();
    }

    // 17. Off-screen Boss Direction Indicator
    if (gameState === 'playing') {
        const boss = enemies.find(e => e.type === 'boss');
        if (boss) {
            const bScreenX = viewW / 2 + (boss.x - cam.x);
            const bScreenY = viewH / 2 + (boss.y - cam.y);
            const pad = 34;
            if (bScreenX < pad || bScreenX > viewW - pad || bScreenY < pad || bScreenY > viewH - pad) {
                const ang = Math.atan2(bScreenY - viewH / 2, bScreenX - viewW / 2);
                const ix = Math.max(pad, Math.min(viewW - pad, bScreenX));
                const iy = Math.max(pad + 26, Math.min(viewH - pad, bScreenY));
                ctx.save();
                ctx.translate(ix, iy);
                ctx.rotate(ang);
                ctx.fillStyle = CONFIG.COLORS.gold;
                ctx.strokeStyle = '#3a0d16';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(14, 0);
                ctx.lineTo(-9, -9);
                ctx.lineTo(-5, 0);
                ctx.lineTo(-9, 9);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                ctx.restore();
            }
        }
    }

    // 18. Floating Touch Joystick
    if (Input.joyActive && gameState === 'playing') {
        ctx.save();
        ctx.strokeStyle = 'rgba(245, 185, 66, 0.45)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(Input.joyOriginX, Input.joyOriginY, Input.joyMaxRadius, 0, Math.PI * 2);
        ctx.stroke();

        const dx = Input.joyCurX - Input.joyOriginX;
        const dy = Input.joyCurY - Input.joyOriginY;
        const d = Math.hypot(dx, dy);
        const clamped = Math.min(d, Input.joyMaxRadius);
        const kx = Input.joyOriginX + (d > 0 ? (dx / d) * clamped : 0);
        const ky = Input.joyOriginY + (d > 0 ? (dy / d) * clamped : 0);

        ctx.fillStyle = 'rgba(60, 227, 208, 0.55)';
        ctx.beginPath();
        ctx.arc(kx, ky, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// =========================================================================
// 10. UI & STATE MANAGEMENT
// =========================================================================
function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function bankRunProgress() {
    const unbanked = runGold - bankedGold;
    if (unbanked > 0) {
        saveData.gold += unbanked;
        bankedGold = runGold;
    }
    if (runTime > saveData.bestTime) {
        saveData.bestTime = runTime;
    }
    persistSave();
}

function checkPortraitPause() {
    if (portraitMq.matches && gameState === 'playing') {
        pauseGame();
    }
}

function applyLanguage() {
    document.documentElement.lang = saveData.lang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
        el.textContent = t(el.getAttribute('data-i18n'));
    });
    document.getElementById('bossName').textContent = t('bossName');
    document.getElementById('rotateTitle').textContent = t('rotateTitle');
    document.getElementById('rotateSub').textContent = t('rotateSub');
    document.querySelectorAll('.lang-btn').forEach(btn => {
        const active = btn.getAttribute('data-lang') === saveData.lang;
        btn.className = `lang-btn px-2.5 py-0.5 text-xs font-bold rounded transition ${active ? 'bg-[#f5b942] text-[#141006]' : 'text-gray-300 hover:text-white'}`;
    });
    document.getElementById('menuGold').textContent = saveData.gold;
    document.getElementById('shopGold').textContent = saveData.gold;
    document.getElementById('menuBestTime').textContent = formatTime(saveData.bestTime);
    if (!document.getElementById('shopScreen').classList.contains('hidden')) renderShop();
}

// DOM writes force style/layout work, so only write values that really changed.
const hudCache = new Map();
const hudEls = new Map();
function hudEl(id) {
    let el = hudEls.get(id);
    if (!el) { el = document.getElementById(id); hudEls.set(id, el); }
    return el;
}
function hudSet(id, prop, value) {
    const key = id + prop;
    value = String(value);
    if (hudCache.get(key) === value) return;
    hudCache.set(key, value);
    if (prop === 'width') hudEl(id).style.width = value;
    else hudEl(id).textContent = value;
}

function updateHUD() {

    const timerVal = (zoneSystem.activeZone === 'swamp' && zoneSystem.swampStarted && !zoneSystem.swampCleared)
        ? zoneSystem.swampTimer
        : runTime;
    hudSet('hudTimer', 'text', formatTime(timerVal));

    if (!player) return;
    hudSet('hudLevel', 'text', player.level);
    hudSet('hudHpFill', 'width', `${Math.max(0, (player.hp / player.maxHp) * 100).toFixed(1)}%`);
    hudSet('hudHpText', 'text', `${Math.ceil(player.hp)} / ${player.maxHp}`);
    hudSet('hudXpFill', 'width', `${Math.min(100, (player.xp / player.nextXp) * 100).toFixed(1)}%`);
    hudSet('hudKills', 'text', kills);
    hudSet('hudGold', 'text', runGold);

    // Weapon cooldown fill overlays
    for (const id of ['bolt', 'nova', 'lightning', 'firetrail']) {
        const el = weaponCooldownEls[id];
        if (!el) continue;
        const ratio = Math.max(0, Math.min(1, weaponTimers[id] / (weaponMaxCd[id] || 1)));
        const tf = `scaleY(${ratio.toFixed(2)})`;
        if (el.nwTf !== tf) el.style.transform = el.nwTf = tf;
    }

    // Touch Dash cooldown overlay
    if (dashTouchCdEl) {
        const ratio = dashCooldown > 0 ? Math.min(1, dashCooldown / dashMaxCooldown) : 0;
        const tf = `scaleY(${ratio.toFixed(2)})`;
        if (dashTouchCdEl.nwTf !== tf) dashTouchCdEl.style.transform = dashTouchCdEl.nwTf = tf;
    }

    const boss = enemies.find(e => e.type === 'boss');
    const wrap = document.getElementById('bossBarWrap');
    if (boss) {
        wrap.classList.remove('hidden');
        hudSet('bossHpFill', 'width', `${Math.max(0, (boss.hp / boss.maxHp) * 100).toFixed(1)}%`);
        hudSet('bossHpText', 'text', `${Math.ceil(boss.hp)} / ${Math.ceil(boss.maxHp)}`);
    } else {
        wrap.classList.add('hidden');
    }
}

function updateWeaponsHUD() {
    const strip = document.getElementById('hudWeapons');
    strip.innerHTML = '';
    for (const k of Object.keys(weaponCooldownEls)) delete weaponCooldownEls[k];

    for (const [id, lvl] of Object.entries(upgrades)) {
        const def = UPGRADE_DEFS[id];
        if (!def) continue;
        const isEvolved = Object.values(EVOLUTIONS).some(ev => ev.weapon === id && evolutions[Object.keys(EVOLUTIONS).find(ek => EVOLUTIONS[ek] === ev)]);
        const badge = document.createElement('div');
        badge.className = `relative overflow-hidden flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0c0f19]/85 border text-[11px] font-bold ${isEvolved ? 'border-[#f5b942]' : 'border-white/15'}`;
        badge.innerHTML = `<span style="position:relative;z-index:2;color:${def.color}">${def.icon}</span><span style="position:relative;z-index:2" class="text-white/90">${isEvolved ? '★' : lvl}</span>`;
        if (['bolt', 'nova', 'lightning', 'firetrail'].includes(id)) {
            const mask = document.createElement('div');
            mask.style.cssText = 'position:absolute;inset:0;background:rgba(0,0,0,0.62);transform-origin:bottom;transform:scaleY(0);pointer-events:none;z-index:1;';
            badge.appendChild(mask);
            weaponCooldownEls[id] = mask;
        }
        strip.appendChild(badge);
    }

    // Compact Dash badge for desktop visibility
    const dashBadge = document.createElement('div');
    dashBadge.className = 'hidden sm:flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0c0f19]/75 border border-[#3ce3d0]/40 text-[10px] font-bold text-[#3ce3d0]';
    dashBadge.textContent = `SPACE: ${t('dashLabel')}`;
    strip.appendChild(dashBadge);
}

function selectLevelUpChoice(idx) {
    if (gameState !== 'levelup') return;
    const fn = levelUpHandlers[idx];
    if (typeof fn === 'function') {
        levelUpHandlers = [];
        fn();
    }
}

function getAvailableEvolutions() {
    const out = [];
    for (const [evoId, evo] of Object.entries(EVOLUTIONS)) {
        if (!evolutions[evoId] && (upgrades[evo.weapon] || 0) >= CONFIG.MAX_UPGRADE_LVL && (upgrades[evo.reqPassive] || 0) >= 1) {
            out.push(evoId);
        }
    }
    return out;
}

function triggerLevelUp() {
    gameState = 'levelup';
    Input.clear();
    AudioEngine.playLevelUp();

    const availableEvos = getAvailableEvolutions();
    const pool = Object.keys(UPGRADE_DEFS).filter(id => (upgrades[id] || 0) < CONFIG.MAX_UPGRADE_LVL);
    const container = document.getElementById('upgradeCards');
    container.innerHTML = '';
    levelUpHandlers = [];

    const choices = [];
    availableEvos.slice(0, 2).forEach(evoId => choices.push({ kind: 'evo', id: evoId }));

    for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    while (choices.length < 3 && pool.length > 0) {
        choices.push({ kind: 'upgrade', id: pool.pop() });
    }

    if (choices.length === 0) {
        const card = document.createElement('button');
        card.className = 'upgrade-card rounded-xl p-4 text-left col-span-full flex items-center gap-4';
        card.innerHTML = `
          <div class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl bg-[#f5b942]/20 border border-[#f5b942]/60 text-[#f5b942]">●</div>
          <div>
            <div class="font-extrabold text-[#f5b942]">${t('goldBonusName')}</div>
            <div class="text-xs text-gray-300 mt-1">${t('goldBonusDesc')}</div>
          </div>`;
        const action = () => {
            runGold += 50;
            player.hp = Math.min(player.maxHp, player.hp + Math.round(player.maxHp * 0.3));
            closeLevelUp();
        };
        levelUpHandlers.push(action);
        card.onclick = () => selectLevelUpChoice(0);
        container.appendChild(card);
    } else {
        choices.forEach((ch, idx) => {
            const card = document.createElement('button');
            if (ch.kind === 'evo') {
                const evo = EVOLUTIONS[ch.id];
                card.className = 'upgrade-card evo-card rounded-xl p-3.5 sm:p-4 text-left flex flex-col gap-2 border-2 border-[#f5b942]';
                card.style.boxShadow = '0 0 22px rgba(245, 185, 66, 0.32)';
                card.innerHTML = `
                <div class="flex items-center justify-between w-full">
                  <div class="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center text-xl border border-[#f5b942] bg-[#f5b942]/25 text-[#f5b942]">${evo.icon}</div>
                  <div class="flex items-center gap-1">
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#f5b942] text-[#141006]">${t('evoTag')}</span>
                    <span class="hidden sm:inline-block px-1.5 py-0.5 rounded bg-black/50 text-[10px] font-bold text-gray-300">${idx + 1}</span>
                  </div>
                </div>
                <div class="font-extrabold text-sm sm:text-base text-[#ffe08a]">${evo.name[saveData.lang]}</div>
                <div class="text-xs text-gray-200 leading-relaxed">${evo.desc[saveData.lang]}</div>`;
                const action = () => {
                    evolutions[ch.id] = true;
                    AudioEngine.playEvolution();
                    addParticles(player.x, player.y, CONFIG.COLORS.gold, 22, 180);
                    updateWeaponsHUD();
                    closeLevelUp();
                };
                levelUpHandlers.push(action);
            } else {
                const id = ch.id;
                const def = UPGRADE_DEFS[id];
                const curLvl = upgrades[id] || 0;
                const nextLvl = curLvl + 1;
                card.className = 'upgrade-card rounded-xl p-3.5 sm:p-4 text-left flex flex-col gap-2';
                card.innerHTML = `
                <div class="flex items-center justify-between w-full">
                  <div class="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center text-xl border" style="background:${def.color}22; border-color:${def.color}88; color:${def.color}">${def.icon}</div>
                  <div class="flex items-center gap-1">
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${curLvl === 0 ? 'bg-[#3ce3d0]/20 text-[#3ce3d0]' : 'bg-white/10 text-[#f5b942]'}">
                      ${curLvl === 0 ? t('newTag') : `${t('lvTag')} ${nextLvl}`}
                    </span>
                    <span class="hidden sm:inline-block px-1.5 py-0.5 rounded bg-black/50 text-[10px] font-bold text-gray-300">${idx + 1}</span>
                  </div>
                </div>
                <div class="font-extrabold text-sm sm:text-base text-white">${def.name[saveData.lang]}</div>
                <div class="text-xs text-gray-300 leading-relaxed">${def.desc[saveData.lang]}</div>`;
                const action = () => {
                    upgrades[id] = nextLvl;
                    if (id === 'magnet') {
                        player.maxHp += 15;
                        player.hp += 15;
                        player.regen += 0.6;
                    }
                    updateWeaponsHUD();
                    closeLevelUp();
                };
                levelUpHandlers.push(action);
            }
            card.onclick = () => selectLevelUpChoice(idx);
            container.appendChild(card);
        });
    }

    document.getElementById('levelUpScreen').classList.remove('hidden');
}

function closeLevelUp() {
    document.getElementById('levelUpScreen').classList.add('hidden');
    levelUpHandlers = [];
    Input.clear();
    if (pendingLevelUps > 0 && player.hp > 0) {
        pendingLevelUps--;
        triggerLevelUp();
        return;
    }
    gameState = 'playing';
    lastFrameTime = performance.now();
}

function pauseGame() {
    if (gameState !== 'playing') return;
    gameState = 'paused';
    Input.clear();
    document.getElementById('pauseScreen').classList.remove('hidden');
}

function resumeGame() {
    if (gameState !== 'paused' || portraitMq.matches) return;
    Input.clear();
    document.getElementById('pauseScreen').classList.add('hidden');
    gameState = 'playing';
    lastFrameTime = performance.now();
}

function renderDamageBreakdown() {
    if (!damageBreakdownWrap) return;
    const rows = Object.entries(damageStats)
        .filter(([, val]) => val > 0)
        .sort((a, b) => b[1] - a[1]);
    if (rows.length === 0) {
        damageBreakdownWrap.classList.add('hidden');
        return;
    }
    const total = rows.reduce((sum, [, val]) => sum + val, 0) || 1;
    let html = `<div class="text-[11px] font-bold text-gray-400 mb-1.5">${t('damageBreakdown')}</div><div class="flex flex-col gap-1.5">`;
    for (const [id, val] of rows) {
        const def = UPGRADE_DEFS[id];
        const pct = Math.round((val / total) * 100);
        html += `
          <div>
            <div class="flex items-center justify-between text-[11px]">
              <span class="text-white/90 font-semibold"><span style="color:${def.color}">${def.icon}</span> ${def.name[saveData.lang]}</span>
              <span class="text-gray-300 font-bold">${Math.round(val)} (${pct}%)</span>
            </div>
            <div class="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mt-0.5">
              <div class="h-full rounded-full" style="width:${pct}%;background:${def.color}"></div>
            </div>
          </div>`;
    }
    html += `</div>`;
    damageBreakdownWrap.innerHTML = html;
    damageBreakdownWrap.classList.remove('hidden');
}

function triggerGameOver() {
    gameState = 'gameover';
    Input.clear();
    bankRunProgress();
    updateHUD();

    document.getElementById('statTime').textContent = formatTime(runTime);
    document.getElementById('statBest').textContent = formatTime(saveData.bestTime);
    document.getElementById('statKills').textContent = kills;
    document.getElementById('statGold').textContent = `+${runGold}`;
    renderDamageBreakdown();
    document.getElementById('btnReviveAd').classList.toggle('hidden', reviveUsed);
    document.getElementById('gameOverScreen').classList.remove('hidden');
}

const nextFrame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

window.startNewGame = async function startNewGame() {

    AudioEngine.unlock();
    if (window.VillageCutscene && typeof window.VillageCutscene.cancel === 'function') {
        window.VillageCutscene.cancel();
    }
    window._villageZoomTarget = 1;
    window._villageZoomCurrent = 1;

    // Քայլ 1․ Սկզբից ԲԱՑՈՒՄ ենք լոադերը և սպասում, որ այն լիովին ծածկի էկրանը
    const loader = document.getElementById('gameLoader');
    if (loader) {
        loader.style.zIndex = '99999'; // Երաշխավորում ենք, որ ամենավերևում է
        loader.classList.remove('hidden');
    }
    if (window.showGameLoader) {
        window.showGameLoader(lt('ՊԱՏՐԱՍՏՈՒՄ Է ԱՇԽԱՐՀԸ...', 'PREPARING WORLD...'), 15);
    }


    // Պարտադիր սպասում ենք, որ բրաուզերը նկարի լոադերը ՄԻՆՉ մենյուն թաքցնելը
    await nextFrame();

    // Քայլ 2․ Միայն հիմա թաքցնում ենք մենյուն (լոադերի տակ)
    document.getElementById('menuScreen').classList.add('hidden');
    document.getElementById('shopScreen').classList.add('hidden');
    document.getElementById('pauseScreen').classList.add('hidden');
    document.getElementById('gameOverScreen').classList.add('hidden');
    document.getElementById('levelUpScreen').classList.add('hidden');
    // HUD-ը պահում ենք թաքցրած մինչև բեռնումը վերջանա
    document.getElementById('hud').classList.add('hidden');

    if (window.updateGameLoader) {
        window.updateGameLoader(t('ՍՏԵՂԾՈՒՄ Է ՔԱՐՏԵԶԸ...', 'GENERATING ARENA...'), 40);
    }
    await nextFrame();

    // Քայլ 3․ Վերակայում ենք խաղի տվյալները
    resetRun();

    if (window.updateGameLoader) {
        window.updateGameLoader(t('ԿԱՆՉՈՒՄ Է ԴԱՇՆԱԿԻՑՆԵՐԻՆ...', 'SUMMONING ALLIES...'), 65);
    }
    await nextFrame();

    // Քայլ 4․ Ստեղծում ենք դաշնակիցներին
    if (window.NWAllies) {
        const activeHeroId = (typeof saveData !== 'undefined' && saveData.selectedHero) || 'hunter';
        window.NWAllies.spawnAllies(player, activeHeroId, {
            onDefeat: () => triggerGameOver(),
            onAttack: (ally, target) => {
                ally.lastAtkTime = runTime;
                damageEnemy(target, ally.dmg, 0, 0, ally.color || '#3ce3d0');
            }
        });
    }

    if (window.updateGameLoader) {
        window.updateGameLoader(t('ՊԱՏՐԱՍՏՈՒՄ Է ԳՐԱՖԻԿԱՆ...', 'WARMING UP GRAPHICS...'), 88);
    }
    await nextFrame();

    // Քայլ 5․ Նախնական 2 կադր render՝ որպեսզի քեշերն ու GPU-ն լրիվ տաքանան
    render();
    await nextFrame();
    render();

    if (window.updateGameLoader) {
        window.updateGameLoader(t('ՊԱՏՐԱՍՏ Է!', 'READY!'), 100);
    }

    // Քայլ 6․ Երբ բեռնումն ավարտվում է՝ ցույց ենք տալիս HUD-ը, միացնում խաղը և թաքցնում լոադերը
    setTimeout(() => {
        document.getElementById('hud').classList.remove('hidden');
        gameState = 'playing';
        lastFrameTime = performance.now();
        if (window.hideGameLoader) window.hideGameLoader();
    }, 280);
};


function renderShop() {
    document.getElementById('shopGold').textContent = saveData.gold;
    document.getElementById('menuGold').textContent = saveData.gold;
    const grid = document.getElementById('shopGrid');
    grid.innerHTML = '';

    SHOP_DEFS.forEach(item => {
        const lvl = saveData.meta[item.id] || 0;
        const isMax = lvl >= item.maxLvl;
        const cost = item.baseCost + lvl * item.step;
        const canAfford = !isMax && saveData.gold >= cost;

        const el = document.createElement('div');
        el.className = 'bg-black/40 border border-white/12 rounded-xl p-3 flex flex-col gap-2';
        el.innerHTML = `
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="w-8 h-8 rounded-lg bg-[#f5b942]/15 border border-[#f5b942]/40 text-[#f5b942] flex items-center justify-center font-bold">${item.icon}</span>
              <div>
                <div class="text-sm font-bold text-white">${item.name[saveData.lang]}</div>
                <div class="text-[11px] text-gray-400">${item.desc[saveData.lang]}</div>
              </div>
            </div>
            <span class="text-xs font-bold text-[#3ce3d0]">${lvl}/${item.maxLvl}</span>
          </div>
          <button class="${isMax ? 'btn-ghost opacity-50' : 'btn-gold'} w-full py-1.5 rounded-lg text-xs font-extrabold" ${canAfford ? '' : 'disabled'}>
            ${isMax ? t('maxed') : `${cost} ●`}
          </button>`;
        if (canAfford) {
            el.querySelector('button').onclick = () => {
                saveData.gold -= cost;
                saveData.meta[item.id] = lvl + 1;
                persistSave();
                AudioEngine.playCoin();
                renderShop();
            };
        }
        grid.appendChild(el);
    });
}

window.nightwardAddGold = function (amount) {
    const gain = Math.max(0, Math.round(Number(amount) || 0));
    if (gain <= 0) return;
    runGold += gain;
    bankedGold += gain;
    saveData.gold += gain;
    persistSave();
    updateHUD();
};

function updateMuteIcons() {
    document.getElementById('iconSoundOn').classList.toggle('hidden', saveData.muted);
    document.getElementById('iconSoundOff').classList.toggle('hidden', !saveData.muted);
    if (typeof window.setNightwardChestMuted === 'function') {
        window.setNightwardChestMuted(saveData.muted);
    }
}

// Full-screen radial gradients are costly to fill every frame: paint once, small, then stretch.
function bakeOverlay(gradient) {
    const k = 4;
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.ceil(viewW / k));
    cv.height = Math.max(1, Math.ceil(viewH / k));
    const c = cv.getContext('2d');
    c.scale(cv.width / viewW, cv.height / viewH);
    c.fillStyle = gradient;
    c.fillRect(0, 0, viewW, viewH);
    return cv;
}

function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, window.NWPerf ? window.NWPerf.dprCap : 2);
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    cachedVig = ctx.createRadialGradient(
        viewW / 2, viewH / 2, Math.min(viewW, viewH) * 0.25,
        viewW / 2, viewH / 2, Math.max(viewW, viewH) * 0.72
    );
    cachedVig.addColorStop(0, 'rgba(0,0,0,0)');
    cachedVig.addColorStop(1, 'rgba(5, 7, 14, 0.58)');

    cachedDangerVig = ctx.createRadialGradient(
        viewW / 2, viewH / 2, Math.min(viewW, viewH) * 0.3,
        viewW / 2, viewH / 2, Math.max(viewW, viewH) * 0.68
    );
    cachedDangerVig.addColorStop(0, 'rgba(232,72,85,0)');
    cachedDangerVig.addColorStop(1, 'rgba(200,28,48,0.48)');

    cachedVig = bakeOverlay(cachedVig);
    cachedDangerVig = bakeOverlay(cachedDangerVig);
    needsRedraw = true;

    checkPortraitPause();
}

// =========================================================================
// 11. EVENT BINDINGS & MAIN LOOP
// =========================================================================
document.getElementById('btnPlay').onclick = () => window.startNewGame();
document.getElementById('btnPlayAgain').onclick = () => window.startNewGame();

document.getElementById('btnRestartPause').onclick = () => {
    bankRunProgress();
    startNewGame();
};
document.getElementById('btnResume').onclick = resumeGame;
document.getElementById('btnPause').onclick = () => {
    if (gameState === 'playing') pauseGame();
    else if (gameState === 'paused') resumeGame();
};
document.getElementById('btnQuitMenu').onclick = () => {
    Input.clear();
    if (window.VillageCutscene && typeof window.VillageCutscene.cancel === 'function') {
        window.VillageCutscene.cancel();
    }
    window._villageZoomTarget = 1;
    window._villageZoomCurrent = 1;
    document.getElementById('bossWarning').classList.add('hidden');
    document.getElementById('pauseScreen').classList.add('hidden');
    document.getElementById('hud').classList.add('hidden');
    document.getElementById('menuScreen').classList.remove('hidden');
    bankRunProgress();
    runGold = 0;
    bankedGold = 0;
    applyLanguage();
    gameState = 'menu';
};

const openShop = () => {
    renderShop();
    document.getElementById('shopScreen').classList.remove('hidden');
};
const closeShop = () => {
    document.getElementById('shopScreen').classList.add('hidden');
    applyLanguage();
};
document.getElementById('btnOpenShop').onclick = openShop;
document.getElementById('btnGameOverShop').onclick = openShop;
document.getElementById('btnCloseShop').onclick = closeShop;
document.getElementById('btnCloseShopBottom').onclick = closeShop;

document.getElementById('btnMute').onclick = () => {
    AudioEngine.unlock();
    saveData.muted = !saveData.muted;
    persistSave();
    updateMuteIcons();
};

const btnFs = document.getElementById('btnFullscreen');
if (window.self !== window.top || !document.documentElement.requestFullscreen) {
    btnFs.classList.add('hidden');
} else {
    btnFs.onclick = () => {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => { });
        else document.exitFullscreen().catch(() => { });
    };
}

document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.onclick = () => {
        saveData.lang = btn.getAttribute('data-lang');
        persistSave();
        applyLanguage();
    };
});

document.getElementById('btnReviveAd').onclick = () => {
    if (reviveUsed) return;
    reviveUsed = true;
    Input.clear();
    document.getElementById('gameOverScreen').classList.add('hidden');
    const adOv = document.getElementById('adOverlay');
    const cdEl = document.getElementById('adCountdown');
    adOv.classList.remove('hidden');
    gameState = 'ad';
    let sec = 3;
    cdEl.textContent = sec;
    const timer = setInterval(() => {
        sec--;
        if (sec > 0) {
            cdEl.textContent = sec;
        } else {
            clearInterval(timer);
            adOv.classList.add('hidden');
            Input.clear();
            player.hp = Math.round(player.maxHp * 0.5);
            player.invuln = 2.0;
            dashCooldown = 0;
            overdriveTimer = 0;
            enemies = enemies.filter(e => distSq(e.x, e.y, player.x, player.y) > 220 * 220 || e.type === 'boss');
            enemyProjectiles = enemyProjectiles.filter(p => distSq(p.x, p.y, player.x, player.y) > 220 * 220);
            novas.push({ x: player.x, y: player.y, r: 10, maxR: 220, life: 0.5, maxLife: 0.5, evo: false });
            AudioEngine.playNova();
            updateHUD();
            if (portraitMq.matches) {
                gameState = 'paused';
                document.getElementById('pauseScreen').classList.remove('hidden');
            } else {
                gameState = 'playing';
                lastFrameTime = performance.now();
            }
        }
    }, 900);
};

document.addEventListener('visibilitychange', () => {
    Input.clear();
    if (document.hidden && gameState === 'playing') pauseGame();
});

portraitMq.addEventListener('change', checkPortraitPause);

window.addEventListener('resize', resizeCanvas);

let lastFrameTime = performance.now();
let lastDrawTime = 0;
let lastDrawState = '';
let needsRedraw = true;
const menuScreenEl = document.getElementById('menuScreen');
function gameLoop(now) {
    requestAnimationFrame(gameLoop);
    // 120/144 Hz screens: 60 fps is enough and saves battery and heat
    if (now - lastFrameTime < 1000 / 60 - 3) return;
    const dt = Math.min(CONFIG.MAX_DT, Math.max(0, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    if (portraitMq.matches && gameState === 'playing') {
        pauseGame();
    }

    if (gameState === 'playing') {
        if (hitstopTimer > 0) {
            hitstopTimer -= dt;
        } else {
            update(dt);
        }
    } else if (gameState === 'menu') {
        cam.x += dt * 18;
        cam.y += dt * 10;
        updateAmbientMotes(dt);
    }
    // Under the full-screen menu nothing of this canvas is visible; paused screens barely change.
    if (gameState === 'menu' && !menuScreenEl.classList.contains('hidden')) return;
    const idle = gameState !== 'playing' && gameState !== 'menu';
    if (idle && !needsRedraw && gameState === lastDrawState && now - lastDrawTime < 100) return;
    if (gameState === 'playing' && lastDrawState === 'playing' && window.NWPerf) window.NWPerf.sample(now - lastDrawTime);
    needsRedraw = false;
    lastDrawState = gameState;
    lastDrawTime = now;
    render();
}

// Boot
window.onload = () => {
    ensureDynamicUI();
    resizeCanvas();
    createAmbientMotes();
    Input.init(canvas);
    updateMuteIcons();
    applyLanguage();
    lastFrameTime = performance.now();
    requestAnimationFrame(gameLoop);
};
