/* Still portrait; the service nearest the pointer (or the next in turn) lights up. */
(() => {
  const box = document.querySelector('.live-hero'); if (!box) return;
  const cv = box.querySelector('canvas'), chips = [...box.querySelectorAll('.live-chip')];
  const img = new Image(); img.onload = () => cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); img.src = 'assets/sameep-live.webp';
  let active = -1, moved = -1e9;
  const select = i => { active = i; chips.forEach((c, j) => c.classList.toggle('on', i === j)); };
  box.closest('section').addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    moved = performance.now();
    const d = chips.map(c => { const r = c.getBoundingClientRect(); return Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); });
    select(d.indexOf(Math.min(...d)));
  });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
    setInterval(() => { if (performance.now() - moved > 3000) select((active + 1) % chips.length); }, 2400);
})();
