import { ENEMIES } from './enemies.ts';
import { nextStep } from './path.ts';
import type { Game } from './state.ts';

/** Anda pelo caminho; quem chega ao núcleo fere o ronin e sai do jogo. */
export function moveEnemies(game: Game, dt: number) {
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
