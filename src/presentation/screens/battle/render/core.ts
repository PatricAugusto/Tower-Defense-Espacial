import { Skia, type SkCanvas } from '@shopify/react-native-skia';
import { CORE, START_LIVES } from '../../../../domain/game/board.ts';
import type { Game } from '../../../../domain/game/state.ts';
import { fill, line } from '../../../skia/kit.ts';
import { ronin } from '../../../skia/sprites.ts';
import { COLORS as C } from '../../../theme.ts';
import { centerOf, stamp } from './layout.ts';

/** O ronin e o anel de vida dele. */
export function drawCore(canvas: SkCanvas, game: Game, cell: number) {
  const x = centerOf(CORE.x, cell);
  const y = (CORE.y + 0.36) * cell; // um pouco acima, para não cortar na borda
  const hit = game.effects.some((e) => e.kind === 'breach');
  const health = game.lives / START_LIVES;
  const ring = Skia.XYWHRect(x - cell * 0.6, y - cell * 0.6, cell * 1.2, cell * 1.2);

  canvas.drawCircle(x, y, cell * (0.64 + Math.sin(game.time * 2) * 0.04), fill(hit ? C.danger : C.visor, hit ? 0.45 : 0.15));
  canvas.drawCircle(x, y, cell * 0.6, line(C.ink, 6));
  canvas.drawArc(ring, -90, 360 * health, false, line(health > 0.4 ? C.visor : C.danger, 3.5));
  // O ronin fica um pouco acima para o chapéu aparecer inteiro.
  stamp(canvas, ronin, x + (hit ? Math.sin(game.time * 60) * 3 : 0), y - cell * 0.08, (cell / 100) * 1.1);
}
