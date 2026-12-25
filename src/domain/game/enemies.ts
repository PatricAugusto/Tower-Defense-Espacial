export type EnemyKind = 'praga' | 'vespa' | 'carcaca';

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
