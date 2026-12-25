import { useLocalSearchParams } from 'expo-router';
import { StoryScreen } from '../../presentation/screens/story/StoryScreen.tsx';

export default function StoryRoute() {
  const { level } = useLocalSearchParams<{ level: string }>();
  return <StoryScreen chapter={level} />;
}
