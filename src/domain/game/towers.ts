export type TowerKind = 'kasa' | 'teia' | 'sino';

export type TowerSpec = {
  name: string;
  cost: number;
  range: number; // em células
  cooldown: number; // segundos entre tiros
  damage: number;
  shotSpeed: number; // células por segundo
  slow?: { factor: number; seconds: number };
  /** Fere todos ao alcance de uma vez, atravessando a blindagem. */
  pulse?: boolean;
};

export const TOWERS: Record<TowerKind, TowerSpec> = {
  kasa: { name: 'Kasa', cost: 20, range: 2.2, cooldown: 0.6, damage: 10, shotSpeed: 10 },
  teia: {
    name: 'Teia',
    cost: 30,
    range: 2,
    cooldown: 0.9,
    damage: 3,
    shotSpeed: 8,
    slow: { factor: 0.5, seconds: 1.6 },
  },
  sino: { name: 'Sino', cost: 40, range: 1.6, cooldown: 1.2, damage: 13, shotSpeed: 0, pulse: true },
};

/** Fração do custo devolvida ao vender. */
export const REFUND_RATE = 0.7;

/** Com o que o jogador entra em uma fase, já contando as melhorias. */
export type Loadout = {
  towers: Record<TowerKind, TowerSpec>;
  bonusCredits: number;
};

export const BASE_LOADOUT: Loadout = { towers: TOWERS, bonusCredits: 0 };
