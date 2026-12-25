import { Skia, type SkCanvas } from '@shopify/react-native-skia';
import { COLS, ROWS } from '../../../../domain/game/board.ts';
import { fade, fill, line } from '../../../skia/kit.ts';
import { COLORS as C } from '../../../theme.ts';

/** Chuva de estática da cidade. */
function drawRain(canvas: SkCanvas, cell: number, t: number, w: number, h: number) {
  for (let i = 0; i < 70; i++) {
    const x = (i * 137.5 + t * 40) % w;
    const y = (i * 211 + t * (260 + (i % 4) * 60)) % h;
    canvas.drawLine(x, y, x - cell * 0.05, y - cell * 0.32, line(i % 9 ? '#8fb4e0' : C.neon, 1.2, 0.35));
  }
}

/** O clima de cada ato: névoa e vaga-lumes no pântano, chuva na cidade. */
export function drawAtmosphere(canvas: SkCanvas, act: 1 | 2, cell: number, t: number) {
  const w = COLS * cell;
  const h = ROWS * cell;
  if (act === 2) {
    drawRain(canvas, cell, t, w, h);
    return;
  }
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
