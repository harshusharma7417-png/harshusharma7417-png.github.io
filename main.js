/* Page behaviour. Your details are in profile.js */

const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
if (PROFILE.photo) { const i = new Image(); i.alt = "Hemant Sharma"; i.onload = () => $('#avatar').replaceChildren(i); i.src = PROFILE.photo; }

$$('[data-link]').forEach(a => {
  const k = a.dataset.link, v = PROFILE[k];
  if (v) a.href = k === 'email' ? 'mailto:' + v : v; else a.href = '#contact';
  if (!v) a.removeAttribute('target');
  if (k === 'email') a.textContent = v || '[Add your email]';
  else if (a.hasAttribute('data-show')) a.textContent = v || '[Add your ' + (k === 'github' ? 'GitHub' : 'LinkedIn') + ' link]';
});

if (PROFILE.resume) { const r = $('#resumeBtn'); r.href = PROFILE.resume; r.target = '_blank'; r.rel = 'noopener'; r.setAttribute('download', 'Hemant Sharma Resume.pdf'); }
else $('#resumeBtn').addEventListener('click', e => { e.preventDefault(); e.target.textContent = 'Resume coming soon'; });

PROFILE.projects.forEach((p, i) => p.details.forEach((t, j) => { if (!t.startsWith('[')) $('#c' + i + j).textContent = t; }));
const dlg = $('#dlg');
$$('[data-project]').forEach(b => b.onclick = () => {
  const p = PROFILE.projects[b.dataset.project];
  $('#dtitle').textContent = p.title;
  p.details.forEach((t, i) => $('#d' + i).textContent = t);
  $('#dlink').hidden = !p.link; $('#dlink').style.display = p.link ? '' : 'none';
  if (p.link) $('#dlink').href = p.link;
  dlg.showModal();
});
$('#dclose').onclick = () => dlg.close();
dlg.onclick = e => { if (e.target === dlg) dlg.close(); };

const nav = $('#nav'), menu = $('#menu'), note = $('#note'), form = $('#form');
const setMenu = o => { nav.classList.toggle('open', o); menu.setAttribute('aria-expanded', o); };
menu.onclick = () => setMenu(!nav.classList.contains('open'));
nav.onclick = () => setMenu(false);

