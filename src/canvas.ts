import { field, force, type Particle } from './physics';

export const CANVAS_WIDTH = 640;
export const CANVAS_HEIGHT = 470;
const SCALE = 100;

export type DisplayOptions = {
  campo: boolean;
  força: boolean;
  velocidade: boolean;
  trajetória: boolean;
  potencial: boolean;
};

// Desenha uma seta orientada pelo vetor informado.
function drawArrow(ctx: CanvasRenderingContext2D, x: number, y: number,
  dx: number, dy: number, length: number, color: string) {
  if (Math.hypot(dx, dy) < 1e-12) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(dy, dx));
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(length, 0);
  ctx.lineTo(length - 5, -3);
  ctx.moveTo(length, 0);
  ctx.lineTo(length - 5, 3);
  ctx.stroke();
  ctx.restore();
}

function drawPotential(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  for (let x = 0; x < CANVAS_WIDTH; x += 10) {
    for (let y = 0; y < CANVAS_HEIGHT; y += 10) {
      const potential = field(particles, x / SCALE, y / SCALE).v;
      const opacity = Math.min(0.7, Math.log1p(Math.abs(potential) / 1000) / 7);
      ctx.fillStyle = potential > 0
        ? 'rgba(239,68,68,' + opacity + ')'
        : 'rgba(59,130,246,' + opacity + ')';
      ctx.fillRect(x, y, 10, 10);
    }
  }
}

function drawGrid(ctx: CanvasRenderingContext2D) {
  ctx.strokeStyle = '#26364a';
  ctx.beginPath();
  for (let x = 0; x < CANVAS_WIDTH; x += 25) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, CANVAS_HEIGHT);
  }
  for (let y = 0; y < CANVAS_HEIGHT; y += 25) {
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
  }
  ctx.stroke();
}

function drawField(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  for (let x = 15; x < CANVAS_WIDTH; x += 28) {
    for (let y = 15; y < CANVAS_HEIGHT; y += 28) {
      if (particles.some(p => Math.hypot(p.x - x / SCALE, p.y - y / SCALE) < 0.25)) continue;
      const vector = field(particles, x / SCALE, y / SCALE);
      drawArrow(ctx, x, y, vector.ex, vector.ey, 14, '#507b99');
    }
  }
}

// Renderiza as camadas do cenário sem modificar as partículas.
export function drawScene(ctx: CanvasRenderingContext2D, particles: Particle[],
  flags: DisplayOptions, selectedIndex: number) {
  ctx.fillStyle = '#080f1c';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (flags.potencial) drawPotential(ctx, particles);
  drawGrid(ctx);
  if (flags.campo) drawField(ctx, particles);

  particles.forEach((p, index) => {
    const x = p.x * SCALE;
    const y = p.y * SCALE;
    const color = p.q > 0 ? '#ef4444' : p.q < 0 ? '#3b82f6' : '#64748b';

    if (flags.trajetória) {
      ctx.strokeStyle = color;
      ctx.beginPath();
      p.trail.forEach(([tx, ty], i) => {
        if (i === 0) ctx.moveTo(tx * SCALE, ty * SCALE);
        else ctx.lineTo(tx * SCALE, ty * SCALE);
      });
      ctx.stroke();
    }

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.fill();
    if (index === selectedIndex) {
      ctx.strokeStyle = 'white';
      ctx.stroke();
    }

    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(p.q > 0 ? '+' : p.q < 0 ? '−' : '0', x, y + 7);
    ctx.font = '12px sans-serif';
    ctx.fillText('Q' + (index + 1) + ' · ' + (p.q * 1e6).toFixed(1) + ' μC', x, y + 33);

    const vector = force(particles, index);
    if (flags.força) {
      const length = Math.min(90, 24 + 10 * Math.log1p(Math.hypot(vector.x, vector.y) * 1000));
      drawArrow(ctx, x, y, vector.x, vector.y, length, '#fbbf24');
    }
    if (flags.velocidade) {
      const length = Math.min(90, 20 + 25 * Math.hypot(p.vx, p.vy));
      drawArrow(ctx, x, y, p.vx, p.vy, length, '#c4b5fd');
    }
  });
}
