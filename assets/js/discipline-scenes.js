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
    const r = Math.min(radius, w / 2, d / 2);
    const points = [];
    for (const [cx, cy, angle] of [[x+w-r,y+r,-90],[x+w-r,y+d-r,0],[x+r,y+d-r,90],[x+r,y+r,180]]) {
      for (let step = 0; step <= 10; step++) {
        const a = (angle + step * 9) * Math.PI / 180;
        points.push([cx+r*Math.cos(a),cy+r*Math.sin(a)]);
      }
    }
    return points;
  }

  function model(name, t) {
    const solids = [];
    const ink = [47, 43, 41], white = [255, 249, 235];
    const phase = (start, end) => {
      const u = Math.max(0, Math.min(1, (t-start)/(end-start)));
      return u*u*u*(u*(u*6-15)+10);
    };
    function box(x,y,w,d,z,h,color,r=4,hole=0,angle=0) {
      solids.push({x,y,w,d,z,h,color,r,hole,angle});
    }
    function disc(x,y,r,z,h,color,hole=0) {
      box(x-r,y-r,2*r,2*r,z,h,color,r,hole);
    }
    function link(x,y,x2,y2,width,z,h,color) {
      const length = Math.hypot(x2-x,y2-y) + width;
      box((x+x2-length)/2,(y+y2-width)/2,length,width,z,h,color,width/2,0,Math.atan2(y2-y,x2-x));
    }

    if (name === 'investigar') {
      // The lens stops on a cluster of three similar decisions.
      const scan = phase(.05,.86);
      for (let row=-2;row<=2;row++) {
        for (let col=-3;col<=3;col++) {
          const selected = (row===0 && (col===0 || col===1)) || (row===-1 && col===1);
          const focus = selected ? phase(.48,.95) : 0;
          disc(col*32-14,row*32,8+3*focus,0,6+12*focus,paper.map((v,i)=>v+(orange[i]-v)*focus));
        }
      }
      const x = -65+77*scan, y = 46-19*scan;
      link(x+42,y+14,x+119,y+40,19,36,14,ink);
      link(x+43,y+14,x+57,y+19,20,36,15,orange);
      disc(x,y,54,34,17,ink,9);
      disc(x,y,54,51,3,orange,9);
    } else if (name === 'vender') {
      // Compare three offers and lift the one that fits.
      for (const i of [-1,1,0]) {
        const chosen = i===0;
        const x = i*87-37, y = chosen? -52+14*phase(.12,.88):-52;
        const z = chosen ? 4+26*phase(.12,.88) : 4;
        box(x,y,74,104,z,12,chosen?orange:paper,8);
        const surface = z+12;
        disc(x+37,y+31,19,surface,3,chosen?ink:white);
        if (chosen) {
          link(x+27,y+31,x+35,y+39,5,surface+3,2,white);
          link(x+35,y+39,x+48,y+22,5,surface+3,2,white);
        }
        box(x+12,y+63,50,6,surface,2,chosen?ink:charcoal);
        box(x+20,y+76,34,5,surface,2,chosen?ink:charcoal);
      }
    } else if (name === 'disenar') {
      // A layout comes together around a single action.
      box(-118,-79,236,158,0,14,ink,11);
      box(-111,-54,222,126,14,2,white,6);
      for (let i=0;i<3;i++) disc(-101+i*12,-66,3,14,1,i?paper:orange);
      const lift = 19*(1-phase(.04,.78));
      box(7,-44,94,106,16+lift,5,paper,6);
      disc(55,7,36,21+lift,6,orange);
      disc(55,7,24,27+lift,6,ink,8);
      for (const [i,w] of [87,65,80,53].entries()) {
        box(-99,-32+i*14,w,i<2?9:4,16+lift*(i+1)/4,3,i<2?ink:charcoal,2);
      }
      box(-99,32,65,21,16,4+7*phase(.55,.95),orange,5);
      link(-83,42,-53,42,3,20+7*phase(.55,.95),1,ink);
    } else if (name === 'construir') {
      // One input triggers two branches through the orange connector.
      link(-106,0,46,0,8,0,5,charcoal);
      link(46,-58,46,58,8,0,5,charcoal);
      for (const side of [-1,1]) link(46,side*58,102,side*58,8,0,5,charcoal);
      const flow = phase(.12,.65);
      link(-106,0,-106+152*flow,0,5,5,2,orange);
      for (const side of [-1,1]) {
        const y = side*58;
        link(46,0,46,y*phase(.65,.81),5,5,2,orange);
        link(46,y,46+56*phase(.81,1),y,5,5,2,orange);
        box(77,y-25,50,50,0,21,paper,8);
        disc(102,y,11,21,4,ink.map((v,i)=>v+(orange[i]-v)*phase(.79,1)));
      }
      box(-132,-26,52,52,0,21,ink,8);
      disc(-106,0,11,21,4,orange);
      const z = 5+24*(1-phase(.08,.60));
      box(-52,-33,66,66,z,26,orange,10);
      disc(-19,0,18,z+26,4,ink,7);
    } else {
      // A fixed baseline and paired observations show change in either direction.
      const pairs = [[40,58],[75,53],[48,96],[68,85]];
      box(-124,-29,248,58,-5,5,paper,7);
      for (const [i,[before,after]] of pairs.entries()) {
        const x = -112+59*i;
        box(x,-17,21,34,0,before,paper,4);
        const height = before+(after-before)*phase(.08+i*.09,.7+i*.09);
        box(x+24,-17,21,34,0,height,i===2?orange:ink,4);
      }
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
    const scale=Math.min(width/345,height/258);
    const chart = el.dataset.model === 'medir';
    ctx.setTransform(scale*ratio,0,0,scale*ratio,width*ratio/2,height*ratio*(chart ? .69 : .56));
    ctx.clearRect(-400,-350,800,700);
    const c=Math.cos(yaw),s=Math.sin(yaw),pitch=chart ? .38 : .71;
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
      if(b.hole)loops.push(outline(b.x+b.hole,b.y+b.hole,b.w-2*b.hole,b.d-2*b.hole,b.r-b.hole));
      if (b.angle) {
        const cx=b.x+b.w/2, cy=b.y+b.d/2;
        const cos=Math.cos(b.angle), sin=Math.sin(b.angle);
        for (const point of outer) {
          const x=point[0]-cx, y=point[1]-cy;
          point[0]=cx+x*cos-y*sin;
          point[1]=cy+x*sin+y*cos;
        }
      }
      const top=b.z+b.h;
      if (b.h >= 5) {
        ctx.save();ctx.filter='blur('+Math.ceil((4+top*.045)*scale*ratio)+'px)';
        ctx.fillStyle='rgba(48,34,24,'+(b.z<5?.12:.045)+')';
        ctx.beginPath();loops.forEach(loop=>path(loop.map(([x,y])=>project([x+top*.32,y+top*.15,0]))));ctx.fill('evenodd');ctx.restore();
      }
      for(const [index,loop] of loops.entries()){
        for(let i=0;i<loop.length;i++){
          const a=loop[i],d=loop[(i+1)%loop.length],dx=d[0]-a[0],dy=d[1]-a[1],length=Math.hypot(dx,dy);
          if(!length)continue;
          const sign=index?-1:1,nx=sign*dy/length,ny=-sign*dx/length;
          if(nx*s+ny*c<-.2)continue;
          face([[[...a,b.z],[...d,b.z],[...d,top],[...a,top]]],b.color,.78+.14*ny-.10*nx);
        }
      }
      faces.sort((a,b)=>a.depth-b.depth);
      face(loops.map(loop=>loop.map(pt=>[...pt,top])),b.color,1.04);
      ctx.lineWidth = .65 / (scale*ratio);
      ctx.lineJoin = 'round';
      for (const f of faces) {
        ctx.beginPath();
        f.projected.forEach(path);
        ctx.fillStyle = ctx.strokeStyle = f.fill;
        ctx.fill('evenodd');
        ctx.stroke();
      }
      faces.length=0;
    }
    canvas.hidden=false;el.querySelector('svg').style.display='none';
  }

  function paint(now){
    frame=0;let moving=false;
    for(const el of visible){
      const scene=entries.get(el),rect=el.getBoundingClientRect();
      const position=Math.min(1,Math.max(0,(innerHeight-rect.top)/(innerHeight+rect.height)));
      const elapsed=motion.matches?1:Math.max(0,Math.min(1,(now-scene.start)/2350));
      const t=elapsed;
      draw(scene,t,.36+(motion.matches?0:(position-.5)*.10+(1-t)*.045));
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
    const canvas=el.querySelector('canvas'),ctx=canvas?.getContext('2d');
    if(!ctx)continue;
    entries.set(el,{canvas,ctx,el,start:null});observer.observe(el);resize.observe(el);
  }
  addEventListener('scroll',schedule,{passive:true});motion.addEventListener('change',schedule);
})();
