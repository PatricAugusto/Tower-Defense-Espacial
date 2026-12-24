import { PaintStyle, Skia, type SkCanvas } from '@shopify/react-native-skia';
import { COLS, CORE, ROWS, SPAWN, TOWER } from '../game/config.ts';
import type { Game } from '../game/engine.ts';
import { cellIndex, nextStep } from '../game/path.ts';
import { COLORS } from './theme.ts';

const paint = (color: string, strokeWidth?: number, alpha = 1) => {
  const p = Skia.Paint();
  p.setAntiAlias(true);
  p.setColor(Skia.Color(color));
  p.setAlphaf(alpha);
  if (strokeWidth !== undefined) {
    p.setStyle(PaintStyle.Stroke);
    p.setStrokeWidth(strokeWidth);
  }
  return p;
};

const P = {
  bg: paint(COLORS.bg),
  grid: paint(COLORS.grid, 1),
  path: paint(COLORS.path, 4),
  spawn: paint(COLORS.magenta, 2),
  core: paint(COLORS.green, 3),
  coreFill: paint(COLORS.green, undefined, 0.25),
  towerBody: paint(COLORS.panel),
  towerEdge: paint(COLORS.cyan, 2),
  barrel: paint(COLORS.cyan, 4),
  range: paint(COLORS.cyan, undefined, 0.12),
  enemy: paint(COLORS.magenta),
  hpBack: paint(COLORS.grid),
  hp: paint(COLORS.green),
  shot: paint(COLORS.yellow),
};

export function drawGame(canvas: SkCanvas, game: Game, cell: number, selected: number | null) {
  const center = (v: number) => (v + 0.5) * cell;
  const rect = (x: number, y: number, w: number, h: number) => Skia.XYWHRect(x, y, w, h);

  canvas.drawRect(rect(0, 0, COLS * cell, ROWS * cell), P.bg);
  for (let x = 0; x <= COLS; x++) canvas.drawLine(x * cell, 0, x * cell, ROWS * cell, P.grid);
  for (let y = 0; y <= ROWS; y++) canvas.drawLine(0, y * cell, COLS * cell, y * cell, P.grid);

  // Rota que os próximos vírus vão seguir.
  let at: { x: number; y: number } = SPAWN;
  for (let next = nextStep(game.dist, at.x, at.y); next; next = nextStep(game.dist, at.x, at.y)) {
    canvas.drawLine(center(at.x), center(at.y), center(next.x), center(next.y), P.path);
    at = next;
  }

  canvas.drawCircle(center(SPAWN.x), center(SPAWN.y), cell * 0.35, P.spawn);
  canvas.drawCircle(center(CORE.x), center(CORE.y), cell * 0.4, P.coreFill);
  canvas.drawCircle(center(CORE.x), center(CORE.y), cell * 0.4, P.core);

  for (const tower of game.towers.values()) {
    const cx = center(tower.x);
    const cy = center(tower.y);
    if (selected === cellIndex(tower.x, tower.y)) {
      canvas.drawCircle(cx, cy, TOWER.range * cell, P.range);
    }
    const body = Skia.RRectXY(
      rect(tower.x * cell + 3, tower.y * cell + 3, cell - 6, cell - 6),
      6,
      6,
    );
    canvas.drawRRect(body, P.towerBody);
    canvas.drawRRect(body, P.towerEdge);
    canvas.drawCircle(cx, cy, cell * 0.15, P.towerEdge);
    canvas.drawLine(
      cx,
      cy,
      cx + Math.cos(tower.angle) * cell * 0.38,
      cy + Math.sin(tower.angle) * cell * 0.38,
      P.barrel,
    );
  }

  for (const e of game.enemies) {
    const cx = center(e.x);
    const cy = center(e.y);
    canvas.drawCircle(cx, cy, cell * 0.24, P.enemy);
    canvas.drawRect(rect(cx - cell * 0.3, cy - cell * 0.42, cell * 0.6, 3), P.hpBack);
    canvas.drawRect(
      rect(cx - cell * 0.3, cy - cell * 0.42, cell * 0.6 * Math.max(0, e.hp / e.maxHp), 3),
      P.hp,
    );
  }

  for (const shot of game.shots) {
    canvas.drawCircle(center(shot.x), center(shot.y), cell * 0.09, P.shot);
  }
}
