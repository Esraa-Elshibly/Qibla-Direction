import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';

export type { Locale as CompassLocale } from '../i18n';

type CompassRoseProps = {
  size: number;
  ringColor: string;
  fillColor: string;
};

/**
 * Compass dial: outer ring, inner fill, and tick marks (no labels — see CardinalLabels).
 */
export function CompassRose({
  size,
  ringColor,
  fillColor,
}: CompassRoseProps): React.JSX.Element {
  const center = size / 2;
  const ringRadius = center - size * 0.028;
  const innerRadius = ringRadius - size * 0.043;
  const tickInner = ringRadius - 6;
  const tickOuter = ringRadius + 4;

  const tickAngles = [0, 45, 90, 135, 180, 225, 270, 315];

  return (
    <View style={[styles.wrapper, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Circle
          cx={center}
          cy={center}
          r={ringRadius}
          stroke={ringColor}
          strokeWidth={Math.max(2, size * 0.011)}
          fill="none"
        />
        <Circle cx={center} cy={center} r={innerRadius} fill={fillColor} />

        {tickAngles.map((angle) => {
          const rad = ((angle - 90) * Math.PI) / 180;
          const isMajor = angle % 90 === 0;
          const inner = isMajor ? tickInner - 4 : tickInner;
          const outer = isMajor ? tickOuter + 2 : tickOuter;
          return (
            <Line
              key={angle}
              x1={center + inner * Math.cos(rad)}
              y1={center + inner * Math.sin(rad)}
              x2={center + outer * Math.cos(rad)}
              y2={center + outer * Math.sin(rad)}
              stroke={ringColor}
              strokeWidth={isMajor ? 2 : 1}
              opacity={isMajor ? 1 : 0.5}
            />
          );
        })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
