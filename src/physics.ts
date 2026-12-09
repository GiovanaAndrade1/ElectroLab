// Grandezas físicas em unidades do Sistema Internacional.
export type Particle = {
  x: number;
  y: number;
  q: number; // Carga (C)
  m: number; // Massa (kg)
  vx: number;
  vy: number;
  fixed: boolean;
  trail: number[][];
};

export const k = 8.99e9;
const MIN_DISTANCE = 0.04;

export function particle(x: number, y: number, q: number, fixed = false): Particle {
  return { x, y, q, m: 0.01, vx: 0, vy: 0, fixed, trail: [] };
}

// Campo elétrico e potencial em um ponto do plano.
export function field(particles: Particle[], x: number, y: number, skip = -1) {
  let ex = 0;
  let ey = 0;
  let v = 0;

  particles.forEach((source, index) => {
    if (index === skip) return;

    const dx = x - source.x;
    const dy = y - source.y;
    const distance = Math.max(MIN_DISTANCE, Math.hypot(dx, dy));

    ex += k * source.q * dx / distance ** 3;
    ey += k * source.q * dy / distance ** 3;
    v += k * source.q / distance;
  });

  return { ex, ey, v };
}

// Força elétrica: F = qE.
export function force(particles: Particle[], index: number) {
  const target = particles[index];
  const electricField = field(particles, target.x, target.y, index);

  return {
    x: target.q * electricField.ex,
    y: target.q * electricField.ey,
  };
}

// Atualiza o movimento usando a aceleração F/m.
export function step(particles: Particle[], dt: number) {
  const forces = particles.map((_, index) => force(particles, index));

  return particles.map((current, index) => {
    if (current.fixed) return current;

    const vx = current.vx + forces[index].x / current.m * dt;
    const vy = current.vy + forces[index].y / current.m * dt;

    return {
      ...current,
      vx,
      vy,
      x: current.x + vx * dt,
      y: current.y + vy * dt,
    };
  });
}

export function energy(particles: Particle[]) {
  let potential = 0;

  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const first = particles[i];
      const second = particles[j];
      const distance = Math.max(MIN_DISTANCE, Math.hypot(first.x - second.x, first.y - second.y));
      potential += k * first.q * second.q / distance;
    }
  }

  const kinetic = particles.reduce(
    (total, current) => total + current.m * (current.vx ** 2 + current.vy ** 2) / 2,
    0,
  );

  return { u: potential, kinetic };
}

// Configurações iniciais dos experimentos.
export const presets: Record<string, () => Particle[]> = {
  Dipolo: () => [
    particle(2.2, 2.35, 3e-6),
    particle(4.2, 2.35, -3e-6),
  ],
  Repulsão: () => [
    particle(2.2, 2.35, 3e-6),
    particle(4.2, 2.35, 3e-6),
  ],
  "Três cargas": () => [
    particle(1.7, 3.1, 3e-6),
    particle(4.7, 3.1, -3e-6),
    particle(3.2, 1.2, 2e-6),
  ],
  Quadrupolo: () => [
    particle(2.2, 1.4, 3e-6),
    particle(4.2, 1.4, -3e-6),
    particle(2.2, 3.3, -3e-6),
    particle(4.2, 3.3, 3e-6),
  ],
  "Carga de prova": () => [
    particle(2.2, 2.35, 5e-6, true),
    particle(4.2, 2.35, 1e-6),
  ],
};
