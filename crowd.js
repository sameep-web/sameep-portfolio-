/* Closing scene: an ink-style crowd drawn on canvas. Sameep (the <img>) never moves. */
(() => {
  const stage = document.querySelector('.crowd-stage');
  if (!stage) return;
  const canvas = stage.querySelector('canvas'), ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2, INK = '#101012';

  // Tweak these to change the crowd. size/foot are fractions of stage height; gap is in body heights.
  const LAYERS = [
    { size:.56, foot:.77, gap:.19, speed:.40, dir: 1, light:.34 },
    { size:.63, foot:.83, gap:.23, speed:.48, dir:-1, light:.50 },
    { size:.71, foot:.90, gap:.34, speed:.57, dir: 1, light:.72 },
    { size:.80, foot:.985, gap:.80, speed:.68, dir:-1, light:1 }
  ];

  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const person = () => ({
    top: pick([236,214,188,150,96]), legs: pick([228,190,132,86,58]),
    hair: pick([30,45,70]), style: pick(['short','short','curly','long','bun','cap','turban','chef','beanie']),
    coat: rnd() < .22, pack: rnd() < .28, bag: rnd() < .28, beard: rnd() < .22,
    specs: rnd() < .2, phones: rnd() < .1, stripe: rnd() < .18,
    scale: .92 + rnd() * .14, phase: rnd() * TAU, jit: rnd()
  });

  let W = 0, H = 0, crowd = [], g = ctx, light = 1;
  const tone = v => { const c = Math.round(20 + (v - 20) * light); return `rgb(${c},${c},${c + 2})`; };

  // Path helpers (figure space: feet at y=0, 400 units tall, facing right).
  function shape(d, fill) { const p = new Path2D(d); g.fillStyle = tone(fill); g.fill(p); g.stroke(p); }
  function line(d) { g.stroke(new Path2D(d)); }
  function dot(x, y, r, fill) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = tone(fill); g.fill(); g.stroke(); }
  function limb(pts, w, fill) {
    g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
    g.strokeStyle = INK; g.lineWidth = w + 6; g.stroke();
    g.strokeStyle = tone(fill); g.lineWidth = w; g.stroke();
    g.strokeStyle = INK; g.lineWidth = 3;
  }
  const joint = (x, y, a, len) => [x + Math.sin(a) * len, y + Math.cos(a) * len];

  function leg(p, ph, far) {
    const hip = [far ? -4 : 6, -196], thigh = Math.sin(ph) * .42;
    const bend = Math.max(0, Math.cos(ph)) * .85 + .05;
    const knee = joint(hip[0], hip[1], thigh, 94), foot = joint(knee[0], knee[1], thigh - bend, 92);
    const col = p.legs - (far ? 28 : 0);
    limb([hip, knee, foot], 27, col);
    line(`M${knee[0]-9} ${knee[1]-6} l13 8 M${foot[0]-12} ${foot[1]-9} l20 3`);
    g.save(); g.translate(foot[0], foot[1]); g.rotate(-(thigh - bend) * .5);
    shape('M-15 -7 Q4 -14 14 -4 Q34 0 33 11 L-16 12 Q-21 0 -15 -7Z', far ? 150 : 225);
    line('M-16 6 L32 6 M2 -7 l9 6'); g.restore();
  }
  function arm(p, ph, far) {
    const s = [far ? -10 : 0, -302], a = Math.sin(ph) * .42;
    const elbow = joint(s[0], s[1], a, 58), hand = joint(elbow[0], elbow[1], a + .3, 54);
    limb([s, elbow, hand], 20, p.top - (far ? 30 : 0));
    dot(hand[0], hand[1] + 6, 8, far ? 170 : 222);
    if (p.bag && !far) {
      line(`M${hand[0]-9} ${hand[1]+22} q9 -26 18 0`);
      shape(`M${hand[0]-25} ${hand[1]+20} h50 l4 40 h-58z`, 205);
      line(`M${hand[0]-24} ${hand[1]+31} h49`);
    }
  }

  function head(p) {
    if (p.style === 'long') shape('M-22 -368 Q-44 -320 -32 -282 Q-6 -296 2 -320 L10 -372Z', p.hair);
    limb([[0,-316],[3,-334]], 17, 215);
    shape('M-21 -362 Q-21 -388 4 -388 Q27 -386 26 -362 L36 -349 L26 -345 Q28 -328 12 -325 Q-12 -325 -18 -342 Z', 228);
    line('M12 -360 h9 M16 -354 h3 M18 -336 h8'); dot(-6, -350, 5, 215);
    if (p.beard) shape('M-4 -343 Q8 -336 25 -341 Q28 -322 10 -321 Q-6 -323 -4 -343Z', p.hair);
    const s = p.style;
    if (s === 'turban') { shape('M-25 -362 Q-32 -404 6 -406 Q34 -398 27 -368 Q4 -380 -25 -362Z', p.top); line('M-24 -374 Q0 -396 27 -384 M-18 -389 Q2 -402 20 -397'); }
    else if (s === 'chef') { shape('M-20 -378 Q-44 -416 -10 -416 Q-2 -438 18 -420 Q46 -418 24 -380Z', 240); shape('M-21 -385 L25 -385 L24 -370 L-20 -370Z', 232); }
    else if (s === 'cap') { shape('M-23 -364 Q-24 -398 6 -397 Q27 -394 27 -374 L49 -369 L47 -363 L-23 -364Z', p.top); }
    else if (s === 'beanie') { shape('M-24 -362 Q-26 -404 3 -404 Q30 -402 28 -370Z', p.top); line('M-23 -372 L28 -378 M-4 -398 v22 M11 -398 v22'); }
    else if (s === 'curly') { [[-18,-366,13],[-14,-384,13],[2,-392,14],[18,-385,11],[-24,-350,10]].forEach(c => dot(c[0], c[1], c[2], p.hair)); }
    else {
      shape('M-23 -346 Q-34 -396 4 -396 Q32 -396 28 -368 Q10 -380 2 -370 Q-10 -368 -10 -350Z', p.hair);
      if (s === 'bun') dot(-27, -378, 12, p.hair);
    }
    if (p.specs) { dot(17, -356, 7, 235); line('M10 -357 L-6 -354'); }
    if (p.phones) { line('M-7 -352 Q-14 -402 14 -392'); dot(-7, -349, 11, 90); }
  }

  function figure(p, ph) {
    g.strokeStyle = INK; g.lineWidth = 3; g.lineJoin = g.lineCap = 'round';
    g.translate(0, -Math.abs(Math.cos(ph)) * 6);
    arm(p, ph, true); leg(p, ph + Math.PI, true);
    if (p.pack) shape('M-20 -306 Q-62 -300 -54 -242 Q-50 -218 -20 -222Z', 120);
    leg(p, ph, false);
    const hem = p.coat ? -132 : -188;
    shape(`M-14 -320 Q10 -328 20 -308 Q34 -276 24 -238 L${p.coat?40:27} ${hem} Q2 ${hem+12} ${p.coat?-34:-25} ${hem} L-22 -240 Q-32 -298 -14 -320Z`, p.top);
    line(`M10 -316 Q4 -260 12 ${hem+6} M-20 -238 l15 8 M-18 -224 l12 6 M-21 -266 l13 10`);
    if (p.stripe) [-286,-268,-250,-232].forEach(y => line(`M-22 ${y} Q2 ${y+7} 24 ${y}`));
    if (p.pack) line('M-12 -316 Q12 -290 -8 -250');
    head(p); arm(p, ph + Math.PI, false);
  }

  function draw(p, x, feet, hPx, dir, ph) {
    g.save(); g.translate(x, feet); g.scale(dir * hPx / 400, hPx / 400); figure(p, ph); g.restore();
  }

  function build() {
    const r = stage.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed = 11;
    crowd = LAYERS.map(l => {
      const base = H * l.size, span = W + base * .8;
      const n = Math.max(3, Math.round(span / (base * l.gap)));
      return Array.from({ length:n }, (_, i) => { const p = person(); p.x = (i + p.jit * .6) * span / n; return p; });
    });
  }

  function render(t) {
    ctx.clearRect(0, 0, W, H);
    LAYERS.forEach((l, li) => {
      light = l.light;
      const base = H * l.size, span = W + base * .8;
      crowd[li].forEach(p => {
        const h = base * p.scale, moved = t * base * l.speed * (.94 + p.jit * .1);
        const x = ((p.x + l.dir * moved) % span + span) % span - base * .4;
        draw(p, x, H * l.foot + p.jit * H * .012, h, l.dir, p.phase + moved / (h * .8) * TAU);
      });
    });
  }

  let raf = 0, clock = 7, last = 0, visible = false;
  function tick(now) {
    clock += Math.min((now - last) / 1000, .05); last = now;
    render(clock); raf = requestAnimationFrame(tick);
  }
  function toggle() {
    cancelAnimationFrame(raf);
    if (visible && !still && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }
  new ResizeObserver(() => { build(); render(clock); }).observe(stage);
  new IntersectionObserver(e => { visible = e[0].isIntersecting; toggle(); }).observe(stage);
  document.addEventListener('visibilitychange', toggle);
})();
