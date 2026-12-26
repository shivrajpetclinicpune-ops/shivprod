/* Starts every [data-pt-app] on the page. Website only; extensions use their own popup scripts. */
(function (g) {
  'use strict';
  async function start() {
    const nodes = document.querySelectorAll('[data-pt-app]');
    if (!nodes.length || !g.PT_UI) return;
    const store = await g.PT_UI.openStore();
    nodes.forEach((root) => {
      const app = g.PT_APPS && g.PT_APPS[root.dataset.ptApp];
      if (!app) return;
      root.removeAttribute('aria-busy');
      const fallback = root.querySelector('.pt-noscript'); if (fallback) fallback.remove();
      try { app(root, { store }); } catch (e) { root.textContent = 'This tool could not start in your browser. Please call the clinic on +91 77569 65169 for help.'; }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
}(typeof self !== 'undefined' ? self : this));
