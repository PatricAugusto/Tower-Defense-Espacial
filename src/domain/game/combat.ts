import { ENEMIES } from './enemies.ts';
import { cellIndex } from './path.ts';
import type { Enemy, Game } from './state.ts';
import type { TowerSpec } from './towers.ts';

/** Quanto falta (em células) para o inimigo chegar ao núcleo. */
const remaining = (game: Game, e: Enemy) =>
  game.dist[cellIndex(e.toX, e.toY)] + Math.hypot(e.toX - e.x, e.toY - e.y);

/** Aplica um golpe: blindagem, lentidão, morte e recompensa. */
function strike(game: Game, target: Enemy, spec: TowerSpec) {
  const enemy = ENEMIES[target.kind];
  const armor = spec.pulse ? 0 : (enemy.armor ?? 0);
  target.hp -= Math.max(1, spec.damage - armor);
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
}

export function fireTowers(game: Game, dt: number) {
  for (const tower of game.towers.values()) {
    const spec = game.loadout.towers[tower.kind];
    tower.cooldown = Math.max(0, tower.cooldown - dt);
    tower.jammedFor = Math.max(0, tower.jammedFor - dt);
    if (tower.jammedFor > 0) continue;
    if (spec.pulse) {
      const near = game.enemies.filter((e) => Math.hypot(e.x - tower.x, e.y - tower.y) <= spec.range);
      if (tower.cooldown > 0 || near.length === 0) continue;
      for (const e of near) strike(game, e, spec);
      game.effects.push({ x: tower.x, y: tower.y, age: 0, kind: 'toll', radius: spec.range });
      tower.cooldown = spec.cooldown;
      continue;
    }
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

export function moveShots(game: Game, dt: number) {
  game.shots = game.shots.filter((shot) => {
    const spec = game.loadout.towers[shot.kind];
    const step = spec.shotSpeed * dt;
    const target = game.enemies.find((e) => e.id === shot.targetId);
    if (!target) return false;
    const left = Math.hypot(target.x - shot.x, target.y - shot.y);
    if (left > step) {
      shot.x += ((target.x - shot.x) / left) * step;
      shot.y += ((target.y - shot.y) / left) * step;
      return true;
    }
    strike(game, target, spec);
    return false;
  });
}
