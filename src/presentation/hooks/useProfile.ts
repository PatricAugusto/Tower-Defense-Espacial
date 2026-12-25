import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import type { Profile } from '../../application/ports/profileRepository.ts';
import { profileService } from '../../composition.ts';

/** Perfil salvo, relido sempre que a tela volta a ficar visível. */
export function useProfile() {
  const [profile, setProfile] = useState<Profile>({ progress: {}, upgrades: {} });
  useFocusEffect(useCallback(() => setProfile(profileService.load()), []));
  return [profile, setProfile] as const;
}
