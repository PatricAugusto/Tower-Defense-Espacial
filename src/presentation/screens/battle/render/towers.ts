import type { SkCanvas } from '@shopify/react-native-skia';
import type { Game } from '../../../../domain/game/state.ts';
import { fill, polygon } from '../../../skia/kit.ts';
import { teiaHead, towerBase, towerBlade, towerHat } from '../../../skia/sprites.ts';
import { COLORS as C } from '../../../theme.ts';
import { centerOf, degrees, stamp } from './layout.ts';

export function drawTowers(canvas: SkCanvas, game: Game, cell: number) {
  const scale = cell / 100;
  for (const tower of game.towers.values()) {
    const x = centerOf(tower.x, cell);
    const y = centerOf(tower.y, cell);
    const cos = Math.cos(tower.angle);
    const sin = Math.sin(tower.angle);
    // Recuo logo depois do disparo.
    const kick = Math.max(0, tower.cooldown / game.loadout.towers[tower.kind].cooldown - 0.7) * cell * 0.3;
    const head = tower.kind === 'teia' ? teiaHead : towerBlade;

    stamp(canvas, towerBase, x, y, scale);
    stamp(canvas, head, x - cos * kick, y - sin * kick, scale, degrees(tower.angle));
    if (tower.kind === 'kasa') {
      stamp(canvas, towerHat, x, y, scale);
      // visor verde olhando para o alvo
      canvas.drawCircle(x + cos * cell * 0.22, y + sin * cell * 0.22, cell * 0.065, fill(C.visor));
    }
  }
}

/** Alcance da torre selecionada. */
export function drawRange(canvas: SkCanvas, game: Game, cell: number, selected: number | null) {
  const tower = selected === null ? undefined : game.towers.get(selected);
  if (!tower) return;
  const x = centerOf(tower.x, cell);
  const y = centerOf(tower.y, cell);
  const range = game.loadout.towers[tower.kind].range * cell;
  canvas.drawCircle(x, y, range, fill(C.moon, 0.1));
  for (const [dx, dy] of polygon(32, range, game.time * 0.4)) {
    canvas.drawCircle(x + dx, y + dy, 2.5, fill(C.straw));
  }
}
