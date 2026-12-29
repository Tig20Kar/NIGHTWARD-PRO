(function () {
  // === ԿԱՐԳԱՎՈՐՈՒՄՆԵՐ ===
  const AUDIO_SRC = 'menu-music.mp3'; 
  const DEFAULT_PERCENT = 50;         // Սկզբնական բարձրությունը՝ 50%
  const STORAGE_KEY = 'game_bgm_volume_pct';

  const MENU_ID = 'menuScreen';
  const HUD_ID = 'hud';
  const BLOCKING_MODALS = ['pauseScreen', 'levelUpScreen', 'gameOverScreen', 'adOverlay'];
  const EXCLUDE_SEL =
    '#hud, #gmWrap, #gmPanel, #shopScreen, #pauseScreen, #levelUpScreen, #gameOverScreen, #adOverlay, #rotateOverlay';

  // === Հիշված տոկոսի բեռնում / պահպանում ===
  function loadSavedPercent() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) return DEFAULT_PERCENT;
      const n = Number(raw);
      return Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : DEFAULT_PERCENT;
    } catch (_) {
      return DEFAULT_PERCENT;
    }
  }

  function savePercent(pct) {
    try {
      localStorage.setItem(STORAGE_KEY, String(pct));
    } catch (_) {}
  }

  // === Աուդիո օբյեկտ (անկախ կրակոցներից և AudioEngine-ից) ===
  const bgm = new Audio(AUDIO_SRC);
  bgm.loop = true;
  bgm.preload = 'auto';

  let volumePct = loadSavedPercent();
  let lastNonZeroPct = volumePct > 0 ? volumePct : DEFAULT_PERCENT;
  let unlocked = false;

  bgm.volume = volumePct / 100;
  bgm.muted = volumePct === 0;

  bgm.addEventListener('error', () => {
    const err = bgm.error;
    console.warn('[Music] MP3 ֆայլը չբեռնվեց:', AUDIO_SRC, err ? `կոդ ${err.code}` : '');
  });

  // === Տեսանելիության ստուգումներ ===
  function isElementVisible(el) {
    if (!el || !el.isConnected) return false;
    let cur = el;
    while (cur && cur !== document.documentElement) {
      if (cur.hidden || cur.classList.contains('hidden')) return false;
      const s = window.getComputedStyle(cur);
      if (s.display === 'none' || s.visibility === 'hidden') return false;
      if (parseFloat(s.opacity) === 0 && s.pointerEvents === 'none') return false;
      cur = cur.parentElement;
    }
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function isHudVisible() {
    const hud = document.getElementById(HUD_ID);
    return !!(hud && !hud.classList.contains('hidden') && isElementVisible(hud));
  }

  function isBlockingModalOpen() {
    return BLOCKING_MODALS.some((id) => {
      const el = document.getElementById(id);
      return el && !el.classList.contains('hidden') && isElementVisible(el);
    });
  }

  function isRotateOverlayVisible() {
    const el = document.getElementById('rotateOverlay');
    return !!(el && isElementVisible(el));
  }

  function isIconOnlyButton(el) {
    const txt = (el.textContent || '').trim();
    if (/^(🔇|🔊|🔈|🔉)$/.test(txt)) return true;
    return !!el.querySelector('svg') && txt.length <= 1;
  }

  function getMaxZIndex(el) {
    let maxZ = 30;
    let cur = el;
    while (cur && cur !== document.documentElement) {
      const z = parseInt(window.getComputedStyle(cur).zIndex, 10);
      if (Number.isFinite(z) && z > maxZ) maxZ = z;
      cur = cur.parentElement;
    }
    return maxZ;
  }

  // Գտնում է մենյուի ՏԵՍԱՆԵԼԻ ձայնի կոճակը (#hud-ից դուրս)
  function findMenuMuteButton() {
    const all = Array.from(document.querySelectorAll('button, [role="button"]')).filter((el) => {
      if (el.closest(EXCLUDE_SEL)) return false;
      if (!isElementVisible(el)) return false;
      const r = el.getBoundingClientRect();
      return r.width >= 20 && r.width <= 76 && r.height >= 20 && r.height <= 76 && r.top < window.innerHeight * 0.4;
    });

    // 1. Անմիջապես id / class / aria-label / title հատկանիշներով
    const attrRe = /mute|sound|audio|sfx|speaker|ձայն/i;
    const byAttr = all.find((el) => {
      const cls = typeof el.className === 'string' ? el.className : '';
      const meta = [
        el.id || '',
        cls,
        el.getAttribute('aria-label') || '',
        el.getAttribute('title') || '',
        el.getAttribute('data-action') || '',
      ].join(' ');
      return attrRe.test(meta) && !/music/i.test(meta);
    });
    if (byAttr) return byAttr;

    // 2. HY / EN լեզվի փոխարկիչի կողքի փոքր icon-կոճակը
    const langBtns = all.filter((el) => {
      const txt = (el.textContent || '').trim().toUpperCase();
      return el.hasAttribute('data-lang') || txt === 'HY' || txt === 'EN';
    }).filter((el) => {
      const r = el.getBoundingClientRect();
      return r.top < 140 && r.right > window.innerWidth * 0.5;
    });

    if (langBtns.length) {
      let maxRight = 0;
      let midYSum = 0;
      langBtns.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.right > maxRight) maxRight = r.right;
        midYSum += r.top + r.height / 2;
      });
      const langMidY = midYSum / langBtns.length;

      const nearLang = all
        .filter((el) => !langBtns.includes(el) && isIconOnlyButton(el))
        .filter((el) => {
          const r = el.getBoundingClientRect();
          const elMidY = r.top + r.height / 2;
          return Math.abs(elMidY - langMidY) <= 28 && r.left >= maxRight - 10 && r.left <= maxRight + 130;
        })
        .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);

      if (nearLang.length) return nearLang[0];
    }

    // 3. Պահեստային՝ վերևի աջ անկյունում ցանկացած փոքր icon-կոճակ
    const topRightIcons = all
      .filter((el) => isIconOnlyButton(el))
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.top < 100 && r.right > window.innerWidth - 140;
      })
      .sort((a, b) => b.getBoundingClientRect().right - a.getBoundingClientRect().right);

    return topRightIcons[0] || null;
  }

  function isMenuOpen() {
    if (isHudVisible() || isBlockingModalOpen()) return false;
    const menuEl = document.getElementById(MENU_ID);
    if (menuEl && isElementVisible(menuEl)) return true;
    return !!findMenuMuteButton();
  }

  function resetTrack() {
    if (bgm.readyState > 0) {
      try {
        bgm.currentTime = 0;
      } catch (_) {}
    }
  }

  function updatePlayback(fromUserGesture = false) {
    if (!isMenuOpen()) {
      if (!bgm.paused) bgm.pause();
      resetTrack();
      return;
    }

    if (document.hidden || isRotateOverlayVisible() || volumePct === 0) {
      if (!bgm.paused) bgm.pause();
      return;
    }

    if (!bgm.paused) return;

    const p = bgm.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        unlocked = true;
      }).catch((err) => {
        if (err && err.name !== 'NotAllowedError') {
          console.warn('[Music] Նվագարկման սխալ:', err.name, err.message);
        } else if (fromUserGesture) {
          console.warn('[Music] Բրաուզերը մերժեց նվագարկումը՝', err.name);
        }
      });
    } else {
      unlocked = true;
    }
  }

  // Պահեստային անսահման կրկնություն
  bgm.addEventListener('ended', () => {
    if (isMenuOpen() && !document.hidden && !isRotateOverlayVisible() && volumePct > 0) {
      resetTrack();
      bgm.play().catch(() => {});
    }
  });

  // === SVG նշաններ ===
  const ICON_ON = `
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M9 18V5l12-2v13"></path>
      <circle cx="6" cy="18" r="3"></circle>
      <circle cx="18" cy="16" r="3"></circle>
    </svg>`;

  const ICON_OFF = `
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M9 18V5l12-2v13"></path>
      <circle cx="6" cy="18" r="3"></circle>
      <circle cx="18" cy="16" r="3"></circle>
      <line x1="3" y1="3" x2="21" y2="21"></line>
    </svg>`;

  function injectStyles() {
    if (document.getElementById('gm-styles')) return;
    const style = document.createElement('style');
    style.id = 'gm-styles';
    style.textContent = `
      .gm-wrap {
        display: inline-flex;
        align-items: center;
        flex: 0 0 auto;
        pointer-events: auto;
        font-family: "Noto Sans Armenian", system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
        user-select: none;
      }
      .gm-wrap-inline {
        position: relative;
        z-index: 2;
      }
      .gm-wrap-fixed {
        position: fixed;
        top: 14px;
        right: 14px;
        z-index: 36;
      }
      .gm-wrap.gm-hidden {
        display: none !important;
      }
      .gm-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        height: var(--gm-h, 34px);
        padding: 0 8px;
        border-radius: 10px;
        border: 1px solid rgba(255, 255, 255, 0.14);
        background: rgba(12, 15, 25, 0.82);
        color: #f5f7fa;
        backdrop-filter: blur(6px);
        cursor: pointer;
        white-space: nowrap;
        touch-action: manipulation;
        transition: background 0.15s ease, border-color 0.15s ease, transform 0.1s ease;
      }
      .gm-btn:hover {
        background: rgba(20, 26, 40, 0.96);
        border-color: rgba(245, 185, 66, 0.68);
        color: #f5b942;
      }
      .gm-btn:active {
        transform: scale(0.96);
      }
      .gm-btn.gm-muted {
        color: #8f9ab0;
        border-color: rgba(255, 255, 255, 0.08);
      }
      .gm-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
      }
      .gm-badge {
        font-size: 11px;
        font-weight: 700;
        min-width: 28px;
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
      .gm-panel {
        position: fixed;
        z-index: 38;
        width: 220px;
        padding: 12px;
        border-radius: 14px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(12, 15, 25, 0.96);
        color: #f2f4f8;
        backdrop-filter: blur(10px);
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.52);
        font-family: "Noto Sans Armenian", system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
        pointer-events: auto;
        user-select: none;
        display: none;
      }
      .gm-panel.gm-open {
        display: block;
      }
      .gm-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 10px;
        font-size: 12px;
        font-weight: 700;
      }
      .gm-head-val {
        color: #f5b942;
        font-variant-numeric: tabular-nums;
      }
      .gm-slider-row {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 10px;
      }
      .gm-slider {
        -webkit-appearance: none;
        appearance: none;
        width: 100%;
        height: 6px;
        border-radius: 999px;
        background: linear-gradient(
          to right,
          #f5b942 0%,
          #f5b942 var(--gm-pct, 50%),
          rgba(255, 255, 255, 0.2) var(--gm-pct, 50%),
          rgba(255, 255, 255, 0.2) 100%
        );
        outline: none;
        cursor: pointer;
      }
      .gm-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: #f5f7fa;
        border: 2px solid #f5b942;
        cursor: pointer;
      }
      .gm-slider::-moz-range-thumb {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: #f5f7fa;
        border: 2px solid #f5b942;
        cursor: pointer;
      }
      .gm-quick-toggle {
        width: 30px;
        height: 30px;
        flex: 0 0 30px;
        border-radius: 8px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(255, 255, 255, 0.06);
        color: #f2f4f8;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        padding: 0;
      }
      .gm-quick-toggle:hover {
        background: rgba(255, 255, 255, 0.12);
      }
      .gm-presets {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 4px;
      }
      .gm-preset {
        height: 27px;
        padding: 0;
        border-radius: 7px;
        border: 1px solid rgba(255, 255, 255, 0.12);
        background: rgba(255, 255, 255, 0.06);
        color: #d6dce8;
        font-size: 10px;
        font-weight: 700;
        cursor: pointer;
        touch-action: manipulation;
      }
      .gm-preset:hover {
        background: rgba(255, 255, 255, 0.14);
      }
      .gm-preset.gm-active {
        background: #f5b942;
        border-color: #f5b942;
        color: #10141e;
      }
    `;
    document.head.appendChild(style);
  }

  let wrap, btn, iconSlot, badge, panel, headVal, slider, quickMute, presetBtns;
  let anchoredMuteBtn = null;
  let placedInline = false;

  function applyFixedPosition(muteBtn) {
    wrap.classList.remove('gm-wrap-inline');
    wrap.classList.add('gm-wrap-fixed');
    wrap.style.marginRight = '';
    wrap.style.marginLeft = '';
    if (wrap.parentElement !== document.body) {
      document.body.appendChild(wrap);
    }

    if (!muteBtn) {
      wrap.style.top = '14px';
      wrap.style.right = '14px';
      wrap.style.left = 'auto';
      wrap.style.zIndex = '36';
      panel.style.zIndex = '38';
      return;
    }

    const muteRect = muteBtn.getBoundingClientRect();
    if (muteRect.width === 0 || muteRect.height === 0) return;

    const menuZ = Math.min(90, Math.max(30, getMaxZIndex(muteBtn)));
    wrap.style.zIndex = String(menuZ + 1);
    panel.style.zIndex = String(Math.min(95, menuZ + 2));

    const midY = muteRect.top + muteRect.height / 2;
    let anchorLeft = muteRect.left;

    // Եթե կողքին կա HY/EN կամ այլ փոքր կոճակ, տեղավորվել անմիջապես նրա ձախ կողմում՝ առանց ծածկելու
    const neighbors = Array.from(document.querySelectorAll('button, [role="button"], div'));
    let moved = true;
    while (moved) {
      moved = false;
      for (const el of neighbors) {
        if (el === muteBtn || el.closest(EXCLUDE_SEL)) continue;
        if (el.tagName === 'DIV') {
          const s = window.getComputedStyle(el);
          if (parseFloat(s.borderWidth) === 0 && s.backgroundColor === 'rgba(0, 0, 0, 0)') continue;
        }
        if (!isElementVisible(el)) continue;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0 || r.width > 200 || r.height > 64) continue;
        const elMidY = r.top + r.height / 2;
        if (Math.abs(elMidY - midY) > 18) continue;
        if (r.left < anchorLeft && r.right >= anchorLeft - 18) {
          anchorLeft = Math.min(anchorLeft, r.left);
          moved = true;
        }
      }
    }

    const h = Math.round(muteRect.height >= 24 && muteRect.height <= 48 ? muteRect.height : 34);
    wrap.style.setProperty('--gm-h', `${h}px`);

    const topPx = Math.max(8, Math.round(midY - h / 2));
    const rightPx = Math.max(8, Math.round(window.innerWidth - anchorLeft + 8));

    wrap.style.top = `${topPx}px`;
    wrap.style.right = `${rightPx}px`;
    wrap.style.left = 'auto';
  }

  function isSafeFlexRow(parent, child) {
    if (!parent || !child) return false;
    const pStyle = window.getComputedStyle(parent);
    const cStyle = window.getComputedStyle(child);
    if (!pStyle.display.includes('flex') || pStyle.flexDirection !== 'row') return false;
    if (['space-between', 'space-around', 'space-evenly'].includes(pStyle.justifyContent)) return false;
    if (cStyle.position === 'fixed' || cStyle.position === 'absolute') return false;
    return true;
  }

  function placeButton() {
    if (!wrap) return;
    const muteBtn = findMenuMuteButton();

    if (placedInline && (!wrap.isConnected || !anchoredMuteBtn || !anchoredMuteBtn.isConnected || anchoredMuteBtn !== muteBtn)) {
      placedInline = false;
      anchoredMuteBtn = null;
    }

    if (!muteBtn) {
      if (placedInline) placedInline = false;
      applyFixedPosition(null);
      return;
    }

    const mRect = muteBtn.getBoundingClientRect();
    if (mRect.height >= 24 && mRect.height <= 48) {
      wrap.style.setProperty('--gm-h', `${Math.round(mRect.height)}px`);
    }

    const menuZ = Math.min(90, Math.max(30, getMaxZIndex(muteBtn)));
    panel.style.zIndex = String(Math.min(95, menuZ + 2));

    if (!placedInline) {
      let mountParent = null;
      let insertRef = null;

      if (isSafeFlexRow(muteBtn.parentElement, muteBtn)) {
        mountParent = muteBtn.parentElement;
        insertRef = muteBtn;
      } else if (
        muteBtn.parentElement &&
        muteBtn.parentElement.children.length === 1 &&
        isSafeFlexRow(muteBtn.parentElement.parentElement, muteBtn.parentElement)
      ) {
        mountParent = muteBtn.parentElement.parentElement;
        insertRef = muteBtn.parentElement;
      }

      if (mountParent && insertRef) {
        const pStyle = window.getComputedStyle(mountParent);
        const gapVal = parseFloat(pStyle.columnGap || pStyle.gap || '0');
        wrap.classList.remove('gm-wrap-fixed');
        wrap.classList.add('gm-wrap-inline');
        wrap.style.top = '';
        wrap.style.right = '';
        wrap.style.left = '';
        wrap.style.zIndex = '';
        wrap.style.marginRight = !Number.isFinite(gapVal) || gapVal < 1 ? '6px' : '0px';

        mountParent.insertBefore(wrap, insertRef);
        anchoredMuteBtn = muteBtn;
        placedInline = true;

        // Ստուգում․ եթե ծնող բլոկը շատ նեղ է կամ դուրս է գալիս էկրանից, անցնել ֆիքսված դիրքի
        requestAnimationFrame(() => {
          if (!placedInline) return;
          const wr = wrap.getBoundingClientRect();
          const mr = muteBtn.getBoundingClientRect();
          const overlaps =
            wr.width > 0 &&
            !(wr.right <= mr.left + 1 || wr.left >= mr.right - 1 || wr.bottom <= mr.top + 1 || wr.top >= mr.bottom - 1);
          if (wr.left < 0 || wr.right > window.innerWidth || overlaps) {
            placedInline = false;
            applyFixedPosition(muteBtn);
          }
        });
        return;
      }
    }

    if (!placedInline) {
      anchoredMuteBtn = muteBtn;
      applyFixedPosition(muteBtn);
    }
  }

  function positionPanel() {
    if (!panel || !btn) return;
    const r = btn.getBoundingClientRect();
    const panelWidth = Math.min(220, window.innerWidth - 16);
    panel.style.width = `${panelWidth}px`;
    const panelHeight = panel.offsetHeight || 132;

    const top = Math.max(8, Math.min(r.bottom + 8, window.innerHeight - panelHeight - 8));
    const right = Math.max(
      8,
      Math.min(window.innerWidth - r.right, window.innerWidth - panelWidth - 8)
    );

    panel.style.top = `${Math.round(top)}px`;
    panel.style.right = `${Math.round(right)}px`;
    panel.style.left = 'auto';
  }

  function buildUI() {
    injectStyles();
    if (document.getElementById('gmWrap')) return;

    wrap = document.createElement('div');
    wrap.id = 'gmWrap';
    wrap.className = 'gm-wrap gm-wrap-fixed';
    wrap.innerHTML = `
      <button type="button" id="btnMusicVol" class="gm-btn" aria-label="Երաժշտության բարձրություն" aria-expanded="false" aria-controls="gmPanel">
        <span class="gm-icon">${ICON_ON}</span>
        <span class="gm-badge">50%</span>
      </button>
    `;

    panel = document.createElement('div');
    panel.id = 'gmPanel';
    panel.className = 'gm-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Երաժշտության կառավարում');
    panel.innerHTML = `
      <div class="gm-head">
        <span>Երաժշտություն</span>
        <span class="gm-head-val">50%</span>
      </div>
      <div class="gm-slider-row">
        <button type="button" class="gm-quick-toggle" title="Անջատել / Միացնել">${ICON_ON}</button>
        <input type="range" class="gm-slider" min="0" max="100" step="1" value="50" aria-label="Երաժշտության բարձրություն" />
      </div>
      <div class="gm-presets">
        <button type="button" class="gm-preset" data-pct="0">0%</button>
        <button type="button" class="gm-preset" data-pct="25">25%</button>
        <button type="button" class="gm-preset" data-pct="50">50%</button>
        <button type="button" class="gm-preset" data-pct="75">75%</button>
        <button type="button" class="gm-preset" data-pct="100">100%</button>
      </div>
    `;

    document.body.appendChild(wrap);
    document.body.appendChild(panel);

    btn = wrap.querySelector('#btnMusicVol');
    iconSlot = wrap.querySelector('.gm-icon');
    badge = wrap.querySelector('.gm-badge');
    headVal = panel.querySelector('.gm-head-val');
    slider = panel.querySelector('.gm-slider');
    quickMute = panel.querySelector('.gm-quick-toggle');
    presetBtns = Array.from(panel.querySelectorAll('.gm-preset'));

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!isMenuOpen()) {
        closePanel();
        return;
      }
      const willOpen = !panel.classList.contains('gm-open');
      panel.classList.toggle('gm-open', willOpen);
      btn.setAttribute('aria-expanded', String(willOpen));
      if (willOpen) positionPanel();
      updatePlayback(true);
    });

    panel.addEventListener('click', (e) => e.stopPropagation());

    btn.addEventListener('click', () => {
      const en = typeof saveData !== 'undefined' && saveData.lang === 'en';
      panel.querySelector('.gm-head span').textContent = en ? 'Music' : 'Երաժշտություն';
    });

    slider.addEventListener('input', () => {
      if (!isMenuOpen()) return;
      setVolumePercent(Number(slider.value), true);
    });

    quickMute.addEventListener('click', () => {
      if (!isMenuOpen()) return;
      setVolumePercent(volumePct === 0 ? lastNonZeroPct : 0, true);
    });

    presetBtns.forEach((pBtn) => {
      pBtn.addEventListener('click', () => {
        if (!isMenuOpen()) return;
        setVolumePercent(Number(pBtn.dataset.pct), true);
      });
    });

    document.addEventListener('click', (e) => {
      if (!wrap.contains(e.target) && !panel.contains(e.target)) closePanel();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closePanel();
    });

    window.addEventListener('resize', () => {
      if (!placedInline) applyFixedPosition(findMenuMuteButton());
      if (panel.classList.contains('gm-open')) positionPanel();
    });

    syncUI();
    syncVisibility();
  }

  function closePanel() {
    if (!panel) return;
    panel.classList.remove('gm-open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function syncUI() {
    if (!btn) return;
    const isOff = volumePct === 0;
    const iconHtml = isOff ? ICON_OFF : ICON_ON;
    iconSlot.innerHTML = iconHtml;
    quickMute.innerHTML = iconHtml;
    btn.classList.toggle('gm-muted', isOff);
    const label = `${volumePct}%`;
    badge.textContent = label;
    headVal.textContent = label;
    slider.value = String(volumePct);
    slider.style.setProperty('--gm-pct', label);
    presetBtns.forEach((pBtn) => {
      pBtn.classList.toggle('gm-active', Number(pBtn.dataset.pct) === volumePct);
    });
  }

  function syncVisibility() {
    if (!wrap) return;
    const show = isMenuOpen();
    wrap.classList.toggle('gm-hidden', !show);
    if (show) {
      placeButton();
      if (panel.classList.contains('gm-open')) positionPanel();
    } else {
      closePanel();
    }
  }

  function setVolumePercent(pct, fromUserGesture = false) {
    if (!isMenuOpen()) return;
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    volumePct = clamped;
    if (clamped > 0) lastNonZeroPct = clamped;
    bgm.volume = clamped / 100;
    bgm.muted = clamped === 0;
    savePercent(clamped);
    syncUI();
    updatePlayback(fromUserGesture);
  }

  function onFirstGesture() {
    if (!unlocked) updatePlayback(true);
  }

  function handleStateChange() {
    syncVisibility();
    updatePlayback(false);
  }

  function init() {
    buildUI();

    ['pointerdown', 'touchstart', 'keydown', 'click'].forEach((evt) => {
      window.addEventListener(evt, onFirstGesture, { passive: true });
    });

    const obsOpts = { attributes: true, attributeFilter: ['style', 'class', 'hidden'] };
    const observer = new MutationObserver(handleStateChange);

    [MENU_ID, HUD_ID, ...BLOCKING_MODALS, 'rotateOverlay'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        observer.observe(el, obsOpts);
        el.addEventListener('transitionend', handleStateChange);
      }
    });

    if (document.body) {
      observer.observe(document.body, { ...obsOpts, childList: true });
    }

    document.addEventListener('visibilitychange', handleStateChange);

    // Կարճ կրկնակի ստուգումներ՝ մինչ menu.js-ը և Tailwind-ը լրիվ կձևավորեն մենյուն
    let checks = 0;
    const timer = setInterval(() => {
      handleStateChange();
      checks += 1;
      if (checks >= 12 || (placedInline && isMenuOpen())) {
        clearInterval(timer);
      }
    }, 250);

    handleStateChange();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.GameMenuMusic = {
    setVolumePercent: (pct) => setVolumePercent(pct, false),
    getVolumePercent: () => volumePct,
    mute: () => setVolumePercent(0, false),
    unmute: () => setVolumePercent(lastNonZeroPct, false),
    refresh: handleStateChange,
  };
})();
