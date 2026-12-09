(() => {
 const stage=document.querySelector('.studio-stage'), pause=document.querySelector('#studio-pause');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let paused=false, visible=true;
 const sync=()=>{if(!stage||!pause)return;stage.classList.toggle('is-paused',paused||!visible||document.hidden||reduced.matches);pause.disabled=reduced.matches;pause.setAttribute('aria-pressed',String(paused));pause.textContent=reduced.matches?'Movimiento reducido':paused?'Reproducir':'Pausar';};
 pause?.addEventListener('click',()=>{paused=!paused;sync()});
 if(stage&&'IntersectionObserver'in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()},{threshold:0}).observe(stage);
 document.addEventListener('visibilitychange',sync);reduced.addEventListener?.('change',sync);sync();
 const lab=document.querySelector('.studio-lab');if(!lab)return;
 const data=[['Comprender antes de decidir.','Investigación de clientes y comportamiento humano: descubrir qué frena una decisión antes de invertir en una solución.'],['Vender desde las necesidades reales.','Estrategia comercial, propuesta de valor y marketing: conectar lo que ofreces con lo que tus clientes necesitan resolver.'],['Simplificar lo complejo.','Identidad, UX/UI y diseño de experiencias: hacer que cada interacción sea clara, útil y coherente.'],['Convertir ideas en sistemas.','Desarrollo, automatización e inteligencia artificial: construir herramientas que respondan a tu operación.'],['Transformar datos en decisiones.','Analítica, experimentación y optimización: detectar qué funciona y dónde conviene invertir.']];
 const buttons=[...lab.querySelectorAll('.lab-choice')],nodes=[...lab.querySelectorAll('.lab-node-group')],edges=[...lab.querySelectorAll('.lab-edge')],panel=lab.querySelector('.lab-panel');
 buttons.forEach((button,i)=>button.addEventListener('click',()=>{buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));nodes.forEach((n,j)=>n.classList.toggle('is-active',i===j));edges.forEach((e,j)=>e.classList.toggle('is-active',i===j));panel.querySelector('h3').textContent=data[i][0];panel.querySelector('p').textContent=data[i][1];panel.querySelector('a').href='#capacidad-'+(i+1);}));
})();