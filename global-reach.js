(() => {
  const section = document.querySelector('.global-reach');
  if (!section || !('IntersectionObserver' in window)) return;

  const map = section.querySelector('.global-reach-map');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;

  const sync = () => {
    section.classList.toggle('is-running', visible && !reducedMotion.matches && !document.hidden);
  };

  section.classList.add('reach-enhanced');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target !== map) continue;
      if (entry.isIntersecting && entry.intersectionRatio >= 0.25) visible = true;
      else if (!entry.isIntersecting) visible = false;
    }
    sync();
  }, { threshold: [0, 0.25] });

  reducedMotion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) section.classList.remove('is-running');
    else sync();
  });
  sync();
  observer.observe(map);
})();
