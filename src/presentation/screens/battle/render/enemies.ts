import { Skia, type SkCanvas } from '@shopify/react-native-skia';
import { COLS } from '../../../../domain/game/board.ts';
import { ENEMIES } from '../../../../domain/game/enemies.ts';
import type { Enemy, Game } from '../../../../domain/game/state.ts';
import { fill, line, path, polygon } from '../../../skia/kit.ts';
import { carcacaBody, casuloBody, reflexo, vespaBody, virusBody } from '../../../skia/sprites.ts';
import { COLORS as C } from '../../../theme.ts';
import { centerOf, degrees, stamp } from './layout.ts';

function healthBar(canvas: SkCanvas, x: number, top: number, width: number, ratio: number, color: string) {
  const left = x - width / 2;
  canvas.drawRect(Skia.XYWHRect(left - 1.5, top - 1.5, width + 3, 7), fill(C.ink));
  canvas.drawRect(Skia.XYWHRect(left, top, width * Math.max(0, ratio), 4), fill(color));
}

/** Fios brancos sobre quem está preso numa Teia. */
function webbed(canvas: SkCanvas, x: number, y: number, radius: number) {
  const spokes = polygon(6, radius, 0.5);
  for (const [dx, dy] of spokes) canvas.drawLine(x, y, x + dx, y + dy, line(C.bandage, 1.5, 0.75));
  canvas.drawPath(path(spokes.map(([dx, dy]) => [x + dx * 0.7, y + dy * 0.7])), line(C.bandage, 1.5, 0.75));
}

function drawEnemy(canvas: SkCanvas, e: Enemy, cell: number, t: number) {
  const x = centerOf(e.x, cell);
  const y = centerOf(e.y, cell);
  const heading = Math.atan2(e.toY - e.y, e.toX - e.x);
  const phase = t * 14 + e.id * 2;

  canvas.save();
  canvas.translate(x, y);
  canvas.scale(cell / 100, cell / 100);
  canvas.rotate(degrees(heading), 0, 0);
  if (e.kind === 'vespa') {
    const flap = Math.sin(t * 60 + e.id) * 10;
    for (const side of [-1, 1]) {
      const wing = path([[0, side * 6], [-26, side * (34 + flap)], [-6, side * (40 + flap)], [12, side * 10]]);
      canvas.drawPath(wing, fill(C.bandage, 0.55));
      canvas.drawPath(wing, line(C.ink, 2.5));
    }
    canvas.drawPicture(vespaBody);
  } else if (e.kind === 'casulo') {
    canvas.drawPicture(casuloBody);
  } else {
    for (let i = 0; i < 6; i++) {
      const side = i < 3 ? -1 : 1;
      const reach = ((i % 3) - 1) * 24 + Math.sin(phase + i * 2.1) * 9;
      const leg = path([[0, side * 12], [reach * 0.5, side * 34], [reach - 8, side * 40]], false);
      canvas.drawPath(leg, line(C.ink, 8));
      canvas.drawPath(leg, line(C.cable, 4));
    }
    canvas.drawPicture(virusBody);
  }
  canvas.restore();

  if (e.slowFor > 0) webbed(canvas, x, y, cell * 0.36);
  healthBar(canvas, x, y - cell * 0.46, cell * 0.62, e.hp / e.maxHp, C.straw);
}

function drawBoss(canvas: SkCanvas, e: Enemy, cell: number, t: number) {
  const x = centerOf(e.x, cell);
  const y = centerOf(e.y, cell);
  // fios que descem do céu e movem o chefe
  const mirror = e.kind === 'reflexo';
  const thread = mirror ? C.neon : C.cable;
  for (const dx of [-0.6, 0, 0.6]) {
    const sway = Math.sin(t * 2 + dx * 5) * cell * 0.15;
    canvas.drawLine(x + dx * cell * 2.4 + sway, 0, x + dx * cell * 0.5, y - cell * 0.4, line(thread, 2.5, 0.8));
  }
  canvas.drawCircle(x, y, cell * (0.95 + Math.sin(t * 4) * 0.08), fill(mirror ? C.neon : C.danger, 0.16));
  const bob = Math.sin(t * 5) * cell * 0.05;
  const sway = Math.sin(t * 2.5) * (mirror ? 3 : 6);
  stamp(canvas, mirror ? reflexo : carcacaBody, x, y + bob, (cell / 100) * (mirror ? 1.45 : 1.6), sway);
  if (e.slowFor > 0) webbed(canvas, x, y, cell * 0.7);
  // barra do chefe no topo da tela
  healthBar(canvas, (COLS * cell) / 2, cell * 0.12, cell * 6, e.hp / e.maxHp, C.danger);
}

export function drawEnemies(canvas: SkCanvas, game: Game, cell: number) {
  // Chefes por último, para ficarem por cima.
  for (const e of game.enemies) if (!ENEMIES[e.kind].boss) drawEnemy(canvas, e, cell, game.time);
  for (const e of game.enemies) if (ENEMIES[e.kind].boss) drawBoss(canvas, e, cell, game.time);
}
