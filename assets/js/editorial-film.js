(() => {
 const root=document.querySelector('.film-home');if(!root)return;
 const mq=matchMedia('(prefers-reduced-motion: reduce)');
 const targets=[...root.querySelectorAll('[data-reveal],[data-art]')];
 const art=[...root.querySelectorAll('[data-art] img,.film-hero-image img')];
 root.classList.add('enhanced');
 let observer,frame=0;
 function configure(){
  observer?.disconnect();
  if(mq.matches||!('IntersectionObserver'in window))return;
  observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(entry.isIntersecting){entry.target.classList.add('film-arrive');observer.unobserve(entry.target);}
  }),{threshold:.12});
  targets.forEach(el=>{if(!el.classList.contains('film-arrive'))observer.observe(el)});
 }
 function paint(){
  frame=0;
  for(const img of art){
   if(mq.matches||innerWidth<=800){img.style.removeProperty('--film-offset');continue;}
   const rect=img.parentElement.getBoundingClientRect();
   if(rect.bottom<0||rect.top>innerHeight)continue;
   img.style.setProperty('--film-offset',Math.max(-10,Math.min(10,(rect.top+rect.height/2-innerHeight/2)*.025))+'px');
  }
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(paint);}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});
 mq.addEventListener?.('change',()=>{configure();schedule()});configure();schedule();
})();

(() => {
  const hero = document.querySelector('.film-hero');
  const stack = hero?.querySelector('.breakpoint-stack');
  if (!stack) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 801px) and (hover: hover) and (pointer: fine)');
  let frame = 0;

  function orient(tilt, turn) {
    stack.style.setProperty('--tilt', tilt + 'deg');
    stack.style.setProperty('--turn', turn + 'deg');
  }

  function reset() {
    stack.style.removeProperty('--tilt');
    stack.style.removeProperty('--turn');
  }

  function followPointer(event) {
    if (event.pointerType === 'touch') return;
    const rect = hero.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    orient(-10 * y, 16 * x);
  }

  function followScroll() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const rect = hero.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= innerHeight) return;
      const progress = Math.min(1, Math.max(0, -rect.top / (rect.height * .55)));
      orient(6 * progress, -10 * progress);
    });
  }

  function configure() {
    cancelAnimationFrame(frame);
    frame = 0;
    reset();
    hero.removeEventListener('pointermove', followPointer);
    hero.removeEventListener('pointerleave', reset);
    window.removeEventListener('blur', reset);
    window.removeEventListener('scroll', followScroll);
    window.removeEventListener('resize', followScroll);
    if (reduced.matches) return;
    if (desktop.matches) {
      hero.addEventListener('pointermove', followPointer);
      hero.addEventListener('pointerleave', reset);
      window.addEventListener('blur', reset);
    } else {
      window.addEventListener('scroll', followScroll, {passive:true});
      window.addEventListener('resize', followScroll);
      followScroll();
    }
  }

  reduced.addEventListener('change', configure);
  desktop.addEventListener('change', configure);
  configure();
})();
