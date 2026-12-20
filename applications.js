(() => {

const cards=[...document.querySelectorAll('.app-application')];
function sizeStacks() {
 document.querySelectorAll('.app-chem').forEach(group => {
  const groupCards = [...group.querySelectorAll('.app-application')];
  group.style.removeProperty('--app-stack-height');
  const height = Math.ceil(Math.max(...groupCards.map(card => card.offsetHeight)));
  group.style.setProperty('--app-stack-height', height + 'px');
  // Tall cards scroll through their full content before sticking at the
  // bottom of the viewport, preserving the overlap effect on small screens.
  const stackTop = Math.min(174, innerHeight - height - 24);
  group.classList.add('app-stack-fits');
  group.style.setProperty('--app-stack-top', stackTop + 'px');
 });
}
sizeStacks();
addEventListener('resize', sizeStacks);
document.fonts.ready.then(sizeStacks);const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!reduced){document.documentElement.classList.add('app-js');const ob=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('app-visible');ob.unobserve(e.target)}}),{threshold:.12});cards.forEach(el=>ob.observe(el));}
if (!reduced) {
const motionObserver = new IntersectionObserver(entries => {
 entries.forEach(e => e.target.classList.toggle('app-in-view', e.isIntersecting));
}, {threshold: 0.06});
cards.forEach(el=>motionObserver.observe(el));
}
let queued=false;function update(){queued=false;const h=innerHeight;if(!reduced)cards.forEach(c=>{const visual=c.querySelector('.app-visual');const r=visual.getBoundingClientRect();if(r.bottom>0&&r.top<h){const d=(r.top+r.height/2-h/2)/h;const travel=Math.min(26,r.height*.06);c.style.setProperty('--dy',Math.max(-travel,Math.min(travel,-d*70))+'px');}});}
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(update)}},{passive:true});addEventListener('resize',update);update();

})();
