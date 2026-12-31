// Silent switches page: the installer-type picker, and the app search over assets/switches.json.
{
const $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Copy buttons, shared by both parts of the page
document.addEventListener('click', async e => {
  const b = e.target.closest('button[data-c]'); if (!b) return;
  try { await navigator.clipboard.writeText(b.dataset.c); b.textContent = 'Copied'; } catch { b.textContent = 'Select to copy'; }
  setTimeout(() => b.textContent = 'Copy', 1600);
});
const cmd = (h, x) => `<div class="cmd"><h2>${esc(h)}</h2><code>${esc(x)}</code><button type="button" data-c="${esc(x)}">Copy</button></div>`;

// 1. Standard commands by installer type
const types = {
'MSI':['msiexec /i "app.msi" /qn /norestart /l*v "C:\\Windows\\Temp\\app.log"','msiexec /x {PRODUCT-CODE} /qn /norestart','The file ends in .msi.','Add TRANSFORMS="app.mst" to apply a transform.'],
'Inno Setup':['setup.exe /VERYSILENT /SUPPRESSMSGBOXES /NORESTART /SP-','"C:\\Program Files\\App\\unins000.exe" /VERYSILENT /SUPPRESSMSGBOXES /NORESTART','The install folder contains unins000.exe.','Add /LOG="C:\\Windows\\Temp\\app.log" to get a log.'],
'NSIS':['setup.exe /S','"C:\\Program Files\\App\\uninstall.exe" /S','File properties or the setup window often mention Nullsoft.','The S must be a capital. To change the folder, put /D=C:\\Path last, without quotes.'],
'InstallShield with MSI':['setup.exe /s /v"/qn /norestart"','msiexec /x {PRODUCT-CODE} /qn /norestart','File properties mention InstallShield, and an MSI appears in the temp folder while setup runs.','Do not put a space between /v and the quote.'],
'InstallScript':['setup.exe /s /f1"C:\\Package\\setup.iss"','setup.exe /s /f1"C:\\Package\\uninstall.iss"','File properties mention InstallShield, but no MSI is extracted.','Record each answer file first: setup.exe /r /f1"C:\\Package\\setup.iss". Use full paths.'],
'WiX bundle':['setup.exe /quiet /norestart /log "C:\\Windows\\Temp\\app.log"','setup.exe /uninstall /quiet /norestart','Running setup.exe /? usually shows a help window listing these switches.','A bundle can hold several installers, so check that all of them are removed.']};
const show = k => { const [a, b, c, d] = types[k];
  $('pick').innerHTML = Object.keys(types).map(t => `<button type="button" data-t="${t}" aria-pressed="${t === k}">${t}</button>`).join('');
  $('out').innerHTML = cmd('Install', a) + cmd('Uninstall', b) + `<p class="tip"><b>How to spot it:</b> ${esc(c)}</p><p class="tip"><b>Tip:</b> ${esc(d)}</p>`; };
if ($('pick')) { show('MSI');
$('pick').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { const t = b.dataset.t; show(t); [...$('pick').children].find(x => x.dataset.t === t).focus(); } }); }

