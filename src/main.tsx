import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { particle, presets, force, step, energy, type Particle } from './physics';
import { CANVAS_WIDTH, CANVAS_HEIGHT, drawScene, type DisplayOptions } from './canvas';
import { MathPanel } from './MathPanel';
import './style.css';

const formatScientific = (value: number) => value.toExponential(3);
const INITIAL_FLAGS: DisplayOptions = {
  campo: true, força: true, velocidade: false, trajetória: true, potencial: false,
};
const SPAWN_POINTS = [[1, 1], [5.4, 1], [1, 3.7], [5.4, 3.7],
  [3.2, 2.35], [3.2, 0.8], [3.2, 3.9], [1, 2.35]];

// Interrompe o movimento antes de sobreposições ou saída da área.
function reachesLimit(particles: Particle[]) {
  return particles.some((p, index) =>
    p.x < 0.18 || p.x > 6.22 || p.y < 0.18 || p.y > 4.52 ||
    particles.some((other, j) =>
      j !== index && Math.hypot(p.x - other.x, p.y - other.y) < 0.36
    )
  );
}

function pointerPosition(event: PointerEvent<HTMLCanvasElement>) {
  const bounds = event.currentTarget.getBoundingClientRect();
  return {
    x: (event.clientX - bounds.left) / bounds.width * 6.4,
    y: (event.clientY - bounds.top) / bounds.height * 4.7,
  };
}

