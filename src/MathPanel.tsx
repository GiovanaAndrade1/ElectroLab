import { k, type Particle } from './physics';

const formatScientific = (value: number) => value.toExponential(3);

type Props = {
  particles: Particle[];
  selectedIndex: number;
  forceMagnitude: number;
};

export function MathPanel({ particles, selectedIndex, forceMagnitude }: Props) {
  const selected = particles[selectedIndex];

  return (
    <section>
      <h2>Resolução matemática</h2>
      {selected && (
        <>
          <p>Q{selectedIndex + 1}: q = {formatScientific(selected.q)} C; m = {selected.m} kg</p>
          {particles.map((other, index) => {
            if (index === selectedIndex) return null;
            const dx = selected.x - other.x;
            const dy = selected.y - other.y;
            const distance = Math.hypot(dx, dy);
            const product = selected.q * other.q;
            const magnitude = k * Math.abs(product) / Math.max(0.04, distance) ** 2;
            const interaction = product < 0 ? 'Atração' : product > 0 ? 'Repulsão' : 'Interação nula';

            return (
              <article key={index}>
                <h3>Interação com Q{index + 1}</h3>
                <p>Distância: r = √(({dx.toFixed(3)})² + ({dy.toFixed(3)})²) = {distance.toFixed(3)} m</p>
                <p>F = k |q₁q₂| / r²</p>
                <p>F = (8,99 × 10⁹) × |{formatScientific(selected.q)} × {formatScientific(other.q)}| / {distance.toFixed(3)}²</p>
                <strong>F = {formatScientific(magnitude)} N</strong>
                <p>{interaction}</p>
              </article>
            );
          })}
          <article>
            <h3>Segunda Lei de Newton</h3>
            {selected.fixed ? (
              <p>Partícula fixa: aceleração nula.</p>
            ) : (
              <p>a = F/m = {formatScientific(forceMagnitude)} / {selected.m} = {formatScientific(forceMagnitude / selected.m)} m/s²</p>
            )}
          </article>
        </>
      )}
    </section>
  );
}
