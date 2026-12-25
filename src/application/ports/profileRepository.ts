import type { Progress } from '../../domain/campaign/progress.ts';
import type { Ranks } from '../../domain/upgrades/rules.ts';

/** Tudo o que o jogador conquistou. */
export type Profile = { progress: Progress; upgrades: Ranks };

export type ProfileRepository = {
  load: () => Profile;
  save: (profile: Profile) => void;
};
