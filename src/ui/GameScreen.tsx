import { Canvas, Picture, Skia } from '@shopify/react-native-skia';
import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, useSharedValue, ZoomIn } from 'react-native-reanimated';
import { moonsFor, recordVictory } from '../game/campaign.ts';
import { COLS, ROWS, TOWERS, type TowerKind } from '../game/config.ts';
import { createGame, placeTower, refundFor, sellTower, startWave, update, type Game } from '../game/engine.ts';
import type { Level } from '../game/levels.ts';
import { LEVELS } from '../game/levels.ts';
import { cellIndex } from '../game/path.ts';
import { loadProgress, saveProgress } from '../progress.ts';
import { ENEMY_LINES, LEVEL_TIPS } from '../story.ts';
import { Button } from './Button.tsx';
import { drawGame } from './drawGame.ts';
import { COLORS } from './theme.ts';

const STEP = 1 / 60;

const readHud = (g: Game) => ({ phase: g.phase, credits: g.credits, lives: g.lives, wave: g.wave });

function record(game: Game, cell: number, selected: number | null) {
  const recorder = Skia.PictureRecorder();
  const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, COLS * cell, ROWS * cell));
  if (cell > 0) drawGame(canvas, game, cell, selected);
  return recorder.finishRecordingAsPicture();
}

