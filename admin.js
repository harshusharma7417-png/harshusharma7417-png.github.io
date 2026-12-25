const $ = id => document.getElementById(id);
const FIELDS = ['entry_date', 'category', 'status', 'topic', 'description', 'questions'];
const say = t => $('msg').textContent = t;
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (cls) n.className = cls; return n; };
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
let db, editing = null;

function reset() { editing = null; $('entry').reset(); $('entry_date').value = today(); $('formtitle').textContent = 'Add entry'; $('cancel').hidden = true; }
function view(signedIn) { $('login').hidden = signedIn; $('dash').hidden = $('out').hidden = !signedIn; if (!signedIn) { $('list').replaceChildren(); reset(); } }

async function load() {
  const {data, error} = await db.from('entries').select('*').order('entry_date', {ascending: false}).order('created_at', {ascending: false}).limit(1000);
  if (error) return say('Could not load entries: ' + error.message);
  $('list').replaceChildren(...data.map(e => {
    const card = el('div', null, 'card item'), info = el('div'), actions = el('div', null, 'row');
    info.append(el('strong', e.topic), el('small', `${e.entry_date} · ${e.category} · ${e.status}`));
    const edit = el('button', 'Edit', 'alt'), del = el('button', 'Delete', 'del');
    edit.onclick = () => { editing = e.id; FIELDS.forEach(f => $(f).value = e[f]); $('formtitle').textContent = 'Edit entry'; $('cancel').hidden = false; $('entry').scrollIntoView({behavior: 'smooth'}); };
    del.onclick = async () => {
      if (!confirm(`Delete "${e.topic}"? This cannot be undone.`)) return;
      const r = await db.from('entries').delete().eq('id', e.id).select();
      if (r.error || !r.data.length) return say('Not deleted: ' + (r.error?.message || 'no permission or already removed.'));
      if (editing === e.id) reset();
      say('Entry deleted.'); load();
    };
    actions.append(edit, del); card.append(info, actions); return card;
  }));
  if (!data.length) $('list').append(el('p', 'No entries yet. Add your first one above.'));
}

async function enter() {
  const {data, error} = await db.rpc('is_admin');
  if (error || data !== true) { await db.auth.signOut(); view(false); return say(error ? 'Could not check access: ' + error.message : 'This account is not allowed to manage entries.'); }
  view(true); say(''); load();
}

(async () => {
  const cfg = window.LEARNING_CONFIG || {};
  if (!cfg.url || !cfg.anonKey) return say('Not connected yet. Add your Supabase URL and key to js/config.js (see README.md).');
  if (!window.supabase) return say('The sign-in library did not load. Check your connection and refresh.');
  db = window.supabase.createClient(cfg.url, cfg.anonKey);
  const {data} = await db.auth.getSession();
  if (data.session) enter(); else view(false);

  $('login').onsubmit = async ev => {
    ev.preventDefault(); say('Signing in…');
    const {error} = await db.auth.signInWithPassword({email: $('email').value, password: $('password').value});
    $('password').value = '';
    if (error) return say('Sign-in failed: ' + error.message);
    enter();
  };
  $('out').onclick = async () => { await db.auth.signOut(); view(false); say('Signed out.'); };
  $('cancel').onclick = reset;
  $('entry').onsubmit = async ev => {
    ev.preventDefault();
    const row = Object.fromEntries(FIELDS.map(f => [f, $(f).value.trim()]));
    if (!row.topic) return say('Enter a topic.');
    $('save').disabled = true;
    const r = await (editing ? db.from('entries').update(row).eq('id', editing) : db.from('entries').insert(row)).select();
    $('save').disabled = false;
    if (r.error || !r.data.length) return say('Not saved: ' + (r.error?.message || 'no permission or entry missing.'));
    say(editing ? 'Entry updated.' : 'Entry added.'); reset(); load();
  };
})();
