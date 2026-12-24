import { CORE, SPAWN, START_CREDITS, START_LIVES, TOWER, WAVE_COUNT, waveSpec } from './config.ts';
import { cellIndex, distanceField, nextStep } from './path.ts';

export type Enemy = {
  id: number;
  x: number;
  y: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  hp: number;
  maxHp: number;
  speed: number;
  reward: number;
};
export type Tower = { x: number; y: number; cooldown: number; angle: number };
export type Shot = { x: number; y: number; targetId: number };
export type Effect = { x: number; y: number; age: number; kind: 'kill' | 'breach' };
export const EFFECT_TIME = 0.5; // segundos
export type Phase = 'build' | 'wave' | 'won' | 'lost';

export type Game = {
  phase: Phase;
  credits: number;
  lives: number;
  wave: number; // ondas já iniciadas
  towers: Map<number, Tower>;
  enemies: Enemy[];
  shots: Shot[];
  dist: number[];
  effects: Effect[];
  time: number; // relógio das animações
  toSpawn: number;
  spawnTimer: number;
  nextId: number;
};

export type PlaceError = 'ocupado' | 'creditos' | 'bloqueia' | 'fim';

export function createGame(): Game {
  return {
    phase: 'build',
    credits: START_CREDITS,
    lives: START_LIVES,
    wave: 0,
    towers: new Map(),
    enemies: [],
    shots: [],
    dist: distanceField(new Set()),
    effects: [],
    time: 0,
    toSpawn: 0,
    spawnTimer: 0,
    nextId: 1,
  };
}

const isOver = (game: Game) => game.phase === 'won' || game.phase === 'lost';

/** Coloca uma torre. Retorna o motivo da recusa, ou null se deu certo. */
export function placeTower(game: Game, x: number, y: number): PlaceError | null {
  if (isOver(game)) return 'fim';
  const key = cellIndex(x, y);
  const reserved =
    (x === SPAWN.x && y === SPAWN.y) || (x === CORE.x && y === CORE.y);
  const hasEnemy = game.enemies.some(
    (e) => (e.fromX === x && e.fromY === y) || (e.toX === x && e.toY === y),
  );
  if (reserved || hasEnemy || game.towers.has(key)) return 'ocupado';
  if (game.credits < TOWER.cost) return 'creditos';

  // O labirinto nunca pode fechar a passagem até o núcleo.
  const dist = distanceField(new Set([...game.towers.keys(), key]));
  const trapped = [SPAWN, ...game.enemies.map((e) => ({ x: e.toX, y: e.toY }))].some(
    (c) => dist[cellIndex(c.x, c.y)] === Infinity,
  );
  if (trapped) return 'bloqueia';

  game.towers.set(key, { x, y, cooldown: 0, angle: -Math.PI / 2 });
  game.credits -= TOWER.cost;
  game.dist = dist;
  return null;
}

export function sellTower(game: Game, key: number) {
  if (isOver(game) || !game.towers.delete(key)) return;
  game.credits += TOWER.refund;
  game.dist = distanceField(new Set(game.towers.keys()));
}

export function startWave(game: Game) {
  if (game.phase !== 'build') return;
  game.phase = 'wave';
  game.toSpawn = waveSpec(game.wave).count;
  game.spawnTimer = 0;
  game.wave += 1;
}

export function update(game: Game, dt: number) {
  // Animações seguem correndo entre as ondas.
  game.time += dt;
  for (const effect of game.effects) effect.age += dt;
  game.effects = game.effects.filter((effect) => effect.age < EFFECT_TIME);

  if (game.phase !== 'wave') return;
  spawn(game, dt);
  moveEnemies(game, dt);
  fireTowers(game, dt);
  moveShots(game, dt);

  if (game.lives <= 0) {
    game.phase = 'lost';
  } else if (game.toSpawn === 0 && game.enemies.length === 0) {
    game.credits += waveSpec(game.wave - 1).bonus;
    game.shots = [];
    game.phase = game.wave >= WAVE_COUNT ? 'won' : 'build';
  }
}

function spawn(game: Game, dt: number) {
  if (game.toSpawn === 0) return;
  game.spawnTimer -= dt;
  if (game.spawnTimer > 0) return;
  const spec = waveSpec(game.wave - 1);
  const first = nextStep(game.dist, SPAWN.x, SPAWN.y)!;
  game.enemies.push({
    id: game.nextId++,
    x: SPAWN.x,
    y: SPAWN.y,
    fromX: SPAWN.x,
    fromY: SPAWN.y,
    toX: first.x,
    toY: first.y,
    hp: spec.hp,
    maxHp: spec.hp,
    speed: spec.speed,
    reward: spec.reward,
  });
  game.toSpawn -= 1;
  game.spawnTimer += spec.interval;
}

function moveEnemies(game: Game, dt: number) {
  game.enemies = game.enemies.filter((e) => {
    let budget = e.speed * dt;
    while (budget > 0) {
      const left = Math.hypot(e.toX - e.x, e.toY - e.y);
      if (left > budget) {
        e.x += ((e.toX - e.x) / left) * budget;
        e.y += ((e.toY - e.y) / left) * budget;
        break;
      }
      budget -= left;
      e.x = e.fromX = e.toX;
      e.y = e.fromY = e.toY;
      const next = nextStep(game.dist, e.x, e.y);
      if (!next) {
        game.lives = Math.max(0, game.lives - 1);
        game.effects.push({ x: e.x, y: e.y, age: 0, kind: 'breach' });
        return false;
      }
      e.toX = next.x;
      e.toY = next.y;
    }
    return true;
  });
}

/** Quanto falta (em células) para o vírus chegar ao núcleo. */
const remaining = (game: Game, e: Enemy) =>
  game.dist[cellIndex(e.toX, e.toY)] + Math.hypot(e.toX - e.x, e.toY - e.y);

function fireTowers(game: Game, dt: number) {
  for (const tower of game.towers.values()) {
    tower.cooldown = Math.max(0, tower.cooldown - dt);
    let target: Enemy | null = null;
    for (const e of game.enemies) {
      if (Math.hypot(e.x - tower.x, e.y - tower.y) > TOWER.range) continue;
      if (!target || remaining(game, e) < remaining(game, target)) target = e;
    }
    if (!target) continue;
    tower.angle = Math.atan2(target.y - tower.y, target.x - tower.x);
    if (tower.cooldown > 0) continue;
    game.shots.push({ x: tower.x, y: tower.y, targetId: target.id });
    tower.cooldown = TOWER.cooldown;
  }
}

function moveShots(game: Game, dt: number) {
  const step = TOWER.shotSpeed * dt;
  game.shots = game.shots.filter((shot) => {
    const target = game.enemies.find((e) => e.id === shot.targetId);
    if (!target) return false;
    const left = Math.hypot(target.x - shot.x, target.y - shot.y);
    if (left > step) {
      shot.x += ((target.x - shot.x) / left) * step;
      shot.y += ((target.y - shot.y) / left) * step;
      return true;
    }
    target.hp -= TOWER.damage;
    if (target.hp <= 0) {
      game.credits += target.reward;
      game.effects.push({ x: target.x, y: target.y, age: 0, kind: 'kill' });
      game.enemies = game.enemies.filter((e) => e !== target);
    }
    return false;
  });
}
