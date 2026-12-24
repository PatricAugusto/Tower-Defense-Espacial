import { SafeAreaView } from 'react-native-safe-area-context';
import { GameScreen } from '../ui/GameScreen.tsx';
import { COLORS } from '../ui/theme.ts';

export default function GameRoute() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <GameScreen />
    </SafeAreaView>
  );
}
