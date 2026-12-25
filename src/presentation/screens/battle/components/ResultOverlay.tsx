import { StyleSheet, Text } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { moonsFor } from '../../../../domain/campaign/progress.ts';
import { Button } from '../../../components/Button.tsx';
import { MoonRating } from '../../../components/MoonRating.tsx';
import { COLORS } from '../../../theme.ts';

type Props = {
  won: boolean;
  lives: number;
  onContinue: () => void;
  onRetry: () => void;
  onUpgrades: () => void;
  onExit: () => void;
};

/** Cartão de vitória ou derrota sobre a partida. */
export function ResultOverlay({ won, lives, onContinue, onRetry, onUpgrades, onExit }: Props) {
  return (
    <Animated.View entering={FadeIn.delay(600)} style={styles.overlay}>
      <Animated.View entering={ZoomIn.delay(700)} style={styles.card}>
        <Text style={styles.title}>{won ? 'Fase vencida' : 'Kiro caiu'}</Text>
        {won && <MoonRating earned={moonsFor(lives)} style={styles.moons} />}
        <Text style={styles.text}>
          {won
            ? `O ronin terminou com ${lives} de vida.`
            : 'As pragas corromperam o ronin. Tente um labirinto mais longo.'}
        </Text>
        {won && <Button label="Continuar" primary onPress={onContinue} />}
        <Button label="Jogar de novo" primary={!won} onPress={onRetry} />
        <Button label="Melhorias" onPress={onUpgrades} />
        <Button label="Voltar ao mapa" onPress={onExit} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(6,20,15,0.82)', alignItems: 'center', justifyContent: 'center', padding: 28 },
  card: { alignSelf: 'stretch', backgroundColor: COLORS.panel, borderWidth: 4, borderColor: COLORS.straw, borderRadius: 14, padding: 20, gap: 12 },
  title: { color: COLORS.moon, fontSize: 28, fontWeight: '900', textAlign: 'center' },
  moons: { fontSize: 36, textAlign: 'center', letterSpacing: 8 },
  text: { color: COLORS.text, textAlign: 'center' },
});
