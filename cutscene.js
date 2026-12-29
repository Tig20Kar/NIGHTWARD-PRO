// cutscene_3.js — Գյուղի հրապարակի մուտքի տեսարանը (3 խորը զանգ, արձագանք, ագռավներ, 3վ հետո հարձակում)

window.VillageCutscene = (function () {
    let audioCtx = null;
    let isPlaying = false;
    let reverbNode = null;

    const STORAGE_KEY = 'village_bell_cutscene_done';
    let playedThisSession = false;
    const pendingKeys = new Set();
    let runToken = 0;
    let activeKey = null;
    let activeZoomIn = null;
    let activeResumeAudio = null;
    const activeWaiters = new Set();
    const activeSources = new Set();

    function trackSource(node) {
        activeSources.add(node);
        node.onended = () => {
            activeSources.delete(node);
        };
    }

    function stopActiveAudio() {
        for (const node of activeSources) {
            node.onended = null;
            try { node.stop(); } catch { }
            try { node.disconnect(); } catch { }
        }
        activeSources.clear();
        if (reverbNode) {
            try { reverbNode.disconnect(); } catch { }
            reverbNode = null;
        }
    }


    function getStorageKey(heroKey) {
        return heroKey ? `${STORAGE_KEY}_${heroKey}` : STORAGE_KEY;
    }


    function getAudioContext() {
        if (!audioCtx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            audioCtx = new AC();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume().catch(() => { });
        }
        return audioCtx;
    }

    // Իրատեսական արձագանք (Impulse Response Reverb)
    function getReverb(ctx) {
        if (reverbNode) return reverbNode;
        const duration = 3.2;
        const rate = ctx.sampleRate;
        const length = rate * duration;
        const impulse = ctx.createBuffer(2, length, rate);
        for (let ch = 0; ch < 2; ch++) {
            const data = impulse.getChannelData(ch);
            for (let i = 0; i < length; i++) {
                const decay = Math.pow(1 - i / length, 2.6);
                data[i] = (Math.random() * 2 - 1) * decay;
            }
        }
        reverbNode = ctx.createConvolver();
        reverbNode.buffer = impulse;
        return reverbNode;
    }

    // Խորը մետաղական հարված + բրոնզե զանգի բազմաշերտ ձայն
    function playBellStrike(volume = 0.6) {
        const ctx = getAudioContext();
        const now = ctx.currentTime;
        const reverb = getReverb(ctx);

        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(volume, now);

        const dryGain = ctx.createGain();
        dryGain.gain.value = 0.72;
        const wetGain = ctx.createGain();
        wetGain.gain.value = 0.55;

        masterGain.connect(dryGain);
        dryGain.connect(ctx.destination);
        masterGain.connect(reverb);
        reverb.connect(wetGain);
        wetGain.connect(ctx.destination);

        // 1. Մետաղական հարվածի (clapper) կարճ աղմուկ
        const noiseLen = Math.floor(ctx.sampleRate * 0.08);
        const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
        const nd = noiseBuf.getChannelData(0);
        for (let i = 0; i < noiseLen; i++) {
            nd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / noiseLen, 2.2);
        }
        const noiseSrc = ctx.createBufferSource();
        noiseSrc.buffer = noiseBuf;
        const noiseFilter = ctx.createBiquadFilter();
        noiseFilter.type = 'bandpass';
        noiseFilter.frequency.setValueAtTime(980, now);
        noiseFilter.Q.value = 1.4;
        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.42, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        noiseSrc.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(masterGain);
        noiseSrc.start(now);

        // 2. Բրոնզե զանգի խորը հիմնական և օբերտոնային հաճախականությունները
        const partials = [
            { freq: 73.4, gain: 0.45, decay: 4.0, detune: -2 },  // Խորը ենթաբաս (D2)
            { freq: 146.8, gain: 0.95, decay: 3.6, detune: 0 },   // Հիմնական հարված (D3)
            { freq: 147.6, gain: 0.45, decay: 3.4, detune: 6 },   // Թեթև բիթինգ իրական մետաղի համար
            { freq: 174.6, gain: 0.50, decay: 2.9, detune: -4 },  // Մռայլ փոքր տերցիա (F3)
            { freq: 220.0, gain: 0.42, decay: 2.6, detune: 3 },   // Կվինտա (A3)
            { freq: 293.6, gain: 0.40, decay: 2.2, detune: -5 },  // Օկտավա (D4)
            { freq: 349.2, gain: 0.28, decay: 1.8, detune: 7 },
            { freq: 440.0, gain: 0.22, decay: 1.5, detune: 0 },
            { freq: 587.3, gain: 0.14, decay: 1.1, detune: -8 },
            { freq: 880.0, gain: 0.08, decay: 0.7, detune: 4 }
        ];

        partials.forEach((p) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(p.freq, now);
            osc.detune.setValueAtTime(p.detune, now);
            // Բնական բրոնզե դող՝ հարվածից հետո իջնում է
            osc.frequency.exponentialRampToValueAtTime(p.freq * 0.988, now + p.decay);

            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(p.gain, now + 0.012);
            g.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);

            osc.connect(g);
            g.connect(masterGain);
            osc.start(now);
            osc.stop(now + p.decay + 0.15);
        });
    }

    // Ավելի իրատեսական, խռպոտ ագռավներ՝ տարբեր հեռավորությամբ
    function playCrows(count = 3, startDelay = 0.45) {
        const ctx = getAudioContext();
        const reverb = getReverb(ctx);
        const baseTime = ctx.currentTime + startDelay;

        for (let i = 0; i < count; i++) {
            const t = baseTime + i * 0.48 + Math.random() * 0.22;
            const duration = 0.30 + Math.random() * 0.16;

            const osc = ctx.createOscillator();
            const osc2 = ctx.createOscillator();
            const lfo = ctx.createOscillator();
            const lfoGain = ctx.createGain();
            const filter = ctx.createBiquadFilter();
            const gain = ctx.createGain();

            osc.type = 'sawtooth';
            osc2.type = 'triangle';
            const startFreq = 640 + Math.random() * 210;
            osc.frequency.setValueAtTime(startFreq, t);
            osc.frequency.linearRampToValueAtTime(startFreq * 0.68, t + duration);
            osc2.frequency.setValueAtTime(startFreq * 1.48, t);
            osc2.frequency.linearRampToValueAtTime(startFreq * 0.95, t + duration);

            // Խռպոտ թրթռոց
            lfo.type = 'sawtooth';
            lfo.frequency.setValueAtTime(38 + Math.random() * 14, t);
            lfoGain.gain.setValueAtTime(60, t);
            lfo.connect(lfoGain);
            lfoGain.connect(osc.frequency);

            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(1250 + Math.random() * 350, t);
            filter.Q.setValueAtTime(3.0, t);

            const peak = 0.10 + Math.random() * 0.08;
            gain.gain.setValueAtTime(0.0001, t);
            gain.gain.linearRampToValueAtTime(peak, t + 0.045);
            gain.gain.setValueAtTime(peak * 0.82, t + duration * 0.6);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

            osc.connect(filter);
            osc2.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            gain.connect(reverb);

            trackSource(lfo);
            trackSource(osc);
            trackSource(osc2);
            lfo.start(t);
            osc.start(t);
            osc2.start(t);

            lfo.stop(t + duration + 0.05);
            osc.stop(t + duration + 0.05);
            osc2.stop(t + duration + 0.05);
        }
    }

    function blockEvent(e) {
        if (!isPlaying) return;
        e.preventDefault();
        e.stopPropagation();
    }

    function setControlsLocked(locked) {
        isPlaying = locked;
        if (locked) {
            window.addEventListener('keydown', blockEvent, true);
            window.addEventListener('keyup', blockEvent, true);
            window.addEventListener('mousedown', blockEvent, true);
            window.addEventListener('touchstart', blockEvent, true);
            window.addEventListener('click', blockEvent, true);
        } else {
            window.removeEventListener('keydown', blockEvent, true);
            window.removeEventListener('keyup', blockEvent, true);
            window.removeEventListener('mousedown', blockEvent, true);
            window.removeEventListener('touchstart', blockEvent, true);
            window.removeEventListener('click', blockEvent, true);
        }
    }

    function wait(ms) {
        return new Promise((resolve) => {
            const entry = { id: null, resolve };
            entry.id = setTimeout(() => {
                activeWaiters.delete(entry);
                resolve();
            }, ms);
            activeWaiters.add(entry);
        });
    }


    async function play(options = {}) {
        const {
            onlyOnceGlobal = false,
            heroKey = null,
            onStart = () => { },
            onZoomOut = () => { },
            onZoomIn = () => { },
            onSilence = () => { },
            onAttackStart = () => { },
            pauseGameAudio = () => { },
            resumeGameAudio = () => { }
        } = options;

        if (isPlaying) return;

        const key = getStorageKey(heroKey);
        if (pendingKeys.has(key)) return;
        if ((onlyOnceGlobal || heroKey) && localStorage.getItem(key) === '1') return;
        if (!onlyOnceGlobal && !heroKey && playedThisSession) return;

                const token = ++runToken;
        pendingKeys.add(key);
        playedThisSession = true;
        activeKey = key;
        activeZoomIn = onZoomIn;
        activeResumeAudio = resumeGameAudio;

        try {
            // 1. Կանգնեցնում ենք խաղացողին, արգելափակում կառավարումը և սահուն հետ տանում կամերան
            setControlsLocked(true);
            pauseGameAudio();
            onStart();
            onZoomOut();

            // 1-ին զանգ
            await wait(550);
            if (token !== runToken) return;
            playBellStrike(0.62);
            playCrows(3, 0.55);
            await wait(2700);
            if (token !== runToken) return;

            // 2-րդ զանգ
            playBellStrike(0.68);
            playCrows(2, 0.6);
            await wait(2700);
            if (token !== runToken) return;

            // 3-րդ զանգ
            playBellStrike(0.75);
            await wait(2400);
            if (token !== runToken) return;

            // Կարճ լռության պահ
            onSilence();
            await wait(800);
            if (token !== runToken) return;

            // Կամերան սահուն վերադառնում է սովորական դիրքին և կառավարումը բացվում է
            onZoomIn();
            setControlsLocked(false);
            resumeGameAudio();
            activeZoomIn = null;
            activeResumeAudio = null;

            // Ուղիղ 3 վայրկյան սպասում ենք, որ խաղացողը պատրաստվի, ապա թշնամիները հարձակվում են
            await wait(3000);
            if (token !== runToken) return;
            if (onlyOnceGlobal || heroKey) {
                try {
                    localStorage.setItem(key, '1');
                    pendingKeys.delete(key);
                } catch { /* պահպանման սխալի դեպքում բանալին մնում է pendingKeys-ում այս սեսիայի համար */ }
            } else {
                pendingKeys.delete(key);
            }
            onAttackStart();
        } finally {
            if (token === runToken) {
                if (isPlaying) {
                    setControlsLocked(false);
                    resumeGameAudio();
                    onZoomIn();
                }
                activeKey = null;
                activeZoomIn = null;
                activeResumeAudio = null;
            }
        }

    }

    function isDoneForHero(heroKey) {
        const key = getStorageKey(heroKey);
        return pendingKeys.has(key) || localStorage.getItem(key) === '1';
    }


    function active() {
        return isPlaying;
    }

        function cancel() {
        const hadActive = isPlaying || activeKey !== null || activeWaiters.size > 0;
        runToken++;

        for (const w of activeWaiters) {
            clearTimeout(w.id);
            w.resolve();
        }
        activeWaiters.clear();

        stopActiveAudio();

        if (activeKey !== null) {
            pendingKeys.delete(activeKey);
            activeKey = null;
            playedThisSession = false;
        }

        if (isPlaying) {
            setControlsLocked(false);
        }

        if (hadActive && activeResumeAudio) {
            const resume = activeResumeAudio;
            activeResumeAudio = null;
            resume();
        } else {
            activeResumeAudio = null;
        }

        if (activeZoomIn) {
            const zoomIn = activeZoomIn;
            activeZoomIn = null;
            zoomIn();
        }
    }

    return { play, cancel, isDoneForHero, active };
})();