function App() {
  const [experiment, setExperiment] = useState('Dipolo');
  const [particles, setParticles] = useState(presets.Dipolo);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const [time, setTime] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [flags, setFlags] = useState(INITIAL_FLAGS);
  const [status, setStatus] = useState('');
  const canvas = useRef<HTMLCanvasElement>(null);
  const draggedIndex = useRef(-1);
  const currentParticles = useRef(particles);

  // Mantém o estado físico disponível para o ciclo de animação.
  useEffect(() => { currentParticles.current = particles; }, [particles]);

  function resetExperiment(name = experiment) {
    setExperiment(name);
    setParticles(presets[name]());
    setSelectedIndex(0);
    setRunning(false);
    setTime(0);
    setStatus('');
  }

  function editParticle(patch: Partial<Particle>) {
    setParticles(previous => previous.map((p, index) =>
      index === selectedIndex ? { ...p, ...patch } : p
    ));
  }

  function addParticle(charge: number) {
    const position = SPAWN_POINTS.find(([x, y]) =>
      particles.every(p => Math.hypot(x - p.x, y - p.y) > 0.45)
    );
    if (!position || particles.length >= 8) return;
    setSelectedIndex(particles.length);
    setParticles([...particles, particle(position[0], position[1], charge)]);
  }

  function removeParticle() {
    setParticles(previous => previous.filter((_, index) => index !== selectedIndex));
    setSelectedIndex(0);
  }

  // Ciclo de animação: atualiza o motor físico e registra a trajetória.
  useEffect(() => {
    if (!running) return;
    let animationId = 0;
    let lastFrame = performance.now();

    function frame(now: number) {
      const dt = Math.min(0.04, (now - lastFrame) / 1000) * speed;
      lastFrame = now;
      const substeps = Math.max(1, Math.ceil(dt / 0.002));
      let next = currentParticles.current;
      let elapsed = 0;
      let stopped = false;

      for (let i = 0; i < substeps; i++) {
        const candidate = step(next, dt / substeps);
        if (reachesLimit(candidate)) {
          stopped = true;
          break;
        }
        next = candidate;
        elapsed += dt / substeps;
      }

      next = next.map(p => ({
        ...p,
        trail: [...p.trail.slice(-199), [p.x, p.y]],
      }));
      currentParticles.current = next;
      setParticles(next);
      setTime(previous => previous + elapsed);

      if (stopped) {
        setRunning(false);
        setStatus('Limite de proximidade ou área atingido');
      } else {
        animationId = requestAnimationFrame(frame);
      }
    }

    animationId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(animationId);
  }, [running, speed]);

  useEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (context) drawScene(context, particles, flags, selectedIndex);
  }, [particles, flags, selectedIndex]);

  function handlePointerDown(event: PointerEvent<HTMLCanvasElement>) {
    const position = pointerPosition(event);
    const index = particles.findIndex(p =>
      Math.hypot(p.x - position.x, p.y - position.y) < 0.25
    );
    if (index < 0) return;
    setSelectedIndex(index);
    if (!running) {
      draggedIndex.current = index;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  }

  function handlePointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const index = draggedIndex.current;
    if (running || index < 0) return;
    const position = pointerPosition(event);
    const x = Math.max(0.2, Math.min(6.2, position.x));
    const y = Math.max(0.2, Math.min(4.5, position.y));
    if (particles.some((p, j) => j !== index && Math.hypot(p.x - x, p.y - y) < 0.36)) return;
    setParticles(previous => previous.map((p, j) =>
      j === index ? { ...p, x, y, vx: 0, vy: 0, trail: [] } : p
    ));
  }

  const selected = particles[selectedIndex];
  const electricForce = selected ? force(particles, selectedIndex) : { x: 0, y: 0 };
  const forceMagnitude = Math.hypot(electricForce.x, electricForce.y);
  const energies = energy(particles);
  const statistics = [
    ['Tempo', time.toFixed(2) + ' s'],
    ['Força', formatScientific(forceMagnitude) + ' N'],
    ['Velocidade', formatScientific(selected ? Math.hypot(selected.vx, selected.vy) : 0) + ' m/s'],
    ['Aceleração', formatScientific(selected && !selected.fixed ? forceMagnitude / selected.m : 0) + ' m/s²'],
    ['Energia cinética', formatScientific(energies.kinetic) + ' J'],
    ['Energia potencial', formatScientific(energies.u) + ' J'],
  ];

  return (
    <>
      <header>
        <h1>ElectroLab <small>2.0</small></h1>
        <p>Laboratório virtual de eletrostática</p>
      </header>
      <div className="layout">
        <aside>
          <h3>Experimento</h3>
          <select value={experiment} onChange={event => resetExperiment(event.target.value)}>
            {Object.keys(presets).map(name => <option key={name}>{name}</option>)}
          </select>
          <div className="buttons">
            <button disabled={!particles.length} onClick={() => {
              setStatus('');
              setRunning(!running);
            }}>{running ? 'Pausar' : 'Iniciar'}</button>
            <button onClick={() => resetExperiment()}>Reiniciar</button>
          </div>
          <div className="buttons">
            <button disabled={running} onClick={() => addParticle(3e-6)}>+ Carga</button>
            <button disabled={running} onClick={() => addParticle(-3e-6)}>− Carga</button>
          </div>
          {selected && (
            <>
              <h3>Partícula Q{selectedIndex + 1}</h3>
              <label>
                Carga: {(selected.q * 1e6).toFixed(1)} μC
                <input type="range" min="-10" max="10" step=".5" disabled={running}
                  value={selected.q * 1e6}
                  onChange={event => editParticle({ q: Number(event.target.value) * 1e-6 })} />
              </label>
              <label>
                Massa: {(selected.m * 1000).toFixed(0)} g
                <input type="range" min="1" max="50" disabled={running}
                  value={selected.m * 1000}
                  onChange={event => editParticle({ m: Number(event.target.value) / 1000 })} />
              </label>
              <label>
                <input type="checkbox" disabled={running} checked={selected.fixed}
                  onChange={event => editParticle({ fixed: event.target.checked, vx: 0, vy: 0 })} />
                Fixar
              </label>
              <button disabled={running} onClick={removeParticle}>Remover</button>
            </>
          )}
          <h3>Visualização</h3>
          {Object.entries(flags).map(([key, enabled]) => (
            <label key={key}>
              <input type="checkbox" checked={enabled}
                onChange={event => setFlags({ ...flags, [key]: event.target.checked })} />
              {key}
            </label>
          ))}
          <label>
            Velocidade temporal: {speed}×
            <input type="range" min=".25" max="2" step=".25" value={speed}
              onChange={event => setSpeed(Number(event.target.value))} />
          </label>
        </aside>
        <main>
          <p>{status || (running ? 'Em movimento' : 'Pausado')}</p>
          <canvas ref={canvas} width={CANVAS_WIDTH} height={CANVAS_HEIGHT}
            onPointerDown={handlePointerDown} onPointerMove={handlePointerMove}
            onPointerUp={() => { draggedIndex.current = -1; }}
            onPointerCancel={() => { draggedIndex.current = -1; }} />
          <p>Arraste as cargas com a simulação pausada. Escala: 100 px/m.</p>
          <div className="stats">
            {statistics.map(([label, value]) => (
              <div key={label}>{label}<strong>{value}</strong></div>
            ))}
          </div>
        </main>
      </div>
      <MathPanel particles={particles} selectedIndex={selectedIndex} forceMagnitude={forceMagnitude} />
      <footer>Modelo idealizado de cargas pontuais no vácuo.</footer>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
