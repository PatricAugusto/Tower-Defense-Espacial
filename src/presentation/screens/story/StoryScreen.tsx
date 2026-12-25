import { router } from 'expo-router';
import { OUTRO, STORY } from '../../../domain/story/script.ts';
import { StoryPlayer } from './StoryPlayer.tsx';

/** `chapter` é o número da fase, ou 'fim' para o encerramento do ato. */
export function StoryScreen({ chapter }: { chapter: string }) {
  const panels = chapter === 'fim' ? undefined : STORY[Number(chapter)];

  return (
    <StoryPlayer
      key={chapter}
      panels={panels ?? OUTRO}
      onDone={() => (panels ? router.replace(`/game/${chapter}`) : router.back())}
    />
  );
}
