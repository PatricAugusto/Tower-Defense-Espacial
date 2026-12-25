import type { SkCanvas, SkPicture } from '@shopify/react-native-skia';
import { SPAWN } from '../../../../domain/game/board.ts';
import { EFFECT_TIME, type Game } from '../../../../domain/game/state.ts';
import { gate, lume, scrap } from '../../../skia/sprites.ts';
import { drawAtmosphere } from './atmosphere.ts';
import { makeBackground } from './background.ts';
import { drawCable } from './cable.ts';
import { drawCore } from './core.ts';
import { drawEffects, drawShots } from './effects.ts';
import { drawEnemies } from './enemies.ts';
import { centerOf, stamp } from './layout.ts';
import { drawRange, drawTowers } from './towers.ts';

let background: { cell: number; picture: SkPicture } | null = null;

/** Tremor de tela quando o ronin é atingido ou um chefe entra. */
function shake(canvas: SkCanvas, game: Game, cell: number) {
  const quake = game.effects.find((e) => e.kind === 'breach' || e.kind === 'boss');
  if (!quake) return;
  const force = (1 - quake.age / EFFECT_TIME) * cell * (quake.kind === 'boss' ? 0.16 : 0.08);
  canvas.translate(Math.sin(game.time * 71) * force, Math.cos(game.time * 57) * force);
}

/** Um quadro da partida. A ordem das chamadas é a ordem das camadas. */
export function drawBattle(canvas: SkCanvas, game: Game, cell: number, selected: number | null) {
  const scale = cell / 100;
  const t = game.time;
  if (background?.cell !== cell) background = { cell, picture: makeBackground(cell) };

  canvas.save();
  shake(canvas, game, cell);
  canvas.drawPicture(background.picture);

  drawCable(canvas, game, cell);
  for (const [x, y] of game.level.obstacles) stamp(canvas, scrap, centerOf(x, cell), centerOf(y, cell), scale);
  stamp(canvas, gate, centerOf(SPAWN.x, cell), centerOf(SPAWN.y, cell), scale * 0.9, t * 40);

  drawTowers(canvas, game, cell);
  drawRange(canvas, game, cell, selected);
  drawEnemies(canvas, game, cell);
  drawCore(canvas, game, cell);
  drawShots(canvas, game, cell);
  drawEffects(canvas, game, cell);

  drawAtmosphere(canvas, cell, t);
  stamp(canvas, lume, cell * (0.75 + Math.sin(t * 0.7) * 0.15), cell * (0.8 + Math.sin(t * 2.1) * 0.12), scale * 0.7);
  canvas.restore();
}
