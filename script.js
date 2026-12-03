(() => {
  'use strict';
  const projects = [
    { kicker: '01 — HARDWARE & SYSTEMS', title: 'Custom PC<br>building.', description: 'Designing a balanced system is as much about the details you don’t see.', focus: 'SYSTEMS', mode: 'DESIGN', label: 'BUILD / 001', image: 'assets/centerpiece-pc.webp', alt: 'Custom liquid-cooled PC build', color: '#c6b6f3' },
    { kicker: '02 — AUTOMOTIVE DESIGN', title: 'Form meets<br>function.', description: 'Exploring how aerodynamics, materials, and powertrains work together.', focus: 'MACHINES', mode: 'ENGINEERING', label: 'MOTION / 002', image: 'assets/centerpiece-car.webp', alt: 'Performance car design', color: '#a8c69b' },
    { kicker: '03 — SIM RACING', title: 'Focus on the<br>feeling.', description: 'Responsive setups, useful telemetry, and the details behind a good lap.', focus: 'PRECISION', mode: 'SIMULATION', label: 'SIGNAL / 003', image: 'assets/centerpiece-gaming.webp', alt: 'Gaming and sim racing setup', color: '#e6c678' },
    { kicker: '04 — PERFORMANCE', title: 'Always ask<br>what if.', description: 'Connecting mechanical ideas with tuning, benchmarks, and experiments.', focus: 'RESEARCH', mode: 'DISCOVERY', label: 'FORWARD / 004', image: 'assets/centerpiece-tuning.webp', alt: 'Turbocharger and performance hardware', color: '#df9cae' }
  ];
  const stage = document.querySelector('#stage');
  if (!stage) return;
  const $ = (selector) => document.querySelector(selector);
  const title = $('#stage-title'), kicker = $('#stage-kicker'), description = $('#stage-description');
  const image = $('#stage-image'), focus = $('#stage-focus'), mode = $('#stage-mode'), label = $('#object-label'), count = $('#stage-count');
  const dots = [...document.querySelectorAll('[data-stage-to]')], cards = [...document.querySelectorAll('[data-project]')].filter((el) => el.classList.contains('work-card'));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0, frame = 0, pointerX = 0, pointerY = 0, targetX = 0, targetY = 0, startX = null, startY = null, wheelLock = false;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  function select(index, animate = true) {
    active = (index + projects.length) % projects.length;
    const project = projects[active];
    stage.dataset.project = String(active);
    stage.style.setProperty('--project-color', project.color);
    title.innerHTML = project.title;
    kicker.textContent = project.kicker;
    description.textContent = project.description;
    focus.textContent = project.focus;
    mode.textContent = project.mode;
    label.textContent = project.label;
    count.innerHTML = `${String(active + 1).padStart(2, '0')} <i>/ 04</i>`;
    image.alt = project.alt;
    dots.forEach((dot, i) => { dot.classList.toggle('is-active', i === active); if (i === active) dot.setAttribute('aria-current', 'true'); else dot.removeAttribute('aria-current'); });
    cards.forEach((card, i) => card.classList.toggle('is-active', i === active));
    if (!animate || reduceMotion.matches) { image.src = project.image; stage.classList.remove('is-changing'); return; }
    stage.classList.remove('is-changing'); void stage.offsetWidth; stage.classList.add('is-changing');
    window.setTimeout(() => { image.src = project.image; }, 130);
    window.setTimeout(() => stage.classList.remove('is-changing'), 640);
  }
  function animate() {
    frame = 0;
    const ease = reduceMotion.matches ? 1 : 0.085;
    pointerX += (targetX - pointerX) * ease;
    pointerY += (targetY - pointerY) * ease;
    stage.style.setProperty('--tilt-x', `${pointerY.toFixed(2)}deg`);
    stage.style.setProperty('--tilt-y', `${pointerX.toFixed(2)}deg`);
    if (Math.abs(targetX - pointerX) > 0.015 || Math.abs(targetY - pointerY) > 0.015) frame = requestAnimationFrame(animate);
  }
  function movePointer(x, y) { targetX = clamp(x, -1, 1) * 6.5; targetY = clamp(y, -1, 1) * -5.5; if (!frame) frame = requestAnimationFrame(animate); }
  $('#stage-next').addEventListener('click', () => select(active + 1));
  $('#stage-prev').addEventListener('click', () => select(active - 1));
  dots.forEach((dot) => dot.addEventListener('click', () => select(Number(dot.dataset.stageTo))));
  document.querySelectorAll('[data-select-project]').forEach((link) => link.addEventListener('click', () => select(Number(link.dataset.selectProject), false)));
  stage.addEventListener('pointermove', (event) => { if (event.pointerType === 'touch') return; const r = stage.getBoundingClientRect(); movePointer(((event.clientX-r.left)/r.width)*2-1, ((event.clientY-r.top)/r.height)*2-1); });
  stage.addEventListener('pointerleave', () => movePointer(0, 0));
  stage.addEventListener('pointerdown', (event) => { if (event.target.closest('button')) return; startX = event.clientX; startY = event.clientY; });
  stage.addEventListener('pointerup', (event) => { if (startX === null) return; const dx=event.clientX-startX, dy=event.clientY-startY; startX=null;startY=null; if (Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)) select(active+(dx<0?1:-1)); });
  stage.addEventListener('pointercancel', () => { startX=null;startY=null; });
  stage.addEventListener('keydown', (event) => { if(event.key==='ArrowRight'){event.preventDefault();select(active+1);} if(event.key==='ArrowLeft'){event.preventDefault();select(active-1);} });
  stage.addEventListener('wheel', (event) => { if(wheelLock || Math.abs(event.deltaY)<35)return; wheelLock=true;select(active+(event.deltaY>0?1:-1));setTimeout(()=>wheelLock=false,650); }, {passive:true});
  document.addEventListener('visibilitychange', () => { if(document.hidden && frame){cancelAnimationFrame(frame);frame=0;} });
  select(0, false);
})();
