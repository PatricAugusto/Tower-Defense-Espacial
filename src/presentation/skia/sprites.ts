import { COLORS as C } from '../theme.ts';
import { curve, disc, fill, inked, line, path, polygon, sprite } from './kit.ts';

/** Base fixa da torre: placa de circuito esverdeada. */
export const towerBase = sprite((c) => {
  c.drawCircle(3, 6, 45, fill(C.ink, 0.45));
  inked(c, polygon(8, 47, Math.PI / 8), C.tealDark, 5);
  inked(c, polygon(8, 38, Math.PI / 8), C.teal, 3);
  for (const [x, y] of polygon(4, 36, Math.PI / 4)) disc(c, x, y, 4, C.straw, 2.5);
});

/** Lâmina-canhão apontando para +x, com o cabo enrolado em vermelho atrás. */
export const towerBlade = sprite((c) => {
  inked(c, [[-52, -7], [-18, -7], [-18, 7], [-52, 7]], C.navy);
  for (let x = -48; x < -22; x += 9) c.drawLine(x, -6, x + 7, 6, line(C.cable, 4));
  inked(c, [[14, -8], [50, -6], [60, 0], [48, 8], [14, 8]], C.bandage);
  c.drawLine(18, -2, 50, -2, line(C.bandageDark, 2.5));
});

/** Chapéu de palha visto de cima, amarrado com cabos. */
export const towerHat = sprite((c) => {
  const rim = polygon(10, 31);
  inked(c, rim, C.straw, 4.5);
  rim.forEach(([x, y], i) => {
    if (i % 2) inked(c, [[0, 0], [x, y], rim[(i + 1) % rim.length]], C.strawDark, 1.5);
    c.drawLine(0, 0, x, y, line(C.ink, 1.5, 0.6));
  });
  c.drawPath(curve(-28, -10, [-6, -18, 8, 2], [20, 18, 26, 14]), line(C.cable, 3.5));
  c.drawPath(curve(-12, 27, [4, 4, -4, -8], [-10, -22, 8, -29]), line(C.cable, 3.5));
  disc(c, 0, 0, 7, C.bandage, 2.5);
});

/** Praga enfaixada, andando para +x. As pernas são desenhadas à parte para se mexerem. */
export const virusBody = sprite((c) => {
  disc(c, 0, 0, 25, C.navy, 4.5);
  inked(c, [[-21, -13], [8, -23], [15, -17], [-24, -3]], C.bandage, 2);
  inked(c, [[-24, 5], [18, 12], [14, 20], [-20, 15]], C.bandage, 2);
  inked(c, [[-8, -25], [2, -26], [-12, 24], [-20, 17]], C.bandageDark, 2);
  disc(c, 11, -1, 11, C.ink, 2);
  c.drawCircle(12, -1, 7.5, fill(C.danger));
  c.drawCircle(15, -4, 2.5, fill(C.moon));
});

/** O ronin guardião: é ele o núcleo que precisa sobreviver. */
export const ronin = sprite((c) => {
  // katana às costas
  c.drawLine(-44, -20, -18, 20, line(C.ink, 13));
  c.drawLine(-44, -20, -18, 20, line(C.navy, 8));
  for (let i = 0; i < 4; i++) c.drawLine(-44 + i * 6, -14 + i * 9, -36 + i * 6, -19 + i * 9, line(C.cable, 3));
  // casaco e ombreiras
  inked(c, [[-36, 48], [-28, 18], [28, 18], [36, 48]], C.navy);
  inked(c, [[-36, 26], [-18, 16], [-14, 30], [-32, 38]], C.teal, 3);
  inked(c, [[36, 26], [18, 16], [14, 30], [32, 38]], C.teal, 3);
  inked(c, [[-6, 24], [8, 24], [10, 48], [-4, 48]], C.straw, 3);
  // rosto enfaixado e visor
  inked(c, [[-20, -16], [20, -16], [22, 8], [10, 20], [-12, 20], [-22, 6]], C.bandage);
  c.drawLine(-19, 6, 19, 1, line(C.bandageDark, 3));
  c.drawLine(-13, 12, 17, 9, line(C.bandageDark, 3));
  inked(c, [[-4, -11], [21, -11], [20, 0], [-4, 0]], C.ink, 2);
  c.drawCircle(3, -5.5, 4.5, fill(C.visor));
  c.drawCircle(14, -5.5, 4.5, fill(C.visor));
  // cachecol
  inked(c, [[-24, 14], [2, 21], [26, 13], [22, 27], [0, 32], [-22, 26]], C.straw, 3.5);
  // chapéu
  inked(c, [[-52, -12], [-4, -46], [6, -46], [52, -12], [30, -15], [0, -11], [-30, -15]], C.straw, 4.5);
  for (const x of [-34, -16, 2, 20, 36]) c.drawLine(1, -44, x, -14, line(C.strawDark, 2.5));
  c.drawPath(curve(-38, -21, [-4, -40, 30, -27], [44, -20, 40, -14]), line(C.cable, 3));
  c.drawPath(curve(-46, -13, [-50, 8, -40, 22], [-30, 34, -38, 44]), line(C.cable, 3));
  c.drawPath(curve(46, -13, [52, 2, 42, 14], [34, 24, 44, 34]), line(C.cable, 3));
});