// 2. App search. Row: [name, vendor, engine, version, silent switch, source id, extra switch, uninstall args, exit codes, two sources agree, note on merged language or 32/64-bit entries]
const ENG = ['MSI', 'WiX bundle', 'Inno Setup', 'NSIS', 'MSIX', 'Other installer'];
const DEF = ['/qn /norestart', '/quiet /norestart', '/VERYSILENT /SUPPRESSMSGBOXES /NORESTART /SP-', '/S', '', ''];
let db = null, loading = null, list = [];
const MAX = +($('q').dataset.max || 25), more = $('more');
const st = $('st'), q = $('q');
async function load() {
  if (db) return db; if (loading) return loading;
  loading = (async () => {
    st.textContent = 'Loading the app list…';
    const r = await fetch('assets/switches.json'); if (!r.ok) throw new Error(r.status);
    const rd = r.body.getReader(), parts = []; let n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; st.textContent = `Loading the app list… ${(n / 1048576).toFixed(1)} MB`; }
    const rows = JSON.parse(new TextDecoder().decode(await new Blob(parts).arrayBuffer()));
    db = rows.map(r => ({ r, k: (r[0] + ' ' + r[1] + ' ' + r[5]).toLowerCase() }));
    return db;
  })();
  try { return await loading; } catch (e) { loading = null; st.textContent = 'The app list did not load. Reload the page to try again.'; throw e; }
}
const norm = s => s.toLowerCase().trim();
function search(t) {
  const words = norm(t).split(/\s+/).filter(Boolean); if (!words.length) return [];
  const out = [];
  for (const x of db) if (words.every(w => x.k.includes(w))) {
    const n = x.r[0].toLowerCase(), w = words.join(' ');
    out.push([n === w ? 0 : n.startsWith(w) ? 1 : n.includes(w) ? 2 : 3, x.r]);
  }
  return out.sort((a, b) => a[0] - b[0] || a[1][0].length - b[1][0].length).map(x => x[1]);
}
function render() {
  if (!db) return;
  const t = q.value; $('app').innerHTML = '';
  if (!norm(t)) { $('hits').innerHTML = ''; if (more) more.hidden = true; st.textContent = `${db.length.toLocaleString('en')} apps loaded. Type a name or a vendor.`; return; }
  list = search(t);
  st.textContent = list.length ? `${list.length.toLocaleString('en')} match${list.length === 1 ? '' : 'es'}${list.length > MAX ? `, showing the first ${MAX}` : ''}.` : ($('pick') ? 'No match. Try the vendor name or a shorter word, or pick the installer type below.' : 'No match. Try the vendor name or a shorter word.');
  if (more) { more.hidden = list.length <= MAX; more.href = 'silent-switches.html?q=' + encodeURIComponent(t.trim()); more.textContent = `See all ${list.length.toLocaleString('en')} matches`; }
  $('hits').innerHTML = list.slice(0, MAX).map((r, i) => `<button type="button" role="listitem" data-i="${i}"><b>${esc(r[0])}</b><span>${esc(r[1])} · ${esc(ENG[r[2]])}${r[3] ? ' · ' + esc(r[3]) : ''}</span></button>`).join('');
}
function open(r) {
  const [name, vendor, eng, ver, sw, src, extra, un, ex, ok, same] = r;
  const s = sw || DEF[eng];
  let install = '';
  if (eng === 0) install = `msiexec /i "app.msi" ${s}`.trim();
  else if (eng === 4) install = `Add-AppxPackage -Path "app.msix"`;
  else if (s) install = `setup.exe ${s}`;
  let h = `<h3>${esc(name)}${ok ? '<span class="tag ok">Two sources agree</span>' : ''}</h3><p class="sub">${esc(vendor)} · ${esc(ENG[eng])}${ver ? ' · catalog version ' + esc(ver) : ''}</p>`;
  if (same) h += `<p class="tip">${esc(same)}</p>`;
  h += install ? cmd(sw ? 'Install' : 'Install (standard switch for this installer type)', install) : `<p class="tip">The catalogs give no silent switch for this app. Try <code>setup.exe /?</code> or the vendor's documentation, and check the installer type with <a href="class-03-installer-types-and-silent-installs.html">Lesson 3</a>.</p>`;
  if (extra) h += cmd('Extra option from the catalog', extra);
  if (un) h += cmd('Uninstall arguments', un);
  if (eng === 0) h += cmd('Uninstall (MSI)', 'msiexec /x {PRODUCT-CODE} /qn /norestart');
  h += '<dl class="kv">' + (ex ? `<dt>Success exit codes</dt><dd>${esc(ex)}</dd>` : '') +
    (src && !src.startsWith('choco:') ? `<dt>winget ID</dt><dd><code>${esc(src)}</code></dd>` : '') +
    (src && src.startsWith('choco:') ? `<dt>Chocolatey package</dt><dd><code>${esc(src.slice(6))}</code></dd>` : '') + '</dl>';
  if (src && !src.startsWith('choco:')) h += cmd('Or install it with winget', `winget install --id ${src} -e --silent`);
  h += `<p class="tip"><b>Tip:</b> rename setup.exe to the real file name, and test as SYSTEM before you package it.</p>`;
  h += `<p class="suggest-cta"><a href="suggest.html?app=${encodeURIComponent(name)}&vendor=${encodeURIComponent(vendor)}&ver=${encodeURIComponent(ver || '')}">Wrong or missing switch? Suggest a correction</a></p>`;
  $('app').innerHTML = h; $('app').querySelector('h3').setAttribute('tabindex', '-1'); $('app').querySelector('h3').focus();
}
let timer;
const pre = new URLSearchParams(location.search).get('q');
if (pre) { q.value = pre.slice(0, 80); load().then(render).catch(() => {}); }
q.addEventListener('focus', () => load().then(render).catch(() => {}), { once: true });
q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => load().then(render).catch(() => {}), 120); });
q.addEventListener('keydown', e => { if (e.key === 'Enter' && list[0]) { e.preventDefault(); open(list[0]); } });
$('hits').addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) open(list[+b.dataset.i]); });
}
