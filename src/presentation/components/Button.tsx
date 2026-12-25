import { Pressable, StyleSheet, Text } from 'react-native';
import { COLORS } from '../theme.ts';

type Props = {
  label: string;
  onPress: () => void;
  primary?: boolean;
  grow?: boolean;
  disabled?: boolean;
};

export function Button({ label, onPress, primary, grow, disabled }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        primary && styles.primary,
        grow && styles.grow,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.text, primary && styles.primaryText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: COLORS.panel,
    borderColor: COLORS.ink,
    borderWidth: 3,
    borderBottomWidth: 6,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  primary: { backgroundColor: COLORS.straw },
  grow: { flex: 1 },
  disabled: { opacity: 0.45 },
  pressed: { borderBottomWidth: 3, marginTop: 3 },
  text: { color: COLORS.text, fontSize: 16, fontWeight: '900', letterSpacing: 1 },
  primaryText: { color: COLORS.ink },
});
