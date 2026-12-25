import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEVELS } from '../src/domain/campaign/levels.ts';
import { isUnlocked, moonsFor, recordVictory } from '../src/domain/campaign/progress.ts';
import { COLS } from '../src/domain/game/board.ts';
import { placeTower, refundFor, sellTower } from '../src/domain/game/building.ts';
import { ENEMIES } from '../src/domain/game/enemies.ts';
import type { Level } from '../src/domain/game/level.ts';
import { cellIndex } from '../src/domain/game/path.ts';
import { createGame, type Game } from '../src/domain/game/state.ts';
import { TOWERS, type TowerKind } from '../src/domain/game/towers.ts';
import { update } from '../src/domain/game/update.ts';
import { startWave } from '../src/domain/game/waves.ts';

const empty: Level = { ...LEVELS[0], obstacles: [] };

/** Muros alternados em zigue-zague, na ordem em que o jogador compraria. */
const MAZE: [number, number][] = [
  [3, 3], [4, 3], [5, 3], [2, 3], [6, 3], [1, 3], [7, 3], [0, 3],
  [5, 5], [4, 5], [3, 5], [6, 5], [2, 5], [7, 5], [1, 5], [8, 5],
  [3, 8], [4, 8], [5, 8], [2, 8], [6, 8], [1, 8], [7, 8], [0, 8],
  [5, 10], [4, 10], [3, 10], [6, 10], [2, 10], [7, 10], [1, 10], [8, 10],
];

function play(level: Level, build: boolean) {
  const game: Game = createGame(level);
  const plan = [...MAZE];
  let bought = 0;
  const log: string[] = [];
  while (game.phase === 'build') {
    while (build && plan.length) {
      // uma Teia a cada quatro torres, quando a fase permite
      // e um Sino a cada cinco
      const kind: TowerKind =
        level.towers.includes('sino') && bought % 5 === 4
          ? 'sino'
          : level.towers.includes('teia') && bought % 4 === 2
            ? 'teia'
            : 'kasa';
      if (game.credits < TOWERS[kind].cost) break;
      const [x, y] = plan.shift()!;
      if (placeTower(game, x, y, kind) === null) bought++;
    }
    startWave(game);
    for (let i = 0; i < 60 * 400 && (game.phase as string) === 'wave'; i++) update(game, 1 / 60);
    log.push(`onda ${game.wave}: vida ${game.lives}, créditos ${game.credits}, torres ${game.towers.size}`);
  }
  return { game, log };
}

test('não deixa fechar o caminho até o núcleo', () => {
  const game = createGame(empty);
  game.credits = 1000;
  for (let x = 0; x < COLS - 1; x++) assert.equal(placeTower(game, x, 5), null);
  assert.equal(placeTower(game, COLS - 1, 5), 'bloqueia');
});

test('não constrói sobre sucata', () => {
  const [x, y] = LEVELS[0].obstacles[0];
  assert.equal(placeTower(createGame(LEVELS[0]), x, y), 'ocupado');
});

test('cobra ao construir e devolve parte ao vender', () => {
  const game = createGame(empty);
  assert.equal(placeTower(game, 0, 0, 'teia'), null);
  sellTower(game, cellIndex(0, 0));
  assert.equal(game.credits, empty.credits - TOWERS.teia.cost + refundFor(TOWERS.teia));
});

test('a Teia deixa o inimigo lento', () => {
  const game = createGame(empty);
  placeTower(game, 3, 1, 'teia');
  startWave(game);
  for (let i = 0; i < 40; i++) update(game, 1 / 60);
  assert.ok(game.enemies[0].slowFor > 0);
});

test('luas e desbloqueio de fases', () => {
  assert.deepEqual([moonsFor(10), moonsFor(6), moonsFor(1), moonsFor(0)], [3, 2, 1, 0]);
  assert.ok(!isUnlocked({}, 2));
  assert.ok(isUnlocked(recordVictory({}, 1, 2), 2));
  assert.equal(recordVictory({ 1: 3 }, 1, 1)[1], 3);
});

test('a blindagem reduz o tiro, mas não o Sino', () => {
  const hpAfterFirstHit = (kind: TowerKind) => {
    const level: Level = { ...empty, towers: [kind], waves: [[{ kind: 'casulo', count: 1, interval: 1 }]] };
    const game = createGame(level);
    placeTower(game, 3, 1, kind);
    startWave(game);
    for (let i = 0; i < 300 && !(game.enemies[0] && game.enemies[0].hp < game.enemies[0].maxHp); i++) update(game, 1 / 60);
    return game.enemies[0].maxHp - game.enemies[0].hp;
  };
  assert.equal(hpAfterFirstHit('kasa'), TOWERS.kasa.damage - ENEMIES.casulo.armor!);
  assert.equal(hpAfterFirstHit('sino'), TOWERS.sino.damage);
});

test('duas entradas: os inimigos se revezam e nenhuma pode ser fechada', () => {
  const level = LEVELS[4];
  const game = createGame({ ...level, obstacles: [] });
  game.credits = 10_000;
  for (const gate of game.spawns) assert.equal(placeTower(game, gate.x, gate.y), 'ocupado');
  assert.equal(placeTower(game, 0, 0), null);
  assert.equal(placeTower(game, 2, 0), null);
  assert.equal(placeTower(game, 1, 1), 'bloqueia');
  startWave(game);
  assert.deepEqual(game.queue.slice(0, 2).map((e) => e.gate), [0, 1]);
});

test('o pulso do Reflexo cala as torres próximas', () => {
  const level: Level = { ...empty, waves: [[{ kind: 'reflexo', count: 1, interval: 1 }]] };
  const game = createGame(level);
  placeTower(game, 3, 1);
  startWave(game);
  update(game, 1 / 60);
  game.enemies[0].jamIn = 0;
  update(game, 1 / 60);
  assert.ok([...game.towers.values()][0].jammedFor > 0);
});

for (const level of LEVELS) {
  test(`fase ${level.id}: sem torres perde`, () => {
    assert.equal(play(level, false).game.phase, 'lost');
  });
  test(`fase ${level.id}: um labirinto simples vence`, (t) => {
    const { game, log } = play(level, true);
    log.forEach((line) => t.diagnostic(line));
    assert.equal(game.phase, 'won');
  });
}
