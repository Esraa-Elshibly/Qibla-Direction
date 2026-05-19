import { View, StyleSheet } from 'react-native';
import Svg, { Circle, Polygon, Defs, LinearGradient, Stop } from 'react-native-svg';
import { colors, layout } from '../constants/theme';
import { KaabaIcon } from './KaabaIcon';

const SIZE = layout.compassSize;
const CENTER = SIZE / 2;
const RING_RADIUS = CENTER - 8;
const INNER_RADIUS = RING_RADIUS - 12;

type Props = {
  /** Qibla bearing in degrees (0–360). Static placeholder until sensors are added. */
  qiblaDegrees?: number;
};

export function CompassDial({ qiblaDegrees = 176 }: Props) {
  const kaabaAngle = ((qiblaDegrees - 90) * Math.PI) / 180;
  const kaabaX = CENTER + RING_RADIUS * Math.cos(kaabaAngle);
  const kaabaY = CENTER + RING_RADIUS * Math.sin(kaabaAngle);

  const needleTop = `${CENTER},${CENTER - INNER_RADIUS + 24}`;
  const needleRight = `${CENTER + 14},${CENTER}`;
  const needleBottom = `${CENTER},${CENTER + INNER_RADIUS - 24}`;
  const needleLeft = `${CENTER - 14},${CENTER}`;

  return (
    <View style={styles.wrapper}>
      <Svg width={SIZE} height={SIZE}>
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={RING_RADIUS}
          stroke={colors.accent}
          strokeWidth={layout.ringWidth}
          fill="none"
        />
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={INNER_RADIUS}
          fill={colors.compassFill}
        />
        <Polygon
          points={`${needleTop} ${needleRight} ${CENTER},${CENTER + 6} ${needleLeft}`}
          fill={colors.accent}
        />
        <Polygon
          points={`${needleBottom} ${needleRight} ${CENTER},${CENTER - 6} ${needleLeft}`}
          fill={colors.white}
        />
        <Defs>
          <LinearGradient id="needleGlow" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.accent} />
            <Stop offset="1" stopColor={colors.white} />
          </LinearGradient>
        </Defs>
      </Svg>

      <View
        style={[
          styles.kaabaMarker,
          {
            left: kaabaX - 16,
            top: kaabaY - 16,
          },
        ]}
      >
        <KaabaIcon size={14} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: SIZE,
    height: SIZE,
    alignSelf: 'center',
  },
  kaabaMarker: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
