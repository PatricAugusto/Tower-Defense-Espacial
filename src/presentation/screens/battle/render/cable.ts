import type { SkCanvas } from '@shopify/react-native-skia';
import { SPAWN } from '../../../../domain/game/board.ts';
import { nextStep } from '../../../../domain/game/path.ts';
import type { Game } from '../../../../domain/game/state.ts';
import { fill, line, path, type Points } from '../../../skia/kit.ts';
import { COLORS as C } from '../../../theme.ts';
import { centerOf } from './layout.ts';

/** A rota vira um cabo vermelho, com pulsos correndo rumo ao núcleo. */
export function drawCable(canvas: SkCanvas, game: Game, cell: number) {
  const points: Points = [[centerOf(SPAWN.x, cell), centerOf(SPAWN.y, cell)]];
  let at: { x: number; y: number } = SPAWN;
  for (let next = nextStep(game.dist, at.x, at.y); next; next = nextStep(game.dist, at.x, at.y)) {
    points.push([centerOf(next.x, cell), centerOf(next.y, cell)]);
    at = next;
  }
  const cable = path(points, false);
  canvas.drawPath(cable, line(C.ink, cell * 0.22, 0.8));
  canvas.drawPath(cable, line(C.cableDark, cell * 0.14));
  canvas.drawPath(cable, line(C.cable, cell * 0.06));

  for (let i = (game.time * 2.5) % 3; i < points.length - 1; i += 3) {
    const n = Math.floor(i);
    const [ax, ay] = points[n];
    const [bx, by] = points[n + 1];
    const x = ax + (bx - ax) * (i - n);
    const y = ay + (by - ay) * (i - n);
    canvas.drawCircle(x, y, cell * 0.11, fill(C.moon, 0.25));
    canvas.drawCircle(x, y, cell * 0.05, fill(C.moon));
  }
}
