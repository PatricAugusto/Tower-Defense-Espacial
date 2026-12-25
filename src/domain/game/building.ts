import { CORE } from './board.ts';
import { cellIndex, distanceField } from './path.ts';
import { isOver, type Game } from './state.ts';
import { REFUND_RATE, type TowerKind, type TowerSpec } from './towers.ts';

export type PlaceError = 'ocupado' | 'creditos' | 'bloqueia' | 'fim';

const blockedCells = (game: Game, extra: number[] = []) =>
  new Set([...game.obstacles, ...game.towers.keys(), ...extra]);

export const refundFor = (spec: TowerSpec) => Math.floor(spec.cost * REFUND_RATE);

/** Coloca uma torre. Retorna o motivo da recusa, ou null se deu certo. */
export function placeTower(
  game: Game,
  x: number,
  y: number,
  kind: TowerKind = 'kasa',
): PlaceError | null {
  if (isOver(game)) return 'fim';
  const key = cellIndex(x, y);
  const { cost } = game.loadout.towers[kind];
  const reserved = game.spawns.some((s) => s.x === x && s.y === y) || (x === CORE.x && y === CORE.y);
  const hasEnemy = game.enemies.some(
    (e) => (e.fromX === x && e.fromY === y) || (e.toX === x && e.toY === y),
  );
  if (reserved || hasEnemy || game.towers.has(key) || game.obstacles.has(key)) return 'ocupado';
  if (game.credits < cost) return 'creditos';

  // O labirinto nunca pode fechar a passagem até o núcleo.
  const dist = distanceField(blockedCells(game, [key]));
  const trapped = [...game.spawns, ...game.enemies.map((e) => ({ x: e.toX, y: e.toY }))].some(
    (c) => dist[cellIndex(c.x, c.y)] === Infinity,
  );
  if (trapped) return 'bloqueia';

  game.towers.set(key, { kind, x, y, cooldown: 0, angle: -Math.PI / 2, jammedFor: 0 });
  game.credits -= cost;
  game.dist = dist;
  return null;
}

export function sellTower(game: Game, key: number) {
  const tower = game.towers.get(key);
  if (isOver(game) || !tower) return;
  game.towers.delete(key);
  game.credits += refundFor(game.loadout.towers[tower.kind]);
  game.dist = distanceField(blockedCells(game));
}
