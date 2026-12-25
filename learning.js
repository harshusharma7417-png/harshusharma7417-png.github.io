/* Public, read-only view of the learning entries */
(() => {
  const CATS = ['SQL', 'Excel', 'Python', 'Power BI'], PAGE = 8;
  const root = document.getElementById('lj');
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const fmt = (d, o = {day: 'numeric', month: 'short', year: 'numeric'}) => d.toLocaleDateString('en-IN', o);
  const lines = s => (s || '').split('\n').map(x => x.trim()).filter(Boolean);
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  let all = [], filter = 'All', shown = PAGE;
  const status = text => { document.getElementById('lj-status').textContent = text; };

  function streak() {
    const days = new Set(all.filter(e => e.status !== 'Planned').map(e => e.entry_date));
    const d = new Date(); if (!days.has(key(d))) d.setDate(d.getDate() - 1);
    let n = 0; while (days.has(key(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  function stats() {
    const done = all.filter(e => e.status === 'Completed').length;
    const tiles = [[all.length, 'Entries logged'], [all.length ? Math.round(done / all.length * 100) + '%' : '0%', 'Marked completed'],
      [streak(), 'Day streak'], [all.reduce((n, e) => n + lines(e.questions).length, 0), 'Practice questions']];
    document.getElementById('lj-stats').replaceChildren(...tiles.map(([v, l]) => { const c = el('div', 'card stat'); c.append(el('strong', '', v), el('span', '', l)); return c; }));
    document.getElementById('lj-cats').replaceChildren(...CATS.map(cat => {
      const mine = all.filter(e => e.category === cat), ok = mine.filter(e => e.status === 'Completed').length;
      const c = el('button', 'card cat'); c.type = 'button'; c.setAttribute('aria-pressed', filter === cat);
      const bar = el('div', 'meter'), fill = el('i'); fill.style.width = (mine.length ? ok / mine.length * 100 : 0) + '%'; bar.append(fill);
      c.append(el('h3', '', cat), el('span', '', mine.length ? `${ok} of ${plural(mine.length, 'entry').replace('entrys', 'entries')} completed` : 'No entries yet'), bar);
      c.onclick = () => { filter = filter === cat ? 'All' : cat; shown = PAGE; render(); };
      return c;
    }));
  }

  function timeline() {
    const list = all.filter(e => filter === 'All' || e.category === filter);
    const box = document.getElementById('lj-time');
    document.getElementById('lj-filter').textContent = filter === 'All' ? 'Latest activity' : `Latest in ${filter}`;
    box.replaceChildren(...list.slice(0, shown).map(e => {
      const c = el('article', 'card step'), meta = el('p', 'when');
      meta.append(el('span', '', `${fmt(day(e.entry_date))} · ${e.category}`), el('span', 'pill ' + e.status.replace(' ', '-'), e.status));
      c.append(meta, el('h3', '', e.topic));
      if (e.description) c.append(el('p', 'desc', e.description));
      const q = lines(e.questions);
      if (q.length) { const d = el('details'), ol = el('ol'); ol.append(...q.map(x => el('li', '', x))); d.append(el('summary', '', plural(q.length, 'practice question')), ol); c.append(d); }
      return c;
    }));
    if (!list.length) box.append(el('p', 'none', 'Nothing logged here yet.'));
    document.getElementById('lj-more').hidden = list.length <= shown;
  }

  function weeks() {
    const map = new Map();
    all.filter(e => e.status !== 'Planned').forEach(e => {
      const d = day(e.entry_date); d.setDate(d.getDate() - (d.getDay() + 6) % 7);
      const k = key(d); if (!map.has(k)) map.set(k, []); map.get(k).push(e);
    });
    const box = document.getElementById('lj-weeks');
    box.replaceChildren(...[...map.keys()].sort().reverse().slice(0, 4).map(k => {
      const items = map.get(k), start = day(k), end = day(k); end.setDate(end.getDate() + 6);
      const c = el('div', 'card week');
      const counts = CATS.map(cat => [cat, items.filter(e => e.category === cat).length]).filter(x => x[1]);
      const tags = el('div', 'tags'); tags.append(...counts.map(([n, v]) => el('i', '', `${n} ${v}`)));
      const active = new Set(items.map(e => e.entry_date)).size, done = items.filter(e => e.status === 'Completed').length;
      c.append(el('h3', '', `${fmt(start, {day: 'numeric', month: 'short'})} – ${fmt(end, {day: 'numeric', month: 'short'})}`),
        el('p', '', `${plural(active, 'active day')} · ${done}/${items.length} completed`), tags);
      return c;
    }));
    if (!map.size) box.append(el('p', 'none', 'Weekly summaries appear after the first entry.'));
  }

  function render() { stats(); timeline(); weeks(); }

  async function load() {
    const cfg = window.LEARNING_CONFIG || {};
    render();
    if (!cfg.url || !cfg.anonKey) return status('The learning log is not connected yet.');
    if (!window.supabase) return status('The learning log could not load. Please refresh.');
    status('Loading entries…');
    try {
      const db = window.supabase.createClient(cfg.url, cfg.anonKey, {auth: {persistSession: false, storageKey: 'lj-public'}});
      const {data, error} = await db.from('entries').select('*').order('entry_date', {ascending: false}).order('created_at', {ascending: false}).limit(1000);
      if (error) throw error;
      all = data; render(); status('');
    } catch (err) { console.error(err); status('The learning log is unavailable right now.'); }
  }
  document.getElementById('lj-more').onclick = () => { shown += PAGE; timeline(); };
  if (root) load();
})();
