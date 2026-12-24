import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COLS, START_CREDITS, TOWER, WAVE_COUNT } from '../src/game/config.ts';
import { createGame, placeTower, sellTower, startWave, update, type Game } from '../src/game/engine.ts';
import { cellIndex } from '../src/game/path.ts';

/** Muros alternados que formam um zigue-zague, na ordem em que o jogador compraria. */
const MAZE: [number, number][] = [
  [3, 2], [4, 2], [5, 2], [2, 2], [6, 2], [1, 2],
  [7, 2], [0, 2], [5, 4], [4, 4], [3, 4], [6, 4], [2, 4], [7, 4], [1, 4], [8, 4],
  [3, 6], [4, 6], [5, 6], [2, 6], [6, 6], [1, 6], [7, 6], [0, 6],
];

function playWave(game: Game) {
  startWave(game);
  for (let i = 0; i < 60 * 300 && game.phase === 'wave'; i++) update(game, 1 / 60);
}

function play(build: boolean) {
  const game = createGame();
  const plan = [...MAZE];
  const log: string[] = [];
  while (game.phase === 'build') {
    while (build && plan.length && game.credits >= TOWER.cost) {
      const [x, y] = plan.shift()!;
      assert.equal(placeTower(game, x, y), null);
    }
    playWave(game);
    log.push(`onda ${game.wave}: vidas ${game.lives}, créditos ${game.credits}, torres ${game.towers.size}`);
  }
  return { game, log };
}

test('não deixa fechar o caminho até o núcleo', () => {
  const game = createGame();
  game.credits = 1000;
  for (let x = 0; x < COLS - 1; x++) assert.equal(placeTower(game, x, 5), null);
  assert.equal(placeTower(game, COLS - 1, 5), 'bloqueia');
  assert.equal(game.towers.size, COLS - 1);
});

test('cobra ao construir e devolve parte ao vender', () => {
  const game = createGame();
  assert.equal(placeTower(game, 0, 0), null);
  assert.equal(placeTower(game, 0, 0), 'ocupado');
  sellTower(game, cellIndex(0, 0));
  assert.equal(game.credits, START_CREDITS - TOWER.cost + TOWER.refund);
});

test('sem torres o jogador perde', (t) => {
  const { game, log } = play(false);
  log.forEach((line) => t.diagnostic(line));
  assert.equal(game.phase, 'lost');
});

test('um labirinto simples vence todas as ondas', (t) => {
  const { game, log } = play(true);
  log.forEach((line) => t.diagnostic(line));
  assert.equal(game.phase, 'won');
  assert.equal(game.wave, WAVE_COUNT);
});
