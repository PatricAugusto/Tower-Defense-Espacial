import { Redirect, useLocalSearchParams } from 'expo-router';
import { levelById } from '../../domain/campaign/levels.ts';
import { BattleScreen } from '../../presentation/screens/battle/BattleScreen.tsx';

export default function GameRoute() {
  const params = useLocalSearchParams<{ level: string }>();
  const level = levelById(Number(params.level));
  if (!level) return <Redirect href="/map" />;

  return <BattleScreen key={level.id} level={level} />;
}
