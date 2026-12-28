// Copies the text of [data-copy] buttons. navigator.clipboard only exists over https (or on
// localhost), so opening the site by IP from a phone needs the old way as well.
async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* not allowed or not there */ }
  const t = document.createElement('textarea');
  t.value = text; t.readOnly = true;
  t.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'; // 16px: iOS zooms in on anything smaller
  document.body.append(t);
  t.select(); t.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* reported below */ }
  t.remove();
  return ok;
}

export function start() {
  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    const said = b.nextElementSibling!, ok = await copy(b.dataset.copy!);
    said.textContent = ok ? 'Copied' : 'Could not copy. The address is selected.';
    if (ok) b.classList.add('done');
    else getSelection()?.selectAllChildren(b.previousElementSibling!); // ready to copy by hand
    b.focus({ preventScroll: true });
    setTimeout(() => { b.classList.remove('done'); said.textContent = ''; }, 1800);
  }));
}
