import { totalMoons, type Progress } from '../campaign/progress.ts';
import { BASE_LOADOUT, type Loadout } from '../game/towers.ts';
import { UPGRADES, type Upgrade, type UpgradeId } from './catalog.ts';

/** Níveis comprados de cada melhoria. */
export type Ranks = Partial<Record<UpgradeId, number>>;

export const rankOf = (ranks: Ranks, upgrade: Upgrade) =>
  Math.max(0, Math.min(upgrade.costs.length, ranks[upgrade.id] ?? 0));

export const spentMoons = (ranks: Ranks) =>
  UPGRADES.reduce(
    (total, upgrade) =>
      total + upgrade.costs.slice(0, rankOf(ranks, upgrade)).reduce((sum, cost) => sum + cost, 0),
    0,
  );

export const availableMoons = (progress: Progress, ranks: Ranks) =>
  Math.max(0, totalMoons(progress) - spentMoons(ranks));

/** Preço do próximo nível, ou null se já está no máximo. */
export const nextCost = (ranks: Ranks, upgrade: Upgrade): number | null =>
  upgrade.costs[rankOf(ranks, upgrade)] ?? null;

/** Compra um nível. Retorna null se está no máximo ou faltam luas. */
export function purchase(progress: Progress, ranks: Ranks, id: UpgradeId): Ranks | null {
  const upgrade = UPGRADES.find((u) => u.id === id);
  if (!upgrade) return null;
  const cost = nextCost(ranks, upgrade);
  if (cost === null || cost > availableMoons(progress, ranks)) return null;
  return { ...ranks, [id]: rankOf(ranks, upgrade) + 1 };
}

export const loadoutFor = (ranks: Ranks): Loadout =>
  UPGRADES.reduce((loadout, upgrade) => {
    const rank = rankOf(ranks, upgrade);
    return rank > 0 ? upgrade.apply(loadout, rank) : loadout;
  }, BASE_LOADOUT);
