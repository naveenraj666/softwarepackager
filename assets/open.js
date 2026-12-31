// Opens the question or issue named in the address (#id), so links from the site search land on the answer.
{
const go = () => { const id = decodeURIComponent(location.hash.slice(1)); if (!id) return; const d = document.getElementById(id); if (d && d.tagName === 'DETAILS') { d.hidden = false; const s = d.closest('section'); if (s) s.hidden = false; d.open = true; d.scrollIntoView({block: 'start'}); } };
addEventListener('hashchange', go); setTimeout(go, 0);
}
