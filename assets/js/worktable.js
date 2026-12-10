(() => {
  const table = document.querySelector('.worktable');
  if (!table) return;
  const stage = table.querySelector('.work-stage');
  const entries = [...table.querySelectorAll('article')];
  const desktop = matchMedia('(min-width:901px) and (min-height:650px)');
  let active;
  let pending = false;
  function update() {
    pending = false;
    if (!desktop.matches) return;
    const threshold = innerHeight * .45;
    let next = entries[0];
    for (const entry of entries) {
      if (entry.getBoundingClientRect().top > threshold) break;
      next = entry;
    }
    if (next !== active) {
      stage.replaceChildren(next.querySelector('figure').cloneNode(true));
      active = next;
    }
  }
  function schedule() {
    if (!pending && desktop.matches) {
      pending = true;
      requestAnimationFrame(update);
    }
  }
  table.classList.add('is-ready');
  update();
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
})();
