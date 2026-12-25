import { Skia, TileMode, type SkCanvas } from '@shopify/react-native-skia';
import { COLS, ROWS } from '../../../../domain/game/board.ts';
import { COLORS as C } from '../../../theme.ts';
import { curve, fill, inked, line, sprite } from '../../../skia/kit.ts';

/** Número pseudoaleatório estável (0..1), para o cenário não mudar entre quadros. */
const noise = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Juncos nas margens do pântano. */
function reeds(c: SkCanvas, cell: number, w: number, h: number) {
  for (let i = 0; i < 16; i++) {
    const side = i % 2 ? w : 0;
    const dir = side ? -1 : 1;
    const y = h * (0.08 + noise(i + 7) * 0.9);
    const tip = side + dir * cell * (0.08 + noise(i) * 0.2);
    c.drawLine(side, y + cell * 0.5, tip, y, line(C.tealDark, 2.5, 0.8));
  }
}

/** Prédios amarrados uns aos outros nas margens da cidade. */
function skyline(c: SkCanvas, cell: number, w: number, h: number) {
  for (let i = 0; i < 8; i++) {
    const side = i % 2 ? w : 0;
    const dir = side ? -1 : 1;
    const y = h * (i / 8) + cell * noise(i);
    const reach = cell * (0.25 + noise(i + 3) * 0.25);
    inked(c, [[side, y], [side + dir * reach, y], [side + dir * reach, y + cell * 1.3], [side, y + cell * 1.3]], '#0b1022', 2);
    for (let k = 0; k < 3; k++) {
      c.drawRect(Skia.XYWHRect(side + dir * reach * 0.5 - 2, y + cell * (0.2 + k * 0.35), 4, 5), fill(k === i % 3 ? C.neon : C.moon, 0.7));
    }
  }
  for (const y of [0.22, 0.58, 0.81]) c.drawPath(curve(0, h * y, [w / 2, h * y + cell, w, h * y - cell * 0.4]), line(C.ink, 2, 0.6));
}

const THEMES = {
  // Pântano: céu verde e lua grande.
  1: { sky: ['#2b5c3f', C.bg, C.bgDeep], tile: C.teal, moon: 2.7 },
  // Cidade: azul-petróleo, lua menor e néon.
  2: { sky: ['#1f4560', '#101c33', '#070b17'], tile: '#5f7fb0', moon: 1.6 },
};

/** Cenário estático: céu, lua e placas do piso. */
export function makeBackground(cell: number, act: 1 | 2) {
  const theme = THEMES[act];
  const w = COLS * cell;
  const h = ROWS * cell;
  return sprite((c) => {
    const sky = Skia.Paint();
    sky.setShader(
      Skia.Shader.MakeRadialGradient(
        { x: w / 2, y: cell * 2.8 },
        h * 0.85,
        theme.sky.map((color) => Skia.Color(color)),
        [0, 0.45, 1],
        TileMode.Clamp,
      ),
    );
    c.drawRect(Skia.XYWHRect(0, 0, w, h), sky);

    const moonY = cell * 3;
    const r = theme.moon;
    for (let i = 3; i >= 1; i--) c.drawCircle(w / 2, moonY, cell * (r + i * 0.3), fill(C.moon, 0.06));
    c.drawCircle(w / 2, moonY, cell * r, fill(C.moon, 0.34));
    for (const [dx, dy, size] of [[-0.48, -0.15, 0.17], [0.33, 0.33, 0.24], [0.52, -0.4, 0.09], [-0.18, 0.52, 0.11]]) {
      c.drawCircle(w / 2 + dx * r * cell, moonY + dy * r * cell, size * r * cell, fill(C.strawDark, 0.14));
    }

    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const n = y * COLS + x;
        const left = x * cell;
        const top = y * cell;
        const tile = Skia.RRectXY(Skia.XYWHRect(left + 1.5, top + 1.5, cell - 3, cell - 3), 4, 4);
        c.drawRRect(tile, fill(C.ink, noise(n) * 0.22));
        c.drawRRect(tile, line(theme.tile, 1, 0.22));
        // trilhas de circuito e rebites em algumas placas
        const kind = noise(n + 99);
        if (kind < 0.14) {
          c.drawLine(left + cell * 0.2, top + cell * 0.75, left + cell * 0.45, top + cell * 0.75, line(theme.tile, 2, 0.35));
          c.drawLine(left + cell * 0.45, top + cell * 0.75, left + cell * 0.65, top + cell * 0.55, line(theme.tile, 2, 0.35));
          c.drawCircle(left + cell * 0.69, top + cell * 0.51, cell * 0.05, line(theme.tile, 1.5, 0.45));
        } else if (kind > 0.9) {
          c.drawCircle(left + cell * 0.18, top + cell * 0.18, 1.8, fill(C.straw, 0.55));
          c.drawCircle(left + cell * 0.82, top + cell * 0.82, 1.8, fill(C.straw, 0.55));
        }
      }
    }

    if (act === 1) reeds(c, cell, w, h);
    else skyline(c, cell, w, h);
  }, Math.max(w, h));
}
