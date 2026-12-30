/* Opening titles (replay on return), cursor spotlight, tap-to-pop letters */
(() => {
  const hero = document.querySelector('.hero.cine'); if (!hero) return;
  new IntersectionObserver(([e]) => {
    if (e.intersectionRatio > .35) hero.classList.add('play');
    else if (!e.isIntersecting) hero.classList.remove('play');
  }, { threshold:[0,.36] }).observe(hero);
  const light = hero.querySelector('.cine-light');
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    light.style.transform = `translate3d(${e.clientX-r.left}px,${e.clientY-r.top}px,0)`;
  }, { passive:true });
  hero.querySelectorAll('.cine-l').forEach(l => l.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    l.classList.add('pop'); setTimeout(() => l.classList.remove('pop'), 900);
  }));
})();
