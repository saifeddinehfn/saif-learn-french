// Coordinates stay in notebook units across rotation, zoom and PNG export.
// Older drafts have only x and y.
const width = p => p[2] ?? 3.4;
export function samples(event) {
  let collected;
  try{collected=event.getCoalescedEvents?.();}catch{return [event];}
  if (!collected?.length) return [event];
  const last = collected.at(-1);
  return last.clientX === event.clientX && last.clientY === event.clientY
    ? collected : [...collected,event];
}

export function point(e, box, w, h, previous) {
  if(!Number.isFinite(e.clientX)||!Number.isFinite(e.clientY))return null;
  const x = (e.clientX-box.left)*w/box.width;
  const y = (e.clientY-box.top)*h/box.height;
  if (previous && Math.hypot(x-previous[0],y-previous[1]) < 0.22) return null;
  const pressure = e.pointerType==="pen" && e.pressure>0 ? e.pressure : 0.5;
  const target = 1.8+3.2*pressure;
  const size = previous ? width(previous)*0.65+target*0.35 : target;
  return [x,y,size].map(v=>Math.round(v*100)/100);
}

// Each incoming sample completes one quadratic arc. Adjacent arcs share
// a tangent at their midpoint. At pen-up reach the exact final coordinate.
export function segment(ctx, line, i, finish=false) {
  const p=line[i], a=line[i-1] || p, b=line[i+1] || p;
  ctx.strokeStyle="#142e58";
  ctx.lineCap=ctx.lineJoin="round";
  ctx.lineWidth=width(p);
  ctx.beginPath();
  ctx.moveTo((a[0]+p[0])/2,(a[1]+p[1])/2);
  if (finish && !i) ctx.lineTo(p[0]+0.01,p[1]);
  else ctx.quadraticCurveTo(p[0],p[1],(b[0]+p[0])/2,(b[1]+p[1])/2);
  ctx.stroke();
}

export function draw(ctx,line) {
  for(let i=0;i<line.length;i++) segment(ctx,line,i,i===line.length-1);
}

function near([x,y],[ax,ay],[bx,by]) {
  const dx=bx-ax,dy=by-ay;
  const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));
  return (x-ax-t*dx)**2+(y-ay-t*dy)**2 <= 15**2;
}

export function eraseAlong(ink,a,b) {
  // Sweep the gap between events even when the pointer is moving quickly.
  const steps=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/8));
  const kept=ink.filter(line=>{
    for(let i=0;i<=steps;i++){
      const p=[a[0]+(b[0]-a[0])*i/steps,a[1]+(b[1]-a[1])*i/steps];
      if(line.some((v,j)=>near(p,line[j-1]||v,v)))return false;
    }
    return true;
  });
  return kept.length===ink.length ? ink : kept;
}
