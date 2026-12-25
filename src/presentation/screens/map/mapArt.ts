import { Skia, TileMode } from '@shopify/react-native-skia';
import { curve, fill, inked, line, sprite } from '../../skia/kit.ts';
import { COLORS } from '../../theme.ts';

/** Posição de cada fase (fração da área): o cabo sobe em zigue-zague até a lua. */
export const spot = (i: number) => ({ x: i % 2 ? 0.68 : 0.32, y: 0.93 - i * 0.108 });

export function drawMap(w: number, h: number, nodes: number) {
  return sprite((c) => {
    const sky = Skia.Paint();
    sky.setShader(
      Skia.Shader.MakeLinearGradient(
        { x: 0, y: 0 },
        { x: 0, y: h },
        ['#0a1522', '#123240', COLORS.bg, COLORS.tealDark].map((color) => Skia.Color(color)),
        [0, 0.4, 0.68, 1],
        TileMode.Clamp,
      ),
    );
    c.drawRect(Skia.XYWHRect(0, 0, w, h), sky);
    c.drawCircle(w * 0.8, h * 0.07, w * 0.26, fill(COLORS.moon, 0.15));
    c.drawCircle(w * 0.8, h * 0.07, w * 0.19, fill(COLORS.moon));
    for (let i = 0; i < 40; i++) c.drawCircle((i * i * 97 + i * 41) % w, (i * i * 53 + i * 131) % (h * 0.4), 1.4, fill(COLORS.text, 0.6));
    // prédios do Ato II e morros do pântano
    for (let i = 0; i < 9; i++) {
      const bw = w / 9;
      const top = h * (0.44 + ((i * 7) % 5) * 0.025);
      c.drawRect(Skia.XYWHRect(i * bw + 3, top, bw - 6, h * 0.66 - top), fill(COLORS.ink, 0.45));
      c.drawRect(Skia.XYWHRect(i * bw + bw / 2, top + 12, 4, 6), fill(i % 2 ? '#ff4fa0' : COLORS.visor, 0.8));
    }
    inked(c, [[0, h * 0.7], [w * 0.25, h * 0.66], [w * 0.55, h * 0.71], [w * 0.8, h * 0.66], [w, h * 0.69], [w, h], [0, h]], COLORS.bg);

    const at = (i: number) => [spot(i).x * w, spot(i).y * h] as const;
    const [sx, sy] = at(0);
    const cable = curve(
      sx,
      sy,
      ...Array.from({ length: nodes - 1 }, (_, i): [number, number, number, number] => {
        const [ax, ay] = at(i);
        const [bx, by] = at(i + 1);
        return [ax, (ay + by) / 2, bx, by];
      }),
    );
    c.drawPath(cable, line(COLORS.ink, 12));
    c.drawPath(cable, line(COLORS.cable, 6));
  }, Math.max(w, h));
}
