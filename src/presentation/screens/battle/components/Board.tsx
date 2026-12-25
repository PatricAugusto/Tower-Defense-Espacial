import { Canvas, Picture, type SkPicture } from '@shopify/react-native-skia';
import { Pressable, StyleSheet, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import { COLS, ROWS } from '../../../../domain/game/board.ts';
import { COLORS } from '../../../theme.ts';

type Props = {
  picture: SharedValue<SkPicture>;
  cell: number;
  /** Chamado quando se descobre o maior tamanho de célula que cabe. */
  onCellSize: (cell: number) => void;
  onTap: (x: number, y: number) => void;
};

export function Board({ picture, cell, onCellSize, onTap }: Props) {
  return (
    <View
      style={styles.area}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        onCellSize(Math.floor(Math.min((width - 6) / COLS, (height - 6) / ROWS)));
      }}
    >
      <View style={styles.board}>
        <Pressable onPress={(e) => onTap(e.nativeEvent.locationX, e.nativeEvent.locationY)}>
          <View pointerEvents="none">
            <Canvas style={{ width: COLS * cell, height: ROWS * cell }}>
              <Picture picture={picture} />
            </Canvas>
          </View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  area: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  board: { borderWidth: 3, borderColor: COLORS.strawDark, borderRadius: 4 },
});
