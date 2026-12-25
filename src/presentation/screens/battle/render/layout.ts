import type { SkCanvas, SkPicture } from '@shopify/react-native-skia';

/** Centro, em pixels, da célula de índice `v` (em um dos eixos). */
export const centerOf = (v: number, cell: number) => (v + 0.5) * cell;

export const degrees = (radians: number) => (radians * 180) / Math.PI;

/** Desenha uma figura de 100x100 no ponto dado (em pixels). */
export function stamp(canvas: SkCanvas, picture: SkPicture, x: number, y: number, scale: number, turn = 0) {
  canvas.save();
  canvas.translate(x, y);
  canvas.scale(scale, scale);
  if (turn) canvas.rotate(turn, 0, 0);
  canvas.drawPicture(picture);
  canvas.restore();
}
