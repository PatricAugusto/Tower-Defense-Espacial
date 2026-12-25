import { Skia, TileMode } from '@shopify/react-native-skia';
import { COLS, ROWS } from '../../../../domain/game/board.ts';
import { COLORS as C } from '../../../theme.ts';
import { disc, fill, inked, line, sprite } from '../../../skia/kit.ts';

/** Número pseudoaleatório estável (0..1), para o cenário não mudar entre quadros. */
const noise = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Cenário estático: céu verde, lua e placas do piso. */
export function makeBackground(cell: number) {
  const w = COLS * cell;
  const h = ROWS * cell;
  return sprite((c) => {
    const sky = Skia.Paint();
    sky.setShader(
      Skia.Shader.MakeRadialGradient(
        { x: w / 2, y: cell * 2.8 },
        h * 0.85,
        [Skia.Color('#2b5c3f'), Skia.Color(C.bg), Skia.Color(C.bgDeep)],
        [0, 0.45, 1],
        TileMode.Clamp,
      ),
    );
    c.drawRect(Skia.XYWHRect(0, 0, w, h), sky);

    const moonY = cell * 3;
    for (let i = 3; i >= 1; i--) c.drawCircle(w / 2, moonY, cell * (2.7 + i * 0.3), fill(C.moon, 0.06));
    c.drawCircle(w / 2, moonY, cell * 2.7, fill(C.moon, 0.34));
    for (const [dx, dy, r] of [[-1.3, -0.4, 0.45], [0.9, 0.9, 0.65], [1.4, -1.1, 0.25], [-0.5, 1.4, 0.3]]) {
      c.drawCircle(w / 2 + dx * cell, moonY + dy * cell, r * cell, fill(C.strawDark, 0.14));
    }

    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const n = y * COLS + x;
        const left = x * cell;
        const top = y * cell;
        const tile = Skia.RRectXY(Skia.XYWHRect(left + 1.5, top + 1.5, cell - 3, cell - 3), 4, 4);
        c.drawRRect(tile, fill(C.ink, noise(n) * 0.22));
        c.drawRRect(tile, line(C.teal, 1, 0.22));
        // trilhas de circuito e rebites em algumas placas
        const kind = noise(n + 99);
        if (kind < 0.14) {
          c.drawLine(left + cell * 0.2, top + cell * 0.75, left + cell * 0.45, top + cell * 0.75, line(C.teal, 2, 0.35));
          c.drawLine(left + cell * 0.45, top + cell * 0.75, left + cell * 0.65, top + cell * 0.55, line(C.teal, 2, 0.35));
          c.drawCircle(left + cell * 0.69, top + cell * 0.51, cell * 0.05, line(C.teal, 1.5, 0.45));
        } else if (kind > 0.9) {
          c.drawCircle(left + cell * 0.18, top + cell * 0.18, 1.8, fill(C.straw, 0.55));
          c.drawCircle(left + cell * 0.82, top + cell * 0.82, 1.8, fill(C.straw, 0.55));
        }
      }
    }

    // sucata nas bordas
    for (let i = 0; i < 6; i++) {
      const side = i % 2 ? w : 0;
      const y = h * (0.12 + noise(i + 7) * 0.8);
      const dir = side ? -1 : 1;
      inked(c, [[side, y], [side + dir * cell * 0.3, y + 4], [side + dir * cell * 0.25, y + cell * 0.6], [side, y + cell * 0.7]], C.tealDark, 2);
      disc(c, side + dir * cell * 0.14, y + cell * 0.3, cell * 0.06, C.visor, 1.5);
    }
  }, Math.max(w, h));
}
