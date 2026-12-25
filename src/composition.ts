/** Único lugar que liga os casos de uso às implementações concretas. */
import { createProfileService } from './application/profileService.ts';
import { kvProfileRepository } from './infrastructure/storage/kvProfileRepository.ts';

export const profileService = createProfileService(kvProfileRepository);
