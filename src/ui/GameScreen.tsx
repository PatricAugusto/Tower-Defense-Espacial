import { Canvas, Picture, Skia } from '@shopify/react-native-skia';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import { COLS, ROWS, TOWER, WAVE_COUNT } from '../game/config.ts';
import { createGame, placeTower, sellTower, startWave, update, type Game } from '../game/engine.ts';
import { cellIndex } from '../game/path.ts';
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
  const game = useRef(createGame());
  const [hud, setHud] = useState(() => readHud(game.current));
  const [cell, setCell] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [speed, setSpeed] = useState(1);
  const [message, setMessage] = useState('Toque na grade para erguer torres e montar o labirinto.');
  const picture = useSharedValue(record(game.current, 0, null));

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
        <Stat label="CRÉDITOS" value={String(hud.credits)} color={COLORS.yellow} />
        <Stat label="NÚCLEO" value={String(hud.lives)} color={COLORS.green} />
        <Stat label="ONDA" value={`${hud.wave}/${WAVE_COUNT}`} color={COLORS.cyan} />
      </View>

      <View
        style={styles.boardArea}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          setCell(Math.floor(Math.min(width / COLS, height / ROWS)));
        }}
      >
        <Pressable onPress={(e) => tapBoard(e.nativeEvent.locationX, e.nativeEvent.locationY)}>
          <View pointerEvents="none">
            <Canvas style={{ width: COLS * cell, height: ROWS * cell }}>
              <Picture picture={picture} />
            </Canvas>
          </View>
        </Pressable>
      </View>

      <Text style={styles.message}>
        {hud.phase === 'won'
          ? 'Invasão contida. Você venceu!'
          : hud.phase === 'lost'
            ? 'O núcleo foi corrompido.'
            : message}
      </Text>

      <View style={styles.row}>
        {selected !== null && !over && (
          <Button
            label={`Vender +${TOWER.refund}`}
            color={COLORS.yellow}
            onPress={() => {
              sellTower(game.current, selected);
              setSelected(null);
              syncHud();
            }}
          />
        )}
        <Button label={`${speed}x`} color={COLORS.dim} onPress={() => setSpeed(speed === 1 ? 2 : 1)} />
        <Button
          grow
          label={
            over ? 'Jogar de novo' : hud.phase === 'wave' ? 'Onda em andamento' : 'Iniciar onda'
          }
          color={COLORS.cyan}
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

type ButtonProps = {
  label: string;
  color: string;
  onPress: () => void;
  grow?: boolean;
  disabled?: boolean;
};

function Button({ label, color, onPress, grow, disabled }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, { borderColor: color, flex: grow ? 1 : 0, opacity: disabled ? 0.4 : 1 }]}
    >
      <Text style={[styles.buttonText, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 12, gap: 10 },
  row: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, backgroundColor: COLORS.panel, borderRadius: 8, padding: 8, alignItems: 'center' },
  statLabel: { color: COLORS.dim, fontSize: 11, letterSpacing: 1 },
  statValue: { fontSize: 22, fontWeight: '700' },
  boardArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  message: { color: COLORS.dim, textAlign: 'center', minHeight: 36 },
  button: { borderWidth: 2, borderRadius: 8, paddingVertical: 12, paddingHorizontal: 18, alignItems: 'center' },
  buttonText: { fontSize: 16, fontWeight: '700' },
});
