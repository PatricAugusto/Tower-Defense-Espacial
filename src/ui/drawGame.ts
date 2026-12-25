import { Skia, type SkCanvas, type SkPicture } from '@shopify/react-native-skia';
import { COLS, CORE, ENEMIES, ROWS, SPAWN, START_LIVES, TOWERS } from '../game/config.ts';
import { EFFECT_TIME, type Game } from '../game/engine.ts';
import { nextStep } from '../game/path.ts';
import { makeBackground } from './art/background.ts';
import { fade, fill, line, path, polygon, type Points } from './art/kit.ts';
import {
  carcacaBody,
  gate,
  lume,
  ronin,
  scrap,
  teiaHead,
  towerBase,
  towerBlade,
  towerHat,
  vespaBody,
  virusBody,
} from './art/sprites.ts';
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

  canvas.save();
  // Tremor de tela quando o ronin é atingido ou um chefe entra.
  const quake = game.effects.find((e) => e.kind === 'breach' || e.kind === 'boss');
  if (quake) {
    const force = (1 - quake.age / EFFECT_TIME) * cell * (quake.kind === 'boss' ? 0.16 : 0.08);
    canvas.translate(Math.sin(t * 71) * force, Math.cos(t * 57) * force);
  }
  canvas.drawPicture(background.picture);

  drawCable(canvas, game, cell);
  for (const [x, y] of game.level.obstacles) stamp(canvas, scrap, center(x), center(y), scale);
  stamp(canvas, gate, center(SPAWN.x), center(SPAWN.y), scale * 0.9, t * 40);

  for (const tower of game.towers.values()) {
    const x = center(tower.x);
    const y = center(tower.y);
    // Recuo logo depois do disparo.
    const kick = Math.max(0, tower.cooldown / TOWERS[tower.kind].cooldown - 0.7) * cell * 0.3;
    stamp(canvas, towerBase, x, y, scale);
    if (tower.kind === 'teia') {
      stamp(canvas, teiaHead, x - Math.cos(tower.angle) * kick, y - Math.sin(tower.angle) * kick, scale, degrees(tower.angle));
      continue;
    }
    stamp(canvas, towerBlade, x - Math.cos(tower.angle) * kick, y - Math.sin(tower.angle) * kick, scale, degrees(tower.angle));
    stamp(canvas, towerHat, x, y, scale);
    // visor verde olhando para o alvo
    canvas.drawCircle(x + Math.cos(tower.angle) * cell * 0.22, y + Math.sin(tower.angle) * cell * 0.22, cell * 0.065, fill(C.visor));
  }

  if (selected !== null && game.towers.has(selected)) {
    const tower = game.towers.get(selected)!;
    const x = center(tower.x);
    const y = center(tower.y);
    const range = TOWERS[tower.kind].range * cell;
    canvas.drawCircle(x, y, range, fill(C.moon, 0.1));
    for (const [dx, dy] of polygon(32, range, t * 0.4)) {
      canvas.drawCircle(x + dx, y + dy, 2.5, fill(C.straw));
    }
  }

  // Chefes por último, para ficarem por cima.
  for (const e of game.enemies) if (!ENEMIES[e.kind].boss) drawEnemy(canvas, e, cell, t);
  for (const e of game.enemies) if (ENEMIES[e.kind].boss) drawBoss(canvas, e, cell, t);

  drawCore(canvas, game, cell);

  for (const shot of game.shots) {
    const target = game.enemies.find((e) => e.id === shot.targetId);
    if (!target) continue;
    const a = Math.atan2(target.y - shot.y, target.x - shot.x);
    const x = center(shot.x);
    const y = center(shot.y);
    const tailX = x - Math.cos(a) * cell * 0.4;
    const tailY = y - Math.sin(a) * cell * 0.4;
    if (shot.kind === 'teia') {
      canvas.drawLine(tailX, tailY, x, y, line(C.bandage, cell * 0.04, 0.6));
      for (const [dx, dy] of polygon(6, cell * 0.12, t * 8)) {
        canvas.drawLine(x, y, x + dx, y + dy, line(C.bandage, 2));
      }
      continue;
    }
    canvas.drawLine(tailX, tailY, x, y, line(C.visor, cell * 0.17, 0.3));
    canvas.drawLine(tailX, tailY, x, y, line(C.visor, cell * 0.07));
    canvas.drawCircle(x, y, cell * 0.05, fill(C.moon));
  }

  for (const effect of game.effects) {
    const k = effect.age / EFFECT_TIME;
    const x = center(effect.x);
    const y = center(effect.y);
    if (effect.kind === 'hit') {
      for (const [dx, dy] of polygon(4, cell * 0.3, effect.x * 7 + t)) {
        canvas.drawLine(x + dx * 0.4, y + dy * 0.4, x + dx, y + dy, line(C.moon, 2.5, fade(1 - k)));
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

  drawAtmosphere(canvas, cell, t);
  stamp(canvas, lume, cell * (0.75 + Math.sin(t * 0.7) * 0.15), cell * (0.8 + Math.sin(t * 2.1) * 0.12), scale * 0.7);
  canvas.restore();
}

/** Névoa baixa e vaga-lumes do pântano, sempre em movimento. */
function drawAtmosphere(canvas: SkCanvas, cell: number, t: number) {
  const w = COLS * cell;
  const h = ROWS * cell;
  for (let i = 0; i < 5; i++) {
    const x = ((t * (8 + i * 3) + i * 173) % (w + cell * 6)) - cell * 3;
    const y = h * (0.15 + i * 0.19);
    canvas.drawOval(Skia.XYWHRect(x, y, cell * 4, cell * 0.7), fill(C.teal, 0.07));
    canvas.drawOval(Skia.XYWHRect(x + cell, y - cell * 0.25, cell * 2.2, cell * 0.8), fill(C.teal, 0.05));
  }
  for (let i = 0; i < 14; i++) {
    const x = (((i * 97.3) % 100) / 100) * w + Math.sin(t * 0.6 + i) * cell * 0.6;
    const y = h - ((t * (6 + (i % 5) * 2) + i * 131) % h);
    const glow = 0.5 + Math.sin(t * 3 + i * 2) * 0.5;
    canvas.drawCircle(x, y, cell * 0.08, fill(C.moon, fade(glow * 0.18)));
    canvas.drawCircle(x, y, 1.8, fill(C.moon, fade(glow)));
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

type Enemy = Game['enemies'][number];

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
  const x = (e.x + 0.5) * cell;
  const y = (e.y + 0.5) * cell;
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
  const x = (e.x + 0.5) * cell;
  const y = (e.y + 0.5) * cell;
  // fios que descem do céu e movem a carcaça
  for (const dx of [-0.6, 0, 0.6]) {
    const sway = Math.sin(t * 2 + dx * 5) * cell * 0.15;
    canvas.drawLine(x + dx * cell * 2.4 + sway, 0, x + dx * cell * 0.5, y - cell * 0.4, line(C.cable, 2.5, 0.8));
  }
  canvas.drawCircle(x, y, cell * (0.95 + Math.sin(t * 4) * 0.08), fill(C.danger, 0.16));
  stamp(canvas, carcacaBody, x, y + Math.sin(t * 5) * cell * 0.05, (cell / 100) * 1.6, Math.sin(t * 2.5) * 6);
  if (e.slowFor > 0) webbed(canvas, x, y, cell * 0.7);
  // barra do chefe no topo da tela
  healthBar(canvas, (COLS * cell) / 2, cell * 0.12, cell * 6, e.hp / e.maxHp, C.danger);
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
