(() => {
 const section = document.querySelector('.chemistry-story');
 if (!section) return;
 const steps = [...section.querySelectorAll('.story-step')];
 const plots = [...section.querySelectorAll('.story-plot')];
 const accessible = ['Illustrative energy flow: solar generation and stored energy across a day', 'Growing battery demand: rising demand, gaps in domestic cell manufacturing and midstream supply chains, and reliance on imported cells and refined materials', 'Three sodium-based chemistries in development: flagship room-temperature sodium–sulfur for stationary storage, sodium-ion and sodium dual-ion'];
 const media = matchMedia('(min-width: 601px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)');
 const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
 let active = -1;
 const mobileViewport = matchMedia('(max-width: 600px)');
 const mobileScroll = () => mobileViewport.matches && !reducedMotion.matches;
 const shortDesktop = () => !mobileViewport.matches && !media.matches;
 const readingFlow = () => mobileViewport.matches || shortDesktop();
 const sticky = section.querySelector('.story-sticky');
 const scrollDistance = () => Math.max(1, section.offsetHeight - innerHeight);
 // Give each mobile chapter its own graphic; the desktop stage stays shared.
 const sourceGraphic = section.querySelector('.story-chart svg');
 steps.forEach((step, index) => {
  const visual = document.createElement('div');
  visual.className = 'story-step-visual';
  const graphic = sourceGraphic.cloneNode(true);
  graphic.removeAttribute('aria-labelledby');
  graphic.setAttribute('aria-label', accessible[index]);
  graphic.setAttribute('viewBox', '0 0 420 350');
  graphic.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
  graphic.querySelectorAll('.story-plot').forEach((plot, i) => {
   if (i !== index) plot.remove();
   else { plot.classList.add('is-active'); plot.removeAttribute('aria-hidden'); }
  });
  visual.append(graphic);
  if (index === 0) {
   const legend = section.querySelector('#story-legend').cloneNode(true);
   legend.removeAttribute('id');
   visual.append(legend);
  }
  step.querySelector('button').after(visual);
 });
 section.classList.add('story-mobile-ready');

 function show(index) {
  if (active === index) return;
  active = index;
  section.querySelectorAll('.story-panel-progress i').forEach((bar, i) => bar.classList.toggle('is-current', i === index));
  steps.forEach((step, i) => {
   step.classList.toggle('is-active', i === index);
   step.querySelector('button').setAttribute('aria-expanded', String(readingFlow() || i === index));
   step.querySelector('.story-answer').hidden = !readingFlow() && i !== index;
   plots[i].classList.toggle('is-active', i === index);
   plots[i].setAttribute('aria-hidden', String(i !== index));
  });
  section.querySelector('#story-svg-title').textContent = accessible[index];
  section.querySelector('#story-legend').style.visibility = index === 0 ? 'visible' : 'hidden';
 }
 function sync() {
  if (readingFlow()) {
   const target = innerHeight * .42;
   let nearest = 0;
   steps.forEach((step, i) => {
    if (step.getBoundingClientRect().top <= target) nearest = i;
   });
   show(nearest);
   return;
  }
  if (!media.matches) return;
  const rect = section.getBoundingClientRect();
  const progress = Math.max(0, Math.min(.999, -rect.top / scrollDistance()));
  show(Math.floor(progress * 3));
 }
 function configure() {
  section.querySelector('.story-chart svg').setAttribute('viewBox', matchMedia('(max-width: 600px)').matches ? '0 0 420 350' : '0 0 640 350');
  section.classList.toggle('story-enhanced', media.matches);
  section.classList.toggle('story-scroll-mobile', mobileScroll());
  section.classList.toggle('story-short-desktop', shortDesktop());
  const previous = Math.max(0, active);
  active = -1;
  show(previous);
  sync();
 }
 steps.forEach((step, i) => step.querySelector('button').addEventListener('click', () => {
  if (media.matches) {
   const top = scrollY + section.getBoundingClientRect().top;
   show(i);
   scrollTo({top: top + scrollDistance() * ((i + .15) / 3), behavior: 'smooth'});
  } else if (readingFlow()) {
   scrollTo({top: scrollY + steps[i].getBoundingClientRect().top - 24, behavior: 'smooth'});
   show(i);
  } else show(i);
 }));
 let queued = false;
 addEventListener('scroll', () => {if (!queued) {queued = true;requestAnimationFrame(() => {queued = false;sync();});}}, {passive:true});
 addEventListener('resize', configure);
 addEventListener('pageshow', configure);
 document.fonts.ready.then(configure);
 if ('ResizeObserver' in window) {
  new ResizeObserver(sync).observe(section);
  new ResizeObserver(sync).observe(sticky);
 }
 media.addEventListener('change', configure);
 mobileViewport.addEventListener('change', configure);
 reducedMotion.addEventListener('change', configure);
 show(0);configure();
})();
