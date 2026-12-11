'use strict';
(() => {
  const root = document.documentElement;
  const button = document.querySelector('.mk-theme-toggle');
  const meta = document.querySelector('meta[name="theme-color"]');
  const lightColor = meta.dataset.lightColor;
  const key = 'portfolio-theme';

  function apply(value) {
    const dark = value === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    meta.content = dark ? '#17101f' : lightColor;
    button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  }

  apply(root.dataset.theme);
  button.addEventListener('click', () => {
    const value = root.dataset.theme === 'dark' ? 'light' : 'dark';
    apply(value);
    try { localStorage.setItem(key, value); } catch {}
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(event.newValue);
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    try { apply(localStorage.getItem(key)); } catch {}
  });
})();
