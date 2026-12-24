import { COLS, CORE, ROWS } from './config.ts';

export const cellIndex = (x: number, y: number) => y * COLS + x;

const STEPS = [
  [0, 1],
  [-1, 0],
  [1, 0],
  [0, -1],
] as const;

/** Distância (em passos) de cada célula até o núcleo. Infinity = sem caminho. */
export function distanceField(blocked: ReadonlySet<number>): number[] {
  const dist = new Array<number>(COLS * ROWS).fill(Infinity);
  dist[cellIndex(CORE.x, CORE.y)] = 0;
  const queue = [{ x: CORE.x, y: CORE.y }];
  for (let head = 0; head < queue.length; head++) {
    const { x, y } = queue[head];
    for (const [dx, dy] of STEPS) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
      const i = cellIndex(nx, ny);
      if (blocked.has(i) || dist[i] !== Infinity) continue;
      dist[i] = dist[cellIndex(x, y)] + 1;
      queue.push({ x: nx, y: ny });
    }
  }
  return dist;
}

/** Vizinho mais próximo do núcleo, ou null se já chegou ou não há saída. */
export function nextStep(dist: number[], x: number, y: number) {
  let best: { x: number; y: number } | null = null;
  let bestDist = dist[cellIndex(x, y)];
  for (const [dx, dy] of STEPS) {
    const nx = x + dx;
    const ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
    if (dist[cellIndex(nx, ny)] < bestDist) {
      bestDist = dist[cellIndex(nx, ny)];
      best = { x: nx, y: ny };
    }
  }
  return best;
}
