import type { Group, Level } from '../game/level.ts';

const praga = (count: number, toughness = 1): Group => ({ kind: 'praga', count, interval: 0.7, toughness });
const vespa = (count: number, toughness = 1): Group => ({ kind: 'vespa', count, interval: 0.5, toughness });
const casulo = (count: number, toughness = 1): Group => ({ kind: 'casulo', count, interval: 1.1, toughness });

export const LEVELS: Level[] = [
  {
    id: 1,
    act: 1,
    name: 'O despertar',
    credits: 120,
    towers: ['kasa'],
    obstacles: [[1, 3], [2, 3], [7, 8], [6, 8], [0, 10]],
    waves: [[praga(8)], [praga(11, 1.25)], [praga(14, 1.5)], [praga(16, 2)]],
    waveBonus: 20,
  },
  {
    id: 2,
    act: 1,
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
    act: 1,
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
  {
    id: 4,
    act: 2,
    name: 'Chuva de estática',
    credits: 220,
    towers: ['kasa', 'teia', 'sino'],
    obstacles: [[1, 1], [7, 1], [4, 7], [0, 6], [8, 6], [2, 11], [6, 11]],
    waves: [
      [praga(10, 1.2)],
      [casulo(6)],
      [vespa(14, 1.4), casulo(5)],
      [praga(18, 2), casulo(8, 1.2)],
      [casulo(12, 1.5), vespa(14, 1.8)],
    ],
    waveBonus: 30,
  },
  {
    id: 5,
    act: 2,
    name: 'Duas portas',
    credits: 240,
    towers: ['kasa', 'teia', 'sino'],
    spawns: [{ x: 1, y: 0 }, { x: 7, y: 0 }],
    obstacles: [[4, 0], [4, 1], [4, 2], [0, 6], [8, 6], [4, 9], [2, 11], [6, 11]],
    waves: [
      [praga(14, 1.3)],
      [praga(12, 1.6), casulo(6)],
      [vespa(18, 1.5)],
      [casulo(10, 1.3), praga(14, 2)],
      [vespa(16, 2), casulo(12, 1.6), praga(12, 2.4)],
    ],
    waveBonus: 34,
  },
  {
    id: 6,
    act: 2,
    name: 'A marionete',
    credits: 250,
    towers: ['kasa', 'teia', 'sino'],
    obstacles: [[3, 2], [5, 2], [0, 4], [8, 4], [4, 6], [1, 11], [7, 11]],
    waves: [
      [praga(16, 1.6)],
      [casulo(8, 1.2), vespa(10, 1.4)],
      [praga(18, 2.2)],
      [casulo(12, 1.5), vespa(14, 1.8)],
      [{ kind: 'reflexo', count: 1, interval: 2 }, casulo(6, 1.4), vespa(10, 1.6)],
    ],
    waveBonus: 36,
  },
];

export const levelById = (id: number) => LEVELS.find((level) => level.id === id);
