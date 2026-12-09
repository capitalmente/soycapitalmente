const opening = document.querySelector('.opening');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let frame;
function updateOpening() {
  frame = null;
  const bounds = opening.getBoundingClientRect();
  const progress = Math.min(1, Math.max(0, -bounds.top / bounds.height));
  opening.style.setProperty('--progress', motion.matches ? 0 : progress);
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(updateOpening);
}
addEventListener('scroll', schedule, {passive:true});
addEventListener('resize', schedule);
motion.addEventListener('change', schedule);
updateOpening();
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('traced');
        observer.unobserve(entry.target);
      }
    }
  }, {threshold:.15});
  document.querySelectorAll('.receipt-scene, .field-notes li').forEach(el => observer.observe(el));
}
