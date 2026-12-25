import {
  CORE,
  ENEMIES,
  REFUND_RATE,
  SPAWN,
  START_LIVES,
  TOWERS,
  type EnemyKind,
  type TowerKind,
} from './config.ts';
import type { Level } from './levels.ts';
import { cellIndex, distanceField, nextStep } from './path.ts';

export type Enemy = {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  hp: number;
  maxHp: number;
  slowFor: number; // segundos de lentidão restantes
  slowFactor: number;
  summonIn: number;
};
export type Tower = { kind: TowerKind; x: number; y: number; cooldown: number; angle: number };
export type Shot = { x: number; y: number; targetId: number; kind: TowerKind };
export type Effect = { x: number; y: number; age: number; kind: 'hit' | 'kill' | 'breach' | 'boss' };
export const EFFECT_TIME = 0.5; // segundos
export type Phase = 'build' | 'wave' | 'won' | 'lost';

export type Game = {
  level: Level;
  phase: Phase;
  credits: number;
  lives: number;
  wave: number; // ondas já iniciadas
  obstacles: Set<number>;
  towers: Map<number, Tower>;
  enemies: Enemy[];
  shots: Shot[];
  effects: Effect[];
  time: number; // relógio das animações
  dist: number[];
  queue: { kind: EnemyKind; toughness: number; interval: number }[];
  spawnTimer: number;
  nextId: number;
  /** Tipos de inimigo que já apareceram, na ordem. */
  seen: EnemyKind[];
};

export type PlaceError = 'ocupado' | 'creditos' | 'bloqueia' | 'fim';

export function createGame(level: Level): Game {
  const obstacles = new Set(level.obstacles.map(([x, y]) => cellIndex(x, y)));
  return {
    level,
    phase: 'build',
    credits: level.credits,
    lives: START_LIVES,
    wave: 0,
    obstacles,
    towers: new Map(),
    enemies: [],
    shots: [],
    effects: [],
    time: 0,
    dist: distanceField(obstacles),
    queue: [],
    spawnTimer: 0,
    nextId: 1,
    seen: [],
  };
}

const isOver = (game: Game) => game.phase === 'won' || game.phase === 'lost';
const blockedCells = (game: Game, extra: number[] = []) =>
  new Set([...game.obstacles, ...game.towers.keys(), ...extra]);

export const refundFor = (kind: TowerKind) => Math.floor(TOWERS[kind].cost * REFUND_RATE);

/** Coloca uma torre. Retorna o motivo da recusa, ou null se deu certo. */
export function placeTower(
  game: Game,
  x: number,
  y: number,
  kind: TowerKind = 'kasa',
): PlaceError | null {
  if (isOver(game)) return 'fim';
  const key = cellIndex(x, y);
  const reserved =
    (x === SPAWN.x && y === SPAWN.y) || (x === CORE.x && y === CORE.y);
  const hasEnemy = game.enemies.some(
    (e) => (e.fromX === x && e.fromY === y) || (e.toX === x && e.toY === y),
  );
  if (reserved || hasEnemy || game.towers.has(key) || game.obstacles.has(key)) return 'ocupado';
  if (game.credits < TOWERS[kind].cost) return 'creditos';

  // O labirinto nunca pode fechar a passagem até o núcleo.
  const dist = distanceField(blockedCells(game, [key]));
  const trapped = [SPAWN, ...game.enemies.map((e) => ({ x: e.toX, y: e.toY }))].some(
    (c) => dist[cellIndex(c.x, c.y)] === Infinity,
  );
  if (trapped) return 'bloqueia';

  game.towers.set(key, { kind, x, y, cooldown: 0, angle: -Math.PI / 2 });
  game.credits -= TOWERS[kind].cost;
  game.dist = dist;
  return null;
}

export function sellTower(game: Game, key: number) {
  const tower = game.towers.get(key);
  if (isOver(game) || !tower) return;
  game.towers.delete(key);
  game.credits += refundFor(tower.kind);
  game.dist = distanceField(blockedCells(game));
}

export function startWave(game: Game) {
  if (game.phase !== 'build') return;
  game.phase = 'wave';
  game.queue = game.level.waves[game.wave].flatMap((group) =>
    Array.from({ length: group.count }, () => ({
      kind: group.kind,
      toughness: group.toughness ?? 1,
      interval: group.interval,
    })),
  );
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
  summon(game, dt);
  moveEnemies(game, dt);
  fireTowers(game, dt);
  moveShots(game, dt);

  if (game.lives <= 0) {
    game.phase = 'lost';
  } else if (game.queue.length === 0 && game.enemies.length === 0) {
    game.credits += game.level.waveBonus;
    game.shots = [];
    game.phase = game.wave >= game.level.waves.length ? 'won' : 'build';
  }
}

