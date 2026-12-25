import { router, useLocalSearchParams } from 'expo-router';
import { OUTRO, STORY } from '../../story.ts';
import { StoryPlayer } from '../../ui/StoryPlayer.tsx';

export default function StoryRoute() {
  const { level } = useLocalSearchParams<{ level: string }>();
  const panels = level === 'fim' ? OUTRO : STORY[Number(level)];

  return (
    <StoryPlayer
      key={level}
      panels={panels ?? OUTRO}
      onDone={() => (panels && level !== 'fim' ? router.replace(`/game/${level}`) : router.back())}
    />
  );
}
