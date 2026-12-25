import { Canvas, Picture, Skia, TileMode } from '@shopify/react-native-skia';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { isUnlocked, type Progress } from '../game/campaign.ts';
import { LEVELS } from '../game/levels.ts';
import { loadProgress } from '../progress.ts';
import { curve, fill, inked, line, sprite } from '../ui/art/kit.ts';
import { Button } from '../ui/Button.tsx';
import { COLORS } from '../ui/theme.ts';

const SOON = ['Chuva de estática', 'Duas portas', 'A marionete', 'Subida', 'A Tecelã'];
const NODES = [...LEVELS.map((level) => level.name), ...SOON];

/** Posição de cada fase (fração da área): o cabo sobe em zigue-zague até a lua. */
const spot = (i: number) => ({ x: i % 2 ? 0.68 : 0.32, y: 0.93 - i * 0.108 });

function drawMap(w: number, h: number) {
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
      ...NODES.slice(1).map((_, i): [number, number, number, number] => {
        const [ax, ay] = at(i);
        const [bx, by] = at(i + 1);
        return [ax, (ay + by) / 2, bx, by];
      }),
    );
    c.drawPath(cable, line(COLORS.ink, 12));
    c.drawPath(cable, line(COLORS.cable, 6));
  }, Math.max(w, h));
}

export default function MapScreen() {
  const [progress, setProgress] = useState<Progress>({});
  const [size, setSize] = useState({ w: 0, h: 0 });
  useFocusEffect(useCallback(() => setProgress(loadProgress()), []));
  const picture = useMemo(() => drawMap(size.w, size.h), [size]);
  const moons = Object.values(progress).reduce((sum, value) => sum + value, 0);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Button label="‹" onPress={() => router.back()} />
        <Text style={styles.title}>A subida</Text>
        <Text style={styles.total}>
          ● {moons}/{LEVELS.length * 3}
        </Text>
      </View>
      <View
        style={styles.area}
        onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      >
        <Canvas style={StyleSheet.absoluteFill}>
          <Picture picture={picture} />
        </Canvas>
        {NODES.map((name, i) => {
          const id = i + 1;
          const playable = i < LEVELS.length;
          const open = playable && isUnlocked(progress, id);
          const earned = progress[id] ?? 0;
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={`Fase ${id}: ${name}`}
              disabled={!open}
              onPress={() => router.push(`/story/${id}`)}
              style={[styles.node, { left: spot(i).x * size.w - 80, top: spot(i).y * size.h - 26 }]}
            >
              <View style={[styles.badge, open && styles.badgeOpen, earned > 0 && styles.badgeDone]}>
                <Text style={[styles.number, !open && styles.locked]}>{id}</Text>
              </View>
              <Text style={[styles.name, !open && styles.locked]} numberOfLines={1}>
                {playable ? name : 'em breve'}
              </Text>
              {earned > 0 && <Text style={styles.moons}>{'●'.repeat(earned) + '○'.repeat(3 - earned)}</Text>}
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 8 },
  title: { color: COLORS.moon, fontSize: 22, fontWeight: '900', letterSpacing: 3, textTransform: 'uppercase' },
  total: { color: COLORS.moon, fontSize: 16, fontWeight: '800' },
  area: { flex: 1 },
  node: { position: 'absolute', width: 160, alignItems: 'center' },
  badge: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.panel,
    borderWidth: 3,
    borderColor: COLORS.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeOpen: { backgroundColor: COLORS.straw, borderColor: COLORS.moon },
  badgeDone: { backgroundColor: COLORS.visor },
  number: { color: COLORS.ink, fontSize: 18, fontWeight: '900' },
  name: { color: COLORS.text, fontSize: 12, fontWeight: '800', textShadowColor: COLORS.ink, textShadowRadius: 4 },
  locked: { color: COLORS.dim },
  moons: { color: COLORS.moon, fontSize: 13 },
});
