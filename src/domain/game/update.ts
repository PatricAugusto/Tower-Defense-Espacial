import { fireTowers, moveShots } from './combat.ts';
import { moveEnemies } from './movement.ts';
import { EFFECT_TIME, type Game } from './state.ts';
import { jam, spawn, summon } from './waves.ts';

/** Avança a partida em um passo de tempo. */
export function update(game: Game, dt: number) {
  // Animações seguem correndo entre as ondas.
  game.time += dt;
  for (const effect of game.effects) effect.age += dt;
  game.effects = game.effects.filter((effect) => effect.age < EFFECT_TIME);

  if (game.phase !== 'wave') return;
  spawn(game, dt);
  summon(game, dt);
  jam(game, dt);
  moveEnemies(game, dt);
  fireTowers(game, dt);
  moveShots(game, dt);

  if (game.lives <= 0) {
    game.phase = 'lost';
  } else if (game.queue.length === 0 && game.enemies.length === 0) {
    game.credits += game.level.waveBonus;
    game.shots = [];
    for (const tower of game.towers.values()) tower.jammedFor = 0;
    game.phase = game.wave >= game.level.waves.length ? 'won' : 'build';
  }
}
