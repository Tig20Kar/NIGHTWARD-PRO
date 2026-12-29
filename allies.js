/**
 * allies.js - Խելացի 3 օգնական բոտ-հերոսներ (Որսորդ, Կրակի մոգ, Սառցե ասպետ, Փոթորկի պահակ)
 * Ունի 16-ուղղությամբ բալոտաներից խուսափում, թիրախի տրամաբանական ընտրություն,
 * անվտանգ նահանջ, իրական հերոսների նկարում (drawHeroFn) և ընկերոջը վերակենդանացում։
 */
(function () {
    const ALLY_CONFIG = {
        reviveTimeLeft: 10.0,     // 10 վայրկյան մինչև պարտություն
        reviveHoldDuration: 2.0,  // քանի վայրկյան կանգնել կողքին՝ վերակենդանացնելու համար
        reviveRadius: 68,         // վերակենդանացման շառավիղ
        reviveHpRatio: 0.45,      // ոտքի կանգնելիս HP-ի տոկոսը
        allowBotRevive: true,     // արդյոք առողջ բոտերը գնան օգնելու ընկած ընկերոջը
        followStopDist: 20,       // խաղացողից դիրքի թույլատրելի շեղում
        regroupDist: 380,         // եթե խաղացողից շատ հեռանա, հետ է գալիս
        leashRange: 440,          // խաղացողից այսքանից հեռու թշնամիներին չի հետապնդում
        aggroRange: 230,          // ինչ հեռավորությունից է բոտը նկատում թշնամուն
        dmgMultiplier: 0.75,      // խաղացողից թույլ է, որ խաղացողը մնա գլխավորը
        hazardMargin: 20,         // բալոտայի եզրից պահվող հավելյալ անվտանգ հեռավորություն
        lookaheadNear: 32,        // մոտ ստուգում
        lookaheadMid: 64,         // միջին ստուգում
        lookaheadFar: 96,         // հեռու ստուգում
        numSteeringDirs: 16,      // ստուգվող ուղղությունների քանակ
        lowHpRatio: 0.32,         // որից ցածր բոտը անցնում է զգուշավոր ռեժիմի
        separationDist: 44,       // բոտերի միջև նվազագույն հեռավորություն
        turnSmooth: 10            // շարժման սահունություն (չդողալու համար)
    };

    // 3 դիրք խաղացողի շուրջ
    const FORMATION_OFFSETS = [
        { x: -95, y: -38 },
        { x: 95, y: -38 },
        { x: 0, y: 92 }
    ];


    // Խաղի իրական 4 հերոսները
    const REAL_HEROES = [
        {
            id: 'hunter',
            name: { hy: 'ՈՐՍՈՐԴ', en: 'HUNTER' },
            role: 'hunter',
            color: '#3ce3d0',
            hp: 110, dmg: 16, speed: 175, range: 175, cooldown: 0.80
        },
        {
            id: 'pyro',
            name: { hy: 'ԿՐԱԿԻ ՄՈԳ', en: 'PYRO MAGE' },
            role: 'mage',
            color: '#ff7b29',
            hp: 95, dmg: 22, speed: 150, range: 200, cooldown: 1.15
        },
        {
            id: 'frost',
            name: { hy: 'ՍԱՌՑԵ ԱՍՊԵՏ', en: 'FROST KNIGHT' },
            role: 'melee',
            color: '#7bdff2',
            hp: 150, dmg: 15, speed: 150, range: 58, cooldown: 0.95
        },
        {
            id: 'storm',
            name: { hy: 'ՓՈԹՈՐԿԻ ՊԱՀԱԿ', en: 'STORM WARDEN' },
            role: 'support',
            color: '#f5b942',
            hp: 130, dmg: 18, speed: 160, range: 125, cooldown: 1.00
        }
    ];

    let allies = [];
    let onAlliesDefeatCallback = null;
    let onAllyAttackCallback = null;

    function getLang() {
        try {
            return localStorage.getItem('nw_lang') || 'hy';
        } catch {
            return 'hy';
        }
    }

    function getHeroName(h) {
        const lang = getLang();
        return (h.name && h.name[lang]) || (h.name && h.name.hy) || h.id;
    }

    function clamp(val, min, max) {
        return Math.max(min, Math.min(max, val));
    }

    // Բալոտաների/վտանգների տարբեր ֆորմատները բերում է մեկ ընդհանուր տեսքի
    function normalizeHazard(h) {
        if (!h || h.active === false || h.dead) return null;
        if (typeof h.x !== 'number' || typeof h.y !== 'number') return null;

        if (typeof h.rx === 'number' && typeof h.ry === 'number' && h.rx > 0 && h.ry > 0) {
            return { shape: 'ellipse', cx: h.x, cy: h.y, rx: h.rx, ry: h.ry };
        }

        const rw = h.w != null ? h.w : h.width;
        const rh = h.h != null ? h.h : h.height;
        if (typeof rw === 'number' && typeof rh === 'number' && rw > 0 && rh > 0) {
            return {
                shape: 'rect',
                x: h.centered ? h.x - rw / 2 : h.x,
                y: h.centered ? h.y - rh / 2 : h.y,
                w: rw,
                h: rh
            };
        }

        const r = h.r != null ? h.r : (h.radius != null ? h.radius : h.size);
        if (typeof r === 'number' && r > 0) {
            return { shape: 'circle', cx: h.x, cy: h.y, r: r };
        }

        return null;
    }

    // Հեռավորությունը կետից մինչև բալոտայի եզր (բացասական = ներսում է, դրական = դրսում է)
    function signedDistToHazard(px, py, hz) {
        if (hz.shape === 'circle') {
            return Math.hypot(px - hz.cx, py - hz.cy) - hz.r;
        }
        if (hz.shape === 'ellipse') {
            const nx = (px - hz.cx) / hz.rx;
            const ny = (py - hz.cy) / hz.ry;
            return (Math.hypot(nx, ny) - 1) * Math.min(hz.rx, hz.ry);
        }
        // rect
        const left = px - hz.x;
        const right = (hz.x + hz.w) - px;
        const top = py - hz.y;
        const bottom = (hz.y + hz.h) - py;
        if (left >= 0 && right >= 0 && top >= 0 && bottom >= 0) {
            return -Math.min(left, right, top, bottom);
        }
        const cx = clamp(px, hz.x, hz.x + hz.w);
        const cy = clamp(py, hz.y, hz.y + hz.h);
        return Math.hypot(px - cx, py - cy);
    }

    function getMinHazardDist(px, py, hazards) {
        if (!hazards.length) return Infinity;
        let minD = Infinity;
        for (let i = 0; i < hazards.length; i++) {
            const d = signedDistToHazard(px, py, hazards[i]);
            if (d < minD) minD = d;
        }
        return minD;
    }

    function getBoundsClearance(px, py, bounds) {
        if (!bounds) return Infinity;
        const minX = bounds.minX != null ? bounds.minX : (bounds.x != null ? bounds.x : 0);
        const minY = bounds.minY != null ? bounds.minY : (bounds.y != null ? bounds.y : 0);
        const maxX = bounds.maxX != null
            ? bounds.maxX
            : (bounds.w != null ? minX + bounds.w : (bounds.width != null ? minX + bounds.width : Infinity));
        const maxY = bounds.maxY != null
            ? bounds.maxY
            : (bounds.h != null ? minY + bounds.h : (bounds.height != null ? minY + bounds.height : Infinity));

        return Math.min(px - minX, maxX - px, py - minY, maxY - py);
    }

    function segmentHitsHazard(x1, y1, x2, y2, hazards, clearance) {
        if (!hazards.length) return false;
        const steps = 6;
        for (let s = 1; s <= steps; s++) {
            const t = s / steps;
            const px = x1 + (x2 - x1) * t;
            const py = y1 + (y2 - y1) * t;
            if (getMinHazardDist(px, py, hazards) < clearance) return true;
        }
        return false;
    }

    // Գտնում է ամենամոտ չոր/անվտանգ կետը տրված կետի շուրջ
    function findSafePointNear(tx, ty, hazards, clearance, bounds) {
        if (getMinHazardDist(tx, ty, hazards) >= clearance && getBoundsClearance(tx, ty, bounds) >= clearance) {
            return { x: tx, y: ty };
        }
        for (let rad = 28; rad <= 168; rad += 28) {
            let best = null;
            let bestScore = -Infinity;
            for (let i = 0; i < 12; i++) {
                const ang = (i / 12) * Math.PI * 2;
                const cx = tx + Math.cos(ang) * rad;
                const cy = ty + Math.sin(ang) * rad;
                const hd = getMinHazardDist(cx, cy, hazards);
                const bd = getBoundsClearance(cx, cy, bounds);
                if (hd >= clearance && bd >= clearance) {
                    const score = Math.min(hd, bd);
                    if (score > bestScore) {
                        bestScore = score;
                        best = { x: cx, y: cy };
                    }
                }
            }
            if (best) return best;
        }
        return { x: tx, y: ty };
    }

    // Խելացի թիրախի ընտրություն (հաշվի է առնում դերը, HP-ն, խաղացողին սպառնացող վտանգն ու բալոտաները)
    function chooseBestTarget(ally, player, enemies, hazards) {
        if (!Array.isArray(enemies) || !enemies.length) return null;

        let bestEnemy = null;
        let bestScore = -Infinity;
        const isMelee = ally.role === 'melee';
        const isRanged = ally.role === 'hunter' || ally.role === 'mage';

        for (let i = 0; i < enemies.length; i++) {
            const e = enemies[i];
            if (!e || e.hp <= 0) continue;

            const distToAlly = Math.hypot(e.x - ally.x, e.y - ally.y);
            const distToPlayer = Math.hypot(e.x - player.x, e.y - player.y);

            if (distToAlly > ALLY_CONFIG.aggroRange && distToPlayer > 180) continue;
            if (distToPlayer > ALLY_CONFIG.leashRange) continue;

            const enemyHazardDist = getMinHazardDist(e.x, e.y, hazards);
            const eMaxHp = e.maxHp || e.hp || 1;
            const eHpRatio = clamp(e.hp / eMaxHp, 0, 1);

            let score = 320 - distToAlly;

            // Ավելի կարևոր է պաշտպանել խաղացողին, եթե թշնամին նրան մոտ է

            if (distToPlayer > 260) continue;
            
            if (distToPlayer < 130) {
                score += (130 - distToPlayer) * 0.9;
            }

            // Շուտ վերացնել թուլացած թշնամուն
            if (eHpRatio < 0.35) {
                score += 75;
            }

            // Մերձամարտիկը խուսափում է բալոտայի մեջ կանգնած թշնամուց
            if (isMelee && enemyHazardDist < ally.radius * 0.5) {
                score -= 220;
            } else if (!isRanged && enemyHazardDist < 0) {
                score -= 90;
            }

            // Եթե մերձամարտիկի ու թշնամու ուղիղ ճանապարհը փակում է բալոտան՝ փոքր տուգանք
            if (isMelee && segmentHitsHazard(ally.x, ally.y, e.x, e.y, hazards, ally.radius + 4)) {
                score -= 65;
            }

            if (score > bestScore) {
                bestScore = score;
                bestEnemy = e;
            }
        }

        return bestEnemy;
    }

    // Եթե բոտը պատահաբար արդեն բալոտայի մեջ է, ընտրում է ամենակարճ ելքը դեպի չոր տեղ
    function getEscapeDirection(ally, hazards, enemies, player, bounds) {
        let bestX = 0;
        let bestY = 0;
        let bestScore = -Infinity;
        const step = 30;

        for (let i = 0; i < ALLY_CONFIG.numSteeringDirs; i++) {
            const ang = (i / ALLY_CONFIG.numSteeringDirs) * Math.PI * 2;
            const dx = Math.cos(ang);
            const dy = Math.sin(ang);
            const px = ally.x + dx * step;
            const py = ally.y + dy * step;

            const hd = getMinHazardDist(px, py, hazards);
            const bd = getBoundsClearance(px, py, bounds);

            let score = hd * 3.0;
            if (bd < ally.radius + 4) score -= 120;

            // Հավասարության դեպքում նախընտրում է խաղացողի կողմն ու թշնամիներից հեռու
            const distPlayer = Math.hypot(player.x - px, player.y - py);
            score -= distPlayer * 0.03;

            if (Array.isArray(enemies)) {
                for (let j = 0; j < enemies.length; j++) {
                    const e = enemies[j];
                    if (!e || e.hp <= 0) continue;
                    const de = Math.hypot(e.x - px, e.y - py);
                    if (de < 90) score -= (90 - de) * 0.25;
                }
            }

            if (score > bestScore) {
                bestScore = score;
                bestX = dx;
                bestY = dy;
            }
        }

        return { x: bestX, y: bestY };
    }

    // 16-ուղղությամբ տրամաբանական նավիգացիա (բալոտաներ, սահմաններ, թշնամիներ, ընկերներ)
    function chooseSteerDirection(ally, desX, desY, hazards, enemies, bounds, opts) {
        opts = opts || {};
        const desLen = Math.hypot(desX, desY);
        if (desLen < 0.001) return { x: 0, y: 0 };
        desX /= desLen;
        desY /= desLen;

        const hardClear = ally.radius + 6;
        const softClear = ally.radius + ALLY_CONFIG.hazardMargin;

        // Որոշում ենք՝ որ կողմով է ավելի խելամիտ շրջանցել բալոտան (որ աջ-ձախ չդողա)
        const directBlocked = segmentHitsHazard(
            ally.x, ally.y,
            ally.x + desX * ALLY_CONFIG.lookaheadMid,
            ally.y + desY * ALLY_CONFIG.lookaheadMid,
            hazards, hardClear
        );

        if (directBlocked) {
            if (ally.avoidSide === 0) {
                const leftX = -desY, leftY = desX;
                const rightX = desY, rightY = -desX;
                const leftHD = getMinHazardDist(ally.x + leftX * ALLY_CONFIG.lookaheadMid, ally.y + leftY * ALLY_CONFIG.lookaheadMid, hazards);
                const rightHD = getMinHazardDist(ally.x + rightX * ALLY_CONFIG.lookaheadMid, ally.y + rightY * ALLY_CONFIG.lookaheadMid, hazards);
                ally.avoidSide = leftHD >= rightHD ? 1 : -1;
            }
        } else {
            ally.avoidSide = 0;
        }

        let bestX = desX;
        let bestY = desY;
        let bestScore = -Infinity;

        for (let i = 0; i < ALLY_CONFIG.numSteeringDirs; i++) {
            const ang = (i / ALLY_CONFIG.numSteeringDirs) * Math.PI * 2;
            const dx = Math.cos(ang);
            const dy = Math.sin(ang);

            // 1. Նպատակի ուղղության հետ համընկնում
            let score = dx * desX + dy * desY;

            // 2. Բալոտաների կանխարգելում (մոտ, միջին, հեռու)
            const p1x = ally.x + dx * ALLY_CONFIG.lookaheadNear;
            const p1y = ally.y + dy * ALLY_CONFIG.lookaheadNear;
            const p2x = ally.x + dx * ALLY_CONFIG.lookaheadMid;
            const p2y = ally.y + dy * ALLY_CONFIG.lookaheadMid;
            const p3x = ally.x + dx * ALLY_CONFIG.lookaheadFar;
            const p3y = ally.y + dy * ALLY_CONFIG.lookaheadFar;

            const d1 = getMinHazardDist(p1x, p1y, hazards);
            const d2 = getMinHazardDist(p2x, p2y, hazards);
            const d3 = getMinHazardDist(p3x, p3y, hazards);

            if (d1 < hardClear) score -= 220;
            else if (d1 < softClear) score -= (softClear - d1) * 0.25;

            if (d2 < hardClear) score -= 65;
            else if (d2 < softClear) score -= (softClear - d2) * 0.12;

            if (d3 < hardClear) score -= 10;

            // 3. Քարտեզի սահմաններից չդուրս գալ
            const b1 = getBoundsClearance(p1x, p1y, bounds);
            const b2 = getBoundsClearance(p2x, p2y, bounds);
            if (b1 < hardClear) score -= 180;
            else if (b1 < softClear) score -= (softClear - b1) * 0.2;
            if (b2 < hardClear) score -= 40;

            // 4. Թշնամիներից վտանգի գնահատական
            if (Array.isArray(enemies)) {
                let crowdCount = 0;
                for (let j = 0; j < enemies.length; j++) {
                    const e = enemies[j];
                    if (!e || e.hp <= 0) continue;
                    const de1 = Math.hypot(e.x - p1x, e.y - p1y);
                    if (opts.keepAwayFromEnemies && de1 < (opts.enemySafeDist || 110)) {
                        const safeDist = opts.enemySafeDist || 110;
                        score -= ((safeDist - de1) / safeDist) * 2.4;
                    } else if (de1 < 58) {
                        crowdCount++;
                    }
                }
                // Մերձամարտիկը խուսափում է ուղիղ ամբոխի մեջ մտնելուց (շրջանցում է կողքից)
                if (!opts.keepAwayFromEnemies && crowdCount >= 2) {
                    score -= (crowdCount - 1) * 0.45;
                }
            }

            // 5. Մյուս բոտերին չխրվելու հեռավորություն
            for (let j = 0; j < allies.length; j++) {
                const other = allies[j];
                if (other === ally || other.state === 'DEAD') continue;
                const sd = Math.hypot(p1x - other.x, p1y - other.y);
                if (sd < ALLY_CONFIG.separationDist) {
                    score -= (ALLY_CONFIG.separationDist - sd) * 0.04;
                }
            }

            // 6. Կողմի կայուն ընտրություն, երբ ուղիղ ճանապարհը փակ է
            if (ally.avoidSide !== 0) {
                const perpX = -desY * ally.avoidSide;
                const perpY = desX * ally.avoidSide;
                score += (dx * perpX + dy * perpY) * 0.52;
            }

            // 7. Շարժման սահունություն (իներցիա)
            score += (dx * ally.dirX + dy * ally.dirY) * 0.22;

            if (score > bestScore) {
                bestScore = score;
                bestX = dx;
                bestY = dy;
            }
        }

        return { x: bestX, y: bestY };
    }

    // Վերջնական կոշտ պաշտպանություն՝ ոչ մի քայլ չի կարող դնել բոտին բալոտայի մեջ
    function applySafeMove(ally, desiredVx, desiredVy, dt, hazards, bounds, isEscaping) {
        const blend = isEscaping ? 1 : (1 - Math.exp(-ALLY_CONFIG.turnSmooth * dt));
        ally.vx += (desiredVx - ally.vx) * blend;
        ally.vy += (desiredVy - ally.vy) * blend;

        const hardEdge = ally.radius + 2;
        const curHD = getMinHazardDist(ally.x, ally.y, hazards);

        let nextX = ally.x + ally.vx * dt;
        let nextY = ally.y + ally.vy * dt;

        if (!isEscaping && curHD >= hardEdge && getMinHazardDist(nextX, nextY, hazards) < hardEdge) {
            // Փորձում ենք սահել բալոտայի եզրի երկայնքով՝ ներս չմտնելու համար
            const baseSpeed = Math.hypot(ally.vx, ally.vy);
            const baseAng = Math.atan2(ally.vy, ally.vx);
            const offsets = [0.5, -0.5, 1.0, -1.0, 1.5, -1.5, 2.0, -2.0];
            let moved = false;

            for (let i = 0; i < offsets.length; i++) {
                const ang = baseAng + offsets[i];
                const tx = ally.x + Math.cos(ang) * baseSpeed * dt;
                const ty = ally.y + Math.sin(ang) * baseSpeed * dt;
                if (getMinHazardDist(tx, ty, hazards) >= hardEdge) {
                    ally.vx = Math.cos(ang) * baseSpeed;
                    ally.vy = Math.sin(ang) * baseSpeed;
                    nextX = tx;
                    nextY = ty;
                    moved = true;
                    break;
                }
            }

            if (!moved) {
                ally.vx = 0;
                ally.vy = 0;
                nextX = ally.x;
                nextY = ally.y;
            }
        }

        if (bounds) {
            const minX = (bounds.minX != null ? bounds.minX : (bounds.x != null ? bounds.x : 0)) + ally.radius;
            const minY = (bounds.minY != null ? bounds.minY : (bounds.y != null ? bounds.y : 0)) + ally.radius;
            const maxX = bounds.maxX != null
                ? bounds.maxX - ally.radius
                : (bounds.w != null ? minX - ally.radius + bounds.w - ally.radius : (bounds.width != null ? minX - ally.radius + bounds.width - ally.radius : Infinity));
            const maxY = bounds.maxY != null
                ? bounds.maxY - ally.radius
                : (bounds.h != null ? minY - ally.radius + bounds.h - ally.radius : (bounds.height != null ? minY - ally.radius + bounds.height - ally.radius : Infinity));

            nextX = clamp(nextX, minX, maxX);
            nextY = clamp(nextY, minY, maxY);
        }

        const stepX = nextX - ally.x;
        const stepY = nextY - ally.y;
        const stepLen = Math.hypot(stepX, stepY);
        if (stepLen > 0.05) {
            ally.dirX = stepX / stepLen;
            ally.dirY = stepY / stepLen;
        }

        ally.x = nextX;
        ally.y = nextY;
    }

    // Ստեղծում է մնացած 3 բոտ-հերոսներին խաղացողի կողքին
    function spawnAllies(player, activeHeroId, options) {
        options = options || {};
        allies = [];
        onAlliesDefeatCallback = options.onDefeat || null;
        onAllyAttackCallback = options.onAttack || null;

        const pickedId = activeHeroId || 'hunter';
        const remaining = REAL_HEROES.filter(h => h.id !== pickedId).slice(0, 3);
        const hazards = (options.hazards || []).map(normalizeHazard).filter(Boolean);

        remaining.forEach((h, i) => {
            const offset = FORMATION_OFFSETS[i] || { x: -55 + i * 55, y: 45 };
            const baseX = (player ? player.x : 0) + offset.x;
            const baseY = (player ? player.y : 0) + offset.y;
            const safe = findSafePointNear(baseX, baseY, hazards, 24, options.bounds || null);

            allies.push({
                id: h.id,
                name: getHeroName(h),
                role: h.role,
                color: h.color,
                x: safe.x,
                y: safe.y,
                vx: 0,
                vy: 0,
                dirX: 1,
                dirY: 0,
                angle: 0,
                avoidSide: 0,
                offsetX: offset.x,
                offsetY: offset.y,
                radius: 16,
                hp: h.hp,
                maxHp: h.hp,
                dmg: Math.max(1, Math.round(h.dmg * ALLY_CONFIG.dmgMultiplier)),
                speed: h.speed * 0.94,
                range: h.range,
                cooldown: h.cooldown * 1.15,
                atkTimer: 0,
                state: 'FOLLOW',
                downTimer: 0,
                reviveProgress: 0,
                bubbleText: i === 0 ? '← Գնանք ձախ' : (i === 1 ? 'Ա՞ջ գնանք' : 'Ուղիղ առաջ ↑'),
                bubbleTimer: 999,
            });
        });
    }

    function damageAlly(ally, amount) {
        if (!ally || ally.state === 'DOWNED' || ally.state === 'DEAD') return;
        ally.hp -= amount;
        if (ally.hp <= 0) {
            ally.hp = 0;
            ally.vx = 0;
            ally.vy = 0;
            ally.state = 'DOWNED';
            ally.downTimer = ALLY_CONFIG.reviveTimeLeft;
            ally.reviveProgress = 0;
        }
    }

    function updateAllies(dt, player, enemies, env) {
        if (!allies.length || !player) return;

        env = env || {};
        const rawHazards = [].concat(env.hazards || [], env.swamps || [], env.obstacles || []);
        const hazards = rawHazards.map(normalizeHazard).filter(Boolean);
        const bounds = env.bounds || null;

        // 1. Ընկած բոտին օգնող առողջ ընկերոջ նշանակում (1 փրկարար ամեն ընկածի համար)
        const rescueTargets = new Map();
        if (ALLY_CONFIG.allowBotRevive) {
            const usedRescuers = new Set();
            for (let i = 0; i < allies.length; i++) {
                const downed = allies[i];
                if (downed.state !== 'DOWNED') continue;
                // Չենք մտնում բալոտայի խորքը, եթե այնտեղ է ընկել
                if (getMinHazardDist(downed.x, downed.y, hazards) < -8) continue;

                let bestRescuer = null;
                let bestDist = Infinity;
                for (let j = 0; j < allies.length; j++) {
                    const cand = allies[j];
                    if (cand === downed || usedRescuers.has(cand)) continue;
                    if (cand.state === 'DOWNED' || cand.state === 'DEAD') continue;
                    if (cand.hp / (cand.maxHp || 1) < 0.45) continue;
                    const d = Math.hypot(cand.x - downed.x, cand.y - downed.y);
                    if (d < bestDist) {
                        bestDist = d;
                        bestRescuer = cand;
                    }
                }
                if (bestRescuer) {
                    rescueTargets.set(bestRescuer, downed);
                    usedRescuers.add(bestRescuer);
                }
            }
        }

        // 2. Հիմնական AI ցիկլ
        allies.forEach((ally) => {
            if (ally.state === 'DEAD') return;

            // Խաղացողի ընթացիկ արագությունը - 5 (միշտ մի փոքր հետ, բայց երբեք չեն կորում)
            const pSpeed = (player && (player.currentSpeed || player.baseSpeed)) || 195;
            ally.speed = Math.max(40, pSpeed - 5);

            // Ա. Վիրավորված (DOWNED) վիճակ և վերակենդանացում (խաղացողի կամ մոտիկ ընկերոջ կողմից)
            if (ally.state === 'DOWNED') {
                ally.downTimer -= dt;
                const playerNear = Math.hypot(player.x - ally.x, player.y - ally.y) <= ALLY_CONFIG.reviveRadius;
                const friendNear = allies.some(other =>
                    other !== ally &&
                    other.state !== 'DOWNED' &&
                    other.state !== 'DEAD' &&
                    Math.hypot(other.x - ally.x, other.y - ally.y) <= ALLY_CONFIG.reviveRadius
                );

                if (playerNear || friendNear) {
                    ally.reviveProgress += dt;
                    if (ally.reviveProgress >= ALLY_CONFIG.reviveHoldDuration) {
                        ally.state = 'FOLLOW';
                        ally.hp = Math.round(ally.maxHp * ALLY_CONFIG.reviveHpRatio);
                        ally.downTimer = 0;
                        ally.reviveProgress = 0;
                    }
                } else {
                    ally.reviveProgress = Math.max(0, ally.reviveProgress - dt * 0.5);
                }

                if (ally.downTimer <= 0) {
                    ally.state = 'DEAD';
                    if (typeof onAlliesDefeatCallback === 'function') {
                        onAlliesDefeatCallback(ally);
                    }
                }
                return;
            }

            if (ally.atkTimer > 0) ally.atkTimer -= dt;
            if (ally.bubbleTimer > 0 && ally.bubbleTimer < 900) {
                ally.bubbleTimer -= dt;
                if (ally.bubbleTimer <= 0) ally.bubbleText = '';
            }


            const curHazardDist = getMinHazardDist(ally.x, ally.y, hazards);
            const hpRatio = ally.hp / (ally.maxHp || 1);
            const distPlayer = Math.hypot(player.x - ally.x, player.y - ally.y);
            const isRanged = ally.role === 'hunter' || ally.role === 'mage';
            const isMelee = ally.role === 'melee';

            // Բ. Եթե հայտնվել է բալոտայի մեջ՝ անմիջապես փախչել չոր տեղ
            if (curHazardDist < ally.radius + 4) {
                ally.state = 'ESCAPE_HAZARD';
                const esc = getEscapeDirection(ally, hazards, enemies, player, bounds);
                applySafeMove(ally, esc.x * ally.speed * 1.25, esc.y * ally.speed * 1.25, dt, hazards, bounds, true);
                return;
            }

            // Գ. Եթե շատ հեռացել է խաղացողից՝ վերադառնալ
            if (distPlayer > ALLY_CONFIG.regroupDist) {
                ally.state = 'REGROUP';
                const safeGoal = findSafePointNear(player.x + ally.offsetX, player.y + ally.offsetY, hazards, ally.radius + 10, bounds);
                const dir = chooseSteerDirection(ally, safeGoal.x - ally.x, safeGoal.y - ally.y, hazards, enemies, bounds, {
                    keepAwayFromEnemies: true,
                    enemySafeDist: 85
                });
                applySafeMove(ally, dir.x * ally.speed * 1.25, dir.y * ally.speed * 1.25, dt, hazards, bounds, false);
                return;
            }

            // Դ. Ընկած ընկերոջն օգնել
            const downedFriend = rescueTargets.get(ally);
            if (downedFriend) {
                ally.state = 'ASSIST_REVIVE';
                const dfDist = Math.hypot(downedFriend.x - ally.x, downedFriend.y - ally.y);
                if (dfDist > ALLY_CONFIG.reviveRadius * 0.65) {
                    const safeSpot = findSafePointNear(downedFriend.x, downedFriend.y, hazards, ally.radius + 6, bounds);
                    const dir = chooseSteerDirection(ally, safeSpot.x - ally.x, safeSpot.y - ally.y, hazards, enemies, bounds, {
                        keepAwayFromEnemies: false
                    });
                    applySafeMove(ally, dir.x * ally.speed * 1.1, dir.y * ally.speed * 1.1, dt, hazards, bounds, false);
                } else {
                    applySafeMove(ally, 0, 0, dt, hazards, bounds, false);
                }
                return;
            }

            // Ե. Խելացի թիրախի ընտրություն և մարտավարություն
            const target = chooseBestTarget(ally, player, enemies, hazards);
            let desiredVx = 0;
            let desiredVy = 0;
            let keepAway = isRanged || hpRatio < ALLY_CONFIG.lowHpRatio;
            let enemySafeDist = isRanged ? Math.max(90, ally.range * 0.55) : 115;

            if (target) {
                const tx = target.x - ally.x;
                const ty = target.y - ally.y;
                const dist = Math.hypot(tx, ty) || 1;
                ally.angle = Math.atan2(ty, tx);

                const targetInSwamp = getMinHazardDist(target.x, target.y, hazards) < 4;

                if (hpRatio < ALLY_CONFIG.lowHpRatio) {
                    // Զգուշավոր նահանջ խաղացողի մոտ՝ բալոտաներից խուսափելով
                    ally.state = 'RETREAT';
                    const safeBack = findSafePointNear(player.x + ally.offsetX, player.y + ally.offsetY, hazards, ally.radius + 10, bounds);
                    const goalX = dist < enemySafeDist ? (-tx / dist) : (safeBack.x - ally.x);
                    const goalY = dist < enemySafeDist ? (-ty / dist) : (safeBack.y - ally.y);
                    const dir = chooseSteerDirection(ally, goalX, goalY, hazards, enemies, bounds, {
                        keepAwayFromEnemies: true,
                        enemySafeDist: enemySafeDist
                    });
                    desiredVx = dir.x * ally.speed * 1.05;
                    desiredVy = dir.y * ally.speed * 1.05;
                } else {
                    ally.state = 'COMBAT';

                    if (isRanged) {
                        if (dist < ally.range * 0.52) {
                            // Հետ է քաշվում՝ առանց բալոտա մտնելու
                            const dir = chooseSteerDirection(ally, -tx, -ty, hazards, enemies, bounds, {
                                keepAwayFromEnemies: true,
                                enemySafeDist: enemySafeDist
                            });
                            desiredVx = dir.x * ally.speed * 0.95;
                            desiredVy = dir.y * ally.speed * 0.95;
                        } else if (dist > ally.range * 0.95) {
                            const dir = chooseSteerDirection(ally, tx, ty, hazards, enemies, bounds, {
                                keepAwayFromEnemies: true,
                                enemySafeDist: enemySafeDist
                            });
                            desiredVx = dir.x * ally.speed;
                            desiredVy = dir.y * ally.speed;
                        } else {
                            // Անվտանգ հեռավորության վրա կողային շարժում (strafe)
                            const strafeX = -ty / dist * (ally.id === 'hunter' ? 1 : -1);
                            const strafeY = tx / dist * (ally.id === 'hunter' ? 1 : -1);
                            const dir = chooseSteerDirection(ally, strafeX, strafeY, hazards, enemies, bounds, {
                                keepAwayFromEnemies: true,
                                enemySafeDist: enemySafeDist
                            });
                            desiredVx = dir.x * ally.speed * 0.45;
                            desiredVy = dir.y * ally.speed * 0.45;
                        }
                    } else if (isMelee && targetInSwamp) {
                        // Մերձամարտիկը սպասում է չոր ափին՝ չի նետվում բալոտայի մեջ
                        const safeEdge = findSafePointNear(ally.x, ally.y, hazards, ally.radius + ALLY_CONFIG.hazardMargin, bounds);
                        desiredVx = (safeEdge.x - ally.x) * 0.8;
                        desiredVy = (safeEdge.y - ally.y) * 0.8;
                    } else {
                        // Մերձամարտիկ կամ աջակցող հերոս
                        const idealDist = isMelee ? ally.range * 0.8 : ally.range * 0.72;
                        if (dist > idealDist) {
                            const dir = chooseSteerDirection(ally, tx, ty, hazards, enemies, bounds, {
                                keepAwayFromEnemies: false
                            });
                            desiredVx = dir.x * ally.speed;
                            desiredVy = dir.y * ally.speed;
                        } else if (!isMelee && dist < ally.range * 0.4) {
                            const dir = chooseSteerDirection(ally, -tx, -ty, hazards, enemies, bounds, {
                                keepAwayFromEnemies: true,
                                enemySafeDist: 70
                            });
                            desiredVx = dir.x * ally.speed * 0.7;
                            desiredVy = dir.y * ally.speed * 0.7;
                        }
                    }
                }

                // Հարված, եթե հասանելիության մեջ է
                if (dist <= ally.range && ally.atkTimer <= 0) {
                    ally.atkTimer = ally.cooldown;
                    if (typeof onAllyAttackCallback === 'function') {
                        onAllyAttackCallback(ally, target);
                    } else {
                        target.hp -= ally.dmg;
                    }
                }

            } else {
                // Զ. Խաղացողին հետևել՝ կանգնելով միայն չոր տեղում
                ally.state = 'FOLLOW';
                const rawGoalX = player.x + ally.offsetX;
                const rawGoalY = player.y + ally.offsetY;
                const safeGoal = findSafePointNear(rawGoalX, rawGoalY, hazards, ally.radius + 10, bounds);
                const gx = safeGoal.x - ally.x;
                const gy = safeGoal.y - ally.y;
                const gDist = Math.hypot(gx, gy);

                if (gDist > ALLY_CONFIG.followStopDist) {
                    const dir = chooseSteerDirection(ally, gx, gy, hazards, enemies, bounds, {
                        keepAwayFromEnemies: keepAway,
                        enemySafeDist: enemySafeDist
                    });
                    desiredVx = dir.x * ally.speed;
                    desiredVy = dir.y * ally.speed;
                    ally.angle = Math.atan2(dir.y, dir.x);
                }
            }

            applySafeMove(ally, desiredVx, desiredVy, dt, hazards, bounds, false);
            const spd = Math.hypot(ally.vx || 0, ally.vy || 0);
            if (spd > 8) {
                ally.bob = (ally.bob || 0) + dt * 11;
                if (Math.abs(ally.vx) > 4) ally.facing = ally.vx > 0 ? 1 : -1;
            } else {
                ally.bob = 0;
            }
        });
    }

    // Նկարում է իրական հերոսներին (drawHeroFn), ոչ թե կլոր շարիկներ
    function drawAllies(ctx, drawHeroFn) {
        allies.forEach(ally => {
            if (ally.state === 'DEAD') return;
            ctx.save();

            if (ally.state === 'DOWNED') {
                ctx.beginPath();
                ctx.arc(ally.x, ally.y, ally.radius + 10, 0, Math.PI * 2);
                ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
                ctx.lineWidth = 3;
                ctx.stroke();

                if (ally.reviveProgress > 0) {
                    const pct = Math.min(1, ally.reviveProgress / ALLY_CONFIG.reviveHoldDuration);
                    ctx.beginPath();
                    ctx.arc(ally.x, ally.y, ally.radius + 15, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
                    ctx.strokeStyle = '#22c55e';
                    ctx.lineWidth = 4;
                    ctx.stroke();
                }
            }

            if (typeof drawHeroFn === 'function') {
                if (ally.state === 'DOWNED') ctx.globalAlpha = 0.55;
                drawHeroFn(ctx, ally);
                ctx.globalAlpha = 1;
            } else {
                ctx.beginPath();
                ctx.arc(ally.x, ally.y, ally.radius, 0, Math.PI * 2);
                ctx.fillStyle = ally.state === 'DOWNED' ? '#7f1d1d' : ally.color;
                ctx.fill();
            }

            ctx.font = 'bold 11px "Noto Sans Armenian", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffffff';
            ctx.fillText(ally.name, ally.x, ally.y - ally.radius - 16);

            // if (ally.bubbleText) {
            ctx.font = 'bold 10px "Noto Sans Armenian", sans-serif';
            const padX = 8;
            const tw = ctx.measureText(ally.bubbleText).width;
            const bw = tw + padX * 2;
            const bh = 22;
            const bx = ally.x - bw / 2;
            const by = ally.y - ally.radius - 58;
            const r = 8;

            ctx.fillStyle = 'rgba(13, 18, 30, 0.90)';
            ctx.strokeStyle = 'rgba(245, 185, 66, 0.85)';
            ctx.lineWidth = 1.4;

            ctx.beginPath();
            ctx.moveTo(bx + r, by);
            ctx.lineTo(bx + bw - r, by);
            ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + r);
            ctx.lineTo(bx + bw, by + bh - r);
            ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - r, by + bh);
            ctx.lineTo(ally.x + 5, by + bh);
            ctx.lineTo(ally.x, by + bh + 6);
            ctx.lineTo(ally.x - 5, by + bh);
            ctx.lineTo(bx + r, by + bh);
            ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - r);
            ctx.lineTo(bx, by + r);
            ctx.quadraticCurveTo(bx, by, bx + r, by);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#f8fafc';
            ctx.textAlign = 'center';
            ctx.fillText(ally.bubbleText, ally.x, by + 14.5);
            // }


            if (ally.state === 'DOWNED') {
                ctx.font = 'bold 13px sans-serif';
                ctx.fillStyle = '#fca5a5';
                ctx.fillText(Math.ceil(ally.downTimer) + 's', ally.x, ally.y + 5);
            } else {
                const barW = 34;
                const barH = 4;
                const pct = Math.max(0, ally.hp / ally.maxHp);
                ctx.fillStyle = 'rgba(0,0,0,0.65)';
                ctx.fillRect(ally.x - barW / 2, ally.y - ally.radius - 11, barW, barH);
                ctx.fillStyle = '#22c55e';
                ctx.fillRect(ally.x - barW / 2, ally.y - ally.radius - 11, barW * pct, barH);
            }

            ctx.restore();
        });
    }

    window.NWAllies = {
        spawnAllies,
        updateAllies,
        drawAllies,
        damageAlly,
        getAllies: () => allies,
        onPlayerFirstMove(dx) {
            allies.forEach(a => {
                if (a.bubbleTimer >= 900) {
                    a.bubbleText = '';
                    a.bubbleTimer = 0;
                }
            });
            // Եթե խաղացողը չգնաց ձախ (dx > 2), բոտերից մեկը գցում է հումորը
            if (dx > 2 && allies.length > 0) {
                allies[0].bubbleText = 'Դա վատ գաղափար է…';
                allies[0].bubbleTimer = 3.2;
            }
        },
        saySwampVictory() {
            if (allies.length > 0) {
                allies[0].bubbleText = 'Ահա և վերջ…';
                allies[0].bubbleTimer = 3.5;
            }
        },
    };
})();
