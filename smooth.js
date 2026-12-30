(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // eased wheel scrolling; touch keeps its native momentum
  if (!calm && window.Lenis) {
    new Lenis({
      autoRaf: true, lerp: .075, wheelMultiplier: .9, anchors: true, allowNestedScroll: true,
      prevent: n => n.matches?.('.orbit-stage, .ring3d, dialog, [role="dialog"]'),
      virtualScroll: () => getComputedStyle(document.body).overflow !== 'hidden' && getComputedStyle(document.documentElement).overflow !== 'hidden'
    });
    document.documentElement.style.scrollBehavior = 'auto';
  }
  // pause looping CSS animations in sections that are off screen
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-offscreen', !e.isIntersecting)), { rootMargin: '200px' });
  document.querySelectorAll('main > section').forEach(s => io.observe(s));
  document.querySelectorAll('img').forEach(i => i.decoding = 'async');
})();
