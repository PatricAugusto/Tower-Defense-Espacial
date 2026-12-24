import { PaintStyle, Skia, StrokeCap, StrokeJoin, type SkCanvas, type SkPaint } from '@shopify/react-native-skia';
import { COLORS } from '../theme.ts';

const cache = new Map<string, SkPaint>();

function make(color: string, alpha: number, width?: number) {
  const key = `${color}/${alpha}/${width}`;
  let paint = cache.get(key);
  if (!paint) {
    paint = Skia.Paint();
    paint.setAntiAlias(true);
    paint.setColor(Skia.Color(color));
    paint.setAlphaf(alpha);
    if (width !== undefined) {
      paint.setStyle(PaintStyle.Stroke);
      paint.setStrokeWidth(width);
      paint.setStrokeCap(StrokeCap.Round);
      paint.setStrokeJoin(StrokeJoin.Round);
    }
    cache.set(key, paint);
  }
  return paint;
}

export const fill = (color: string, alpha = 1) => make(color, alpha);
/** Traço. A transparência é arredondada para o cache de tintas não crescer sem limite. */
export const line = (color: string, width: number, alpha = 1) => make(color, alpha, width);
export const fade = (alpha: number) => Math.round(Math.max(0, Math.min(1, alpha)) * 20) / 20;

export type Points = [number, number][];

export function path(points: Points, close = true) {
  const builder = Skia.PathBuilder.Make();
  points.forEach(([x, y], i) => (i ? builder.lineTo(x, y) : builder.moveTo(x, y)));
  if (close) builder.close();
  return builder.build();
}

/** Curva suave: ponto inicial seguido de pares (controle, destino). */
export function curve(x: number, y: number, ...segments: [number, number, number, number][]) {
  const builder = Skia.PathBuilder.Make();
  builder.moveTo(x, y);
  for (const [cx, cy, tx, ty] of segments) builder.quadTo(cx, cy, tx, ty);
  return builder.build();
}

/** Forma preenchida com contorno de nanquim, como no traço da ilustração. */
export function inked(canvas: SkCanvas, points: Points, color: string, width = 4) {
  const shape = path(points);
  canvas.drawPath(shape, fill(color));
  canvas.drawPath(shape, line(COLORS.ink, width));
}

export function disc(canvas: SkCanvas, x: number, y: number, r: number, color: string, width = 4) {
  canvas.drawCircle(x, y, r, fill(color));
  canvas.drawCircle(x, y, r, line(COLORS.ink, width));
}

/** Grava um desenho uma única vez. As figuras usam uma célula de 100x100 centrada na origem. */
export function sprite(draw: (canvas: SkCanvas) => void, size = 100) {
  const recorder = Skia.PictureRecorder();
  draw(recorder.beginRecording(Skia.XYWHRect(-size, -size, size * 2, size * 2)));
  return recorder.finishRecordingAsPicture();
}

export const polygon = (sides: number, radius: number, turn = 0): Points =>
  Array.from({ length: sides }, (_, i) => {
    const a = turn + (i / sides) * Math.PI * 2;
    return [Math.cos(a) * radius, Math.sin(a) * radius];
  });
