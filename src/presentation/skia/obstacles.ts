/**
 * Obstáculos do cenário. Para nunca parecerem torres: nada de placa octogonal, ocre ou verde
 * aceso. Cada um é um destroço de cor apagada dentro de uma mancha irregular no chão.
 */
import type { SkCanvas } from '@shopify/react-native-skia';
import { COLORS as C } from '../theme.ts';
import { curve, fill, inked, line, path, sprite, type Points } from './kit.ts';

const STONE = '#7d877c';
const STONE_DARK = '#525c55';
const RUST = '#7a5240';
const BARK = '#8a8272';

const BLOB: Points = [[-48, 8], [-36, -26], [-8, -40], [22, -34], [46, -12], [44, 26], [18, 46], [-16, 40], [-42, 32]];

/** Água parada do pântano, com ondas e juncos. */
function puddle(c: SkCanvas) {
  c.drawPath(path(BLOB), fill('#020b0c', 0.85));
  c.drawPath(path(BLOB), line(C.teal, 2.5, 0.45));
  c.drawPath(curve(-30, 26, [-6, 36, 16, 30]), line(C.teal, 2, 0.5));
  c.drawPath(curve(18, 34, [30, 30, 36, 20]), line(C.teal, 2, 0.5));
  for (const [x, lean] of [[-38, -6], [-32, 1], [-26, 7]]) c.drawLine(x, 34, x + lean, 8, line(C.tealDark, 4));
}

/** Asfalto rachado da cidade. */
function crater(c: SkCanvas) {
  c.drawPath(path(BLOB), fill('#05080f', 0.8));
  c.drawPath(path(BLOB), line('#5a6486', 2.5, 0.6));
  for (const [x, y] of [[-46, -34], [48, -30], [40, 44], [-46, 42]]) c.drawLine(x * 0.6, y * 0.6, x, y, line('#5a6486', 2, 0.6));
}

/** Monitor velho afundando torto. */
const monitor = sprite((c) => {
  puddle(c);
  inked(c, [[-28, -24], [24, -34], [34, 16], [-20, 28]], STONE_DARK, 4);
  inked(c, [[-20, -17], [18, -24], [25, 9], [-13, 17]], '#1b2a2c', 3);
  c.drawPath(path([[-4, -21], [2, -6], [-6, 2], [4, 15]], false), line(STONE, 2));
  c.drawPath(path([[2, -6], [18, -2]], false), line(STONE, 2));
  inked(c, [[-44, 20], [-6, 12], [40, 22], [20, 34], [-22, 32]], '#06181a', 2);
});

/** Lanterna de pedra quebrada, coberta de musgo. */
const lantern = sprite((c) => {
  puddle(c);
  inked(c, [[-16, 30], [-12, 4], [12, 4], [18, 30]], STONE_DARK);
  inked(c, [[-22, 4], [-20, -20], [18, -22], [22, 4]], STONE);
  inked(c, [[-8, -14], [8, -15], [9, -2], [-8, -1]], '#0d1714', 2);
  inked(c, [[-34, -20], [-4, -42], [30, -28], [24, -18]], STONE_DARK);
  inked(c, [[24, 20], [42, 14], [44, 30], [30, 34]], STONE, 3);
  c.drawPath(curve(-30, -22, [-14, -34, -4, -40]), line(C.tealDark, 6));
  c.drawPath(curve(-20, 6, [-14, 14, -16, 22]), line(C.tealDark, 4));
});

/** Árvore morta nascida de cabos secos. */
const deadTree = sprite((c) => {
  puddle(c);
  const branches: Points[] = [
    [[-4, 32], [-8, 4], [-28, -14], [-34, -34]],
    [[-8, 4], [4, -16], [-2, -42]],
    [[4, -16], [24, -24], [38, -40]],
    [[-6, 16], [20, 4], [34, -8]],
  ];
  for (const branch of branches) c.drawPath(path(branch, false), line(C.ink, 12));
  for (const branch of branches) c.drawPath(path(branch, false), line(BARK, 6));
  inked(c, [[-18, 36], [-4, 18], [10, 36]], BARK, 3);
});

/** Laje de concreto partida, com vergalhões. */
const slab = sprite((c) => {
  crater(c);
  for (const x of [-18, -4, 12]) c.drawPath(curve(x, 0, [x + 6, -26, x + 18, -32]), line(RUST, 5));
  inked(c, [[-36, 22], [-28, -10], [-2, -2], [-8, 30]], STONE_DARK);
  inked(c, [[0, 30], [4, -6], [34, -16], [38, 20]], STONE);
  inked(c, [[-20, 36], [-14, 22], [6, 26], [2, 40]], STONE_DARK, 3);
  c.drawPath(path([[12, -6], [20, 8], [16, 24]], false), line(C.ink, 2));
});

/** Letreiro de néon caído e apagado pela metade. */
const sign = sprite((c) => {
  crater(c);
  c.drawLine(-30, 36, -10, -6, line(C.ink, 9));
  c.drawLine(-30, 36, -10, -6, line(STONE_DARK, 4));
  inked(c, [[-32, -24], [30, -36], [38, -2], [-24, 12]], '#232a48', 4);
  c.drawPath(path([[-20, -12], [-8, -18], [-10, -4], [2, -10]], false), line(C.neon, 4));
  c.drawPath(path([[10, -22], [26, -26], [28, -12]], false), line('#6b5a72', 4));
  c.drawPath(curve(30, -30, [46, -10, 26, 34]), line(C.ink, 3));
});

/** Poste tombado com um emaranhado de fios. */
const pole = sprite((c) => {
  crater(c);
  c.drawLine(-32, 32, 26, -30, line(C.ink, 17));
  c.drawLine(-32, 32, 26, -30, line(RUST, 10));
  c.drawLine(2, -34, 40, -2, line(C.ink, 11));
  c.drawLine(2, -34, 40, -2, line(STONE_DARK, 5));
  for (const [x, y] of [[8, -28], [33, -8]]) c.drawCircle(x, y, 5, fill(STONE));
  c.drawPath(curve(8, -28, [-44, -20, -18, 14], [8, 40, 33, -8]), line('#10131f', 4));
  c.drawPath(curve(-8, 8, [30, 14, 36, 34]), line('#10131f', 3));
});

export const OBSTACLES = {
  1: [monitor, lantern, deadTree],
  2: [slab, sign, pole],
} as const;

/** A mesma placa sempre recebe o mesmo destroço. */
export const obstacleAt = (act: 1 | 2, x: number, y: number) => OBSTACLES[act][(x * 2 + y) % OBSTACLES[act].length];
