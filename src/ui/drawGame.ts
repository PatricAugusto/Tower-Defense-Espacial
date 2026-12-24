import { Skia, type SkCanvas, type SkPicture } from '@shopify/react-native-skia';
import { CORE, SPAWN, START_LIVES, TOWER } from '../game/config.ts';
import { EFFECT_TIME, type Game } from '../game/engine.ts';
import { nextStep } from '../game/path.ts';
import { makeBackground } from './art/background.ts';
import { fade, fill, line, path, polygon, type Points } from './art/kit.ts';
import { gate, ronin, towerBase, towerBlade, towerHat, virusBody } from './art/sprites.ts';
import { COLORS as C } from './theme.ts';

let background: { cell: number; picture: SkPicture } | null = null;

/** Desenha uma figura de 100x100 no ponto dado (em pixels). */
function stamp(canvas: SkCanvas, picture: SkPicture, x: number, y: number, scale: number, degrees = 0) {
  canvas.save();
  canvas.translate(x, y);
  canvas.scale(scale, scale);
  if (degrees) canvas.rotate(degrees, 0, 0);
  canvas.drawPicture(picture);
  canvas.restore();
}

const degrees = (radians: number) => (radians * 180) / Math.PI;

export function drawGame(canvas: SkCanvas, game: Game, cell: number, selected: number | null) {
  const center = (v: number) => (v + 0.5) * cell;
  const scale = cell / 100;
  const t = game.time;

  if (background?.cell !== cell) background = { cell, picture: makeBackground(cell) };
  canvas.drawPicture(background.picture);

  drawCable(canvas, game, cell);
  stamp(canvas, gate, center(SPAWN.x), center(SPAWN.y), scale * 0.9, t * 40);

  for (const tower of game.towers.values()) {
    const x = center(tower.x);
    const y = center(tower.y);
    // Recuo logo depois do disparo.
    const kick = Math.max(0, tower.cooldown / TOWER.cooldown - 0.7) * cell * 0.3;
    stamp(canvas, towerBase, x, y, scale);
    stamp(canvas, towerBlade, x - Math.cos(tower.angle) * kick, y - Math.sin(tower.angle) * kick, scale, degrees(tower.angle));
    stamp(canvas, towerHat, x, y, scale);
    // visor verde olhando para o alvo
    canvas.drawCircle(x + Math.cos(tower.angle) * cell * 0.22, y + Math.sin(tower.angle) * cell * 0.22, cell * 0.065, fill(C.visor));
  }

  if (selected !== null && game.towers.has(selected)) {
    const tower = game.towers.get(selected)!;
    const x = center(tower.x);
    const y = center(tower.y);
    canvas.drawCircle(x, y, TOWER.range * cell, fill(C.moon, 0.1));
    for (const [dx, dy] of polygon(32, TOWER.range * cell, t * 0.4)) {
      canvas.drawCircle(x + dx, y + dy, 2.5, fill(C.straw));
    }
  }

  for (const e of game.enemies) drawVirus(canvas, e, cell, t);

  drawCore(canvas, game, cell);

  for (const shot of game.shots) {
    const target = game.enemies.find((e) => e.id === shot.targetId);
    if (!target) continue;
    const a = Math.atan2(target.y - shot.y, target.x - shot.x);
    const x = center(shot.x);
    const y = center(shot.y);
    const tailX = x - Math.cos(a) * cell * 0.4;
    const tailY = y - Math.sin(a) * cell * 0.4;
    canvas.drawLine(tailX, tailY, x, y, line(C.visor, cell * 0.17, 0.3));
    canvas.drawLine(tailX, tailY, x, y, line(C.visor, cell * 0.07));
    canvas.drawCircle(x, y, cell * 0.05, fill(C.moon));
  }

  for (const effect of game.effects) {
    const k = effect.age / EFFECT_TIME;
    const x = center(effect.x);
    const y = center(effect.y);
    const color = effect.kind === 'kill' ? C.visor : C.danger;
    canvas.drawCircle(x, y, cell * (0.2 + k * (effect.kind === 'kill' ? 0.5 : 1.4)), line(color, 3, fade(1 - k)));
    // retalhos de bandagem voando
    polygon(6, cell * (0.15 + k * 0.7), effect.x * 3 + effect.y).forEach(([dx, dy], i) => {
      canvas.drawLine(x + dx, y + dy, x + dx * 1.25, y + dy * 1.25, line(i % 2 ? C.bandage : color, 3.5, fade(1 - k)));
    });
  }
}

/** A rota vira um cabo vermelho, com pulsos correndo rumo ao núcleo. */
function drawCable(canvas: SkCanvas, game: Game, cell: number) {
  const center = (v: number) => (v + 0.5) * cell;
  const points: Points = [[center(SPAWN.x), center(SPAWN.y)]];
  let at: { x: number; y: number } = SPAWN;
  for (let next = nextStep(game.dist, at.x, at.y); next; next = nextStep(game.dist, at.x, at.y)) {
    points.push([center(next.x), center(next.y)]);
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

function drawVirus(canvas: SkCanvas, e: Game['enemies'][number], cell: number, t: number) {
  const x = (e.x + 0.5) * cell;
  const y = (e.y + 0.5) * cell;
  const heading = Math.atan2(e.toY - e.y, e.toX - e.x);
  const phase = t * 14 + e.id * 2;

  canvas.save();
  canvas.translate(x, y);
  canvas.scale(cell / 100, cell / 100);
  canvas.rotate(degrees(heading), 0, 0);
  for (let i = 0; i < 6; i++) {
    const side = i < 3 ? -1 : 1;
    const reach = ((i % 3) - 1) * 24 + Math.sin(phase + i * 2.1) * 9;
    const knee: [number, number] = [reach * 0.5, side * 34];
    const leg = path([[0, side * 12], knee, [reach - 8, side * 40]], false);
    canvas.drawPath(leg, line(C.ink, 8));
    canvas.drawPath(leg, line(C.cable, 4));
  }
  canvas.drawPicture(virusBody);
  canvas.restore();

  const width = cell * 0.62;
  const left = x - width / 2;
  const top = y - cell * 0.46;
  canvas.drawRect(Skia.XYWHRect(left - 1.5, top - 1.5, width + 3, 7), fill(C.ink));
  canvas.drawRect(Skia.XYWHRect(left, top, width * Math.max(0, e.hp / e.maxHp), 4), fill(C.straw));
}

function drawCore(canvas: SkCanvas, game: Game, cell: number) {
  const x = (CORE.x + 0.5) * cell;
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
