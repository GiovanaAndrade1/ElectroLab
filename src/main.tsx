import React,{useState,useRef,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {particle,presets,field,force,step,energy,k,Particle} from './physics';
import './style.css';
const CANVAS_WIDTH=640,CANVAS_HEIGHT=470,formatScientific=(n:number)=>n.toExponential(3);
function App() {
  // Estados da interface e da simulação.
const [name,setExperiment]=useState('Dipolo');
const [particles,setParticles]=useState(presets.Dipolo);
const [selectedIndex,setSelectedIndex]=useState(0);
const [running,setRunning]=useState(false);
const [time,setTime]=useState(0);
const [speed,setSpeed]=useState(1);
const [flags,setFlags]=useState({campo:true,força:true,velocidade:false,trajetória:true,potencial:false});
const [status,setStatus]=useState('');
const canvas=useRef<HTMLCanvasElement>(null),draggedIndex=useRef(-1);
function resetExperiment(n=name){setExperiment(n);
setParticles(presets[n]());
setSelectedIndex(0);
setRunning(false);
setTime(0);
setStatus('')}

function editParticle(patch:Partial<Particle>){setParticles(old=>old.map((p,i)=>i===selectedIndex?{...p,...patch}:p))}
// Ciclo de atualização do movimento.
useEffect(()=>{if(!running)return;
let id=0,last=performance.now();
function frame(now:number){const dt=Math.min(.04,(now-last)/1000)*speed;
last=now;
setParticles(old=>{let next=old;
const n=Math.max(1,Math.ceil(dt/.002));for(let i=0;i<n;i++){const candidate=step(next,dt/n);
if(candidate.some((p,j)=>p.x<.18||p.x>6.22||p.y<.18||p.y>4.52||candidate.some((q,l)=>l!==j&&Math.hypot(p.x-q.x,p.y-q.y)<.36))){setRunning(false);
setStatus('Limite de proximidade ou área atingido');break}next=candidate}return next.map(p=>({...p,trail:[...p.trail.slice(-199),[p.x,p.y]]}))});
setTime(t=>t+dt);
id=requestAnimationFrame(frame)}id=requestAnimationFrame(frame);return()=>cancelAnimationFrame(id)},[running,speed]);
// Renderização do cenário no Canvas.
useEffect(()=>{const ctx=canvas.current?.getContext('2d');
if(!ctx)return;
ctx.fillStyle='#080f1c';
ctx.fillRect(0,0,CANVAS_WIDTH,CANVAS_HEIGHT);
function arrow(x:number,y:number,dx:number,dy:number,len:number,color:string){if(Math.hypot(dx,dy)<1e-12)return;
ctx!.save();
ctx!.translate(x,y);
ctx!.rotate(Math.atan2(dy,dx));
ctx!.strokeStyle=color;
ctx!.beginPath();
ctx!.moveTo(0,0);
ctx!.lineTo(len,0);
ctx!.lineTo(len-5,-3);
ctx!.moveTo(len,0);
ctx!.lineTo(len-5,3);
ctx!.stroke();
ctx!.restore()}
if(flags.potencial)for(let x=0;x<CANVAS_WIDTH;x+=10)for(let y=0;y<CANVAS_HEIGHT;y+=10){const v=field(particles,x/100,y/100).v,a=Math.min(.7,Math.log1p(Math.abs(v)/1000)/7);
ctx.fillStyle=v>0?'rgba(239,68,68,'+a+')':'rgba(59,130,246,'+a+')';
ctx.fillRect(x,y,10,10)}
ctx.strokeStyle='#26364a';
ctx.beginPath();for(let x=0;x<CANVAS_WIDTH;x+=25){ctx.moveTo(x,0);
ctx.lineTo(x,CANVAS_HEIGHT)}for(let y=0;y<CANVAS_HEIGHT;y+=25){ctx.moveTo(0,y);
ctx.lineTo(CANVAS_WIDTH,y)}ctx.stroke();
if(flags.campo)for(let x=15;x<CANVAS_WIDTH;x+=28)for(let y=15;y<CANVAS_HEIGHT;y+=28){if(particles.some(p=>Math.hypot(p.x-x/100,p.y-y/100)<.25))continue;
const f=field(particles,x/100,y/100);arrow(x,y,f.ex,f.ey,14,'#507b99')}
particles.forEach((p,i)=>{const x=p.x*100,y=p.y*100,color=p.q>0?'#ef4444':p.q<0?'#3b82f6':'#64748b';
if(flags.trajetória){ctx.strokeStyle=color;
ctx.beginPath();p.trail.forEach(([a,b],j)=>j?ctx.lineTo(a*100,b*100):ctx.moveTo(a*100,b*100));
ctx.stroke()}ctx.fillStyle=color;
ctx.beginPath();
ctx.arc(x,y,17,0,Math.PI*2);
ctx.fill();
if(i===selectedIndex){ctx.strokeStyle='white';
ctx.stroke()}ctx.fillStyle='white';
ctx.textAlign='center';
ctx.font='bold 20px sans-serif';
ctx.fillText(p.q>0?'+':p.q<0?'−':'0',x,y+7);
ctx.font='12px sans-serif';
ctx.fillText('Q'+(i+1)+' · '+(p.q*1e6).toFixed(1)+' μC',x,y+33);
const f=force(particles,i);
if(flags.força)arrow(x,y,f.x,f.y,Math.min(90,24+10*Math.log1p(Math.hypot(f.x,f.y)*1000)),'#fbbf24');
if(flags.velocidade)arrow(x,y,p.vx,p.vy,Math.min(90,20+25*Math.hypot(p.vx,p.vy)),'#c4b5fd')})},[particles,flags,selectedIndex]);
// Converte coordenadas do ponteiro em metros.
function pointerPosition(e:React.PointerEvent<HTMLCanvasElement>){const b=e.currentTarget.getBoundingClientRect();
return {x:(e.clientX-b.left)/b.width*6.4,y:(e.clientY-b.top)/b.height*4.7}}
const p=particles[selectedIndex],f=p?force(particles,selectedIndex):{x:0,y:0},forceMagnitude=Math.hypot(f.x,f.y),energies=energy(particles);
function addParticle(q:number){const spots=[[1,1],[5.4,1],[1,3.7],[5.4,3.7],[3.2,2.35],[3.2,.8],[3.2,3.9],[1,2.35]];
const s=spots.find(([x,y])=>particles.every(p=>Math.hypot(x-p.x,y-p.y)>.45));
if(!s||particles.length>=8)return;
setSelectedIndex(particles.length);
setParticles([...particles,particle(s[0],s[1],q)])}
return <>
<header>
<h1>ElectroLab <small>2.0</small>
</h1>
<p>Laboratório virtual de eletrostática</p>
</header>
<div className="layout">
<aside>
<h3>Experimento</h3>
<select value={name} onChange={e=>resetExperiment(e.target.value)}>{Object.keys(presets).map(n=>
<option key={n}>{n}</option>)}</select>
<div className="buttons">
<button onClick={()=>{setStatus('');
setRunning(!running)}} disabled={!particles.length}>{running?'Pausar':'Iniciar'}</button>
<button onClick={()=>resetExperiment()}>Reiniciar</button>
</div>
<div className="buttons">
<button disabled={running} onClick={()=>addParticle(3e-6)}>+ Carga</button>
<button disabled={running} onClick={()=>addParticle(-3e-6)}>− Carga</button>
</div>{p&&<>
<h3>Partícula Q{selectedIndex+1}</h3>
<label>Carga: {(p.q*1e6).toFixed(1)} μC<input type="range" min="-10" max="10" step=".5" disabled={running} value={p.q*1e6} onChange={e=>editParticle({q:+e.target.value*1e-6})}/>
</label>
<label>Massa: {(p.m*1000).toFixed(0)} g<input type="range" min="1" max="50" disabled={running} value={p.m*1000} onChange={e=>editParticle({m:+e.target.value/1000})}/>
</label>
<label>
<input type="checkbox" disabled={running} checked={p.fixed} onChange={e=>editParticle({fixed:e.target.checked,vx:0,vy:0})}/> Fixar</label>
<button disabled={running} onClick={()=>{setParticles(particles.filter((_,i)=>i!==selectedIndex));
setSelectedIndex(0)}}>Remover</button></>}<h3>Visualização</h3>{Object.entries(flags).map(([key,val])=>
<label key={key}>
<input type="checkbox" checked={val} onChange={e=>setFlags({...flags,[key]:e.target.checked})}/> {key}</label>)}<label>Velocidade temporal: {speed}×<input type="range" min=".25" max="2" step=".25" value={speed} onChange={e=>setSpeed(+e.target.value)}/>
</label>
</aside>
<main>
<p>{status||(running?'Em movimento':'Pausado')}</p>
<canvas ref={canvas} width={CANVAS_WIDTH} height={CANVAS_HEIGHT} onPointerDown={e=>{const v=pointerPosition(e),i=particles.findIndex(p=>Math.hypot(p.x-v.x,p.y-v.y)<.25);
if(i>=0){setSelectedIndex(i);
if(!running){draggedIndex.current=i;e.currentTarget.setPointerCapture(e.pointerId)}}}} onPointerMove={e=>{if(running||draggedIndex.current<0)return;
const v=pointerPosition(e),i=draggedIndex.current,x=Math.max(.2,Math.min(6.2,v.x)),y=Math.max(.2,Math.min(4.5,v.y));
if(particles.some((p,j)=>j!==i&&Math.hypot(p.x-x,p.y-y)<.36))return;
setParticles(old=>old.map((p,j)=>j===i?{...p,x,y,vx:0,vy:0,trail:[]}:p))}} onPointerUp={()=>draggedIndex.current=-1} onPointerCancel={()=>draggedIndex.current=-1}/>
<p>Arraste as cargas com a simulação pausada. Escala: 100 px/m.</p>
<div className="stats">{[['Tempo',time.toFixed(2)+' s'],['Força',formatScientific(forceMagnitude)+' N'],['Velocidade',formatScientific(p?Math.hypot(p.vx,p.vy):0)+' m/s'],['Aceleração',formatScientific(p&&!p.fixed?forceMagnitude/p.m:0)+' m/s²'],['Energia cinética',formatScientific(energies.kinetic)+' J'],['Energia potencial',formatScientific(energies.u)+' J']].map(([l,v])=>
<div key={l}>{l}<strong>{v}</strong>
</div>)}</div>
</main>
</div>
<section>
<h2>Resolução matemática</h2>{p&&<>
<p>Q{selectedIndex+1}: q = {formatScientific(p.q)} C; m = {p.m} kg</p>{particles.map((b,j)=>{if(j===selectedIndex)return null;
const d=Math.hypot(p.x-b.x,p.y-b.y);
return <article key={j}>
<h3>Interação com Q{j+1}</h3>
<p>Distância: r = √(({(p.x-b.x).toFixed(3)})² + ({(p.y-b.y).toFixed(3)})²) = {d.toFixed(3)} m</p>
<p>F = k |q₁q₂| / r²</p>
<p>F = (8,99 × 10⁹) × |{formatScientific(p.q)} × {formatScientific(b.q)}| / {d.toFixed(3)}²</p>
<strong>F = {formatScientific(k*Math.abs(p.q*b.q)/Math.max(.04,d)**2)} N</strong>
<p>{p.q*b.q<0?'Atração':p.q*b.q>0?'Repulsão':'Interação nula'}</p>
</article>})}<article>
<h3>Segunda Lei de Newton</h3>{p.fixed?<p>Partícula fixa: aceleração nula.</p>:<p>a = setFlags/m = {formatScientific(forceMagnitude)} / {p.m} = {formatScientific(forceMagnitude/p.m)} m/s²</p>}</article></>}</section>
<footer>Modelo idealizado de cargas pontuais no vácuo.</footer></>}
createRoot(document.getElementById('root')!).render(<App/>);