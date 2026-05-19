import { useEffect, useMemo, useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  I18nManager,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { AlignmentIndicator } from './components/AlignmentIndicator';
import { CardinalLabels } from './components/CardinalLabels';
import { CompassRose } from './components/CompassRose';
import { QiblaNeedle } from './components/QiblaNeedle';
import { KaabaIcon } from './components/KaabaIcon';
import { useCompass } from './hooks/useCompass';
import { useLocation } from './hooks/useLocation';
import { getTranslations, type Locale } from './i18n';
import { getQiblaBearing, getQiblaTrueBearing } from './utils/qiblaCalculator';

export type QiblaCompassLocale = Locale;

export type QiblaCompassProps = {
  defaultLatitude?: number;
  defaultLongitude?: number;
  compassSize?: number;
  needleColor?: string;
  alignmentThreshold?: number;
  showBearingLabel?: boolean;
  locale?: QiblaCompassLocale;
  /** Ring / accent color (defaults to needleColor). */
  accentColor?: string;
  /** Inner compass fill (defaults to dark tint of accent). */
  compassFillColor?: string;
  secondaryNeedleColor?: string;
  onDeviceHeadingChange?: (heading: number) => void;
};

/**
 * Converts a hex color to rgba with the given alpha (0–1).
 */
function hexWithAlpha(hex: string, alpha: number): string {
  const normalized = hex.replace('#', '');
  const full =
    normalized.length === 3
      ? normalized
          .split('')
          .map((c) => c + c)
          .join('')
      : normalized;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Normalizes an angle to [0, 360).
 */
function normalizeDegrees(degrees: number): number {
  return ((degrees % 360) + 360) % 360;
}

/**
 * Smallest signed difference between two bearings.
 */
function bearingDelta(a: number, b: number): number {
  let diff = normalizeDegrees(a) - normalizeDegrees(b);
  if (diff > 180) {
    diff -= 360;
  }
  if (diff < -180) {
    diff += 360;
  }
  return diff;
}

/**
 * Pluggable Qibla compass widget driven by GPS and magnetometer sensors.
 */
export default function QiblaCompass({
  defaultLatitude = 21.4225,
  defaultLongitude = 39.8262,
  compassSize = 280,
  needleColor = '#2E7D32',
  alignmentThreshold = 5,
  showBearingLabel = true,
  locale = 'en',
  accentColor,
  compassFillColor,
  secondaryNeedleColor = '#FFFFFF',
  onDeviceHeadingChange,
}: QiblaCompassProps): React.JSX.Element {
  const ringColor = accentColor ?? needleColor;
  const fillColor = compassFillColor ?? '#0E1A1A';
  const t = getTranslations(locale);
  const isRtl = locale === 'ar';

  const {
    heading: deviceHeading,
    isAvailable: compassAvailable,
    isTrueNorth,
  } = useCompass();

  useEffect(() => {
    if (compassAvailable) {
      onDeviceHeadingChange?.(Math.round(deviceHeading));
    }
  }, [deviceHeading, compassAvailable, onDeviceHeadingChange]);
  const { lat, lng, status } = useLocation({
    defaultLatitude,
    defaultLongitude,
  });

  const qiblaBearing = useMemo(
    () =>
      isTrueNorth ? getQiblaTrueBearing(lat, lng) : getQiblaBearing(lat, lng),
    [lat, lng, isTrueNorth],
  );

  const needleRotation = useMemo(
    () => normalizeDegrees(qiblaBearing - deviceHeading),
    [qiblaBearing, deviceHeading],
  );

  const isAligned = useMemo(() => {
    const delta = Math.abs(bearingDelta(needleRotation, 0));
    return delta <= alignmentThreshold || delta >= 360 - alignmentThreshold;
  }, [needleRotation, alignmentThreshold]);

  const roseAnim = useRef(new Animated.Value(0)).current;
  const prevRose = useRef(0);

  useEffect(() => {
    if (!compassAvailable) {
      return;
    }
    const normalized = normalizeDegrees(-deviceHeading);
    let delta = normalized - normalizeDegrees(prevRose.current);
    if (delta > 180) {
      delta -= 360;
    }
    if (delta < -180) {
      delta += 360;
    }
    const target = prevRose.current + delta;
    prevRose.current = target;

    Animated.timing(roseAnim, {
      toValue: target,
      duration: 150,
      useNativeDriver: true,
    }).start();
  }, [deviceHeading, compassAvailable, roseAnim]);

  const roseRotate = roseAnim.interpolate({
    inputRange: [-720, -360, 0, 360, 720],
    outputRange: ['-720deg', '-360deg', '0deg', '360deg', '720deg'],
  });

  /** Space between the teal ring and cardinal text (matches screenshot). */
  const labelGap = compassSize * 0.11;
  const labelOuter = compassSize * 0.055;
  const dialInset = labelGap + labelOuter;
  const wrapperSize = compassSize + dialInset * 2;

  const kaabaPosition = useMemo(() => {
    const center = compassSize / 2;
    const ringRadius = center - compassSize * 0.028;
    const angleRad = ((needleRotation - 90) * Math.PI) / 180;
    return {
      left: center + ringRadius * Math.cos(angleRad) - compassSize * 0.057,
      top: center + ringRadius * Math.sin(angleRad) - compassSize * 0.057,
    };
  }, [compassSize, needleRotation]);

  const containerStyle = [
    styles.container,
    isRtl && styles.containerRtl,
    { width: wrapperSize, minHeight: wrapperSize + (showBearingLabel ? 36 : 0) },
  ];

  if (status === 'loading') {
    return (
      <View style={[containerStyle, styles.centered]}>
        <ActivityIndicator size="large" color={ringColor} />
        <Text style={[styles.message, { color: secondaryNeedleColor }]}>
          {t.fetchingLocation}
        </Text>
      </View>
    );
  }

  if (status === 'denied') {
    return (
      <View style={[containerStyle, styles.centered]}>
        <View
          style={[
            styles.deniedIcon,
            {
              width: compassSize * 0.18,
              height: compassSize * 0.18,
              borderRadius: compassSize * 0.09,
              borderColor: ringColor,
            },
          ]}
        />
        <Text style={[styles.message, styles.deniedText, { color: secondaryNeedleColor }]}>
          {t.permissionDenied}
        </Text>
        <TouchableOpacity
          onPress={() => {
            void Linking.openSettings();
          }}
          style={[styles.settingsButton, { borderColor: ringColor }]}
        >
          <Text style={[styles.settingsButtonText, { color: ringColor }]}>
            {t.openSettings}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={containerStyle}>
      {status === 'fallback' && (
        <View
          style={[
            styles.fallbackBanner,
            { backgroundColor: hexWithAlpha(ringColor, 0.2) },
          ]}
        >
          <Text style={[styles.fallbackText, { color: secondaryNeedleColor }]}>
            {t.fallbackBanner}
          </Text>
        </View>
      )}

      <View style={[styles.compassWrapper, { width: wrapperSize, height: wrapperSize }]}>
        <View
          style={[
            styles.dialLayer,
            { left: dialInset, top: dialInset, width: compassSize, height: compassSize },
          ]}
        >
          <AlignmentIndicator isAligned={isAligned} size={compassSize} />

          <Animated.View
            style={[
              styles.roseLayer,
              { width: compassSize, height: compassSize, transform: [{ rotate: roseRotate }] },
            ]}
          >
            <CompassRose
              size={compassSize}
              ringColor={ringColor}
              fillColor={fillColor}
            />
          </Animated.View>

          <QiblaNeedle
            rotationDegrees={needleRotation}
            needleColor={needleColor}
            size={compassSize}
            secondaryColor={secondaryNeedleColor}
          />

          <View
            style={[
              styles.kaabaMarker,
              {
                width: compassSize * 0.114,
                height: compassSize * 0.114,
                borderRadius: compassSize * 0.057,
                backgroundColor: ringColor,
                left: kaabaPosition.left,
                top: kaabaPosition.top,
              },
            ]}
          >
            <KaabaIcon size={compassSize * 0.05} iconColor="#000000" />
          </View>
        </View>

        <CardinalLabels
          size={compassSize}
          center={wrapperSize / 2}
          deviceHeading={deviceHeading}
          locale={locale}
          labelColor={secondaryNeedleColor}
          labelGap={labelGap}
        />
      </View>

      {showBearingLabel && (
        <Text style={[styles.bearingLabel, { color: secondaryNeedleColor }]}>
          {Math.round(qiblaBearing)}°
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  containerRtl: {
    direction: 'rtl',
  },
  centered: {
    justifyContent: 'center',
    paddingHorizontal: 24,
    minHeight: 200,
  },
  compassWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialLayer: {
    position: 'absolute',
  },
  roseLayer: {
    position: 'absolute',
  },
  kaabaMarker: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    marginTop: 16,
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  deniedIcon: {
    borderWidth: 2,
    backgroundColor: 'transparent',
  },
  deniedText: {
    marginTop: 12,
  },
  settingsButton: {
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  settingsButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  fallbackBanner: {
    marginBottom: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'stretch',
  },
  fallbackText: {
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '500',
  },
  bearingLabel: {
    marginTop: 12,
    fontSize: 15,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
});