const message = () => `${$('#fmsg').value}\n\nFrom: ${$('#fname').value} (${$('#femail').value})`;
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (PROFILE.formEndpoint) {
    note.textContent = 'Sending…';
    try {
      const r = await fetch(PROFILE.formEndpoint, {method:'POST', body:new FormData(form), headers:{Accept:'application/json'}});
      if (!r.ok) throw 0;
      form.reset(); note.textContent = 'Message sent. Thank you!';
    } catch { note.textContent = 'The message did not send. Use Copy message and email it instead.'; }
  } else if (PROFILE.email) {
    location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent('Portfolio enquiry from ' + $('#fname').value)}&body=${encodeURIComponent(message())}`;
    note.textContent = 'Opening your email app. If nothing opens, use Copy message and email ' + PROFILE.email + '.';
  } else note.textContent = 'Email is not set up yet. Use Copy message for now.';
});
$('#copy').onclick = async () => {
  if (!form.reportValidity()) return;
  try { await navigator.clipboard.writeText(message()); note.textContent = 'Message copied.'; }
  catch { note.textContent = 'Copying was blocked. Select the message text and copy it.'; }
};

const links = [...$$('#nav a:not(.hire)')];
const onScroll = () => {
  const h = document.documentElement;
  $('#progress').style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100 || 0) + '%';
  let cur = '';
  $('#top').classList.toggle('solid', h.scrollTop > 40);
  const tr = $('#time').getBoundingClientRect();
  $('#fill').style.transform = `scaleY(${Math.min(1, Math.max(.12, (innerHeight * .75 - tr.top) / tr.height))})`;
  $$('section[id]').forEach(s => { if (s.getBoundingClientRect().top < 160) cur = '#' + s.id; });
  links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === cur));
};
addEventListener('scroll', onScroll, {passive:true}); onScroll();

if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:.1});
  $$('.block .card, .cta, .head, form').forEach(el => { if (el.getBoundingClientRect().top > innerHeight) io.observe(el); });
  // release the animation so hover lift works afterwards
  addEventListener('animationend', e => e.target.classList.remove('in'));
}

/* skills */
const SKILLS = [
 ['Excel','XL','query','Formulas, pivot tables and quick reporting.','=SUMIFS(Sales[Amount],\n        Sales[Region], "North",\n        Sales[Year], 2026)'],
 ['SQL','SQL','query','Querying, joining and aggregating data.','SELECT region, SUM(sales) AS total\nFROM   orders\nGROUP BY region\nORDER BY total DESC;'],
 ['Python','Py','code','Scripting analysis and automating steps.','from pathlib import Path\n\nfor file in Path("data").glob("*.csv"):\n    print(file.name)'],
 ['Pandas','pd','code','Cleaning and reshaping tables.','df = (pd.read_csv("orders.csv")\n        .drop_duplicates()\n        .dropna(subset=["amount"]))'],
 ['NumPy','np','code','Fast numerical work on arrays.','x = np.array(values)\nz = (x - x.mean()) / x.std()'],
 ['Power BI','BI','viz','Interactive reports and dashboards.','Total Sales =\n    SUM ( Sales[Amount] )'],
 ['Tableau','Tb','viz','Visual exploration and storytelling.','// Calculated field\nSUM([Profit]) / SUM([Sales])'],
 ['Statistics','σ','stat','Distributions, testing and interpretation.','mean, median, variance\nconfidence intervals\nhypothesis testing\ncorrelation and regression']
];
const tiles = $('#tiles');
const pick = i => { const s = SKILLS[i]; $('#sname').textContent = s[0]; $('#sdesc').textContent = s[3]; $('#scode').textContent = s[4]; [...tiles.children].forEach((t, n) => t.setAttribute('aria-pressed', n === i)); };
SKILLS.forEach((s, i) => { const b = document.createElement('button'); b.className = 'tile'; b.innerHTML = `<i>${s[1]}</i>${s[0]}`; b.onclick = () => { pick(i); if (innerWidth <= 860) $('.panel').scrollIntoView({block:'nearest'}); }; tiles.append(b); });
pick(1);
$$('#filters button').forEach(b => b.onclick = () => {
  $$('#filters button').forEach(x => x.setAttribute('aria-pressed', x === b));
  const f = b.dataset.f; SKILLS.forEach((s, i) => tiles.children[i].classList.toggle('off', f !== 'all' && s[2] !== f));
  const first = SKILLS.findIndex(s => s[2] === f); if (first >= 0) pick(first);
});

/* animated chart background */
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
$$('canvas.viz').forEach(c => {
  const x = c.getContext('2d'); let w, h, on = true;
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); draw(0); };
  const draw = ms => {
    const t = ms / 1000; x.clearRect(0, 0, w, h); x.lineWidth = 1;
    x.strokeStyle = 'rgba(140,170,255,.07)'; x.beginPath();
    for (let i = 0; i < w; i += 64) { x.moveTo(i, 0); x.lineTo(i, h); }
    for (let j = 0; j < h; j += 64) { x.moveTo(0, j); x.lineTo(w, j); }
    x.stroke();
    for (let i = 0; i < w / 34; i++) { const bh = 30 + 70 * Math.abs(Math.sin(i * .7 + t * .35)); x.fillStyle = 'rgba(80,130,255,.10)'; x.fillRect(i * 34 + 8, h - bh, 16, bh); }
    [[.34,'rgba(90,215,255,.30)',0],[.58,'rgba(80,130,255,.30)',2]].forEach(([y, col, ph]) => {
      x.strokeStyle = col; x.fillStyle = col; x.beginPath(); const pts = [];
      for (let i = 0; i <= 12; i++) pts.push([w * i / 12, h * y - i * 9 + Math.sin(i * 1.3 + t * .5 + ph) * 24]);
      pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke();
      pts.forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 2.5, 0, 7); x.fill(); });
    });
  };
  const loop = ms => { if (on) draw(ms); requestAnimationFrame(loop); };
  new ResizeObserver(size).observe(c); size();
  if ('IntersectionObserver' in window) new IntersectionObserver(e => on = e[0].isIntersecting).observe(c);
  if (!still) requestAnimationFrame(loop);
});
$('#year').textContent = new Date().getFullYear();
