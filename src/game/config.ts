export const COLS = 9;
export const ROWS = 13;
export const SPAWN = { x: 4, y: 0 };
export const CORE = { x: 4, y: ROWS - 1 };

export const START_LIVES = 10;
export const REFUND_RATE = 0.7;

export type TowerKind = 'kasa' | 'teia';
export type EnemyKind = 'praga' | 'vespa' | 'carcaca';

export type TowerSpec = {
  name: string;
  cost: number;
  range: number; // em células
  cooldown: number; // segundos entre tiros
  damage: number;
  shotSpeed: number; // células por segundo
  slow?: { factor: number; seconds: number };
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
};

export type EnemySpec = {
  name: string;
  hp: number;
  speed: number; // células por segundo
  reward: number;
  damage: number; // vida que tira do ronin
  boss?: boolean;
  /** Chefes chamam reforços de tempos em tempos. */
  summons?: { kind: EnemyKind; every: number };
};

export const ENEMIES: Record<EnemyKind, EnemySpec> = {
  praga: { name: 'Praga', hp: 30, speed: 1.5, reward: 3, damage: 1 },
  vespa: { name: 'Vespa', hp: 20, speed: 2.7, reward: 3, damage: 1 },
  carcaca: {
    name: 'Carcaça',
    hp: 1700,
    speed: 0.65,
    reward: 60,
    damage: 6,
    boss: true,
    summons: { kind: 'praga', every: 4 },
  },
};
