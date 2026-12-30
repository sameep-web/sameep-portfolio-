/* Selected work: curved 360 ring on the GPU. The existing list, filters and details stay in charge. */
(() => {
  const old = document.querySelector('.orbit-stage');
  if (!old || !window.THREE) return;
  const T = THREE, stage = document.createElement('div'); stage.className = 'ring3d';
  stage.innerHTML = '<button type="button" class="ring-btn prev" aria-label="Previous project">←</button><button type="button" class="ring-btn next" aria-label="Next project">→</button><span class="ring-hint">Scroll to rotate · click the front card to open</span>';
  old.after(stage); old.classList.add('ring-off');
  const renderer = new T.WebGLRenderer({ antialias:true, alpha:true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); stage.prepend(renderer.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 2, .1, 60), ring = new T.Group();
  ring.rotation.z = -.035; scene.add(ring);
  const tint = { lime:'#5d7a12', blue:'#1f4f8f', amber:'#8a5a17', mint:'#1d7258', orange:'#a4501a', coffee:'#6b4326', rose:'#8c3552', steel:'#4a5a68' };
  const R = 5;
  let cards = [], step = 1, angle = 0, goal = 0, index = 0, dirty = true, visible = false, pressed = null, touched = 0, wheelRemainder = 0, wheelSnapTimer = 0;

  function art(d) {
    const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const x = c.getContext('2d');
    const g = x.createRadialGradient(850, 200, 40, 640, 360, 900); g.addColorStop(0, d.color); g.addColorStop(1, '#0d100b');
    x.fillStyle = g; x.fillRect(0, 0, 1280, 720);
    x.strokeStyle = 'rgba(255,255,255,.07)'; x.lineWidth = 2;
    for (let r = 130; r < 700; r += 90) { x.beginPath(); x.arc(1000, 250, r, 0, 7); x.stroke(); }
    x.fillStyle = '#cbff35'; x.font = '600 30px "Space Grotesk",Manrope,sans-serif'; x.fillText(d.type, 72, 96);
    x.fillStyle = '#f5f6ee'; let size = 128; do { x.font = `700 ${size -= 4}px "Space Grotesk",Manrope,sans-serif`; } while (x.measureText(d.name).width > 1130);
    x.fillText(d.name, 68, 570);
    x.fillStyle = 'rgba(245,246,238,.72)'; x.font = '500 36px Manrope,sans-serif'; x.fillText(d.kind, 72, 640);
    x.strokeStyle = 'rgba(203,255,53,.55)'; x.lineWidth = 6; x.strokeRect(3, 3, 1274, 714);
    const t = new T.CanvasTexture(c); t.anisotropy = 8;
    const img = new Image(); const paint = img => {
      const fit = k => { const iw = img.videoWidth || img.width, ih = img.videoHeight || img.height, s = k(1280/iw, 720/ih), w = iw*s, h = ih*s; x.drawImage(img, (1280-w)/2, (720-h)/2, w, h); };
      x.clearRect(0, 0, 1280, 720); fit(Math.max);
      if ((img.videoHeight || img.height) > (img.videoWidth || img.width)) { x.fillStyle = 'rgba(8,10,6,.78)'; x.fillRect(0, 0, 1280, 720); fit(Math.min); }
      const shade = x.createLinearGradient(0, 380, 0, 720); shade.addColorStop(0, 'rgba(8,10,6,0)'); shade.addColorStop(1, 'rgba(8,10,6,.92)');
      x.fillStyle = shade; x.fillRect(0, 380, 1280, 340);
      x.fillStyle = '#f5f6ee'; x.font = '700 62px "Space Grotesk",Manrope,sans-serif'; x.fillText(d.name, 56, 638);
      x.fillStyle = '#cbff35'; x.font = '600 28px Manrope,sans-serif'; x.fillText(d.kind, 58, 686);
      x.strokeStyle = 'rgba(203,255,53,.55)'; x.lineWidth = 6; x.strokeRect(3, 3, 1274, 714);
      t.needsUpdate = true; dirty = true;
    }; img.onload = () => paint(img); img.src = `assets/projects/${d.id}.jpg`;
    t.userData = { id: d.id, play: paint, stop: () => img.complete && paint(img) };
    return t;
  }

  function build() {
    cards.forEach(m => { ring.remove(m); m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); });
    const list = [...old.querySelectorAll('.orbit-card')];
    step = Math.PI * 2 / Math.max(list.length, 6);
    const arc = Math.min(step * .86, .72), h = R * arc * 9 / 16;
    cards = list.map((el, i) => {
      const d = { id: el.querySelector('.orbit-poster').dataset.id, name: el.querySelector('strong').textContent, kind: el.querySelector('.orbit-overlay-bottom div span').textContent.replace(/\s+/g, ' ').trim(),
        type: el.querySelector('.project-type-tag').textContent, color: tint[[...el.classList].find(k => k !== 'orbit-card' && k.startsWith('orbit-')).slice(6)] || '#3b4a20' };
      const m = new T.Mesh(new T.CylinderGeometry(R, R, h, 32, 1, true, -arc / 2, arc), new T.MeshBasicMaterial({ map: art(d), side: T.DoubleSide }));
      m.rotation.y = i * step; ring.add(m); return m;
    });
    angle = goal = index = 0; dirty = true;
  }

  function go(i) {
    const n = cards.length; if (!n) return;
    index = ((i % n) + n) % n;
    const want = -index * step, turn = Math.PI * 2;
    goal = want + Math.round((goal - want) / turn) * turn;
    document.querySelectorAll('.work-pagination button')[index]?.click();
  }
  const nearest = () => { const n = cards.length; let best = 0, low = 9; for (let i = 0; i < n; i++) { const a = Math.abs(Math.atan2(Math.sin(goal + i * step), Math.cos(goal + i * step))); if (a < low) { low = a; best = i; } } return best; };
  const ray = new T.Raycaster(), pt = new T.Vector2();

  stage.querySelector('.prev').onclick = () => { touched = performance.now(); go(index - 1); };
  stage.querySelector('.next').onclick = () => { touched = performance.now(); go(index + 1); };
  const el = renderer.domElement;
  // The desktop ring is wheel-driven, never dragged. A short pointer press is
  // still used only to select/open a card; it cannot rotate the carousel.
  el.addEventListener('pointerdown', e => {
    pressed = { x:e.clientX, y:e.clientY, id:e.pointerId };
  });
  el.addEventListener('pointerup', e => {
    if (!pressed) return;
    const moved = Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y);
    pressed = null;
    if (moved > 7) return;
    const r = el.getBoundingClientRect();
    pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
    ray.setFromCamera(pt, cam);
    const hit = ray.intersectObjects(cards)[0];
    if (!hit) return;
    const i = cards.indexOf(hit.object);
    if (i === index) old.querySelectorAll('.orbit-card')[i]?.click();
    else go(i);
  });
  el.addEventListener('pointercancel', () => { pressed = null; });

  stage.addEventListener('wheel', e => {
    if (matchMedia('(pointer: coarse)').matches) return;
    e.preventDefault();
    let delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (e.deltaMode === 1) delta *= 16;
    if (e.deltaMode === 2) delta *= innerHeight;
    wheelRemainder += delta;
    touched = performance.now();
    const quantum = 88;
    const steps = Math.trunc(wheelRemainder / quantum);
    if (steps) {
      wheelRemainder -= steps * quantum;
      go(index + steps);
    }
    clearTimeout(wheelSnapTimer);
    wheelSnapTimer = setTimeout(() => { wheelRemainder = 0; }, 180);
  }, { passive:false });
  document.querySelector('.work-filter')?.addEventListener('click', () => setTimeout(build, 60));

  new ResizeObserver(() => { const w = stage.clientWidth, h = stage.clientHeight; if (!w) return; renderer.setSize(w, h); cam.aspect = w / h;
    cam.position.z = R + Math.max(5.6, 8.6 / cam.aspect); cam.updateProjectionMatrix(); dirty = true; }).observe(stage);
  new IntersectionObserver(e => visible = e[0].isIntersecting).observe(stage);


  let last = performance.now();
  (function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000 || 0, .05); last = now;
    if (!visible || (!dirty && Math.abs(goal - angle) < .0004)) return;
    angle += (goal - angle) * (1 - Math.exp(-dt * 9)); ring.rotation.y = angle;
    cards.forEach((m, i) => { const front = (Math.cos(angle + i * step) + 1) / 2; m.material.color.setScalar(.22 + .78 * front ** 3); });
    renderer.render(scene, cam); dirty = false;
  })(last);
  document.fonts.ready.then(build);

  // hover preview: the card under the cursor plays its video, muted and looping
  let mouse = null, playing = null, video = null, looping = false;
  function stop() {
    if (!playing) return;
    video.pause(); video.removeAttribute('src'); video.load();
    playing.userData.stop(); playing = null; video = null;
  }
  function preview() {
    let hit = null;
    if (mouse && !document.body.classList.contains('modal-open')) {
      const r = el.getBoundingClientRect();
      pt.set((mouse.x - r.left) / r.width * 2 - 1, 1 - (mouse.y - r.top) / r.height * 2);
      ray.setFromCamera(pt, cam);
      hit = ray.intersectObjects(cards)[0]?.object.material.map || null;
    }
    if (hit !== playing) {
      stop();
      if (hit) {
        playing = hit;
        video = Object.assign(document.createElement('video'), { muted:true, loop:true, playsInline:true, src:`assets/projects/${hit.userData.id}.mp4` });
        video.play().catch(() => {});
      }
    }
    if (playing && video.readyState >= 2) playing.userData.play(video);
    if (hit) touched = performance.now();
    el.style.cursor = hit ? 'pointer' : '';
    looping = !!mouse;
    if (looping) requestAnimationFrame(preview);
  }
  el.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mouse = { x:e.clientX, y:e.clientY };
    if (!looping) { looping = true; requestAnimationFrame(preview); }
  });
  el.addEventListener('pointerleave', () => { mouse = null; stop(); });
})();
