/* NIGHTWARD PERF — load right after game.js. No gameplay changes.
   1) Coalesces localStorage writes made during a run (several per kill before).
   2) Adapts canvas resolution down under sustained load and restores it gradually when performance recovers. */
(() => {
  'use strict';

  // ---------- 1. deferred saves ----------
  const proto = Storage.prototype;
  const rawSet = proto.setItem, rawGet = proto.getItem, rawRemove = proto.removeItem, rawClear = proto.clear;
  const pending = new Map();
  let timer = 0;
  function flush() {
    clearTimeout(timer);
    timer = 0;
    // Keep failed writes pending so a later flush can retry after quota/storage issues.
    for (const [k, v] of Array.from(pending.entries())) {
      try {
        rawSet.call(localStorage, k, v);
        pending.delete(k);
      } catch (_) { /* retain for a later retry */ }
    }
  }
  try {
    proto.setItem = function (k, v) {
      if (this === localStorage && typeof gameState !== 'undefined' && gameState === 'playing') {
        pending.set(String(k), String(v));
        if (!timer) timer = setTimeout(flush, 1500);
        return;
      }
      if (this === localStorage) pending.delete(String(k));
      rawSet.call(this, k, v);
    };
    proto.getItem = function (k) {
      if (this === localStorage && pending.has(String(k))) return pending.get(String(k));
      return rawGet.call(this, k);
    };
    proto.removeItem = function (k) {
      if (this === localStorage) pending.delete(String(k));
      rawRemove.call(this, k);
    };
    proto.clear = function () {
      if (this === localStorage) pending.clear();
      rawClear.call(this);
    };
  } catch (_) { /* storage unavailable: keep native behaviour */ }
  window.addEventListener('pagehide', flush);
  window.addEventListener('beforeunload', flush);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

  // ---------- 2. adaptive resolution ----------
  const STEPS = [2, 1.5, 1.25, 1];
  let step = 0, sum = 0, count = 0, slow = 0, fast = 0;
  function applyStep(nextStep) {
    const next = Math.max(0, Math.min(STEPS.length - 1, nextStep));
    if (next === step) return;
    step = next;
    const nextCap = Math.min(window.devicePixelRatio || 1, STEPS[step]);
    if (Math.abs(nextCap - window.NWPerf.dprCap) > 0.001) {
      window.NWPerf.dprCap = nextCap;
      if (typeof resizeCanvas === 'function') resizeCanvas();
    }
  }

  window.NWPerf = {
    dprCap: STEPS[0],
    flush,
    // Called by the main loop with the real time between two drawn frames (ms).
    // Reduce resolution after sustained slow frames and restore it gradually
    // after sustained headroom, avoiding rapid quality oscillation.
    sample(ms) {
      if (!Number.isFinite(ms) || ms <= 0 || ms > 250) { sum = count = 0; return; }
      sum += ms;
      count++;
      if (sum < 2000) return;

      const average = sum / count;
      sum = count = 0;
      if (average > 22) {
        slow++;
        fast = 0;
        if (slow >= 2) {
          slow = 0;
          applyStep(step + 1);
        }
      } else if (average < 15) {
        fast++;
        slow = 0;
        if (fast >= 5) {
          fast = 0;
          applyStep(step - 1);
        }
      } else {
        slow = 0;
        fast = 0;
      }
    }
  };
})();
