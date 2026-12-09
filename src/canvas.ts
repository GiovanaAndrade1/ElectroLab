import { field, force, type Particle } from './physics';

export const CANVAS_WIDTH = 640;
export const CANVAS_HEIGHT = 470;

export type DisplayOptions = {
  campo: boolean;
  força: boolean;
  velocidade: boolean;
  trajetória: boolean;
  potencial: boolean;
};

// Desenha o cenário sem alterar o estado da simulação.
export function drawScene(
  ctx: CanvasRenderingContext2D,
  particles: Particle[],
  flags: DisplayOptions,
  selectedIndex: number,
) {
  ctx.fillStyle='#080f1c';
  ctx.fillRect(0,0,CANVAS_WIDTH,CANVAS_HEIGHT);
  function arrow(x:number,y:number,dx:number,dy:number,len:number,color:string){if(Math.hypot(dx,dy)<1e-12)return;
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(Math.atan2(dy,dx));
  ctx.strokeStyle=color;
  ctx.beginPath();
  ctx.moveTo(0,0);
  ctx.lineTo(len,0);
  ctx.lineTo(len-5,-3);
  ctx.moveTo(len,0);
  ctx.lineTo(len-5,3);
  ctx.stroke();
  ctx.restore()}
  if(flags.potencial)for(let x=0;
  x<CANVAS_WIDTH;
  x+=10)for(let y=0;
  y<CANVAS_HEIGHT;
  y+=10){const v=field(particles,x/100,y/100).v,a=Math.min(.7,Math.log1p(Math.abs(v)/1000)/7);
  ctx.fillStyle=v>0?'rgba(239,68,68,'+a+')':'rgba(59,130,246,'+a+')';
  ctx.fillRect(x,y,10,10)}
  ctx.strokeStyle='#26364a';
  ctx.beginPath();
  for(let x=0;
  x<CANVAS_WIDTH;
  x+=25){ctx.moveTo(x,0);
  ctx.lineTo(x,CANVAS_HEIGHT)}
  for(let y=0;
  y<CANVAS_HEIGHT;
  y+=25){ctx.moveTo(0,y);
  ctx.lineTo(CANVAS_WIDTH,y)}
  ctx.stroke();
  if(flags.campo)for(let x=15;
  x<CANVAS_WIDTH;
  x+=28)for(let y=15;
  y<CANVAS_HEIGHT;
  y+=28){if(particles.some(p=>Math.hypot(p.x-x/100,p.y-y/100)<.25))continue;
  const f=field(particles,x/100,y/100);
  arrow(x,y,f.ex,f.ey,14,'#507b99')}
  particles.forEach((p,i)=>{const x=p.x*100,y=p.y*100,color=p.q>0?'#ef4444':p.q<0?'#3b82f6':'#64748b';
  if(flags.trajetória){ctx.strokeStyle=color;
  ctx.beginPath();
  p.trail.forEach(([a,b],j)=>j?ctx.lineTo(a*100,b*100):ctx.moveTo(a*100,b*100));
  ctx.stroke()}
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.arc(x,y,17,0,Math.PI*2);
  ctx.fill();
  if(i===selectedIndex){ctx.strokeStyle='white';
  ctx.stroke()}
  ctx.fillStyle='white';
  ctx.textAlign='center';
  ctx.font='bold 20px sans-serif';
  ctx.fillText(p.q>0?'+':p.q<0?'−':'0',x,y+7);
  ctx.font='12px sans-serif';
  ctx.fillText('Q'+(i+1)+' · '+(p.q*1e6).toFixed(1)+' μC',x,y+33);
  const f=force(particles,i);
  if(flags.força)arrow(x,y,f.x,f.y,Math.min(90,24+10*Math.log1p(Math.hypot(f.x,f.y)*1000)),'#fbbf24');
  if(flags.velocidade)arrow(x,y,p.vx,p.vy,Math.min(90,20+25*Math.hypot(p.vx,p.vy)),'#c4b5fd')})
}
