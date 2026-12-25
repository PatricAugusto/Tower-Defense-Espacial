import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Profile, ProfileRepository } from '../src/application/ports/profileRepository.ts';
import { createProfileService } from '../src/application/profileService.ts';
import { LEVELS } from '../src/domain/campaign/levels.ts';
import { createGame } from '../src/domain/game/state.ts';
import { BASE_LOADOUT, TOWERS } from '../src/domain/game/towers.ts';
import { availableMoons, loadoutFor, purchase } from '../src/domain/upgrades/rules.ts';

/** Repositório em memória, no lugar do armazenamento do aparelho. */
function memory(initial: Profile): ProfileRepository {
  let stored = initial;
  return { load: () => stored, save: (profile) => (stored = profile) };
}

test('compra gasta luas e respeita o saldo', () => {
  const ranks = purchase({ 1: 3 }, {}, 'lamina')!;
  assert.deepEqual(ranks, { lamina: 1 });
  assert.equal(availableMoons({ 1: 3 }, ranks), 2);
  assert.equal(purchase({}, {}, 'lamina'), null);
  assert.equal(purchase({ 1: 1 }, ranks, 'lamina'), null);
});

test('não passa do nível máximo', () => {
  assert.equal(purchase({ 1: 3, 2: 3, 3: 3 }, { lamina: 2 }, 'lamina'), null);
});

test('melhorias mudam o equipamento sem alterar o original', () => {
  const loadout = loadoutFor({ lamina: 2, aba: 1, fio: 1, reserva: 2 });
  assert.equal(loadout.towers.kasa.damage, 14);
  assert.equal(loadout.towers.kasa.range, TOWERS.kasa.range + 0.3);
  assert.ok(loadout.towers.teia.slow!.factor < TOWERS.teia.slow!.factor);
  assert.equal(loadout.bonusCredits, 40);
  assert.equal(TOWERS.kasa.damage, 10);
  assert.deepEqual(loadoutFor({}), BASE_LOADOUT);
});

test('a partida começa com o equipamento melhorado', () => {
  const game = createGame(LEVELS[0], loadoutFor({ reserva: 1 }));
  assert.equal(game.credits, LEVELS[0].credits + 20);
});

test('vencer, comprar e redefinir passam pelo repositório', () => {
  const service = createProfileService(memory({ progress: {}, upgrades: {} }));
  service.winLevel(1, 10);
  assert.equal(service.load().progress[1], 3);
  service.buyUpgrade('reserva');
  assert.equal(service.loadout().bonusCredits, 20);
  service.resetUpgrades();
  assert.equal(service.loadout().bonusCredits, 0);
});
