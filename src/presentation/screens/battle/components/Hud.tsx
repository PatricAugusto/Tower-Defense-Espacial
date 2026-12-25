import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { RONIN_ART } from '../../../assets.ts';
import { COLORS } from '../../../theme.ts';

type Props = {
  credits: number;
  lives: number;
  wave: number;
  waves: number;
  onExit: () => void;
};

export function Hud({ credits, lives, wave, waves, onExit }: Props) {
  return (
    <View style={styles.row}>
      <Pressable accessibilityRole="button" accessibilityLabel="Voltar ao mapa" onPress={onExit}>
        <Image source={RONIN_ART} style={styles.portrait} />
        <Text style={styles.back}>‹ mapa</Text>
      </Pressable>
      <Stat label="CRÉDITOS" value={String(credits)} color={COLORS.straw} />
      <Stat label="RONIN" value={String(lives)} color={lives > 3 ? COLORS.visor : COLORS.danger} />
      <Stat label="ONDA" value={`${wave}/${waves}`} color={COLORS.moon} />
    </View>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  portrait: { width: 58, height: 58, borderRadius: 10, borderWidth: 3, borderColor: COLORS.straw },
  back: { position: 'absolute', bottom: 3, alignSelf: 'center', color: COLORS.text, fontSize: 10, fontWeight: '900', textShadowColor: COLORS.ink, textShadowRadius: 4 },
  stat: {
    flex: 1,
    height: 58,
    backgroundColor: COLORS.panel,
    borderColor: COLORS.ink,
    borderWidth: 3,
    borderTopColor: COLORS.teal,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statLabel: { color: COLORS.dim, fontSize: 10, letterSpacing: 1.5, fontWeight: '700' },
  statValue: { fontSize: 20, fontWeight: '900' },
});
