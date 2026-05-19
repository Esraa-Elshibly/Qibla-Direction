import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

type AlignmentIndicatorProps = {
  isAligned: boolean;
  size: number;
};

const PULSE_DURATION_MS = 600;
const ALIGNED_COLOR = 'rgba(76, 175, 80, 0.55)';

/**
 * Renders a pulsing green ring around the compass when the user is aligned with Qibla.
 */
export function AlignmentIndicator({
  isAligned,
  size,
}: AlignmentIndicatorProps): React.JSX.Element | null {
  const scale = useRef(new Animated.Value(1)).current;
  const pulseRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (!isAligned) {
      pulseRef.current?.stop();
      scale.setValue(1);
      return;
    }

    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 1.15,
          duration: PULSE_DURATION_MS / 2,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: PULSE_DURATION_MS / 2,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    pulseRef.current = pulse;
    pulse.start();

    return () => {
      pulse.stop();
    };
  }, [isAligned, scale]);

  if (!isAligned) {
    return null;
  }

  const ringSize = size + 12;
  const borderWidth = Math.max(2, size * 0.012);

  return (
    <View style={[styles.container, { width: ringSize, height: ringSize }]}>
      <Animated.View
        style={[
          styles.ring,
          {
            width: ringSize,
            height: ringSize,
            borderRadius: ringSize / 2,
            borderWidth,
            borderColor: ALIGNED_COLOR,
            transform: [{ scale }],
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    backgroundColor: 'transparent',
  },
});
