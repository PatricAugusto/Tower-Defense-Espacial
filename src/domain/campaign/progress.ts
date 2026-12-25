import { LEVELS } from './levels.ts';

export type Progress = Record<number, number>; // fase -> luas (1 a 3)

export const MAX_MOONS_PER_LEVEL = 3;

export const moonsFor = (lives: number) => (lives >= 9 ? 3 : lives >= 5 ? 2 : lives > 0 ? 1 : 0);

export const totalMoons = (progress: Progress) =>
  Object.values(progress).reduce((sum, moons) => sum + moons, 0);

export const isUnlocked = (progress: Progress, id: number) =>
  id === LEVELS[0].id || (progress[id - 1] ?? 0) > 0;

export const recordVictory = (progress: Progress, id: number, moons: number): Progress => ({
  ...progress,
  [id]: Math.max(progress[id] ?? 0, moons),
});
