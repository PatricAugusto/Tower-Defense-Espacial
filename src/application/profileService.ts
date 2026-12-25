import { moonsFor, recordVictory } from '../domain/campaign/progress.ts';
import type { UpgradeId } from '../domain/upgrades/catalog.ts';
import { loadoutFor, purchase } from '../domain/upgrades/rules.ts';
import type { Profile, ProfileRepository } from './ports/profileRepository.ts';

/** Casos de uso sobre o perfil do jogador. */
export function createProfileService(repository: ProfileRepository) {
  return {
    load: (): Profile => repository.load(),

    /** Equipamento com que o jogador entra na próxima fase. */
    loadout: () => loadoutFor(repository.load().upgrades),

    /** Guarda o resultado de uma fase vencida (fica a melhor marca). */
    winLevel(levelId: number, lives: number) {
      const profile = repository.load();
      repository.save({ ...profile, progress: recordVictory(profile.progress, levelId, moonsFor(lives)) });
    },

    buyUpgrade(id: UpgradeId): Profile {
      const profile = repository.load();
      const upgrades = purchase(profile.progress, profile.upgrades, id);
      if (!upgrades) return profile;
      const next = { ...profile, upgrades };
      repository.save(next);
      return next;
    },

    /** Devolve todas as luas gastas. */
    resetUpgrades(): Profile {
      const next = { ...repository.load(), upgrades: {} };
      repository.save(next);
      return next;
    },
  };
}