export function GameScreen({ level }: { level: Level }) {
  const [initial] = useState(() => createGame(level));
  const game = useRef(initial);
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
      saveProgress(recordVictory(loadProgress(), level.id, moonsFor(current.lives)));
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

  const over = hud.phase === 'won' || hud.phase === 'lost';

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
    if (error === 'creditos') setMessage(`Faltam créditos: ${TOWERS[kind].name} custa ${TOWERS[kind].cost}.`);
    else if (error === 'bloqueia') setMessage('Assim as pragas ficam sem caminho. Deixe uma passagem!');
    else if (error === 'ocupado') setMessage('Essa placa está ocupada.');
    sync();
  };

  const restart = () => {
    game.current = createGame(level);
    announced.current = 0;
    saved.current = false;
    setSelected(null);
    setMessage(LEVEL_TIPS[level.id] ?? '');
    sync();
  };

  const proceed = () => {
    const next = LEVELS.find((other) => other.id === level.id + 1);
    router.replace(next ? `/story/${next.id}` : '/story/fim');
  };

  return (
    <View style={styles.screen}>
      <View style={styles.row}>
        <Pressable accessibilityRole="button" accessibilityLabel="Voltar ao mapa" onPress={() => router.back()}>
          <Image source={require('../../assets/art/ronin.png')} style={styles.portrait} />
          <Text style={styles.back}>‹ mapa</Text>
        </Pressable>
        <Stat label="CRÉDITOS" value={String(hud.credits)} color={COLORS.straw} />
        <Stat label="RONIN" value={String(hud.lives)} color={hud.lives > 3 ? COLORS.visor : COLORS.danger} />
        <Stat label="ONDA" value={`${hud.wave}/${level.waves.length}`} color={COLORS.moon} />
      </View>

      <View style={styles.speech}>
        <Text style={styles.speaker}>Lume</Text>
        <Animated.Text key={message} entering={FadeIn} style={styles.message} numberOfLines={2}>
          {message}
        </Animated.Text>
      </View>

      <View
        style={styles.boardArea}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          setCell(Math.floor(Math.min((width - 6) / COLS, (height - 6) / ROWS)));
        }}
      >
        <View style={styles.board}>
          <Pressable onPress={(e) => tapBoard(e.nativeEvent.locationX, e.nativeEvent.locationY)}>
            <View pointerEvents="none">
              <Canvas style={{ width: COLS * cell, height: ROWS * cell }}>
                <Picture picture={picture} />
              </Canvas>
            </View>
          </Pressable>
        </View>
      </View>

      <View style={styles.row}>
        {level.towers.map((option) => (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityState={{ selected: kind === option }}
            onPress={() => setKind(option)}
            style={[styles.tower, kind === option && styles.towerActive]}
          >
            <Text style={styles.towerName}>{TOWERS[option].name}</Text>
            <Text style={[styles.towerCost, hud.credits < TOWERS[option].cost && styles.poor]}>
              {TOWERS[option].cost}
            </Text>
          </Pressable>
        ))}
        {selected && !over && (
          <Button
            label={`Vender +${refundFor(selected.kind)}`}
            onPress={() => {
              sellTower(game.current, selected.key);
              setSelected(null);
              sync();
            }}
          />
        )}
      </View>

      <View style={styles.row}>
        <Button label={`${speed}x`} onPress={() => setSpeed(speed === 1 ? 2 : 1)} />
        <Button
          grow
          primary
          label={hud.phase === 'wave' ? 'Em combate' : 'Iniciar onda'}
          disabled={hud.phase !== 'build'}
          onPress={() => {
            startWave(game.current);
            sync();
          }}
        />
      </View>

      {over && (
        <Animated.View entering={FadeIn.delay(600)} style={styles.overlay}>
          <Animated.View entering={ZoomIn.delay(700)} style={styles.card}>
            <Text style={styles.cardTitle}>{hud.phase === 'won' ? 'Fase vencida' : 'Kiro caiu'}</Text>
            {hud.phase === 'won' && (
              <Text style={styles.cardMoons}>
                {'●'.repeat(moonsFor(hud.lives)) + '○'.repeat(3 - moonsFor(hud.lives))}
              </Text>
            )}
            <Text style={styles.cardText}>
              {hud.phase === 'won'
                ? `O ronin terminou com ${hud.lives} de vida.`
                : 'As pragas corromperam o ronin. Tente um labirinto mais longo.'}
            </Text>
            {hud.phase === 'won' && <Button label="Continuar" primary onPress={proceed} />}
            <Button label="Jogar de novo" primary={hud.phase === 'lost'} onPress={restart} />
            <Button label="Voltar ao mapa" onPress={() => router.back()} />
          </Animated.View>
        </Animated.View>
      )}
    </View>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 10, gap: 8 },
  row: { flexDirection: 'row', gap: 8 },
  portrait: { width: 58, height: 58, borderRadius: 10, borderWidth: 3, borderColor: COLORS.straw },
  back: { position: 'absolute', bottom: 3, alignSelf: 'center', color: COLORS.text, fontSize: 10, fontWeight: '900', textShadowColor: COLORS.ink, textShadowRadius: 4 },
  stat: {
    flex: 1,
    height: 58,
    backgroundColor: COLORS.panel,
    borderColor: COLORS.ink,
    borderWidth: 3,
    borderTopColor: COLORS.teal,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statLabel: { color: COLORS.dim, fontSize: 10, letterSpacing: 1.5, fontWeight: '700' },
  statValue: { fontSize: 20, fontWeight: '900' },
  speech: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.bandage, borderRadius: 8, paddingHorizontal: 10, height: 46 },
  speaker: { color: COLORS.cableDark, fontWeight: '900', fontSize: 12, textTransform: 'uppercase' },
  message: { flex: 1, color: COLORS.ink, fontSize: 13, fontWeight: '600' },
  boardArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  board: { borderWidth: 3, borderColor: COLORS.strawDark, borderRadius: 4 },
  tower: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', backgroundColor: COLORS.panel, borderWidth: 3, borderColor: COLORS.ink, borderRadius: 10, padding: 10 },
  towerActive: { borderColor: COLORS.moon, backgroundColor: COLORS.tealDark },
  towerName: { color: COLORS.text, fontWeight: '900' },
  towerCost: { color: COLORS.straw, fontWeight: '900' },
  poor: { color: COLORS.danger },
  overlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(6,20,15,0.82)', alignItems: 'center', justifyContent: 'center', padding: 28 },
  card: { alignSelf: 'stretch', backgroundColor: COLORS.panel, borderWidth: 4, borderColor: COLORS.straw, borderRadius: 14, padding: 20, gap: 12 },
  cardTitle: { color: COLORS.moon, fontSize: 28, fontWeight: '900', textAlign: 'center' },
  cardMoons: { color: COLORS.moon, fontSize: 36, textAlign: 'center', letterSpacing: 8 },
  cardText: { color: COLORS.text, textAlign: 'center' },
});
