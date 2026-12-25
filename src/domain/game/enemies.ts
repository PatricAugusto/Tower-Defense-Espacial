export type EnemyKind = 'praga' | 'vespa' | 'carcaca' | 'casulo' | 'reflexo';

export type EnemySpec = {
  name: string;
  hp: number;
  speed: number; // células por segundo
  reward: number;
  damage: number; // vida que tira do ronin
  boss?: boolean;
  /** Dano descontado de cada tiro (o Sino ignora). */
  armor?: number;
  /** Chefes chamam reforços de tempos em tempos. */
  summons?: { kind: EnemyKind; every: number };
  /** Pulso que cala as torres próximas. */
  jams?: { every: number; range: number; seconds: number };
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
  casulo: { name: 'Casulo', hp: 45, speed: 1, reward: 5, damage: 1, armor: 3 },
  reflexo: {
    name: 'O Reflexo',
    hp: 2200,
    speed: 0.7,
    reward: 80,
    damage: 6,
    boss: true,
    jams: { every: 5, range: 1.7, seconds: 2.5 },
  },
};
