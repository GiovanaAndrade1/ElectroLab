import { k, type Particle } from './physics';

const formatScientific = (value: number) => value.toExponential(3);

type Props = {
  particles: Particle[];
  selectedIndex: number;
  forceMagnitude: number;
};

export function MathPanel({ particles, selectedIndex, forceMagnitude }: Props) {
  const p = particles[selectedIndex];
  return (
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
    <h3>Segunda Lei de Newton</h3>{p.fixed?<p>Partícula fixa: aceleração nula.</p>:<p>a = F/m = {formatScientific(forceMagnitude)} / {p.m} = {formatScientific(forceMagnitude/p.m)} m/s²</p>}</article></>}</section>
  );
}
