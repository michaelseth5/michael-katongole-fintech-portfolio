'use strict';
// Restore only a verified Writings history entry. Other visits keep the normal link.
document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const link = event.target.closest('a[href]');
  if (!link || (link.target && link.target !== '_self') || history.length < 2) return;
  const destination = new URL(link.href);
  if (destination.origin !== location.origin || destination.pathname !== '/' ||
      destination.searchParams.get('from') !== 'writing') return;
  const nav = window.navigation;
  const current = nav?.currentEntry;
  if (!nav?.canGoBack || !current || current.index < 1 || !document.referrer) return;
  const previous = nav.entries()[current.index - 1];
  if (!previous?.url) return;
  const referrer = new URL(document.referrer);
  const entry = new URL(previous.url);
  if (referrer.origin !== location.origin || referrer.pathname !== '/' ||
      entry.origin !== location.origin || entry.pathname !== '/' ||
      entry.searchParams.get('tab') !== 'writings' ||
      !['#reading', '#listening-reading'].includes(entry.hash)) return;
  event.preventDefault();
  history.back();
});
