import { Text, type StyleProp, type TextStyle } from 'react-native';
import { MAX_MOONS_PER_LEVEL } from '../../domain/campaign/progress.ts';
import { COLORS } from '../theme.ts';

/** Luas preenchidas (conquistadas) e vazias. Também serve para níveis de melhoria. */
export function MoonRating({
  earned,
  total = MAX_MOONS_PER_LEVEL,
  style,
}: {
  earned: number;
  total?: number;
  style?: StyleProp<TextStyle>;
}) {
  return <Text style={[{ color: COLORS.moon }, style]}>{'●'.repeat(earned) + '○'.repeat(total - earned)}</Text>;
}
