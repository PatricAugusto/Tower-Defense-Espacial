import { Canvas, Picture, Skia } from '@shopify/react-native-skia';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import { COLS, ROWS, TOWER, WAVE_COUNT } from '../game/config.ts';
import { createGame, placeTower, sellTower, startWave, update, type Game } from '../game/engine.ts';
import { cellIndex } from '../game/path.ts';
import { Button } from './Button.tsx';
import { drawGame } from './drawGame.ts';
import { COLORS } from './theme.ts';

const readHud = (g: Game) => ({ phase: g.phase, credits: g.credits, lives: g.lives, wave: g.wave });

function record(game: Game, cell: number, selected: number | null) {
  const recorder = Skia.PictureRecorder();
  const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, COLS * cell, ROWS * cell));
  if (cell > 0) drawGame(canvas, game, cell, selected);
  return recorder.finishRecordingAsPicture();
}

export function GameScreen() {
  const [initial] = useState(createGame);
  const game = useRef(initial);
  const [hud, setHud] = useState(() => readHud(initial));
  const [cell, setCell] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [speed, setSpeed] = useState(1);
  const [message, setMessage] = useState('Toque na grade para erguer torres e montar o labirinto.');
  const picture = useSharedValue(record(initial, 0, null));

  // Atualiza o placar só quando algum valor muda, para não re-renderizar a cada frame.
  const syncHud = useCallback(() => {
    const next = readHud(game.current);
    setHud((prev) =>
      prev.phase === next.phase &&
      prev.credits === next.credits &&
      prev.lives === next.lives &&
      prev.wave === next.wave
        ? prev
        : next,
    );
  }, []);

  useEffect(() => {
    let frame = 0;
    let last: number | null = null;
    const tick = (now: number) => {
      // Limita o salto de tempo quando o app volta do segundo plano.
      const dt = last === null ? 0 : Math.min((now - last) / 1000, 0.05);
      last = now;
      for (let i = 0; i < speed; i++) update(game.current, dt);
      picture.value = record(game.current, cell, selected);
      syncHud();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [cell, selected, speed, picture, syncHud]);

  const over = hud.phase === 'won' || hud.phase === 'lost';

  const tapBoard = (px: number, py: number) => {
    const x = Math.floor(px / cell);
    const y = Math.floor(py / cell);
    if (over || x < 0 || y < 0 || x >= COLS || y >= ROWS) return;
    const key = cellIndex(x, y);
    if (game.current.towers.has(key)) {
      setSelected(selected === key ? null : key);
      return;
    }
    setSelected(null);
    const error = placeTower(game.current, x, y);
    setMessage(
      error === 'creditos'
        ? `Créditos insuficientes: a torre custa ${TOWER.cost}.`
        : error === 'bloqueia'
          ? 'Não é permitido fechar o caminho até o núcleo.'
          : error === 'ocupado'
            ? 'Essa célula está ocupada.'
            : '',
    );
    syncHud();
  };

  const mainAction = () => {
    if (over) {
      game.current = createGame();
      setSelected(null);
      setMessage('');
    } else {
      startWave(game.current);
    }
    syncHud();
  };

  return (
    <View style={styles.screen}>
      <View style={styles.row}>
        <Image source={require('../../assets/art/ronin.png')} style={styles.portrait} />
        <Stat label="CRÉDITOS" value={String(hud.credits)} color={COLORS.straw} />
        <Stat label="RONIN" value={String(hud.lives)} color={COLORS.visor} />
        <Stat label="ONDA" value={`${hud.wave}/${WAVE_COUNT}`} color={COLORS.moon} />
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

      <Text style={styles.message}>
        {hud.phase === 'won'
          ? 'A lua se põe e o ronin segue de pé. Vitória!'
          : hud.phase === 'lost'
            ? 'As pragas corromperam o ronin.'
            : message}
      </Text>

      <View style={styles.row}>
        {selected !== null && !over && (
          <Button
            label={`Vender +${TOWER.refund}`}
            onPress={() => {
              sellTower(game.current, selected);
              setSelected(null);
              syncHud();
            }}
          />
        )}
        <Button label={`${speed}x`} onPress={() => setSpeed(speed === 1 ? 2 : 1)} />
        <Button
          grow
          primary
          label={
            over ? 'Jogar de novo' : hud.phase === 'wave' ? 'Em combate' : 'Iniciar onda'
          }
          disabled={hud.phase === 'wave'}
          onPress={mainAction}
        />
      </View>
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
  boardArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  board: { borderWidth: 3, borderColor: COLORS.strawDark, borderRadius: 4 },
  message: { color: COLORS.dim, textAlign: 'center', minHeight: 36 },
});
