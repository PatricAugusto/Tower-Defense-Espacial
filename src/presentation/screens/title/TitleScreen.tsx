import { Canvas, LinearGradient, Rect, vec } from '@shopify/react-native-skia';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RONIN_ART } from '../../assets.ts';
import { Button } from '../../components/Button.tsx';
import { COLORS } from '../../theme.ts';

// Mesmo verde das bordas da ilustração, para ela se fundir com a tela.
const BACKDROP = '#0f2a22';
const FADE = 90;

/** Degradê que esconde a borda de cima ou de baixo da ilustração. */
function Fade({ width, edge }: { width: number; edge: 'top' | 'bottom' }) {
  const colors = [BACKDROP, `${BACKDROP}00`];
  return (
    <Canvas style={[styles.fade, { [edge]: 0 }]}>
      <Rect x={0} y={0} width={width} height={FADE}>
        <LinearGradient
          start={vec(0, 0)}
          end={vec(0, FADE)}
          colors={edge === 'top' ? colors : [...colors].reverse()}
        />
      </Rect>
    </Canvas>
  );
}

export function TitleScreen() {
  const { width } = useWindowDimensions();
  const [artHeight, setArtHeight] = useState(0);
  const side = Math.min(width, artHeight);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>FIREWALL</Text>
        <View style={styles.rule} />
        <Text style={styles.subtitle}>a última sentinela sob a lua</Text>
      </View>
      <View style={styles.art} onLayout={(e) => setArtHeight(e.nativeEvent.layout.height)}>
        <View style={{ width: side, height: side }}>
          <Image source={RONIN_ART} style={{ width: side, height: side }} />
          <Fade width={side} edge="top" />
          <Fade width={side} edge="bottom" />
        </View>
      </View>
      <View style={styles.footer}>
        <Text style={styles.story}>As pragas vêm pelo cabo. Erga o labirinto e proteja o ronin.</Text>
        <Button label="INICIAR VIGÍLIA" onPress={() => router.push('/map')} primary />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: BACKDROP },
  header: { alignItems: 'center', paddingTop: 24, gap: 8 },
  title: {
    color: COLORS.moon,
    fontSize: 48,
    fontWeight: '900',
    letterSpacing: 8,
    textShadowColor: COLORS.cableDark,
    textShadowOffset: { width: 4, height: 4 },
    textShadowRadius: 1,
  },
  rule: { width: 180, height: 3, backgroundColor: COLORS.cable },
  subtitle: { color: COLORS.straw, fontSize: 13, letterSpacing: 2, textTransform: 'uppercase' },
  art: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  fade: { position: 'absolute', left: 0, right: 0, height: FADE },
  footer: { padding: 20, gap: 14 },
  story: { color: COLORS.dim, textAlign: 'center' },
});
