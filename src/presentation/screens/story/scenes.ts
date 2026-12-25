import { Skia, TileMode, type SkCanvas } from '@shopify/react-native-skia';
import type { Scene } from '../../../domain/story/script.ts';
import { COLORS as C } from '../../theme.ts';
import { curve, fill, inked, line, path, polygon, sprite } from '../../skia/kit.ts';
import { OBSTACLES } from '../../skia/obstacles.ts';
import { carcacaBody, lume, reflexo, ronin, towerHat, virusBody } from '../../skia/sprites.ts';

/** Os quadros são desenhados numa folha de 360x480. */
export const SCENE_W = 360;
export const SCENE_H = 480;

function place(c: SkCanvas, picture: typeof ronin, x: number, y: number, scale: number, turn = 0) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  if (turn) c.rotate(turn, 0, 0);
  c.drawPicture(picture);
  c.restore();
}

function sky(c: SkCanvas, inner: string, outer: string, cy = 160) {
  const paint = Skia.Paint();
  paint.setShader(
    Skia.Shader.MakeRadialGradient({ x: 180, y: cy }, 380, [Skia.Color(inner), Skia.Color(outer)], [0, 1], TileMode.Clamp),
  );
  c.drawRect(Skia.XYWHRect(0, 0, SCENE_W, SCENE_H), paint);
}

function moon(c: SkCanvas, x: number, y: number, r: number) {
  c.drawCircle(x, y, r * 1.25, fill(C.moon, 0.1));
  c.drawCircle(x, y, r, fill(C.moon));
  for (const [dx, dy, s] of [[-0.4, -0.2, 0.18], [0.3, 0.35, 0.25], [0.45, -0.4, 0.1]]) {
    c.drawCircle(x + dx * r, y + dy * r, s * r, fill(C.straw, 0.25));
  }
}

function hills(c: SkCanvas, y: number, color: string) {
  inked(c, [[0, y], [60, y - 30], [130, y + 8], [210, y - 22], [290, y + 4], [360, y - 26], [360, 480], [0, 480]], color);
}

