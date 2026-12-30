(() => {
  'use strict';

  const EMAIL = 'sameep212@gmail.com';
  const projects = [
    { id:'soniq', name:'SONIQ Earbuds', kind:'AI UGC', group:'Concept', index:'01', descriptor:'A product-first UGC direction for next-gen audio.', hue:'lime', tag:'PRODUCT STORY' },
    { id:'px-tax', name:'PX Tax Classes', mediaRatio:'9:16', kind:'AI Commercial', group:'Client', index:'02', descriptor:'A promotional AI commercial for an online tax-education institute.', hue:'blue', tag:'EDUCATION' },
    { id:'aurel', name:'AUREL Perfume', kind:'AI UGC', group:'Concept', index:'03', descriptor:'An unboxing-led fragrance story with a premium feel.', hue:'amber', tag:'FRAGRANCE' },
    { id:'physio', name:'Physiotherapy Clinic', kind:'AI Commercial', group:'Client', index:'04', descriptor:'A client commercial created for a physiotherapy clinic in Poland.', hue:'mint', tag:'HEALTHCARE' },
    { id:'glow', name:'GLOW THEORY', kind:'AI UGC', group:'Concept', index:'05', descriptor:'Vitamin C skincare, translated into a bright product story.', hue:'orange', tag:'SKINCARE' },
    { id:'embera', name:'Embera Coffee', kind:'AI Ad', group:'Concept', index:'06', descriptor:'A coffee campaign concept built around warmth and ritual.', hue:'coffee', tag:'FOOD & DRINK' },
    { id:'gild', name:'GILD & GLAZE', kind:'AI Commercial', group:'Concept', index:'07', descriptor:'A beauty campaign concept with a polished visual language.', hue:'rose', tag:'BEAUTY' },
    { id:'veran', name:'VÉRAN Watch', kind:'Commercial', group:'Concept', index:'08', descriptor:'A watch commercial concept focused on detail and restraint.', hue:'steel', tag:'LIFESTYLE' }
  ];

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"></use></svg>`;

  let visibleProjects = [...projects];
  let activeIndex = 0;
  let pointerStart = null;
  let suppressCardClick = false;
  let resizeTimer = null;
  let cleanupSkillsScrollSequence = null;
  let wheelRotation = 0;
  let wheelTarget = 0;
  let wheelFrame = 0;
  let wheelIdleTimer = 0;
  let wheelPendingSnap = false;

  const ring = $('.orbit-ring');
  const stage = $('.orbit-perspective');
  const modal = $('.project-modal-backdrop');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function projectArtwork(project) {
    const marks = {
      soniq: `<div class="earbud bud-left"></div><div class="earbud bud-right"></div><div class="case-mark">SONIQ</div>`,
      aurel: `<div class="perfume-mark"><span>A</span><i></i></div>`,
      glow: `<div class="dropper-mark"><i></i><b>GLOW<br>THEORY</b></div>`,
      'px-tax': `<div class="px-mark"><b>PX</b><small>TAX CLASSES</small></div>`,
      physio: `<div class="physio-mark"><span>+</span><b>move<br>better.</b></div>`,
      embera: `<div class="coffee-mark"><span>embera</span><i></i></div>`,
      gild: `<div class="gild-mark"><b>G&amp;G</b><span>GILD &amp; GLAZE</span></div>`,
      veran: `<div class="watch-mark"><i></i><b>VÉRAN</b></div>`
    };
    return marks[project.id] || `<div class="generic-mark">${project.name}</div>`;
  }

  function renderProjectCard(project, index) {
    const category = project.group === 'Client' ? 'CLIENT PROJECT' : 'CREATIVE CONCEPT';
    const mediaRatio = project.mediaRatio || '16:9';
    return `
      <div class="orbit-card-position" style="--card-angle:${index * (360 / visibleProjects.length)}deg">
        <button type="button" class="orbit-card orbit-${project.hue}" data-index="${index}" aria-label="Select ${project.name}, ${category}, ${project.kind}">
          <div class="orbit-card-inner">
            <div class="orbit-art" data-media-ratio="${mediaRatio}">
              <div class="art-grid"></div><div class="art-orbit art-orbit-one"></div><div class="art-orbit art-orbit-two"></div><div class="art-glow"></div>
              <img class="orbit-poster" src="assets/projects/${project.id}.jpg" data-id="${project.id}" alt="" loading="lazy">
            </div>
            <div class="orbit-overlay">
              <div class="orbit-overlay-top"><span class="project-type-tag">${category}</span><span class="orbit-card-index">${project.index} / 08</span></div>
              <div class="orbit-overlay-bottom">
                <div><strong>${project.name}</strong><span>${project.kind} <i></i> ${project.group === 'Client' ? 'Client work' : 'Concept'}</span></div>
                <span class="orbit-format-tag">${mediaRatio}</span>
              </div>
              
            </div>
            <span class="orbit-open">${icon('arrow-up-right')}</span>
          </div>
        </button>
      </div>`;
  }

  function updateOrbitDepth(index) {
    if (!ring || !visibleProjects.length) return;
    const cards = $$('.orbit-card', ring);
    const count = cards.length;
    const active = ((Math.round(index) % count) + count) % count;
    cards.forEach((card, i) => {
      const forward = (i - active + count) % count;
      const backward = (active - i + count) % count;
      const distance = Math.min(forward, backward);
      card.classList.toggle('is-active', distance === 0);
      card.classList.toggle('is-near', distance === 1);
      card.classList.toggle('is-mid', distance === 2);
      card.classList.toggle('is-far', distance >= 3);
      card.setAttribute('aria-pressed', distance === 0 ? 'true' : 'false');
    });
  }

  function updateActiveUI(index) {
    if (!visibleProjects.length) return;
    activeIndex = ((Math.round(index) % visibleProjects.length) + visibleProjects.length) % visibleProjects.length;
    const current = visibleProjects[activeIndex];
    if (ring) updateOrbitDepth(activeIndex);
    const copy = $('.active-project-copy');
    if (copy && current) {
      copy.innerHTML = `
        <span class="active-kicker">${current.group === 'Client' ? 'CLIENT PROJECT' : 'CREATIVE CONCEPT'} <i></i> ${current.kind}</span>
        <h3>${current.name}</h3><p>${current.descriptor}</p>`;
    }
    $$('.work-pagination button').forEach((button, i) => button.classList.toggle('page-active', i === activeIndex));
    const count = $('.orbit-current');
    if (count) count.textContent = String(activeIndex + 1).padStart(2, '0');
  }

  function setActive(index, animate = true) {
    if (!visibleProjects.length) return;
    window.clearTimeout(wheelIdleTimer);
    if (wheelFrame) cancelAnimationFrame(wheelFrame);
    wheelFrame = 0;
    wheelPendingSnap = false;
    activeIndex = ((Math.round(index) % visibleProjects.length) + visibleProjects.length) % visibleProjects.length;
    const step = 360 / visibleProjects.length;
    if (ring) {
      ring.classList.remove('is-wheel-rotating');
      const canonicalRotation = -activeIndex * step;
      const nearestEquivalent = canonicalRotation + 360 * Math.round((wheelRotation - canonicalRotation) / 360);
      wheelRotation = nearestEquivalent;
      wheelTarget = wheelRotation;
      ring.style.setProperty('--ring-rotation', `${wheelRotation}deg`);
    }
    updateActiveUI(activeIndex);
  }

  function renderProjects() {
    if (!ring) return;
    ring.innerHTML = visibleProjects.map(renderProjectCard).join('');

    const viewport = window.innerWidth;
    let cardWidth;
    if (viewport <= 540) cardWidth = Math.min(292, Math.max(238, viewport * 0.73));
    else if (viewport <= 800) cardWidth = Math.min(340, viewport * 0.43);
    else if (viewport <= 1100) cardWidth = Math.min(370, viewport * 0.32);
    else cardWidth = Math.min(410, viewport * 0.285);

    const cardHeight = cardWidth * 9 / 16;
    const radiusFactor = visibleProjects.length <= 2 ? 1.3 : visibleProjects.length <= 4 ? 1.24 : 1.33;
    const radius = cardWidth * radiusFactor;
    ring.style.setProperty('--card-width', `${Math.round(cardWidth)}px`);
    ring.style.setProperty('--card-height', `${Math.round(cardHeight)}px`);
    ring.style.setProperty('--orbit-radius', `${Math.round(radius)}px`);

    const total = $('.orbit-total');
    if (total) total.textContent = String(visibleProjects.length).padStart(2, '0');
    const pagination = $('.work-pagination');
    if (pagination) {
      pagination.innerHTML = visibleProjects.map((p, i) =>
        `<button type="button" aria-label="Go to ${p.name}" data-index="${i}"><span></span></button>`
      ).join('');
    }
    setActive(0, false);
  }

  function animateWheelRotation() {
    if (wheelFrame || !ring) return;
    ring.classList.add('is-wheel-rotating');
    const tick = () => {
      const difference = wheelTarget - wheelRotation;
      wheelRotation += difference * 0.19;
      ring.style.setProperty('--ring-rotation', `${wheelRotation}deg`);
      updateOrbitDepth(Math.round(-wheelRotation / (360 / visibleProjects.length)));

      if (Math.abs(difference) > 0.12) {
        wheelFrame = requestAnimationFrame(tick);
        return;
      }
      wheelRotation = wheelTarget;
      ring.style.setProperty('--ring-rotation', `${wheelRotation}deg`);
      wheelFrame = 0;

      if (wheelPendingSnap) {
        wheelPendingSnap = false;
        ring.classList.remove('is-wheel-rotating');
        const step = 360 / visibleProjects.length;
        updateActiveUI(Math.round(-wheelTarget / step));
      }
    };
    wheelFrame = requestAnimationFrame(tick);
  }

  function rotateWithWheel(deltaPixels) {
    if (!visibleProjects.length || !ring) return;
    if (reducedMotion) {
      setActive(activeIndex + (deltaPixels > 0 ? 1 : -1));
      return;
    }
    if (!ring.classList.contains('is-wheel-rotating') && !wheelFrame) {
      wheelRotation = -activeIndex * (360 / visibleProjects.length);
      wheelTarget = wheelRotation;
    }
    wheelTarget -= deltaPixels * 0.24;
    wheelPendingSnap = false;
    window.clearTimeout(wheelIdleTimer);
    animateWheelRotation();

    wheelIdleTimer = window.setTimeout(() => {
      const step = 360 / visibleProjects.length;
      wheelTarget = Math.round(wheelTarget / -step) * -step;
      wheelPendingSnap = true;
      animateWheelRotation();
    }, 190);
  }

  function renderSkillRails() {
    const skills = [
      { name:'Python', mark:'Py', tone:'python', icon:'<path d="M11 2.5c-4.8 0-4.5 2.1-4.5 2.1v3h4.6v.9H4.7S2 8.2 2 13s2.4 4.8 2.4 4.8h2.5v-3.1s-.1-2.5 2.4-2.5h4.1s2.3 0 2.3-2.3V5s.3-2.5-4.7-2.5Z" fill="#3776AB"/><path d="M13 21.5c4.8 0 4.5-2.1 4.5-2.1v-3h-4.6v-.9h6.4s2.7.3 2.7-4.5-2.4-4.8-2.4-4.8h-2.5v3.1s.1 2.5-2.4 2.5h-4.1s-2.3 0-2.3 2.3V19s-.3 2.5 4.7 2.5Z" fill="#FFD43B"/><circle cx="9.1" cy="5.4" r=".9" fill="#fff"/><circle cx="14.9" cy="18.6" r=".9" fill="#fff"/>' },
      { name:'C++', mark:'C++', tone:'cpp', icon:'<path d="M12 2.5 20.2 7v10L12 21.5 3.8 17V7L12 2.5Z" fill="none" stroke="currentColor" stroke-width="2"/><text x="12" y="14.1" text-anchor="middle" font-size="7.7" font-weight="800" fill="currentColor">C++</text>' },
      { name:'SQL', mark:'SQL', tone:'sql', icon:'<ellipse cx="12" cy="5" rx="8" ry="3" fill="#8EBBFF"/><path d="M4 5v13c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11c0 1.7 3.6 3 8 3s8-1.3 8-3" fill="none" stroke="#8EBBFF" stroke-width="2"/>' },
      { name:'HTML', mark:'5', tone:'html', icon:'<path d="M4 2h16l-1.5 17L12 22l-6.5-3L4 2Z" fill="#E44D26"/><path d="M8 6h8l-.3 2.2H10l.2 2h5.3l-.6 6.1-2.9 1.1-2.9-1.1-.2-2.3h2.2l.1.8.9.3.9-.3.2-2.4H8.4L8 6Z" fill="#fff"/>' },
      { name:'CSS', mark:'3', tone:'css', icon:'<path d="M4 2h16l-1.5 17L12 22l-6.5-3L4 2Z" fill="#1572B6"/><path d="M8 6h8l-.3 2.2h-5.4l.2 1.8h5l-.6 6.3-2.9 1.1-2.9-1.1-.2-2.4h2.2l.1.9.9.3.9-.3.2-2.5H8.4L8 6Z" fill="#fff"/>' },
      { name:'JavaScript', mark:'JS', tone:'js', icon:'<rect x="2" y="2" width="20" height="20" rx="2" fill="#F7DF1E"/><text x="12" y="16.5" text-anchor="middle" font-size="8" font-weight="900" fill="#171717">JS</text>' },
      { name:'React', mark:'⚛', tone:'react', icon:'<g fill="none" stroke="#61DAFB" stroke-width="1.35"><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/></g><circle cx="12" cy="12" r="1.7" fill="#61DAFB"/>' },
      { name:'AI / ML', mark:'AI', tone:'aiml', icon:'<g stroke="#B79BFF" stroke-width="1.6" fill="none"><path d="M5 7 12 4l7 4-1 8-6 4-7-4Z"/><path d="m5 7 7 5 7-4M12 12v8"/></g><g fill="#B79BFF"><circle cx="5" cy="7" r="2"/><circle cx="12" cy="4" r="2"/><circle cx="19" cy="8" r="2"/><circle cx="18" cy="16" r="2"/><circle cx="12" cy="20" r="2"/><circle cx="5" cy="16" r="2"/></g>' },
      { name:'Deep Learning', mark:'DL', tone:'deep', icon:'<g fill="none" stroke="#C7B7FF" stroke-width="1.4"><path d="M5 6c-2 0-2 4 0 5-2 2-1 6 2 6 1 3 5 3 6 1 2 2 6 1 6-2 3-1 3-5 1-6 1-3-1-5-4-4-2-3-6-2-7 0-2-1-4-1-4 0Z"/><path d="M12 4v14M7 9l5 3 5-4m-9 7 4-3 5 3"/></g>' },
      { name:'AI Agents', mark:'AG', tone:'agents', icon:'<rect x="4" y="6" width="16" height="13" rx="4" fill="none" stroke="#B9E56A" stroke-width="1.8"/><path d="M12 2v4m-3 7h.1m5.8 0h.1M9 16h6" stroke="#B9E56A" stroke-width="1.8" stroke-linecap="round"/><path d="M2 11h2m16 0h2" stroke="#B9E56A" stroke-width="1.8"/>' },
      { name:'AI Automation', mark:'AUTO', tone:'auto', icon:'<g fill="none" stroke="#FFB36A" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/></g><circle cx="12" cy="12" r="2.5" fill="#FFB36A"/>' },
      { name:'Vercel', mark:'▲', tone:'vercel', icon:'<path d="M12 3 22 20H2L12 3Z" fill="#fff"/>' },
      { name:'Streamlit', mark:'S', tone:'streamlit', icon:'<path d="M12 3C6 3 4 6 4 8.5c0 2 1.5 3.2 4.2 3.8l4.4.9c1.4.3 2 .8 2 1.5 0 1.1-1.1 1.7-2.9 1.7-2.1 0-4.1-.7-5.9-2l-2 3c2.1 1.7 4.7 2.6 7.9 2.6 4.7 0 7.5-2.2 7.5-5.6 0-2.5-1.6-3.8-5.2-4.6l-3.5-.8c-1.5-.3-2-.8-2-1.4 0-.8.9-1.3 2.3-1.3 1.6 0 3 .5 4.3 1.4l1.8-3C17.1 3.6 14.7 3 12 3Z" fill="#FF4B4B"/>' },
      { name:'Claude Code', mark:'✳', tone:'claude', icon:'<path d="M12 2 14 9l7 3-7 2-2 8-2-8-7-2 7-3 2-7Z" fill="#D97757"/>' },
      { name:'Codex', mark:'CX', tone:'codex', icon:'<g fill="none" stroke="#E9E9E9" stroke-width="1.7" stroke-linecap="round"><path d="M12 3 18 6.5v7L12 17l-6-3.5v-7L12 3Z"/><path d="m8 9 4-2 4 2m-8 4 4 2 4-2m-4-6v9"/></g>' },
      { name:'ChatGPT', mark:'AI', tone:'chatgpt', icon:'<g fill="none" stroke="#91CDB8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2 17 6v5.3l-5 2.9-5-2.9V6l5-2.8Z"/><path d="m7 6 10 5.3M7 11.3 12 14.2 17 11.3M12 14.2v5.2"/></g>' }
    ];

    const leftExtras = [
      { name:'Excel', mark:'X', tone:'excel', icon:'<rect x="3" y="3" width="18" height="18" rx="2" fill="#107C41"/><path d="m7 7 10 10M17 7 7 17" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>' },
      { name:'Blender', mark:'B', tone:'blender', icon:'<path d="M3 12h7M6 7l5 5-5 5" stroke="#F5792A" stroke-width="2.5" stroke-linecap="round"/><circle cx="15" cy="12" r="6" fill="#F5792A"/><circle cx="15" cy="12" r="3.2" fill="#1C7FC4"/><circle cx="15" cy="12" r="1.6" fill="#fff"/>' },
      { name:'DaVinci Resolve', mark:'DR', tone:'resolve', icon:'<circle cx="7" cy="8" r="4" fill="#F04B42"/><circle cx="17" cy="8" r="4" fill="#48A8E8"/><circle cx="12" cy="17" r="4" fill="#EBCB4D"/>' },
      { name:'CapCut', mark:'X', tone:'capcut', icon:'<path d="M4 7h16M4 17h16M7 4l10 16M17 4 7 20" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round"/>' },
      { name:'Clipchamp', mark:'C', tone:'clipchamp', icon:'<rect x="3" y="4" width="18" height="16" rx="4" fill="#3155D9"/><path d="m10 8 6 4-6 4V8Z" fill="#fff"/>' },
      { name:'Canva', mark:'C', tone:'canva', icon:'<circle cx="12" cy="12" r="9" fill="none" stroke="#55C7D9" stroke-width="2.2"/><text x="12" y="16" text-anchor="middle" font-size="12" font-family="Georgia,serif" font-style="italic" fill="#55C7D9">C</text>' },
      { name:'YouTube', mark:'▶', tone:'youtube', icon:'<rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="#F00"/><path d="m10 9 5 3-5 3V9Z" fill="#fff"/>' },
      { name:'Instagram', mark:'◎', tone:'instagram', icon:'<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="#E9A0D0" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="#E9A0D0" stroke-width="2"/><circle cx="17.5" cy="6.8" r="1.2" fill="#E9A0D0"/>' }
    ];
    const rightExtras = [
      { name:'RAG', mark:'RAG', tone:'rag', icon:'<path d="M5 4h10l4 4v12H5z" fill="none" stroke="#D5E6FF" stroke-width="1.8"/><path d="M14 4v5h5M8 13h8M8 16h5" stroke="#D5E6FF" stroke-width="1.6" stroke-linecap="round"/>' },
      { name:'LLM', mark:'LLM', tone:'llm', icon:'<g fill="none" stroke="#9CC7FF" stroke-width="1.7"><circle cx="12" cy="12" r="3.2"/><circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="m7 7.5 2.6 2.8m4.8 0L17 7.5m-10 9 2.6-2.8m4.8 0 2.6 2.8"/></g>' },
      { name:'Prompt Engineering', mark:'PE', tone:'prompt', icon:'<path d="M5 4h14v16H5z" fill="none" stroke="#D8C8FF" stroke-width="1.7"/><path d="m9 9 3 3-3 3m5 0h3" fill="none" stroke="#D8C8FF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' },
      { name:'Vector Database', mark:'VDB', tone:'vector', icon:'<g fill="none" stroke="#84C8F4" stroke-width="1.7"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.7 8-4.7M12 12.2V21"/><circle cx="12" cy="12" r="2.1" fill="#84C8F4"/></g>' },
      { name:'Google Flow', mark:'F', tone:'flow', icon:'<path d="M4 7.5c3.5-4 7-4 10.5 0S21 11.5 21 11.5M3 16.5c3.5-4 7-4 10.5 0S20 20.5 21 20.5" fill="none" stroke="#A9B8FF" stroke-width="2.2" stroke-linecap="round"/>' },
      { name:'Veo', mark:'V', tone:'veo', icon:'<path d="m4 5 6.2 14h3.6L20 5h-4l-4 9.5L8 5H4Z" fill="#E5E8FF"/>' },
      { name:'Kling AI', mark:'K', tone:'kling', icon:'<path d="M6 4v16m0-8 12-8M9 12l9 8" fill="none" stroke="#F0F0F0" stroke-width="3" stroke-linecap="square"/>' },
      { name:'Runway', mark:'R', tone:'runway', icon:'<path d="M6 20V4h7a5 5 0 0 1 0 10H6m7 0 6 6" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>' },
      { name:'Higgsfield', mark:'H', tone:'higgsfield', icon:'<path d="M5 4v16m14-16v16M5 12h14M9 4v5m6 6v5" fill="none" stroke="#BFA7FF" stroke-width="2.2" stroke-linecap="round"/>' },
      { name:'ElevenLabs', mark:'11', tone:'eleven', icon:'<g stroke="#F1E6D8" stroke-width="2.4" stroke-linecap="round"><path d="M5 7v10M10 4v16M15 8v8M20 6v12"/></g>' }
    ];

    const renderTile = (skill, index, pass) => `
      <article class="skill-tile skill-tone-${skill.tone}" data-pass="${pass}" style="--tile-index:${index}"${pass === 2 ? ' aria-hidden="true"' : ''}>
        <span class="skill-tile-logo" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">${skill.icon}</svg></span>
        <b>${skill.name}</b>
      </article>`;

    const renderDoublePass = (side) => [1, 2].map(pass =>
      side.map((skill, index) => renderTile(skill, index + (pass - 1) * side.length, pass)).join('')
    ).join('');

    const leftSkills = [...skills.slice(0, 9), ...leftExtras];
    const rightSkills = [...skills.slice(9), ...rightExtras];
    const leftTrack = $('#skill-track-left');
    const rightTrack = $('#skill-track-right');
    if (leftTrack) leftTrack.innerHTML = renderDoublePass(leftSkills);
    if (rightTrack) rightTrack.innerHTML = renderDoublePass(rightSkills);
    const totalLabel = $('.skills-note-index');
    const footerCount = $('.skills-drop-footer span:last-child');
    if (totalLabel) totalLabel.textContent = `${leftSkills.length + rightSkills.length} SKILLS / TWO PASSES`;
    if (footerCount) footerCount.textContent = `${leftSkills.length + rightSkills.length} SKILLS · TWO PASSES · SCROLL TO DESCEND`;
  }

  function initSkillsScrollSequence() {
    cleanupSkillsScrollSequence?.();
    cleanupSkillsScrollSequence = null;
    const sequence = $('.skills-drop-sequence');
    const stage = $('.skills-drop-stage');
    const tracks = $$('.skill-track');
    const fallingTrack = $('.falling-character-track');
    const tunnelBackdrop = $('.tunnel-backdrop');
    if (!sequence || !stage || tracks.length !== 2 || !fallingTrack) return;

    let metrics = null;
    let frame = 0;
    let resizeObserver = null;
    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
    const onResize = () => { measure(); requestUpdate(); };

    const measure = () => {
      const stageHeight = stage.clientHeight;
      const trackHeight = Math.max(...tracks.map(track => track.scrollHeight));
      if (!stageHeight || !trackHeight) return;
      const startY = stageHeight * 0.2;
      const endY = -trackHeight + stageHeight * 0.06;
      const travel = Math.max(stageHeight * 0.65, startY - endY);
      const stickyTop = parseFloat(getComputedStyle(stage).top) || 90;
      metrics = { stageHeight, trackHeight, startY, travel, stickyTop };
      sequence.style.height = `${Math.ceil(stageHeight + travel)}px`;
      update();
    };

    const update = () => {
      if (!metrics) return;
      const rect = sequence.getBoundingClientRect();
      const progress = clamp((metrics.stickyTop - rect.top) / metrics.travel, 0, 1);
      const railY = metrics.startY - progress * metrics.travel;
      tracks.forEach(track => { track.style.transform = `translate3d(0, ${railY.toFixed(2)}px, 0)`; });

      // Scrolling remains the only driver: the portrait gets a restrained 2.5D
      // sway and tilt, never a full turn or an edge-on flip.
      const fallArc = Math.sin(progress * Math.PI);
      const characterY = -metrics.stageHeight * 0.39 + progress * metrics.stageHeight * 0.88;
      const characterRotation = -3.5 + progress * 7 + Math.sin(progress * Math.PI * 2) * 1.1;
      const characterTiltX = 1.8 - progress * 3.6 + Math.sin(progress * Math.PI * 2) * 1.2;
      const characterTiltY = -2.8 + progress * 5.6 + Math.sin(progress * Math.PI * 2) * 1.5;
      const characterScale = 0.88 + fallArc * 0.09 + progress * 0.025;
      const characterOpacity = progress < 0.88 ? 1 : clamp((1 - progress) / 0.12, 0, 1);
      const floatY = Math.sin(progress * Math.PI * 3) * 5;
      fallingTrack.style.transform =
        `translate3d(0, ${(characterY + floatY).toFixed(2)}px, 0) ` +
        `rotateX(${characterTiltX.toFixed(2)}deg) rotateY(${characterTiltY.toFixed(2)}deg) ` +
        `rotate(${characterRotation.toFixed(2)}deg) scale(${characterScale.toFixed(3)})`;
      fallingTrack.style.opacity = characterOpacity.toFixed(3);
      stage.style.setProperty('--fall-progress', progress.toFixed(4));
      stage.style.setProperty('--fall-sway', `${(Math.sin(progress * Math.PI * 2) * 1.5).toFixed(2)}deg`);
      if (tunnelBackdrop) tunnelBackdrop.style.backgroundPositionY = `${Math.round(progress * 280)}px`;
    };

    const requestUpdate = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; update(); });
    };

    if (reducedMotion) {
      sequence.style.height = `${stage.clientHeight}px`;
      tracks.forEach(track => { track.style.transform = 'none'; });
      fallingTrack.style.transform = 'none';
      fallingTrack.style.opacity = '1';
      cleanupSkillsScrollSequence = () => {};
      return;
    }

    measure();
    window.addEventListener('scroll', requestUpdate, { passive:true });
    window.addEventListener('resize', onResize, { passive:true });
    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(() => measure());
      resizeObserver.observe(stage);
      tracks.forEach(track => resizeObserver.observe(track));
    }
    cleanupSkillsScrollSequence = () => {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', onResize);
      if (frame) cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
    };
    window.addEventListener('pagehide', () => cleanupSkillsScrollSequence?.(), { once:true });
  }

  function openProject(project) {
    if (!project || !modal) return;
    const art = $('.modal-art', modal);
    art.className = `modal-art orbit-${project.hue}`;
    art.querySelector('video')?.remove();
    const video = Object.assign(document.createElement('video'), { src:`assets/projects/${project.id}.mp4`, poster:`assets/projects/${project.id}.jpg`, controls:true, playsInline:true, preload:'metadata' });
    art.classList.add('has-video'); art.classList.toggle('is-vertical', project.mediaRatio === '9:16');
    art.appendChild(video); video.play().catch(() => {});
    $('.modal-kicker', modal).innerHTML = `${project.group === 'Client' ? 'CLIENT PROJECT' : 'CREATIVE CONCEPT'} <i></i> ${project.kind}`;
    $('#modal-title', modal).textContent = project.name;
    $('.modal-description', modal).textContent = project.descriptor;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    $('.modal-close', modal).focus();
  }

  function closeProject() {
    if (!modal) return;
    modal.hidden = true;
    $('.modal-art video', modal)?.remove();
    document.body.classList.remove('modal-open');
  }

  function bindProjectInteractions() {
    ring?.addEventListener('click', (event) => {
      const card = event.target.closest('.orbit-card');
      if (!card) return;
      if (suppressCardClick) { suppressCardClick = false; event.preventDefault(); return; }
      const index = Number(card.dataset.index);
      if (index === activeIndex) openProject(visibleProjects[index]);
      else setActive(index);
    });
    $('.work-pagination')?.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-index]');
      if (button) setActive(Number(button.dataset.index));
    });
    $('.orbit-prev')?.addEventListener('click', () => setActive(activeIndex - 1));
    $('.orbit-next')?.addEventListener('click', () => setActive(activeIndex + 1));
    $('.all-work-link')?.addEventListener('click', () => openProject(visibleProjects[activeIndex]));
    $$('.work-filter button').forEach(button => button.addEventListener('click', () => {
      $$('.work-filter button').forEach(item => item.classList.toggle('filter-active', item === button));
      const filter = button.dataset.filter;
      visibleProjects = filter === 'All' ? [...projects] : projects.filter(project => project.group === filter);
      renderProjects();
    }));

    stage?.addEventListener('pointerdown', event => {
      pointerStart = { x: event.clientX, id: event.pointerId };
      stage.setPointerCapture?.(event.pointerId);
    });
    stage?.addEventListener('pointerup', event => {
      if (!pointerStart) return;
      const delta = event.clientX - pointerStart.x;
      pointerStart = null;
      if (Math.abs(delta) > 42) {
        suppressCardClick = true;
        setActive(activeIndex + (delta < 0 ? 1 : -1));
        window.setTimeout(() => { suppressCardClick = false; }, 350);
      }
    });
    stage?.addEventListener('pointercancel', () => { pointerStart = null; });
    stage?.addEventListener('wheel', event => {
      if (window.matchMedia('(pointer: coarse)').matches) return;
      event.preventDefault();
      let delta = event.deltaY || event.deltaX || 0;
      if (event.deltaMode === 1) delta *= 16;
      if (event.deltaMode === 2) delta *= window.innerHeight;
      delta = Math.max(-220, Math.min(220, delta));
      if (Math.abs(delta) > 0.5) rotateWithWheel(delta);
    }, { passive:false });
    $('.modal-close')?.addEventListener('click', closeProject);
    modal?.addEventListener('pointerdown', event => { if (event.target === modal) closeProject(); });
    $('.modal-bottom button')?.addEventListener('click', () => {
      closeProject();
      document.querySelector('#contact')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && modal && !modal.hidden) closeProject();
      if (event.key === 'ArrowRight' && document.activeElement.closest?.('.orbit-stage')) setActive(activeIndex + 1);
      if (event.key === 'ArrowLeft' && document.activeElement.closest?.('.orbit-stage')) setActive(activeIndex - 1);
    });
  }

  function bindNavigation() {
    const menu = $('.menu-toggle');
    const nav = $('.main-nav');
    menu?.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('nav-open');
      menu.setAttribute('aria-expanded', String(isOpen));
      menu.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
      menu.innerHTML = isOpen ? icon('close') : icon('menu');
    });
    $$('.main-nav a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('nav-open');
      menu?.setAttribute('aria-expanded', 'false');
      if (menu) { menu.setAttribute('aria-label', 'Open menu'); menu.innerHTML = icon('menu'); }
    }));

    const sections = ['home','work','services','tools','skills','about','contact'].map(id => document.getElementById(id)).filter(Boolean);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        $$('.main-nav a').forEach(link => link.classList.toggle('nav-active', link.getAttribute('href') === `#${entry.target.id}`));
      }), { rootMargin: '-35% 0px -55% 0px' });
      sections.forEach(section => observer.observe(section));
    }
  }

  function bindForm() {
    const form = $('.brief-form');
    form?.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const service = data.get('service') || 'New project';
      const subject = encodeURIComponent(`New project enquiry — ${service}`);
      const body = encodeURIComponent(
        `Hi Sameep,\n\nName: ${data.get('name')}\nEmail: ${data.get('email')}\nService: ${service}\nBudget: ${data.get('budget') || 'Not specified'}\n\nProject brief:\n${data.get('brief')}\n\nSent from the SAMEEP STUDIO portfolio.`
      );
      const status = $('.form-status', form);
      status.hidden = false;
      status.innerHTML = `<span aria-hidden="true">✓</span> Your email app should open with the brief ready to send.`;
      window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    });
  }

  function bindCursorAndParallax() {
    const cursor = $('.custom-cursor');
    if (cursor && !window.matchMedia('(pointer: coarse)').matches) {
      let x = 0, y = 0, tx = 0, ty = 0, frame = 0;
      const move = event => { tx = event.clientX; ty = event.clientY; };
      const tick = () => {
        x += (tx - x) * .2; y += (ty - y) * .2;
        cursor.style.transform = `translate3d(${x}px,${y}px,0)`;
        frame = requestAnimationFrame(tick);
      };
      window.addEventListener('pointermove', move, { passive:true });
      tick();
      window.addEventListener('pagehide', () => { cancelAnimationFrame(frame); window.removeEventListener('pointermove', move); }, { once:true });
    }
    const hero = $('.hero');
    const figure = $('.hero-figure-wrap');
    if (hero && figure && !window.matchMedia('(pointer: coarse)').matches) {
      hero.addEventListener('pointermove', event => {
        const rect = hero.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - .5;
        const py = (event.clientY - rect.top) / rect.height - .5;
        figure.style.transform = `translateX(-50%) translate3d(${px * 14}px,${py * 12}px,0) rotateY(${px * -3}deg) rotateX(${py * 2}deg)`;
      });
      hero.addEventListener('pointerleave', () => { figure.style.transform = 'translateX(-50%)'; });
    }
    $$('.service-card').forEach(card => {
      card.addEventListener('pointermove', event => {
        if (window.matchMedia('(pointer: coarse)').matches) return;
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        card.style.transform = `translateY(-7px) rotateX(${y * -4}deg) rotateY(${x * 4}deg)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  function bindScrollEffects() {
    const progress = $('.scroll-progress');
    const timeline = null; // journey is drawn by journey.js
    const path = $('.timeline-progress');
    const timelineItems = timeline ? $$('.timeline-item', timeline) : [];
    let pathLength = 0;
    const hasGsapTimeline = Boolean(window.gsap && window.ScrollTrigger && !reducedMotion);
    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

    if (path) {
      try {
        pathLength = path.getTotalLength();
        path.style.strokeDasharray = String(pathLength);
        path.style.strokeDashoffset = String(pathLength);
      } catch (_) {}
    }

    const applyTimelineProgress = progressValue => {
      const value = clamp(progressValue, 0, 1);
      if (path && pathLength) path.style.strokeDashoffset = String(pathLength * (1 - value));
      if (!timeline || !timelineItems.length) return;
      const timelineRect = timeline.getBoundingClientRect();
      let currentIndex = -1;
      const thresholds = timelineItems.map(item => {
        const rect = item.getBoundingClientRect();
        return clamp((rect.top + rect.height * .5 - timelineRect.top) / Math.max(1, timelineRect.height), 0, 1);
      });
      timelineItems.forEach((item, index) => {
        const reached = value >= Math.max(0, thresholds[index] - .045);
        item.classList.toggle('is-reached', reached);
        if (reached) currentIndex = index;
      });
      timelineItems.forEach((item, index) => item.classList.toggle('is-current', index === currentIndex));
    };

    const getTimelineProgress = () => {
      if (!timeline) return 0;
      const rect = timeline.getBoundingClientRect();
      const start = window.innerHeight * .82;
      const end = window.innerHeight * .27 - rect.height;
      return clamp((start - rect.top) / Math.max(1, start - end), 0, 1);
    };

    const updateScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress) progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
      if (!hasGsapTimeline) applyTimelineProgress(getTimelineProgress());
    };
    window.addEventListener('scroll', updateScroll, { passive:true });
    window.addEventListener('resize', updateScroll, { passive:true });
    updateScroll();

    if (hasGsapTimeline) {
      document.body.classList.add('gsap-ready');
      gsap.registerPlugin(ScrollTrigger);
      gsap.utils.toArray('.reveal').forEach((element, index) => {
        gsap.fromTo(element, { y:32, opacity:0 }, {
          y:0, opacity:1, duration:1.3, delay:(index % 3) * .07, ease:'expo.out',
          scrollTrigger:{ trigger:element, start:'top 88%', once:true }
        });
      });
      gsap.utils.toArray('.service-card').forEach((element, index) => {
        gsap.fromTo(element, { y:50, opacity:0, rotateX:5 }, {
          y:0, opacity:1, rotateX:0, duration:1.25, delay:index * .1, ease:'expo.out',
          scrollTrigger:{ trigger:'.services-grid', start:'top 82%', once:true }
        });
      });
      if (timeline && path && pathLength) {
        ScrollTrigger.create({
          trigger:timeline,
          start:'top 82%',
          end:'bottom 27%',
          scrub:.85,
          onUpdate:self => applyTimelineProgress(self.progress),
          onRefresh:self => applyTimelineProgress(self.progress)
        });
      }
      gsap.to('.hero-orbit', { rotation:360, duration:38, ease:'none', repeat:-1, transformOrigin:'50% 50%' });
      gsap.to('.hero-visual-glow', { scale:1.12, opacity:.65, duration:3.8, yoyo:true, repeat:-1, ease:'sine.inOut' });
      gsap.to('.scroll-progress', { scaleX:1, ease:'none', scrollTrigger:{ trigger:document.body, start:'top top', end:'bottom bottom', scrub:.15 } });
      ScrollTrigger.refresh();
    } else if ('IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('in-view'); revealObserver.unobserve(entry.target); }
      }), { threshold:.08 });
      $$('.reveal,.service-card').forEach(element => revealObserver.observe(element));
    } else {
      $$('.reveal,.service-card').forEach(element => element.classList.add('in-view'));
    }
  }

  function initClosingSceneMotion() {
    const scene = $('.closing-crowd-scene');
    if (!scene) return;
    if (!('IntersectionObserver' in window)) {
      scene.classList.add('is-live');
      return;
    }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        scene.classList.add('is-live');
        observer.unobserve(scene);
      }
    }), { threshold:0.12 });
    observer.observe(scene);
  }

  function initArrivalFlash() {
    const arrival = $('.about-arrival');
    if (!arrival || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      // replay on every visit: arm when well in view, reset only once fully gone
      if (entry.intersectionRatio >= 0.32) arrival.classList.add('arrival-active');
      else if (!entry.isIntersecting) arrival.classList.remove('arrival-active');
    }), { threshold:[0, 0.32] });
    observer.observe(arrival);
  }

  function init() {
    const year = $('#year');
    if (year) year.textContent = new Date().getFullYear();
    renderProjects();
    renderSkillRails();
    initSkillsScrollSequence();
    initArrivalFlash();
    initClosingSceneMotion();
    bindProjectInteractions();
    bindNavigation();
    bindForm();
    bindCursorAndParallax();
    bindScrollEffects();
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { renderProjects(); initSkillsScrollSequence(); }, 180);
    }, { passive:true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once:true });
  else init();
})();