import { ENEMIES, type EnemyKind } from './enemies.ts';
import { nextStep } from './path.ts';
import type { Enemy, Game } from './state.ts';

export function startWave(game: Game) {
  if (game.phase !== 'build') return;
  game.phase = 'wave';
  game.queue = game.level.waves[game.wave]
    .flatMap((group) =>
      Array.from({ length: group.count }, () => ({
        kind: group.kind,
        toughness: group.toughness ?? 1,
        interval: group.interval,
      })),
    )
    // Com duas entradas, os inimigos se revezam entre elas.
    .map((enemy, i) => ({ ...enemy, gate: i % game.spawns.length }));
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
    jamIn: spec.jams?.every ?? 0,
  });
  if (!game.seen.includes(kind)) game.seen.push(kind);
}

/** Solta o próximo inimigo da fila quando chega a hora. */
export function spawn(game: Game, dt: number) {
  if (game.queue.length === 0) return;
  game.spawnTimer -= dt;
  if (game.spawnTimer > 0) return;
  const next = game.queue.shift()!;
  const gate = game.spawns[next.gate];
  const first = nextStep(game.dist, gate.x, gate.y)!;
  addEnemy(game, next.kind, next.toughness, {
    x: gate.x,
    y: gate.y,
    fromX: gate.x,
    fromY: gate.y,
    toX: first.x,
    toY: first.y,
  });
  if (ENEMIES[next.kind].boss) game.effects.push({ x: gate.x, y: gate.y, age: 0, kind: 'boss' });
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

/** Pulso dos chefes que cala as torres ao redor. */
export function jam(game: Game, dt: number) {
  for (const boss of game.enemies) {
    const jams = ENEMIES[boss.kind].jams;
    if (!jams) continue;
    boss.jamIn -= dt;
    if (boss.jamIn > 0) continue;
    boss.jamIn += jams.every;
    for (const tower of game.towers.values()) {
      if (Math.hypot(tower.x - boss.x, tower.y - boss.y) <= jams.range) tower.jammedFor = jams.seconds;
    }
    game.effects.push({ x: boss.x, y: boss.y, age: 0, kind: 'jam', radius: jams.range });
  }
}
