import { Redirect, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { levelById } from '../../game/levels.ts';
import { GameScreen } from '../../ui/GameScreen.tsx';
import { COLORS } from '../../ui/theme.ts';

export default function GameRoute() {
  const params = useLocalSearchParams<{ level: string }>();
  const level = levelById(Number(params.level));
  if (!level) return <Redirect href="/map" />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <GameScreen key={level.id} level={level} />
    </SafeAreaView>
  );
}
