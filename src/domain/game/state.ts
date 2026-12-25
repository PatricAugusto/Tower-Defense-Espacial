import { SPAWN, START_LIVES } from './board.ts';
import type { EnemyKind } from './enemies.ts';
import type { Level } from './level.ts';
import { cellIndex, distanceField } from './path.ts';
import { BASE_LOADOUT, type Loadout, type TowerKind } from './towers.ts';

export type Enemy = {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  hp: number;
  maxHp: number;
  slowFor: number; // segundos de lentidão restantes
  slowFactor: number;
  summonIn: number;
  jamIn: number;
};
export type Tower = { kind: TowerKind; x: number; y: number; cooldown: number; angle: number; jammedFor: number };
export type Shot = { x: number; y: number; targetId: number; kind: TowerKind };
export type Effect = {
  x: number;
  y: number;
  age: number;
  kind: 'hit' | 'kill' | 'breach' | 'boss' | 'toll' | 'jam';
  radius?: number; // em células, para os pulsos
};
export const EFFECT_TIME = 0.5; // segundos
export type Phase = 'build' | 'wave' | 'won' | 'lost';

export type Game = {
  level: Level;
  loadout: Loadout;
  phase: Phase;
  credits: number;
  lives: number;
  wave: number; // ondas já iniciadas
  obstacles: Set<number>;
  spawns: { x: number; y: number }[];
  towers: Map<number, Tower>;
  enemies: Enemy[];
  shots: Shot[];
  effects: Effect[];
  time: number; // relógio das animações
  dist: number[];
  queue: { kind: EnemyKind; toughness: number; interval: number; gate: number }[];
  spawnTimer: number;
  nextId: number;
  /** Tipos de inimigo que já apareceram, na ordem. */
  seen: EnemyKind[];
};

export function createGame(level: Level, loadout: Loadout = BASE_LOADOUT): Game {
  const obstacles = new Set(level.obstacles.map(([x, y]) => cellIndex(x, y)));
  return {
    level,
    loadout,
    phase: 'build',
    credits: level.credits + loadout.bonusCredits,
    lives: START_LIVES,
    wave: 0,
    obstacles,
    spawns: level.spawns ?? [SPAWN],
    towers: new Map(),
    enemies: [],
    shots: [],
    effects: [],
    time: 0,
    dist: distanceField(obstacles),
    queue: [],
    spawnTimer: 0,
    nextId: 1,
    seen: [],
  };
}

export const isOver = (game: Pick<Game, 'phase'>) => game.phase === 'won' || game.phase === 'lost';
