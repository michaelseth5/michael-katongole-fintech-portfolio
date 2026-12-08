'use strict';

(() => {
  const projects = document.getElementById('project-details');
  const tablist = projects?.querySelector('.mk-project-tabs');
  if (!tablist) return;

  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const select = index => {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    });
  };

  const syncLocation = () => {
    let id = '';
    try { id = decodeURIComponent((window.__mkReturnHash || location.hash).slice(1)); }
    catch { /* An invalid fragment falls back to Technical Projects. */ }
    const panel = document.getElementById(id)?.closest('[data-project-panel]');
    select(Math.max(0, panels.indexOf(panel)));
  };

  const activate = index => {
    const hash = '#' + panels[index].id;
    if (location.hash !== hash) history.pushState(null, '', hash);
    select(index);
  };

  tabs.forEach((tab, index) => tab.addEventListener('click', () => activate(index)));
  tablist.addEventListener('keydown', event => {
    const index = tabs.indexOf(event.target);
    if (index < 0) return;
    const keys = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    };
    const next = keys[event.key];
    if (typeof next !== 'number') return;
    event.preventDefault();
    tabs[next].focus();
    activate(next);
  });

  window.addEventListener('popstate', syncLocation);
  window.addEventListener('hashchange', syncLocation);
  document.addEventListener('portfolio:channel-change', syncLocation);
  document.addEventListener('portfolio:mobile-page-change', syncLocation);
  syncLocation();
  tablist.hidden = false;
})();
