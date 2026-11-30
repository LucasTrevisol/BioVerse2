/* Fullscreen API (com prefixo webkit). Nunca apenas "aumenta a página": usa requestFullscreen de verdade. */
window.BV = window.BV || {};
BV.fs = {
  el() { return document.fullscreenElement || document.webkitFullscreenElement || null; },
  can() { const e = document.documentElement; return !!(e.requestFullscreen || e.webkitRequestFullscreen); },
  enter(el) {
    const f = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!f) return Promise.resolve(false);
    try { return Promise.resolve(f.call(el)).then(() => true, () => false); } catch (e) { return Promise.resolve(false); }
  },
  exit() {
    const f = document.exitFullscreen || document.webkitExitFullscreen;
    if (this.el() && f) { try { return Promise.resolve(f.call(document)).catch(() => {}); } catch (e) {} }
    return Promise.resolve();
  },
  toggle(el) { return this.el() ? this.exit().then(() => false) : this.enter(el); },
  on(fn) { ["fullscreenchange", "webkitfullscreenchange"].forEach(e => document.addEventListener(e, fn)); }
};
