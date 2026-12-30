/* Snake path through the journey tiles; its head glides with the scroll */
(() => {
  const box = document.querySelector('.timeline'); if (!box) return;
  const svg = box.querySelector('.timeline-svg'), track = svg.querySelector('.timeline-track'), line = svg.querySelector('.timeline-progress');
  const items = [...box.querySelectorAll('.timeline-item')];
  const head = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  head.setAttribute('class', 'journey-head'); head.setAttribute('r', 12); svg.appendChild(head);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let length = 0, marks = [], now = 0, goal = 0, raf = 0, last = 0;

  function build() {
    const r = box.getBoundingClientRect(), w = box.clientWidth, h = box.clientHeight;
    const pts = [[w/2, 0], ...items.map(i => { const n = i.querySelector('.timeline-node').getBoundingClientRect();
      return [n.left - r.left + n.width/2, n.top - r.top + n.height/2]; }), [w/2, h]];
    let d = `M ${pts[0]}`;
    for (let i=1;i<pts.length;i++) { const [ax,ay] = pts[i-1], [bx,by] = pts[i], k = (by-ay)*.65;
      d += ` C ${ax},${ay+k} ${bx},${by-k} ${bx},${by}`; }
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    track.setAttribute('d', d); line.setAttribute('d', d);
    length = line.getTotalLength(); line.style.strokeDasharray = length;
    marks = pts.slice(1, -1).map(p => p[1]);
    aim();
  }
  // length along the path whose height matches y (the path only ever runs downward)
  function lengthAt(y) {
    let lo = 0, hi = length;
    for (let i=0;i<18;i++) { const m = (lo+hi)/2; if (line.getPointAtLength(m).y < y) lo = m; else hi = m; }
    return lo;
  }
  function aim() {
    goal = lengthAt(innerHeight*.6 - box.getBoundingClientRect().top);
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(draw); }
  }
  function draw(t) {
    const dt = Math.max(0, Math.min(t-last, 50)); last = t;
    now = calm ? goal : now + (goal-now) * (1 - Math.exp(-dt/110));
    if (Math.abs(goal-now) < .5) now = goal;
    line.style.strokeDashoffset = length - now;
    const p = line.getPointAtLength(now);
    head.setAttribute('cx', p.x); head.setAttribute('cy', p.y);
    let current = -1;
    marks.forEach((y, i) => { const hit = p.y >= y - 24; items[i].classList.toggle('is-reached', hit); if (hit) current = i; });
    items.forEach((el, i) => el.classList.toggle('is-current', i === current));
    raf = now === goal ? 0 : requestAnimationFrame(draw);
  }
  addEventListener('scroll', aim, { passive:true });
  new ResizeObserver(() => { build(); window.ScrollTrigger?.refresh(); }).observe(box);
  document.fonts?.ready.then(build);
})();
