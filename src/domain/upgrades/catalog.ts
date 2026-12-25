import type { Loadout, TowerKind, TowerSpec } from '../game/towers.ts';

export type UpgradeId = 'lamina' | 'aba' | 'fio' | 'bronze' | 'reserva';

export type Upgrade = {
  id: UpgradeId;
  name: string;
  description: string;
  /** Preço em luas de cada nível, em ordem. */
  costs: number[];
  /** Aplica `rank` níveis sobre o equipamento, sem alterar o original. */
  apply: (loadout: Loadout, rank: number) => Loadout;
};

const tune = (loadout: Loadout, kind: TowerKind, change: (spec: TowerSpec) => Partial<TowerSpec>): Loadout => ({
  ...loadout,
  towers: { ...loadout.towers, [kind]: { ...loadout.towers[kind], ...change(loadout.towers[kind]) } },
});

export const UPGRADES: Upgrade[] = [
  {
    id: 'lamina',
    name: 'Lâmina afiada',
    description: 'Kasa causa +20% de dano por nível.',
    costs: [1, 2],
    apply: (loadout, rank) => tune(loadout, 'kasa', (s) => ({ damage: s.damage * (1 + 0.2 * rank) })),
  },
  {
    id: 'aba',
    name: 'Aba larga',
    description: 'Kasa alcança 0,3 placa a mais por nível.',
    costs: [1, 2],
    apply: (loadout, rank) => tune(loadout, 'kasa', (s) => ({ range: s.range + 0.3 * rank })),
  },
  {
    id: 'fio',
    name: 'Fio pegajoso',
    description: 'Teia prende por mais tempo e deixa o inimigo ainda mais lento.',
    costs: [1, 2],
    apply: (loadout, rank) =>
      tune(loadout, 'teia', (s) => ({
        slow: s.slow && { factor: s.slow.factor - 0.05 * rank, seconds: s.slow.seconds + 0.6 * rank },
      })),
  },
  {
    id: 'bronze',
    name: 'Bronze antigo',
    description: 'Sino causa +25% de dano por nível.',
    costs: [1, 2],
    apply: (loadout, rank) => tune(loadout, 'sino', (s) => ({ damage: s.damage * (1 + 0.25 * rank) })),
  },
  {
    id: 'reserva',
    name: 'Reserva',
    description: '+20 créditos no começo de cada fase por nível.',
    costs: [1, 2],
    apply: (loadout, rank) => ({ ...loadout, bonusCredits: loadout.bonusCredits + 20 * rank }),
  },
];
