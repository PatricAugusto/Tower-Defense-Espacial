import type { EnemyKind, TowerKind } from './config.ts';

export type Group = {
  kind: EnemyKind;
  count: number;
  interval: number; // segundos entre um e outro
  toughness?: number; // multiplica a vida
};

export type Level = {
  id: number;
  name: string;
  credits: number;
  towers: TowerKind[];
  /** Sucata fixa no mapa: não dá para construir nem atravessar. */
  obstacles: [number, number][];
  waves: Group[][];
  waveBonus: number;
};

const praga = (count: number, toughness = 1): Group => ({ kind: 'praga', count, interval: 0.7, toughness });
const vespa = (count: number, toughness = 1): Group => ({ kind: 'vespa', count, interval: 0.5, toughness });

export const LEVELS: Level[] = [
  {
    id: 1,
    name: 'O despertar',
    credits: 120,
    towers: ['kasa'],
    obstacles: [[1, 3], [2, 3], [7, 8], [6, 8], [0, 10]],
    waves: [[praga(8)], [praga(11, 1.25)], [praga(14, 1.5)], [praga(16, 2)]],
    waveBonus: 20,
  },
  {
    id: 2,
    name: 'Lanterna perdida',
    credits: 140,
    towers: ['kasa', 'teia'],
    obstacles: [[4, 4], [3, 4], [5, 4], [0, 7], [1, 7], [7, 7], [8, 7]],
    waves: [
      [praga(10)],
      [vespa(8)],
      [praga(12, 1.5), vespa(8)],
      [vespa(16, 1.4)],
      [praga(16, 2.1), vespa(12, 1.6)],
    ],
    waveBonus: 22,
  },
  {
    id: 3,
    name: 'A primeira costura',
    credits: 190,
    towers: ['kasa', 'teia'],
    obstacles: [[2, 2], [6, 2], [0, 5], [8, 5], [4, 6], [2, 9], [6, 9]],
    waves: [
      [praga(12)],
      [vespa(10), praga(8, 1.2)],
      [praga(14, 1.35), vespa(8, 1.2)],
      [praga(16, 1.7)],
      [{ kind: 'carcaca', count: 1, interval: 1 }, vespa(8, 1.3)],
    ],
    waveBonus: 30,
  },
];

export const levelById = (id: number) => LEVELS.find((level) => level.id === id);
