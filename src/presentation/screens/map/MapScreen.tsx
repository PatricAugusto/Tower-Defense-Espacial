import { Canvas, Picture } from '@shopify/react-native-skia';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LEVELS } from '../../../domain/campaign/levels.ts';
import { isUnlocked, MAX_MOONS_PER_LEVEL, totalMoons } from '../../../domain/campaign/progress.ts';
import { availableMoons } from '../../../domain/upgrades/rules.ts';
import { Button } from '../../components/Button.tsx';
import { MoonRating } from '../../components/MoonRating.tsx';
import { useProfile } from '../../hooks/useProfile.ts';
import { COLORS } from '../../theme.ts';
import { drawMap, spot } from './mapArt.ts';

const SOON = ['Chuva de estática', 'Duas portas', 'A marionete', 'Subida', 'A Tecelã'];
const NODES = [...LEVELS.map((level) => level.name), ...SOON];

export function MapScreen() {
  const [{ progress, upgrades }] = useProfile();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const picture = useMemo(() => drawMap(size.w, size.h, NODES.length), [size]);
  const free = availableMoons(progress, upgrades);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Button label="‹" onPress={() => router.back()} />
        <Text style={styles.title}>A subida</Text>
        <Text style={styles.total}>
          ● {totalMoons(progress)}/{LEVELS.length * MAX_MOONS_PER_LEVEL}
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
              {earned > 0 && <MoonRating earned={earned} style={styles.moons} />}
            </Pressable>
          );
        })}
      </View>
      <View style={styles.footer}>
        <Button label={free > 0 ? `Melhorias · ${free} ● livre${free > 1 ? 's' : ''}` : 'Melhorias'} primary={free > 0} onPress={() => router.push('/upgrades')} />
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
  moons: { fontSize: 13 },
  footer: { padding: 14 },
});