type Spot = Pick<Enemy, 'x' | 'y' | 'fromX' | 'fromY' | 'toX' | 'toY'>;

function addEnemy(game: Game, kind: EnemyKind, toughness: number, at: Spot) {
  const spec = ENEMIES[kind];
  const hp = Math.round(spec.hp * toughness);
  game.enemies.push({
    ...at,
    id: game.nextId++,
    kind,
    hp,
    maxHp: hp,
    slowFor: 0,
    slowFactor: 1,
    summonIn: spec.summons?.every ?? 0,
  });
  if (!game.seen.includes(kind)) game.seen.push(kind);
}

function spawn(game: Game, dt: number) {
  if (game.queue.length === 0) return;
  game.spawnTimer -= dt;
  if (game.spawnTimer > 0) return;
  const next = game.queue.shift()!;
  const first = nextStep(game.dist, SPAWN.x, SPAWN.y)!;
  addEnemy(game, next.kind, next.toughness, {
    x: SPAWN.x,
    y: SPAWN.y,
    fromX: SPAWN.x,
    fromY: SPAWN.y,
    toX: first.x,
    toY: first.y,
  });
  if (ENEMIES[next.kind].boss) game.effects.push({ x: SPAWN.x, y: SPAWN.y, age: 0, kind: 'boss' });
  game.spawnTimer += next.interval;
}

function summon(game: Game, dt: number) {
  for (const boss of [...game.enemies]) {
    const summons = ENEMIES[boss.kind].summons;
    if (!summons) continue;
    boss.summonIn -= dt;
    if (boss.summonIn > 0) continue;
    boss.summonIn += summons.every;
    addEnemy(game, summons.kind, 1, boss);
  }
}

function moveEnemies(game: Game, dt: number) {
  game.enemies = game.enemies.filter((e) => {
    const spec = ENEMIES[e.kind];
    e.slowFor = Math.max(0, e.slowFor - dt);
    let budget = spec.speed * (e.slowFor > 0 ? e.slowFactor : 1) * dt;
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
        game.lives = Math.max(0, game.lives - spec.damage);
        game.effects.push({ x: e.x, y: e.y, age: 0, kind: 'breach' });
        return false;
      }
      e.toX = next.x;
      e.toY = next.y;
    }
    return true;
  });
}

/** Quanto falta (em células) para o inimigo chegar ao núcleo. */
const remaining = (game: Game, e: Enemy) =>
  game.dist[cellIndex(e.toX, e.toY)] + Math.hypot(e.toX - e.x, e.toY - e.y);

function fireTowers(game: Game, dt: number) {
  for (const tower of game.towers.values()) {
    const spec = TOWERS[tower.kind];
    tower.cooldown = Math.max(0, tower.cooldown - dt);
    let target: Enemy | null = null;
    let targetScore = Infinity;
    for (const e of game.enemies) {
      if (Math.hypot(e.x - tower.x, e.y - tower.y) > spec.range) continue;
      // A Teia prefere quem ainda não está preso.
      const score = remaining(game, e) + (spec.slow && e.slowFor > 0.3 ? 1000 : 0);
      if (score < targetScore) {
        target = e;
        targetScore = score;
      }
    }
    if (!target) continue;
    tower.angle = Math.atan2(target.y - tower.y, target.x - tower.x);
    if (tower.cooldown > 0) continue;
    game.shots.push({ x: tower.x, y: tower.y, targetId: target.id, kind: tower.kind });
    tower.cooldown = spec.cooldown;
  }
}

function moveShots(game: Game, dt: number) {
  game.shots = game.shots.filter((shot) => {
    const spec = TOWERS[shot.kind];
    const step = spec.shotSpeed * dt;
    const target = game.enemies.find((e) => e.id === shot.targetId);
    if (!target) return false;
    const left = Math.hypot(target.x - shot.x, target.y - shot.y);
    if (left > step) {
      shot.x += ((target.x - shot.x) / left) * step;
      shot.y += ((target.y - shot.y) / left) * step;
      return true;
    }
    const enemy = ENEMIES[target.kind];
    target.hp -= spec.damage;
    if (spec.slow) {
      // Chefes resistem a parte da lentidão.
      target.slowFactor = enemy.boss ? 0.75 : spec.slow.factor;
      target.slowFor = spec.slow.seconds;
    }
    if (target.hp <= 0) {
      game.credits += enemy.reward;
      game.effects.push({ x: target.x, y: target.y, age: 0, kind: 'kill' });
      game.enemies = game.enemies.filter((e) => e !== target);
    } else {
      game.effects.push({ x: target.x, y: target.y, age: 0.3, kind: 'hit' });
    }
    return false;
  });
}
