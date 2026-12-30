if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
  document.querySelectorAll('.service-card').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px');
      c.style.rotate = `${-(y/r.height-.5)} ${x/r.width-.5} 0 7deg`;
    });
    c.addEventListener('pointerleave', () => c.style.rotate = '');
  });
}

const stageEl = document.querySelector('.about-arrival');
if (stageEl && matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
  const fig = stageEl.querySelector('img');
  fig.style.transition = 'translate .5s ease-out, rotate .5s ease-out';
  stageEl.addEventListener('pointermove', e => {
    const r = stageEl.getBoundingClientRect();
    fig.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3));
  });
  stageEl.addEventListener('pointerleave', () => fig.style.setProperty('--px', 0));
}
