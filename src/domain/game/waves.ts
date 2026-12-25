import { SPAWN } from './board.ts';
import { ENEMIES, type EnemyKind } from './enemies.ts';
import { nextStep } from './path.ts';
import type { Enemy, Game } from './state.ts';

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

/** Solta o próximo inimigo da fila quando chega a hora. */
export function spawn(game: Game, dt: number) {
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

/** Reforços chamados pelos chefes. */
export function summon(game: Game, dt: number) {
  for (const boss of [...game.enemies]) {
    const summons = ENEMIES[boss.kind].summons;
    if (!summons) continue;
    boss.summonIn -= dt;
    if (boss.summonIn > 0) continue;
    boss.summonIn += summons.every;
    addEnemy(game, summons.kind, 1, boss);
  }
}
