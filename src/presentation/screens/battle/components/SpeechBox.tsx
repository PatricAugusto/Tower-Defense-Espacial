import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { COLORS } from '../../../theme.ts';

/** Falas do Lume durante a fase. */
export function SpeechBox({ message }: { message: string }) {
  return (
    <View style={styles.speech}>
      <Text style={styles.speaker}>Lume</Text>
      <Animated.Text key={message} entering={FadeIn} style={styles.message} numberOfLines={2}>
        {message}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  speech: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.bandage, borderRadius: 8, paddingHorizontal: 10, height: 46 },
  speaker: { color: COLORS.cableDark, fontWeight: '900', fontSize: 12, textTransform: 'uppercase' },
  message: { flex: 1, color: COLORS.ink, fontSize: 13, fontWeight: '600' },
});
