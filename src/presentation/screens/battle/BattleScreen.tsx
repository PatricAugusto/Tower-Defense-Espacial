import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LEVELS } from '../../../domain/campaign/levels.ts';
import { refundFor } from '../../../domain/game/building.ts';
import type { Level } from '../../../domain/game/level.ts';
import { Button } from '../../components/Button.tsx';
import { COLORS } from '../../theme.ts';
import { Board } from './components/Board.tsx';
import { Hud } from './components/Hud.tsx';
import { ResultOverlay } from './components/ResultOverlay.tsx';
import { SpeechBox } from './components/SpeechBox.tsx';
import { TowerPicker } from './components/TowerPicker.tsx';
import { useBattle } from './useBattle.ts';

export function BattleScreen({ level }: { level: Level }) {
  const battle = useBattle(level);
  const { hud, over, selected, loadout } = battle;

  const proceed = () => {
    const next = LEVELS.find((other) => other.id === level.id + 1);
    router.replace(next ? `/story/${next.id}` : '/story/fim');
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        <Hud
          credits={hud.credits}
          lives={hud.lives}
          wave={hud.wave}
          waves={level.waves.length}
          onExit={() => router.back()}
        />
        <SpeechBox message={battle.message} />
        <Board picture={battle.picture} cell={battle.cell} onCellSize={battle.setCell} onTap={battle.tapBoard} />

        <View style={styles.row}>
          <TowerPicker
            options={level.towers}
            specs={loadout.towers}
            chosen={battle.kind}
            credits={hud.credits}
            onChoose={battle.setKind}
          />
          {selected && !over && (
            <Button label={`Vender +${refundFor(loadout.towers[selected.kind])}`} onPress={battle.sellSelected} />
          )}
        </View>

        <View style={styles.row}>
          <Button label={`${battle.speed}x`} onPress={battle.toggleSpeed} />
          <Button
            grow
            primary
            label={hud.phase === 'wave' ? 'Em combate' : 'Iniciar onda'}
            disabled={hud.phase !== 'build'}
            onPress={battle.startWave}
          />
        </View>

        {over && (
          <ResultOverlay
            won={hud.phase === 'won'}
            lives={hud.lives}
            onContinue={proceed}
            onRetry={battle.restart}
            onUpgrades={() => router.push('/upgrades')}
            onExit={() => router.back()}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  content: { flex: 1, padding: 10, gap: 8 },
  row: { flexDirection: 'row', gap: 8 },
});
