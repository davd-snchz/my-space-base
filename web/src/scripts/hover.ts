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
}
