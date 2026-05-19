import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';

type QiblaNeedleProps = {
  rotationDegrees: number;
  needleColor: string;
  size: number;
  secondaryColor?: string;
};

/**
 * Normalizes an angle to [0, 360).
 */
function normalizeDegrees(degrees: number): number {
  return ((degrees % 360) + 360) % 360;
}

/**
 * Animated rotating diamond needle pointing toward Qibla at 0° when rotation is 0.
 */
export function QiblaNeedle({
  rotationDegrees,
  needleColor,
  size,
  secondaryColor = '#FFFFFF',
}: QiblaNeedleProps): React.JSX.Element {
  const animRotation = useRef(new Animated.Value(0)).current;
  const prevTarget = useRef(0);

  useEffect(() => {
    const normalized = normalizeDegrees(rotationDegrees);
    let delta = normalized - normalizeDegrees(prevTarget.current);
    if (delta > 180) {
      delta -= 360;
    }
    if (delta < -180) {
      delta += 360;
    }
    const target = prevTarget.current + delta;
    prevTarget.current = target;

    Animated.timing(animRotation, {
      toValue: target,
      duration: 150,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [rotationDegrees, animRotation]);

  const center = size / 2;
  const ringRadius = center - size * 0.028;
  const innerRadius = ringRadius - size * 0.043;
  const halfWidth = size * 0.05;
  const tipInset = size * 0.085;

  const needleTop = `${center},${center - innerRadius + tipInset}`;
  const needleRight = `${center + halfWidth},${center}`;
  const needleBottom = `${center},${center + innerRadius - tipInset}`;
  const needleLeft = `${center - halfWidth},${center}`;

  const rotate = animRotation.interpolate({
    inputRange: [-720, -360, 0, 360, 720],
    outputRange: ['-720deg', '-360deg', '0deg', '360deg', '720deg'],
  });

  return (
    <Animated.View
      style={[
        styles.wrapper,
        { width: size, height: size, transform: [{ rotate }] },
      ]}
    >
      <Svg width={size} height={size}>
        <Polygon
          points={`${needleTop} ${needleRight} ${center},${center + size * 0.021} ${needleLeft}`}
          fill={needleColor}
        />
        <Polygon
          points={`${needleBottom} ${needleRight} ${center},${center - size * 0.021} ${needleLeft}`}
          fill={secondaryColor}
        />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
