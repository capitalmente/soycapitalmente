// Rounded extrusions share one light source and a perspective camera.
// World X/Y form the ground plane; Z measures height above it.
(() => {
  if (!window.IntersectionObserver || !window.ResizeObserver) return;
  const paper = [222, 214, 200], charcoal = [76, 70, 65], orange = [255, 87, 61];
  const scenes = [...document.querySelectorAll('.discipline-object[data-model]')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();
  const entries = new Map();
  let frame = 0;

  function outline(x, y, w, d, radius) {
    const r = Math.min(radius, w / 3, d / 3);
    const points = [];
    for (const [cx, cy, angle] of [[x+w-r,y+r,-90],[x+w-r,y+d-r,0],[x+r,y+d-r,90],[x+r,y+r,180]]) {
      for (let step = 0; step <= 5; step++) {
        const a = (angle + step * 18) * Math.PI / 180;
        points.push([cx+r*Math.cos(a),cy+r*Math.sin(a)]);
      }
    }
    return points;
  }

  function model(name, t) {
    const solids = [];
    const box = (x,y,w,d,z,h,color,r=4,hole=0) => solids.push({x,y,w,d,z,h,color,r,hole});
    if (name === 'investigar') {
      for (let i=0;i<4;i++) box(-67,-67,134,134,5+i*(17+15*t),7,i===0?charcoal:paper,11,11);
      box(3,-8,18,18,16+43*t,17,orange);
    } else if (name === 'vender') {
      for (const [x,y] of [[-80,60],[-80,20],[-80,-20],[-80,-60],[-80,-100],[-40,-20],[0,-20],[40,-20],[80,-20]])
        box(x,y,34,34,0,13,y < -20?charcoal:paper);
      box(-72+160*t,-12+Math.max(0,1-2*t)*78,19,19,14+6*Math.sin(Math.PI*t),18,orange);
    } else if (name === 'disenar') {
      box(-111,-71,222,142,0,11,paper,10);
      for(const [x,y,w,d] of [[-83,-43,66,4],[-83,-31,43,4],[-83,2,76,7],[-14,2,7,35],[-14,30,94,7]])
        box(x,y,w,d,11,2,charcoal,2);
      const path=[[-83,1],[-14,1],[-14,29],[68,29]];
      const step=Math.min(t*3,2.9999),i=Math.floor(step),u=step-i;
      box(path[i][0]*(1-u)+path[i+1][0]*u,path[i][1]*(1-u)+path[i+1][1]*u,15,15,14,12,orange);
    } else if (name === 'construir') {
      const gap=18*(1-t);
      box(-110-gap,-43,90,86,1,37,paper,8);
      box(20+gap,-43,90,86,1,37,charcoal,8);
      box(-29,-14,58,28,31+53*(1-t),15,orange,4);
    } else {
      [106,96,49,42,33].forEach((h,i)=>{
        const height=h*(.52+.48*t);
        box(-103+i*43,-22,32,44,0,height,i<2?paper:charcoal);
        if(i===2)box(-103+i*43,-22,32,44,height,7,orange);
      });
    }
    return solids;
  }

  function draw(scene, t, yaw) {
    const {canvas,ctx,el}=scene;
    const width=el.clientWidth,height=el.clientHeight;
    if (!width || !height) return;
    const ratio=Math.min(devicePixelRatio||1,2);
    if(canvas.width!==Math.round(width*ratio)||canvas.height!==Math.round(height*ratio)){
      canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    }
    const scale=Math.min(width/345,height/243);
    ctx.setTransform(scale*ratio,0,0,scale*ratio,width*ratio/2,height*ratio*.59);
    ctx.clearRect(-400,-350,800,700);
    const c=Math.cos(yaw),s=Math.sin(yaw),pitch=.51;
    function project([x,y,z]){
      const along=x*s+y*c,depth=along*Math.cos(pitch)+z*Math.sin(pitch);
      const k=650/(650-depth);
      return [(x*c-y*s)*k,(along*Math.sin(pitch)-z*Math.cos(pitch))*k,depth];
    }
    function path(pts){
      pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
    }
    const faces=[],solids=model(el.dataset.model,t);
    function face(loops,color,light){
      const projected=loops.map(loop=>loop.map(project));
      const depth=projected[0].reduce((sum,p)=>sum+p[2],0)/projected[0].length;
      faces.push({projected,depth,fill:'rgb('+color.map(v=>Math.min(255,Math.round(v*light))).join(',')+')'});
    }
    // Project a soft footprint from each solid onto the ground in the light direction.
    for(const b of solids){
      const outer=outline(b.x,b.y,b.w,b.d,b.r);
      const loops=[outer];
      if(b.hole)loops.push(outline(b.x+b.hole,b.y+b.hole,b.w-2*b.hole,b.d-2*b.hole,b.r*.65));
      const top=b.z+b.h;
      ctx.save();ctx.filter='blur('+Math.ceil((2+top*.045)*scale*ratio)+'px)';
      ctx.fillStyle='rgba(48,34,24,'+(b.z<5?.20:.065)+')';
      ctx.beginPath();loops.forEach(loop=>path(loop.map(([x,y])=>project([x+top*.32,y+top*.15,0]))));ctx.fill('evenodd');ctx.restore();
      for(const [index,loop] of loops.entries()){
        for(let i=0;i<loop.length;i++){
          const a=loop[i],d=loop[(i+1)%loop.length],dx=d[0]-a[0],dy=d[1]-a[1],length=Math.hypot(dx,dy);
          if(!length)continue;
          const sign=index?-1:1,nx=sign*dy/length,ny=-sign*dx/length;
          if(nx*s+ny*c<-.2)continue;
          face([[[...a,b.z],[...d,b.z],[...d,top],[...a,top]]],b.color,.68+.18*ny-.12*nx);
        }
      }
      face(loops.map(loop=>loop.map(pt=>[...pt,top])),b.color,1.04);
    }
    faces.sort((a,b)=>a.depth-b.depth);
    for(const f of faces){ctx.beginPath();f.projected.forEach(path);ctx.fillStyle=f.fill;ctx.fill('evenodd')}
    canvas.hidden=false;el.querySelector('svg').style.display='none';
  }

  function paint(now){
    frame=0;let moving=false;
    for(const el of visible){
      const scene=entries.get(el),rect=el.getBoundingClientRect();
      const position=Math.min(1,Math.max(0,(innerHeight-rect.top)/(innerHeight+rect.height)));
      const elapsed=motion.matches?1:Math.max(0,Math.min(1,(now-scene.start)/1800));
      const t=1-(1-elapsed)**3;
      draw(scene,t,.68+(motion.matches?0:(position-.5)*.64+(1-t)*.24));
      if(elapsed<1)moving=true;
    }
    if(moving)schedule();
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(paint)}
  const observer=new IntersectionObserver(changes=>{
    for(const e of changes){
      if(e.isIntersecting){
        visible.add(e.target);const scene=entries.get(e.target);scene.start??=performance.now();
      }else visible.delete(e.target);
    }
    schedule();
  },{threshold:.08});
  const resize=new ResizeObserver(schedule);
  for(const el of scenes){
    const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d');
    if(!ctx)continue;
    entries.set(el,{canvas,ctx,el,start:null});observer.observe(el);resize.observe(el);
  }
  addEventListener('scroll',schedule,{passive:true});motion.addEventListener('change',schedule);
})();
