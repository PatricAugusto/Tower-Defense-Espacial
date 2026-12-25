import type { SkCanvas } from '@shopify/react-native-skia';
import { EFFECT_TIME, type Game } from '../../../../domain/game/state.ts';
import { fade, fill, line, polygon } from '../../../skia/kit.ts';
import { COLORS as C } from '../../../theme.ts';
import { centerOf } from './layout.ts';

export function drawShots(canvas: SkCanvas, game: Game, cell: number) {
  for (const shot of game.shots) {
    const target = game.enemies.find((e) => e.id === shot.targetId);
    if (!target) continue;
    const a = Math.atan2(target.y - shot.y, target.x - shot.x);
    const x = centerOf(shot.x, cell);
    const y = centerOf(shot.y, cell);
    const tailX = x - Math.cos(a) * cell * 0.4;
    const tailY = y - Math.sin(a) * cell * 0.4;
    if (shot.kind === 'teia') {
      canvas.drawLine(tailX, tailY, x, y, line(C.bandage, cell * 0.04, 0.6));
      for (const [dx, dy] of polygon(6, cell * 0.12, game.time * 8)) {
        canvas.drawLine(x, y, x + dx, y + dy, line(C.bandage, 2));
      }
      continue;
    }
    canvas.drawLine(tailX, tailY, x, y, line(C.visor, cell * 0.17, 0.3));
    canvas.drawLine(tailX, tailY, x, y, line(C.visor, cell * 0.07));
    canvas.drawCircle(x, y, cell * 0.05, fill(C.moon));
  }
}

export function drawEffects(canvas: SkCanvas, game: Game, cell: number) {
  for (const effect of game.effects) {
    const k = effect.age / EFFECT_TIME;
    const x = centerOf(effect.x, cell);
    const y = centerOf(effect.y, cell);
    if (effect.kind === 'hit') {
      for (const [dx, dy] of polygon(4, cell * 0.3, effect.x * 7 + game.time)) {
        canvas.drawLine(x + dx * 0.4, y + dy * 0.4, x + dx, y + dy, line(C.moon, 2.5, fade(1 - k)));
      }
      continue;
    }
    if (effect.kind === 'toll' || effect.kind === 'jam') {
      // ondas concêntricas do tamanho do alcance
      const color = effect.kind === 'toll' ? C.moon : C.neon;
      const reach = (effect.radius ?? 1) * cell;
      for (const lag of [0, 0.25, 0.5]) {
        const wave = k - lag;
        if (wave > 0) canvas.drawCircle(x, y, reach * Math.min(1, wave * 1.6), line(color, 3, fade(1 - k)));
      }
      continue;
    }
    const color = effect.kind === 'kill' ? C.visor : C.danger;
    const reach = effect.kind === 'kill' ? 0.5 : effect.kind === 'boss' ? 3 : 1.4;
    canvas.drawCircle(x, y, cell * (0.2 + k * reach), line(color, effect.kind === 'boss' ? 6 : 3, fade(1 - k)));
    // retalhos de bandagem voando
    polygon(6, cell * (0.15 + k * 0.7), effect.x * 3 + effect.y).forEach(([dx, dy], i) => {
      canvas.drawLine(x + dx, y + dy, x + dx * 1.25, y + dy * 1.25, line(i % 2 ? C.bandage : color, 3.5, fade(1 - k)));
    });
  }
}
