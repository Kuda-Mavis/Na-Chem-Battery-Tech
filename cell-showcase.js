(() => {
  const section = document.querySelector('.cell-showcase');
  if (!section) return;
  const images = [...section.querySelectorAll('[data-cell-image]')];
  const options = [...section.querySelectorAll('.cell-format')];
  const buttons = options.map(option => option.querySelector('button'));
  const mobile = matchMedia('(max-width: 600px)');
  const motion = matchMedia('(min-width: 601px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)');
  let active = -1;
  let queued = false;
  options.forEach((option, i) => {
    const visual = images[i].cloneNode(true);
    visual.removeAttribute('data-cell-image');
    visual.classList.remove('is-current');
    visual.classList.add('cell-format-visual');
    option.querySelector('h3').after(visual);
  });
  section.classList.add('cell-image-enhanced');
  const viewer = document.createElement('dialog');
  viewer.className = 'cell-photo-viewer';
  viewer.setAttribute('aria-labelledby', 'cell-photo-title');
  viewer.innerHTML = `<div class="cell-photo-toolbar"><h2 id="cell-photo-title">Cell photograph</h2><div class="cell-photo-controls"><button type="button" data-zoom="out" aria-label="Zoom out">−</button><output aria-live="polite">100%</output><button type="button" data-zoom="in" aria-label="Zoom in">+</button><button type="button" data-close aria-label="Close photograph">Close</button></div></div><div class="cell-photo-viewport"><div class="cell-photo-canvas"><img alt=""></div></div>`;
  document.body.append(viewer);
  const preview = viewer.querySelector('img');
  const canvas = viewer.querySelector('.cell-photo-canvas');
  const viewport = viewer.querySelector('.cell-photo-viewport');
  let zoom = 1;
  let opener;
  function setZoom(value) {
    zoom = Math.max(1, Math.min(3, value));
    canvas.style.width = `${zoom * 100}%`;
    viewer.querySelector('output').textContent = `${Math.round(zoom * 100)}%`;
    viewer.querySelector('[data-zoom="out"]').disabled = zoom <= 1;
    viewer.querySelector('[data-zoom="in"]').disabled = zoom >= 3;
  }
  section.querySelectorAll('.cell-showcase-stage img').forEach(photo => {
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'cell-photo-trigger';
    trigger.setAttribute('aria-label', `Enlarge photograph: ${photo.alt}`);
    trigger.setAttribute('aria-haspopup', 'dialog');
    photo.before(trigger);
    trigger.append(photo);
    trigger.addEventListener('click', () => {
      opener = trigger;
      preview.src = photo.currentSrc || photo.src;
      preview.alt = photo.alt;
      viewer.querySelector('h2').textContent = photo.closest('.cell-coin-scene') ? '100–500 mAh coin cells' : '5 Ah pouch cells';
      setZoom(1);
      viewer.showModal();
      document.documentElement.classList.add('cell-viewer-open');
      viewport.scrollTo(0, 0);
    });
  });
  viewer.querySelector('[data-close]').addEventListener('click', () => viewer.close());
  viewer.querySelector('[data-zoom="in"]').addEventListener('click', () => setZoom(zoom + .5));
  viewer.querySelector('[data-zoom="out"]').addEventListener('click', () => setZoom(zoom - .5));
  viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
  viewer.addEventListener('close', () => {
    document.documentElement.classList.remove('cell-viewer-open');
    opener?.focus({preventScroll: true});
  });
  function show(index) {
    if (active === index) return;
    active = index;
    options.forEach((option, i) => {
      const current = i === index;
      option.classList.toggle('is-current', current);
      buttons[i].setAttribute('aria-expanded', String(mobile.matches || current));
      option.querySelector('.cell-format-details').hidden = !mobile.matches && !current;
      images[i].classList.toggle('is-current', current);
      images[i].setAttribute('aria-hidden', String(!current));
    });
  }
  function update() {
    queued = false;
    if (!motion.matches) return;
    const progress = Math.max(0, Math.min(.999, -section.getBoundingClientRect().top / Math.max(1, section.offsetHeight - innerHeight)));
    // Keep the coin image underneath as the pouch image rises with the scroll.
    const cover = Math.max(0, Math.min(1, (progress - .32) / .36));
    section.style.setProperty('--cell-cover-offset', `${(1 - cover) * 100}%`);
    show(Math.floor(progress * options.length));
  }
  function configure() {
    section.classList.toggle('cell-scroll-enhanced', motion.matches);
    if (!motion.matches) section.style.removeProperty('--cell-cover-offset');
    const previous = Math.max(0, active);
    active = -1;
    show(previous);
    update();
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => {
    if (motion.matches) {
      scrollTo({ top: scrollY + section.getBoundingClientRect().top + (section.offsetHeight - innerHeight) * (.1 + .75 * i / Math.max(1, options.length - 1)), behavior: 'smooth' });
    } else show(i);
  }));
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', configure);
  motion.addEventListener('change', configure);
  mobile.addEventListener('change', configure);
  configure();
})();
