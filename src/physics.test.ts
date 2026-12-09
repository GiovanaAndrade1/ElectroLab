import { expect, test } from 'vitest';
import { particle, force, step, energy } from './physics';

test('Coulomb e ação e reação', () => {
  const particles = [
    particle(0, 0, 3e-6),
    particle(2, 0, -3e-6),
  ];

  expect(force(particles, 0).x).toBeCloseTo(0.0202275, 8);
  expect(force(particles, 1).x).toBeCloseTo(-0.0202275, 8);
  expect(step(particles, 0.001)[0].vx).toBeGreaterThan(0);
  expect(energy(particles).u).toBeLessThan(0);
});

test('Repulsão e carga fixa', () => {
  const particles = [
    particle(0, 0, 3e-6, true),
    particle(2, 0, 3e-6),
  ];

  expect(force(particles, 1).x).toBeGreaterThan(0);
  expect(step(particles, 0.001)[0].x).toBe(0);
});
