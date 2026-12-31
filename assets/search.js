// Site-wide search over assets/search-index.json, plus app names from assets/switches.json (loaded only when needed).
{
const $ = i => document.getElementById(i), q = $('sq'), st = $('sst'), out = $('sres');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let idx = null, apps = null, timer;
const get = async u => { const r = await fetch(u); if (!r.ok) throw new Error(r.status); return r.json(); };
const words = t => t.toLowerCase().split(/\s+/).filter(Boolean);
function score(e, w) {
  const t = e.t.toLowerCase(), x = (e.x || e.s || '').toLowerCase(), p = (e.p || '').toLowerCase();
  let s = 0;
  for (const v of w) { if (t.includes(v)) s += 10; else if (p.includes(v)) s += 3; else if (x.includes(v)) s += 1; else return 0; }
  if (t.includes(w.join(' '))) s += 15;
  return s;
}
const ORDER = ['Lesson', 'Interview question', 'Real-time issue', 'Guide'];
const LABEL = {'Lesson': 'Lessons', 'Interview question': 'Interview questions', 'Real-time issue': 'Real-time issues', 'Guide': 'Guides and snippets'};
async function run() {
  const t = q.value.trim(), w = words(t);
  history.replaceState(null, '', t ? '?q=' + encodeURIComponent(t) : 'search.html');
  if (t.length < 2) { out.innerHTML = ''; st.textContent = 'Type at least two letters.'; return; }
  try { idx = idx || await get('assets/search-index.json'); } catch { st.textContent = 'The search index did not load. Reload the page to try again.'; return; }
  const hits = idx.map(e => [score(e, w), e]).filter(h => h[0]).sort((a, b) => b[0] - a[0]);
  let html = '', n = 0;
  for (const k of ORDER) {
    const g = hits.filter(h => h[1].k === k).slice(0, k === 'Lesson' ? 12 : 8);
    if (!g.length) continue; n += g.length;
    html += `<section class="sgroup"><h2>${LABEL[k]}</h2><ul>` + g.map(([, e]) => `<li><a href="${esc(e.u)}"><b>${esc(e.t)}</b>${e.p && e.p !== e.t ? `<span class="sp">${esc(e.p)}</span>` : ''}<span>${esc(e.s)}</span></a></li>`).join('') + '</ul></section>';
  }
  out.innerHTML = html;
  st.textContent = n ? `${n} result${n === 1 ? '' : 's'} on the site. Looking for apps…` : 'Nothing on the site matches yet. Looking for apps…';
  try {
    apps = apps || (await get('assets/switches.json')).map(r => [r[0], r[1], (r[0] + ' ' + r[1] + ' ' + r[5]).toLowerCase()]);
  } catch { st.textContent = n ? `${n} results.` : 'No match. Try another word.'; return; }
  if (q.value.trim() !== t) return;
  const a = apps.filter(r => w.every(v => r[2].includes(v))).sort((x, y) => (x[0].toLowerCase().startsWith(w[0]) ? 0 : 1) - (y[0].toLowerCase().startsWith(w[0]) ? 0 : 1) || x[0].length - y[0].length);
  if (a.length) out.insertAdjacentHTML('beforeend', `<section class="sgroup"><h2>Silent switches</h2><ul>` + a.slice(0, 8).map(r => `<li><a href="silent-switches.html?q=${encodeURIComponent(r[0])}"><b>${esc(r[0])}</b><span>${esc(r[1])}</span></a></li>`).join('') + '</ul>' + (a.length > 8 ? `<p class="allhits"><a href="silent-switches.html?q=${encodeURIComponent(t)}">See all ${a.length.toLocaleString('en')} matching apps</a></p>` : '') + '</section>');
  const total = n + Math.min(a.length, 8);
  st.textContent = total ? `${n} result${n === 1 ? '' : 's'} on the site and ${a.length.toLocaleString('en')} matching app${a.length === 1 ? '' : 's'}.` : 'No match. Try another word, or a shorter one.';
}
$('sf').addEventListener('submit', e => { e.preventDefault(); run(); });
q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 180); });
const pre = new URLSearchParams(location.search).get('q');
if (pre) { q.value = pre.slice(0, 80); run(); }
q.focus();
}
