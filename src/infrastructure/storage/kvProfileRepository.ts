import Storage from 'expo-sqlite/kv-store';
import type { ProfileRepository } from '../../application/ports/profileRepository.ts';

// A chave de progresso é a mesma de antes, para não apagar o que já foi jogado.
const PROGRESS_KEY = 'firewall.progress.v1';
const UPGRADES_KEY = 'firewall.upgrades.v1';

function read(key: string) {
  try {
    return JSON.parse(Storage.getItemSync(key) ?? '{}') ?? {};
  } catch {
    return {}; // dado corrompido: recomeça em vez de travar o app
  }
}

export const kvProfileRepository: ProfileRepository = {
  load: () => ({ progress: read(PROGRESS_KEY), upgrades: read(UPGRADES_KEY) }),
  save: ({ progress, upgrades }) => {
    Storage.setItemSync(PROGRESS_KEY, JSON.stringify(progress));
    Storage.setItemSync(UPGRADES_KEY, JSON.stringify(upgrades));
  },
};
