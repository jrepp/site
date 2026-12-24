// Shared by the performance folio, studio reference and jrepp.com.
(() => {
  const root = document.documentElement;
  const base = new URL('.', document.currentScript.src);
  const themes = window.R3Takes;
  const key = 'r3wired.theme';
  const find = id => themes.find(t => t.slug === id);
  const query = new URL(location.href);
  let saved, current;
  try { saved = localStorage.getItem(key); } catch {}
  function paint() {
    document.querySelectorAll('[data-r3-theme]').forEach(b =>
      b.setAttribute('aria-pressed', b.dataset.r3Theme === current.slug));
    document.querySelectorAll('[data-r3-name]').forEach(el => el.textContent = current.name);
    document.querySelectorAll('[data-r3-art]').forEach(el =>
      el.src = new URL(current.slug + el.dataset.r3Art, base).href);
  }
  function set(id, remember = true) {
    const next = find(id);
    if (!next) throw new RangeError('Unknown r3wired theme');
    current = next;
    root.dataset.take = id;
    for (const [role, hex] of Object.entries(next.inks))
      root.style.setProperty('--r3-' + role, hex);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next.inks.ground);
    if (remember) {
      try { localStorage.setItem(key, id); } catch {}
      const url = new URL(location.href);
      if (url.searchParams.has('theme') && url.protocol.startsWith('http')) {
        url.searchParams.set('theme', id);
        history.replaceState(history.state, '', url);
      }
    }
    paint();
    window.dispatchEvent(new CustomEvent('r3themechange', {detail: next}));
  }
  // Resolve five CSS inks for gradients and custom artwork without changing the UI.
  function blend(from, to, amount) {
    const a = find(from), b = find(to);
    if (!a || !b || !Number.isFinite(amount)) throw new RangeError('Invalid blend');
    const percent = Math.max(0, Math.min(1, amount)) * 100;
    return Object.fromEntries(Object.entries(a.inks).map(([role, hex]) =>
      ['--r3-' + role, `color-mix(in oklab, ${hex}, ${b.inks[role]} ${percent}%)`]));
  }
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    try {
      const stored = localStorage.getItem(key);
      if (find(stored)) set(stored, false);
    } catch {}
  });
  window.R3Theme = {themes, set, blend, get current() {return current;}};
  set((find(query.searchParams.get('theme')) || find(saved) || find('eclipse')).slug);
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-r3-switch]').forEach(group => {
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', 'Color theme');
      for (const {slug, name, inks} of themes) {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.r3Theme = slug;
        b.textContent = name;
        b.style.setProperty('--stripe', [inks.echo,inks.middle,inks.lead].join(','));
        b.onclick = () => set(slug);
        group.append(b);
      }
    });
    paint();
  });
})();
