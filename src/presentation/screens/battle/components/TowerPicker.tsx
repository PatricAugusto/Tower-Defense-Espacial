import { Pressable, StyleSheet, Text } from 'react-native';
import type { TowerKind, TowerSpec } from '../../../../domain/game/towers.ts';
import { COLORS } from '../../../theme.ts';

type Props = {
  options: TowerKind[];
  specs: Record<TowerKind, TowerSpec>;
  chosen: TowerKind;
  credits: number;
  onChoose: (kind: TowerKind) => void;
};

export function TowerPicker({ options, specs, chosen, credits, onChoose }: Props) {
  return options.map((option) => (
    <Pressable
      key={option}
      accessibilityRole="button"
      accessibilityState={{ selected: chosen === option }}
      onPress={() => onChoose(option)}
      style={[styles.tower, chosen === option && styles.active]}
    >
      <Text style={styles.name}>{specs[option].name}</Text>
      <Text style={[styles.cost, credits < specs[option].cost && styles.poor]}>{specs[option].cost}</Text>
    </Pressable>
  ));
}

const styles = StyleSheet.create({
  tower: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', backgroundColor: COLORS.panel, borderWidth: 3, borderColor: COLORS.ink, borderRadius: 10, padding: 10 },
  active: { borderColor: COLORS.moon, backgroundColor: COLORS.tealDark },
  name: { color: COLORS.text, fontWeight: '900' },
  cost: { color: COLORS.straw, fontWeight: '900' },
  poor: { color: COLORS.danger },
});
