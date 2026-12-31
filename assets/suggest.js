// Turns the suggestion form into a prefilled GitHub issue on the site's repository. Nothing is sent until the visitor submits it on GitHub.
{
const REPO = 'https://github.com/naveenraj666/softwarepackager/issues/new';
const f = document.getElementById('sg'), err = document.getElementById('sgerr');
const v = id => document.getElementById(id).value.trim();
const pre = new URLSearchParams(location.search);
for (const [k, id] of [['app', 'app'], ['vendor', 'vendor'], ['ver', 'ver'], ['kind', 'kind']]) { const x = pre.get(k); if (x) document.getElementById(id).value = x.slice(0, 120); }
if (pre.get('app')) document.getElementById('what').value = 'A correction to an app in the list';
f.addEventListener('submit', e => {
  e.preventDefault();
  const miss = [['app', 'the app name'], ['inst', 'the silent install command']].filter(([id]) => !v(id));
  if (miss.length) { err.hidden = false; err.textContent = 'Please add ' + miss.map(m => m[1]).join(' and ') + '.'; document.getElementById(miss[0][0]).focus(); return; }
  err.hidden = true;
  const code = s => s ? '`' + s.replace(/`/g, "'") + '`' : '';
  const body = [`**Type:** ${v('what')}`, `**App:** ${v('app')}`, `**Vendor:** ${v('vendor') || '-'}`, `**Version tested:** ${v('ver') || '-'}`, `**Installer type:** ${v('kind') || 'Not sure'}`, `**Silent install:** ${code(v('inst'))}`, `**Silent uninstall:** ${code(v('uninst')) || '-'}`, '', '**Notes:**', v('notes') || '-', '', '_Sent from the Software Packager suggestion form._'].join('\n');
  const url = `${REPO}?title=${encodeURIComponent('Switch suggestion: ' + v('app'))}&body=${encodeURIComponent(body)}`;
  window.open(url, '_blank', 'noopener');
});
}
