import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { profileService } from '../../../composition.ts';
import { UPGRADES } from '../../../domain/upgrades/catalog.ts';
import { availableMoons, nextCost, rankOf, spentMoons } from '../../../domain/upgrades/rules.ts';
import { Button } from '../../components/Button.tsx';
import { MoonRating } from '../../components/MoonRating.tsx';
import { useProfile } from '../../hooks/useProfile.ts';
import { COLORS } from '../../theme.ts';

/** Onde as luas viram melhorias permanentes. */
export function UpgradesScreen() {
  const [{ progress, upgrades }, setProfile] = useProfile();
  const free = availableMoons(progress, upgrades);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Button label="‹" onPress={() => router.back()} />
        <Text style={styles.title}>Melhorias</Text>
        <Text style={styles.total}>● {free}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        <Text style={styles.hint}>
          Cada fase dá até 3 luas. Jogue de novo para conseguir mais e redistribua quando quiser.
        </Text>
        {UPGRADES.map((upgrade) => {
          const rank = rankOf(upgrades, upgrade);
          const cost = nextCost(upgrades, upgrade);
          return (
            <View key={upgrade.id} style={[styles.card, rank > 0 && styles.owned]}>
              <View style={styles.info}>
                <Text style={styles.name}>{upgrade.name}</Text>
                <Text style={styles.description}>{upgrade.description}</Text>
                <MoonRating earned={rank} total={upgrade.costs.length} style={styles.rank} />
              </View>
              <Button
                label={cost === null ? 'Máximo' : `${cost} ●`}
                primary={cost !== null && cost <= free}
                disabled={cost === null || cost > free}
                onPress={() => setProfile(profileService.buyUpgrade(upgrade.id))}
              />
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label="Redefinir melhorias"
          disabled={spentMoons(upgrades) === 0}
          onPress={() => setProfile(profileService.resetUpgrades())}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 8 },
  title: { color: COLORS.moon, fontSize: 22, fontWeight: '900', letterSpacing: 3, textTransform: 'uppercase' },
  total: { color: COLORS.moon, fontSize: 20, fontWeight: '900' },
  list: { padding: 14, gap: 10 },
  hint: { color: COLORS.dim, textAlign: 'center' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.panel, borderWidth: 3, borderColor: COLORS.ink, borderRadius: 12, padding: 14 },
  owned: { borderColor: COLORS.straw },
  info: { flex: 1, gap: 4 },
  name: { color: COLORS.text, fontSize: 17, fontWeight: '900' },
  description: { color: COLORS.dim, fontSize: 13 },
  rank: { fontSize: 16, letterSpacing: 4 },
  footer: { padding: 14 },
});
