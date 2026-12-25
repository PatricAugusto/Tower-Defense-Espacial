import { Canvas, Group, Picture } from '@shopify/react-native-skia';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, FadeIn, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Panel } from '../../../domain/story/script.ts';
import { SCENE_H, SCENE_W, sceneArt } from './scenes.ts';
import { Button } from '../../components/Button.tsx';
import { COLORS } from '../../theme.ts';

/** Quadro desenhado em código, com um zoom lento. */
function SceneView({ panel, width }: { panel: Panel; width: number }) {
  const picture = useMemo(() => sceneArt(panel.scene), [panel.scene]);
  const zoom = useSharedValue(1);
  useEffect(() => {
    zoom.set(withTiming(1.1, { duration: 9000, easing: Easing.out(Easing.quad) }));
  }, [zoom]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: zoom.get() }] }));
  const scale = width / SCENE_W;

  return (
    <View style={[styles.frame, { width: width + 8, height: SCENE_H * scale + 8 }]}>
      <Animated.View style={style}>
        <Canvas style={{ width, height: SCENE_H * scale }}>
          <Group transform={[{ scale }]}>
            <Picture picture={picture} />
          </Group>
        </Canvas>
      </Animated.View>
    </View>
  );
}

export function StoryPlayer({ panels, onDone }: { panels: Panel[]; onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const window = useWindowDimensions();
  const width = Math.min(window.width - 48, (window.height * 0.58 * SCENE_W) / SCENE_H);
  const panel = panels[index];
  const last = index === panels.length - 1;
  const advance = () => (last ? onDone() : setIndex(index + 1));

  return (
    <SafeAreaView style={styles.screen}>
      <Pressable style={styles.body} onPress={advance}>
        <Animated.View key={index} entering={FadeIn.duration(500)} style={styles.panel}>
          <SceneView panel={panel} width={width} />
          <View style={[styles.caption, { width: width + 8 }]}>
            {panel.speaker && <Text style={styles.speaker}>{panel.speaker}</Text>}
            <Text style={styles.text}>{panel.text}</Text>
          </View>
        </Animated.View>
      </Pressable>
      <View style={styles.footer}>
        <Button label="Pular" onPress={onDone} />
        <Text style={styles.count}>
          {index + 1} / {panels.length}
        </Text>
        <Button label={last ? 'Continuar' : 'Próximo'} onPress={advance} primary />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.ink },
  body: { flex: 1, justifyContent: 'center' },
  panel: { alignItems: 'center', gap: 12 },
  frame: { borderWidth: 4, borderColor: COLORS.straw, borderRadius: 6, overflow: 'hidden' },
  caption: { backgroundColor: COLORS.bandage, borderRadius: 6, padding: 14, gap: 4 },
  speaker: { color: COLORS.cableDark, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 2 },
  text: { color: COLORS.ink, fontSize: 17, lineHeight: 24, fontWeight: '600' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20 },
  count: { color: COLORS.dim },
});
