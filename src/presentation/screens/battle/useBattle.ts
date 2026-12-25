import { Skia } from '@shopify/react-native-skia';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSharedValue } from 'react-native-reanimated';
import { profileService } from '../../../composition.ts';
import { COLS, ROWS } from '../../../domain/game/board.ts';
import { placeTower, sellTower, type PlaceError } from '../../../domain/game/building.ts';
import type { Level } from '../../../domain/game/level.ts';
import { cellIndex } from '../../../domain/game/path.ts';
import { createGame, isOver, type Game } from '../../../domain/game/state.ts';
import type { TowerKind, TowerSpec } from '../../../domain/game/towers.ts';
import { update } from '../../../domain/game/update.ts';
import { startWave } from '../../../domain/game/waves.ts';
import { ENEMY_LINES, LEVEL_TIPS } from '../../../domain/story/script.ts';
import { drawBattle } from './render/drawBattle.ts';

const STEP = 1 / 60;

const PLACE_ERRORS: Record<PlaceError, (spec: TowerSpec) => string> = {
  creditos: (spec) => `Faltam créditos: ${spec.name} custa ${spec.cost}.`,
  bloqueia: () => 'Assim as pragas ficam sem caminho. Deixe uma passagem!',
  ocupado: () => 'Essa placa está ocupada.',
  fim: () => '',
};

const readHud = (g: Game) => ({ phase: g.phase, credits: g.credits, lives: g.lives, wave: g.wave });

function record(game: Game, cell: number, selected: number | null) {
  const recorder = Skia.PictureRecorder();
  const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, COLS * cell, ROWS * cell));
  if (cell > 0) drawBattle(canvas, game, cell, selected);
  return recorder.finishRecordingAsPicture();
}

/** Liga a partida (domínio) ao relógio da tela, aos toques e ao salvamento. */
export function useBattle(level: Level) {
  const newGame = useCallback(() => createGame(level, profileService.loadout()), [level]);
  const [initial] = useState(newGame);
  const game = useRef(initial);
  const [loadout, setLoadout] = useState(initial.loadout);
  const [hud, setHud] = useState(() => readHud(initial));
  const [cell, setCell] = useState(0);
  const [kind, setKind] = useState<TowerKind>('kasa');
  const [selected, setSelected] = useState<{ key: number; kind: TowerKind } | null>(null);
  const [speed, setSpeed] = useState(1);
  const [message, setMessage] = useState(LEVEL_TIPS[level.id] ?? '');
  const picture = useSharedValue(record(initial, 0, null));
  const announced = useRef(0);
  const saved = useRef(false);

  // Atualiza a interface só quando algo muda, para não re-renderizar a cada frame.
  const sync = useCallback(() => {
    const current = game.current;
    const next = readHud(current);
    setHud((prev) =>
      prev.phase === next.phase &&
      prev.credits === next.credits &&
      prev.lives === next.lives &&
      prev.wave === next.wave
        ? prev
        : next,
    );
    if (current.seen.length > announced.current) {
      announced.current = current.seen.length;
      setMessage(ENEMY_LINES[current.seen[current.seen.length - 1]]);
    }
    if (current.phase === 'won' && !saved.current) {
      saved.current = true;
      profileService.winLevel(level.id, current.lives);
    }
  }, [level.id]);

  useEffect(() => {
    let frame = 0;
    let last: number | null = null;
    let pending = 0;
    const tick = (now: number) => {
      // Limita o salto de tempo quando o app volta do segundo plano.
      const dt = last === null ? 0 : Math.min((now - last) / 1000, 0.05);
      last = now;
      // Passos fixos: o jogo se comporta igual em qualquer aparelho e nos testes.
      for (pending += dt * speed; pending >= STEP; pending -= STEP) update(game.current, STEP);
      picture.set(record(game.current, cell, selected?.key ?? null));
      sync();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [cell, selected, speed, picture, sync]);

  const over = isOver(hud);

  /** Toque na grade: seleciona a torre que existe ali ou constrói uma nova. */
  const tapBoard = (px: number, py: number) => {
    const x = Math.floor(px / cell);
    const y = Math.floor(py / cell);
    if (over || x < 0 || y < 0 || x >= COLS || y >= ROWS) return;
    const key = cellIndex(x, y);
    const tower = game.current.towers.get(key);
    if (tower) {
      setSelected(selected?.key === key ? null : { key, kind: tower.kind });
      return;
    }
    setSelected(null);
    const error = placeTower(game.current, x, y, kind);
    if (error) setMessage(PLACE_ERRORS[error](loadout.towers[kind]));
    sync();
  };

  return {
    picture,
    hud,
    over,
    loadout,
    cell,
    setCell,
    kind,
    setKind,
    selected,
    speed,
    message,
    tapBoard,
    toggleSpeed: () => setSpeed(speed === 1 ? 2 : 1),
    sellSelected: () => {
      if (!selected) return;
      sellTower(game.current, selected.key);
      setSelected(null);
      sync();
    },
    startWave: () => {
      startWave(game.current);
      sync();
    },
    restart: () => {
      game.current = newGame();
      setLoadout(game.current.loadout); // pode ter comprado melhorias
      announced.current = 0;
      saved.current = false;
      setSelected(null);
      setMessage(LEVEL_TIPS[level.id] ?? '');
      sync();
    },
  };
}
