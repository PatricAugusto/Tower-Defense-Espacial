import type { EnemyKind } from './enemies.ts';
import type { TowerKind } from './towers.ts';

export type Group = {
  kind: EnemyKind;
  count: number;
  interval: number; // segundos entre um e outro
  toughness?: number; // multiplica a vida
};

export type Level = {
  id: number;
  /** Ato da campanha: define o cenário. */
  act: 1 | 2;
  name: string;
  credits: number;
  towers: TowerKind[];
  /** Sucata fixa no mapa: não dá para construir nem atravessar. */
  obstacles: [number, number][];
  waves: Group[][];
  waveBonus: number;
  /** Entradas dos inimigos; sem isto, há uma só, no topo. */
  spawns?: { x: number; y: number }[];
};
