/* 3D falling character. Drop a model at assets/sameep.glb to replace the built-in one. */
(() => {
  const track = document.querySelector('.falling-character-track');
  if (!track || !window.THREE) return;
  const T = THREE, renderer = new T.WebGLRenderer({ antialias:true, alpha:true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); renderer.outputEncoding = T.sRGBEncoding;
  const el = renderer.domElement; el.className = 'fall-canvas'; track.appendChild(el); track.classList.add('is-3d');
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 50); cam.position.z = 9.4;
  scene.add(new T.HemisphereLight(0xfff4e6, 0x1c2410, .9));
  const key = new T.DirectionalLight(0xffffff, .75); key.position.set(2, 3, 4); scene.add(key);
  const rim = new T.DirectionalLight(0xcbff35, .9); rim.position.set(-3, 1, -3); scene.add(rim);

  const mat = c => new T.MeshStandardMaterial({ color:new T.Color(c).convertSRGBToLinear(), roughness:.8 });
  const skin = mat(0xb9805c), jacket = mat(0x776a50), jeans = mat(0x3b4142), white = mat(0xeeeeea), hair = mat(0x14100e), sole = mat(0xcbe88a), metal = mat(0xc9c9c9);
  const add = (parent, geo, m, x=0, y=0, z=0, s) => { const o = new T.Mesh(geo, m); o.position.set(x,y,z); if (s) o.scale.set(...s); parent.add(o); return o; };
  const ball = (p, r, m, x, y, z, s) => add(p, new T.SphereGeometry(r, 24, 18), m, x, y, z, s);
  const tube = (p, a, b, len, m) => { add(p, new T.CylinderGeometry(a, b, len, 18), m, 0, -len/2, 0); ball(p, a, m, 0, 0, 0); ball(p, b, m, 0, -len, 0); };
  const joint = (p, x, y, z) => { const g = new T.Group(); g.position.set(x,y,z); p.add(g); return g; };

  const root = new T.Group(), body = new T.Group(); scene.add(root); root.add(body);
  // torso: open jacket over a white tee
  add(body, new T.CylinderGeometry(.46, .36, 1.05, 28), jacket, 0, .42, 0, [1,1,.62]);
  ball(body, .46, jacket, 0, .93, 0, [1,.36,.62]);
  add(body, new T.BoxGeometry(.24, .96, .06), white, 0, .45, .27);
  [-.135,.135].forEach(x => add(body, new T.BoxGeometry(.02, .98, .03), metal, x, .45, .3));
  [-.27,.27].forEach(x => add(body, new T.BoxGeometry(.18, .022, .03), metal, x, .68, .27));
  ball(body, .36, jeans, 0, -.13, 0, [1,.55,.65]);
  // head
  tube(joint(body, 0, 1.3, 0), .11, .12, .28, skin);
  const head = joint(body, 0, 1.55, 0);
  ball(head, .29, skin, 0, 0, 0, [.92,1.12,.95]);
  // swept-up wavy quiff: a base cap plus thick curved locks
  ball(head, .31, hair, 0, .1, -.07, [.99,.9,.98]);
  const V = (x,y,z) => new T.Vector3(x,y,z);
  const lock = (pts, r) => { const c = new T.CatmullRomCurve3(pts);
    add(head, new T.TubeGeometry(c, 24, r, 10), hair);
    [pts[0], pts[pts.length-1]].forEach(p => ball(head, r, hair, p.x, p.y, p.z)); };
  for (let i=0;i<9;i++) { const x = -.22 + i*.055, lift = .03*Math.cos((i-5)*.55);
    lock([V(x-.03,.21,.2), V(x-.04,.37+lift,.22), V(x+.04,.43+lift,.07), V(x+.07,.33,-.17)], .045); }
  [-1,1].forEach(s => [0,1,2].forEach(i =>
    lock([V(s*.24,.19-i*.07,.11-i*.05), V(s*.3,.24-i*.07,-.02-i*.04), V(s*.21,.19-i*.09,-.24)], .042)));
  [-.27,.27].forEach(x => ball(head, .065, skin, x, -.01, 0, [.6,1,.8]));
  // wayfarer sunglasses
  const black = new T.MeshStandardMaterial({ color:0x050505, roughness:.35 });
  const glass = new T.MeshStandardMaterial({ color:0x020303, roughness:.12, metalness:.4 });
  const shape = (w,h) => { const s = new T.Shape();
    s.moveTo(-w,h*.8); s.quadraticCurveTo(0,h*1.1,w,h); s.quadraticCurveTo(w*.98,-h,w*.45,-h);
    s.lineTo(-w*.5,-h); s.quadraticCurveTo(-w,-h*.8,-w,h*.8); return s; };
  const slab = (s,d) => new T.ExtrudeGeometry(s, { depth:d, bevelEnabled:false, curveSegments:12 });
  [-1,1].forEach(s => {
    add(head, slab(shape(.1,.064),.022), black, s*.115, .025, .283, [s,1,1]);
    add(head, slab(shape(.08,.047),.006), glass, s*.115, .025, .304, [s,1,1]);
    add(head, new T.BoxGeometry(.07,.022,.022), black, s*.228, .065, .285);
    add(head, new T.BoxGeometry(.018,.02,.31), black, s*.268, .06, .135);
    ball(head, .007, metal, s*.19, .07, .31);
  });
  add(head, new T.BoxGeometry(.04,.016,.022), black, 0, .062, .295);
  ball(head, .045, skin, 0, -.05, .28, [.85,1.1,1]);
  // lips
  const lip = mat(0xa9574f);
  ball(head, .03, lip, -.022, -.135, .248, [1.35,.45,.5]);
  ball(head, .03, lip, .022, -.135, .248, [1.35,.45,.5]);
  ball(head, .036, lip, 0, -.158, .24, [1.65,.55,.5]);
  const limbs = [-1, 1].map(s => {
    const arm = joint(body, s*.49, .91, 0); tube(arm, .15, .12, .58, jacket);
    const fore = joint(arm, 0, -.58, 0); tube(fore, .12, .085, .52, jacket);
    ball(fore, .1, skin, 0, -.65, 0, [.8,1.2,.55]);
    const leg = joint(body, s*.19, -.16, 0); tube(leg, .2, .155, .78, jeans);
    const shin = joint(leg, 0, -.78, 0); tube(shin, .155, .14, .76, jeans);
    ball(shin, .17, white, 0, -.86, .09, [.95,.72,1.6]);
    add(shin, new T.BoxGeometry(.3, .06, .52), sole, 0, -.96, .09);
    return { s, arm, fore, leg, shin };
  });

  // wind streaks rushing upward
  const streaks = Array.from({ length:44 }, () => add(scene, new T.BoxGeometry(.012, .5, .012),
    new T.MeshBasicMaterial({ color:0xcbff35, transparent:true, opacity:.1 + Math.random()*.25 }),
    (Math.random()-.5)*6, (Math.random()-.5)*8, -1 - Math.random()*3));

  let custom, mixer;
  fetch('assets/sameep.glb', { method:'HEAD' }).then(r => {
    if (!r.ok) return;
    new T.GLTFLoader().load('assets/sameep.glb', g => {
      const box = new T.Box3().setFromObject(g.scene), k = 3.6 / box.getSize(new T.Vector3()).y;
      custom = new T.Group(); g.scene.position.copy(box.getCenter(new T.Vector3())).negate();
      custom.add(g.scene); custom.scale.setScalar(k); root.add(custom); body.visible = false;
      if (g.animations[0]) { mixer = new T.AnimationMixer(g.scene); mixer.clipAction(g.animations[0]).play(); }
    });
  }).catch(() => {});

  // mouse across the panel = full 360 turn; drag also works on touch
  let yaw = 0, goal = 0, tilt = 0, dragX = null;
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    if (e.pointerType === 'mouse') { goal = ((e.clientX-r.left)/r.width - .5) * Math.PI*2; tilt = ((e.clientY-r.top)/r.height - .5) * .7; }
    else if (dragX !== null) { goal += (e.clientX-dragX) * .02; dragX = e.clientX; }
  });
  el.addEventListener('pointerdown', e => dragX = e.clientX);
  ['pointerup','pointercancel'].forEach(n => el.addEventListener(n, () => dragX = null));
  el.addEventListener('pointerleave', () => { dragX = null; goal = Math.round(goal/(Math.PI*2))*Math.PI*2; tilt = 0; });

  new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w/h; cam.position.z = Math.max(9.4, 6.2/cam.aspect); cam.updateProjectionMatrix(); }).observe(el);

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, clock = new T.Clock();
  let t = 0, lastY = scrollY, rush = 0, visible = false;
  function frame() {
    if (!visible) return;
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), .05), sp = Math.min(Math.abs(scrollY-lastY)/60, 1); lastY = scrollY;
    rush += (sp-rush) * .06; if (!still) t += dt * (1 + rush);
    yaw += (goal-yaw) * .09;
    root.rotation.set(.12 + tilt + Math.sin(t*.9)*.12, yaw + Math.sin(t*.55)*.25, Math.sin(t*.7)*.14);
    root.position.set(Math.sin(t*.8)*.12, Math.sin(t*1.3)*.14 - .15, 0);
    body.rotation.x = -.12 - rush*.2; head.rotation.set(Math.sin(t*1.1)*.08 - .05, Math.sin(t*.8)*.18, 0);
    limbs.forEach(l => {
      const p = t*2.1 + (l.s > 0 ? 1.9 : 0), w = Math.sin(p), w2 = Math.sin(p*.63+1);
      l.arm.rotation.set(-.35 + w2*.35, 0, l.s*(1.75 + w*.4 + rush*.35));
      l.fore.rotation.set(-.35 - w2*.25, 0, l.s*(.45 + Math.sin(p-.9)*.35));
      l.leg.rotation.set((l.s > 0 ? -1.05 : -.25) + w2*.3, 0, l.s*(.22 + w*.1));
      l.shin.rotation.x = (l.s > 0 ? 1.25 : .75) + Math.sin(p-.8)*.35;
    });
    if (mixer) mixer.update(dt);
    if (!still) streaks.forEach(s => { s.position.y += dt*(5 + rush*14); if (s.position.y > 4) s.position.y = -4; });
    renderer.render(scene, cam);
  }
  new IntersectionObserver(e => { const was = visible; visible = e[0].isIntersecting; if (visible && !was) { clock.getDelta(); frame(); } }).observe(el);
})();