const draw: Record<Scene, (c: SkCanvas) => void> = {
  sucata: (c) => {
    sky(c, '#2f6144', C.bgDeep);
    moon(c, 180, 170, 120);
    hills(c, 330, C.tealDark);
    place(c, ronin, 180, 320, 2.4, -8);
    // visor apagado
    c.save();
    c.translate(180, 320);
    c.rotate(-8, 0, 0);
    c.drawRect(Skia.XYWHRect(-8, -25, 58, 24), fill(C.ink));
    c.restore();
    hills(c, 400, C.bg);
    [[60, 390, 1.5], [300, 410, 1.8], [190, 440, 1.3], [110, 455, 1]].forEach(([x, y, s], i) =>
      place(c, OBSTACLES[1][i % OBSTACLES[1].length], x, y, s),
    );
  },
  visor: (c) => {
    sky(c, '#1f4a35', C.ink, 240);
    place(c, ronin, 150, 300, 7.5);
    for (const x of [172, 255]) {
      c.drawCircle(x, 259, 66, fill(C.visor, 0.16));
      c.drawCircle(x, 259, 34, fill(C.visor, 0.35));
    }
  },
  olho: (c) => {
    sky(c, '#14362c', '#030a07', 240);
    place(c, virusBody, 200, 230, 4.2, 100);
    c.drawCircle(195, 275, 90, fill(C.danger, 0.2));
    place(c, virusBody, 62, 370, 1.4, 70);
    c.drawCircle(64, 386, 26, fill(C.danger, 0.3));
    for (const [x, y] of [[300, 90], [322, 92], [52, 130], [68, 128]]) c.drawCircle(x, y, 4, fill(C.danger));
  },
  lanterna: (c) => {
    sky(c, '#3a5c3c', C.bgDeep, 230);
    c.drawCircle(180, 230, 130, fill(C.moon, 0.14));
    place(c, lume, 180, 230, 3.2, 10);
    const cables: [number, number, number, number][] = [[0, 90, 360, 290], [0, 340, 360, 150], [70, 0, 250, 480], [330, 0, 90, 480]];
    for (const [x1, y1, x2, y2] of cables) {
      const wire = curve(x1, y1, [180, 300, x2, y2]);
      c.drawPath(wire, line(C.ink, 11));
      c.drawPath(wire, line(C.cable, 6));
    }
    hills(c, 440, C.bg);
  },
  carcaca: (c) => {
    sky(c, '#4a2f2a', '#08110d', 180);
    moon(c, 180, 110, 80);
    for (const x of [70, 130, 180, 235, 300]) c.drawLine(x, 0, 180 + (x - 180) * 0.45, 220, line(C.cable, 3));
    place(c, carcacaBody, 180, 260, 3, -6);
    hills(c, 390, C.bg);
    place(c, ronin, 75, 408, 0.9);
  },
  fios: (c) => {
    sky(c, '#2b4a5c', '#050d14', 130);
    moon(c, 180, 140, 105);
    // silhueta da Tecelã contra a lua
    inked(c, [[152, 222], [166, 140], [180, 118], [194, 140], [208, 222]], C.ink);
    c.drawCircle(180, 112, 17, fill(C.ink));
    c.drawCircle(174, 110, 2.5, fill(C.danger));
    c.drawCircle(186, 110, 2.5, fill(C.danger));
    for (const [x, y] of polygon(11, 320, 0.4)) {
      const thread = path([[180, 165], [180 + x, 165 + Math.abs(y)]], false);
      c.drawPath(thread, line(C.cable, 2));
    }
    inked(c, [[0, 420], [40, 420], [40, 370], [95, 370], [95, 405], [150, 405], [150, 350], [195, 350], [195, 415], [255, 415], [255, 365], [310, 365], [310, 400], [360, 400], [360, 480], [0, 480]], C.ink);
    for (const [x, y] of [[60, 390], [72, 410], [168, 372], [280, 385], [325, 425]]) c.drawRect(Skia.XYWHRect(x, y, 6, 8), fill(C.moon, 0.8));
  },
  cidade: (c) => {
    sky(c, '#244e6e', '#060a16', 130);
    moon(c, 270, 90, 40);
    for (let i = 0; i < 6; i++) {
      const x = i * 62 - 6;
      const top = 190 + ((i * 7) % 5) * 26;
      inked(c, [[x, top], [x + 56, top - 8], [x + 56, 480], [x, 480]], i % 2 ? '#0b1022' : '#131a33');
      for (let k = 0; k < 6; k++) c.drawRect(Skia.XYWHRect(x + 12 + (k % 2) * 24, top + 20 + k * 30, 7, 10), fill((i + k) % 4 ? C.moon : C.neon, 0.75));
    }
    for (const y of [230, 300, 380]) c.drawPath(curve(0, y, [180, y + 60, 360, y - 20]), line(C.cable, 4));
    for (let i = 0; i < 90; i++) {
      const x = (i * 137.5) % 360;
      const y = (i * 211) % 480;
      c.drawLine(x, y, x - 3, y - 16, line('#8fb4e0', 1.5, 0.4));
    }
    place(c, ronin, 90, 415, 0.8);
  },
  desenho: (c) => {
    sky(c, '#3a3550', '#0a0a14', 240);
    // parede com o papel antigo
    inked(c, [[50, 70], [312, 60], [318, 400], [44, 412]], C.bandage, 5);
    place(c, towerHat, 180, 210, 3.4, -6);
    for (const y of [330, 348, 366]) c.drawLine(90, y, 240 - (y % 40), y - 3, line(C.bandageDark, 3));
    // a assinatura: T.
    c.drawPath(curve(248, 356, [270, 350, 292, 356]), line(C.cableDark, 6));
    c.drawPath(curve(272, 354, [268, 376, 262, 390]), line(C.cableDark, 6));
    c.drawCircle(292, 388, 4, fill(C.cableDark));
    place(c, lume, 300, 90, 1.4, 12);
  },
  reflexo: (c) => {
    sky(c, '#3b1f46', '#07060f', 150);
    moon(c, 180, 150, 95);
    for (const x of [90, 140, 180, 220, 270]) c.drawLine(x, 0, 180 + (x - 180) * 0.4, 230, line(C.neon, 2));
    place(c, reflexo, 180, 280, 2.6);
    // a ponte
    inked(c, [[0, 390], [360, 390], [360, 480], [0, 480]], '#0b1022');
    for (let x = 20; x < 360; x += 55) c.drawLine(x, 390, x + 25, 480, line(C.ink, 5));
    place(c, ronin, 70, 405, 0.9);
  },
};

export const sceneArt = (scene: Scene) => sprite(draw[scene], SCENE_H);
