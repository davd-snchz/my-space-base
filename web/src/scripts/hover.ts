// Buttons fill like an eclipse: a disk grows from the side the pointer came in and
// leaves by the side it goes out. CSS does the motion (site.css, .btn); this only says where.
export function start() {
  for (const el of document.querySelectorAll<HTMLElement>('.btn')) {
    const at = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--x', `${e.clientX - r.left}px`);
      el.style.setProperty('--y', `${e.clientY - r.top}px`);
    };
    el.addEventListener('pointerenter', at);
    el.addEventListener('pointerleave', at);
  }
  touch();
}

/** Fingers don't hover: mark what they press, long enough to be seen, and drop it if they scroll. */
function touch() {
  let el: Element | null = null, wait = 0;
  const clear = () => { clearTimeout(wait); document.querySelectorAll('.pressed').forEach((x) => x.classList.remove('pressed')); el = null; };
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    clear();
    const t = e.target as Element, inner = t.closest('a, button, input');
    // A button or a link inside a block answers for itself.
    el = t.closest('.btn') ?? (inner && !inner.matches('.cover') ? null : t.closest('.tap'));
    wait = window.setTimeout(() => el?.classList.add('pressed'), 70); // a scroll cancels before this
  }, { passive: true });
  document.addEventListener('pointerup', () => {
    if (!el) return;
    clearTimeout(wait); el.classList.add('pressed');
    wait = window.setTimeout(clear, 350);
  });
  document.addEventListener('pointercancel', clear);
  addEventListener('pageshow', clear); // coming back with the browser's back button
}
