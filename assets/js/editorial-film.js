(() => {
 const root=document.querySelector('.film-home');if(!root)return;
 const mq=matchMedia('(prefers-reduced-motion: reduce)');
 const targets=[...root.querySelectorAll('[data-reveal],[data-art]')];
 const art=[...root.querySelectorAll('[data-art] img,.film-hero-image img')];
 const chapters = [...root.querySelectorAll('.film-chapter')];
 const poses = [...root.querySelectorAll('.copper-stage .plate')];
 const desktop = matchMedia('(min-width:801px) and (min-height:610px) and (prefers-reduced-motion:no-preference)');
 let active = 0;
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
  if (desktop.matches) {
   const focus = innerHeight * .51;
   const next = chapters.reduce((index, chapter, i) => chapter.getBoundingClientRect().top <= focus ? i : index, 0);
   if (next !== active) {
    poses[active].classList.remove('current');
    poses[next].classList.add('current');
    active = next;
   }
  }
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