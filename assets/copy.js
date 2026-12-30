// Adds a Copy button to every code block on the page.
{
  for (const pre of document.querySelectorAll('.code pre')) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'Copy';
    b.setAttribute('aria-label', 'Copy this code');
    pre.parentElement.append(b);
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(pre.innerText.replace(/\n$/, '')); b.textContent = 'Copied'; }
      catch { b.textContent = 'Select to copy'; }
      setTimeout(() => { b.textContent = 'Copy'; }, 1600);
    });
  }
}
