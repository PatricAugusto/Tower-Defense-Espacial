export const COLS = 9;
export const ROWS = 13;
export const SPAWN = { x: 4, y: 0 };
export const CORE = { x: 4, y: ROWS - 1 };

export const START_CREDITS = 120;
export const START_LIVES = 10;

export const TOWER = {
  cost: 20,
  refund: 14,
  range: 2.2, // em células
  cooldown: 0.6, // segundos entre tiros
  damage: 10,
  shotSpeed: 10, // células por segundo
};

export const WAVE_COUNT = 5;

export function waveSpec(index: number) {
  return {
    count: 8 + 3 * index,
    hp: Math.round(30 * 1.38 ** index),
    speed: 1.5 + 0.1 * index, // células por segundo
    interval: 0.7, // segundos entre vírus
    reward: 3 + Math.floor(index / 2),
    bonus: 20, // créditos ao limpar a onda
  };
}
