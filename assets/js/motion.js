(() => {
  const home = document.querySelector('.expressive-home');
  if (!home) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const chapters = [...home.querySelectorAll('.xp-service')];
  const links = [...home.querySelectorAll('.motion-chapter-nav a')];
  const progress = document.querySelector('.motion-progress');
  const targets = [...home.querySelectorAll('.xp-manifesto h2,.xp-intro h2,.xp-chapter-copy,.xp-chapter .xp-art,.ed-founder .wrap,.ed-contact .wrap')];
  let observer, frame = 0;
  const animate = () => {
    observer?.disconnect();
    if (motion.matches || !('IntersectionObserver' in window)) return;
    observer = new IntersectionObserver(entries => {
      entries.forEach(({target,isIntersecting}) => {
        if (!isIntersecting) return;
        target.classList.add('motion-enter');
        observer.unobserve(target);
      });
    }, {threshold: .12});
    targets.forEach(el => observer.observe(el));
  };
  const tick = () => {
    frame = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1,Math.max(0,scrollY/max)) : 0) + ')';
    const middle = innerHeight * .48;
    let current = -1;
    chapters.forEach((chapter,i) => {
      const rect = chapter.getBoundingClientRect();
      if (rect.top <= middle && rect.bottom > middle) current = i;
      const art = chapter.querySelector('.xp-art img');
      if (art && !motion.matches && innerWidth > 800 && rect.bottom > 0 && rect.top < innerHeight) {
        const offset = Math.max(-12,Math.min(12,(rect.top + rect.height/2-innerHeight/2)*.035));
        art.style.setProperty('--motion-offset',offset+'px');
      } else if (art) art.style.removeProperty('--motion-offset');
    });
    links.forEach((link,i) => {
      if (i === current) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(tick); };
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  motion.addEventListener?.('change',() => { animate(); schedule(); });
  animate(); schedule();
})();