/** Portal corrompido por onde as pragas entram. */
export const gate = sprite((c) => {
  for (const [x, y] of polygon(6, 52, 0.3)) {
    c.drawPath(curve(0, 0, [y * 0.5, -x * 0.5, x, y]), line(C.ink, 9));
    c.drawPath(curve(0, 0, [y * 0.5, -x * 0.5, x, y]), line(C.cable, 5));
  }
  disc(c, 0, 0, 34, C.cableDark, 5);
  disc(c, 0, 0, 22, C.ink, 3);
  c.drawCircle(0, 0, 9, fill(C.danger));
});

/** Teia: carretel enfaixado que cospe fios pegajosos. */
export const teiaHead = sprite((c) => {
  for (const [x, y] of polygon(8, 34)) c.drawLine(0, 0, x, y, line(C.bandage, 2.5));
  for (const r of [18, 29]) c.drawPath(path(polygon(8, r)), line(C.bandage, 2));
  disc(c, 0, 0, 14, C.teal, 4);
  disc(c, 0, 0, 7, C.bandage, 2);
  inked(c, [[10, -6], [34, -4], [34, 4], [10, 6]], C.navy, 3);
});

/** Vespa: corpo fino e listrado; as asas são desenhadas à parte. */
export const vespaBody = sprite((c) => {
  inked(c, [[-34, 0], [-16, -13], [2, -7], [2, 7], [-16, 13]], C.straw);
  c.drawLine(-22, -9, -20, 9, line(C.ink, 5));
  c.drawLine(-10, -10, -9, 10, line(C.ink, 5));
  inked(c, [[-34, 0], [-46, -2], [-46, 2]], C.cable, 2.5);
  disc(c, 12, 0, 12, C.cableDark);
  c.drawCircle(17, -5, 4, fill(C.danger));
  c.drawCircle(17, 5, 4, fill(C.danger));
});

/** A Carcaça: chefe do primeiro ato, feito de sucata amarrada. */
export const carcacaBody = sprite((c) => {
  disc(c, 0, 0, 40, C.cableDark, 6);
  inked(c, [[-44, -18], [-12, -44], [10, -30], [-22, -6]], C.tealDark);
  inked(c, [[14, -40], [44, -14], [28, 4], [6, -16]], C.navy);
  inked(c, [[-42, 8], [-12, 16], [-18, 44], [-38, 32]], C.navy);
  inked(c, [[10, 18], [42, 12], [32, 38], [8, 44]], C.tealDark);
  c.drawPath(curve(-38, -20, [0, 4, 34, -24], [20, 12, 36, 28]), line(C.cable, 6));
  c.drawPath(curve(-34, 30, [-6, -10, 8, -40], [30, -8, 40, -20]), line(C.cable, 5));
  inked(c, [[-20, -8], [20, -14], [22, 10], [-18, 12]], C.bandage, 3);
  disc(c, 2, 0, 12, C.ink, 3);
  c.drawCircle(2, 0, 8, fill(C.danger));
  c.drawCircle(5, -3, 2.5, fill(C.moon));
});

/** Monte de sucata que ocupa uma célula. */
export const scrap = sprite((c) => {
  c.drawCircle(3, 8, 40, fill(C.ink, 0.45));
  inked(c, [[-42, 30], [-30, -8], [-6, 4], [4, 34]], C.tealDark);
  inked(c, [[-8, 36], [2, -26], [28, -34], [40, 30]], C.navy);
  inked(c, [[-20, 34], [-12, 10], [30, 4], [42, 36]], C.strawDark);
  c.drawLine(10, -18, 26, -40, line(C.ink, 7));
  c.drawLine(10, -18, 26, -40, line(C.bandageDark, 3.5));
  c.drawPath(curve(-34, 8, [-10, -30, 14, -4], [34, 18, 38, -6]), line(C.cable, 4));
  disc(c, 16, -8, 6, C.visor, 2.5);
});

/** Lume, o drone-lanterna. */
export const lume = sprite((c) => {
  c.drawCircle(0, 0, 44, fill(C.moon, 0.18));
  inked(c, [[-18, -22], [18, -22], [24, 16], [-24, 16]], C.straw, 4);
  inked(c, [[-24, -22], [0, -38], [24, -22]], C.tealDark, 4);
  inked(c, [[-20, 16], [20, 16], [12, 30], [-12, 30]], C.tealDark, 4);
  disc(c, 0, -3, 13, C.moon, 3);
  c.drawCircle(-4, -4, 3, fill(C.ink));
  c.drawCircle(6, -4, 3, fill(C.ink));
});
