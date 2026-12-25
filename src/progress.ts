import Storage from 'expo-sqlite/kv-store';
import type { Progress } from './game/campaign.ts';

const KEY = 'firewall.progress.v1';

export function loadProgress(): Progress {
  try {
    return JSON.parse(Storage.getItemSync(KEY) ?? '{}');
  } catch {
    return {}; // dado corrompido: recomeça em vez de travar o app
  }
}

export function saveProgress(progress: Progress) {
  Storage.setItemSync(KEY, JSON.stringify(progress));
}
