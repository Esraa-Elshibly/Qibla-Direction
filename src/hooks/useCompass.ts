import { useEffect, useRef, useState } from 'react';
import { Accelerometer, Magnetometer } from 'expo-sensors';
import * as Location from 'expo-location';
import type { EventSubscription } from 'expo-modules-core';
import {
  computeTiltCompensatedHeading,
  normalizeDegrees,
  smoothAngleDegrees,
} from '../utils/compassHeading';
import { isExpoGo } from '../utils/expoGo';

const ALPHA = 0.15;
const UPDATE_INTERVAL_MS = 100;

export type UseCompassResult = {
  heading: number;
  isAvailable: boolean;
  /** True when heading comes from true-north; pair with getQiblaTrueBearing. */
  isTrueNorth: boolean;
};

type SensorRefs = {
  filtered: number | null;
  accel: { x: number; y: number; z: number };
};

/**
 * Updates heading from a raw degrees sample with circular smoothing.
 */
function pushHeading(
  raw: number,
  refs: React.MutableRefObject<SensorRefs>,
  setHeading: (value: number) => void,
  setIsAvailable: (value: boolean) => void,
): void {
  const prev = refs.current.filtered ?? raw;
  const filtered = smoothAngleDegrees(prev, normalizeDegrees(raw), ALPHA);
  refs.current.filtered = filtered;
  setHeading(filtered);
  setIsAvailable(true);
}

/**
 * Tilt-compensated magnetometer + accelerometer.
 */
function startSensorCompass(
  refs: React.MutableRefObject<SensorRefs>,
  setHeading: (value: number) => void,
  setIsAvailable: (value: boolean) => void,
  setIsTrueNorth: (value: boolean) => void,
  useExpoMagnetometer: boolean,
): () => void {
  let magSub: EventSubscription | { unsubscribe: () => void } | null = null;
  let accSub: EventSubscription | null = null;
  let cancelled = false;

  setIsTrueNorth(false);

  const onMag = (x: number, y: number, z: number) => {
    try {
      const { x: ax, y: ay, z: az } = refs.current.accel;
      const raw = computeTiltCompensatedHeading(x, y, z, ax, ay, az);
      pushHeading(raw, refs, setHeading, setIsAvailable);
    } catch (error) {
      console.error('[useCompass] Error processing sensor sample:', error);
    }
  };

  const start = async () => {
    try {
      Accelerometer.setUpdateInterval(UPDATE_INTERVAL_MS);
      accSub = Accelerometer.addListener((data) => {
        refs.current.accel = data;
      });

      if (useExpoMagnetometer) {
        const available = await Magnetometer.isAvailableAsync();
        if (cancelled || !available) {
          setIsAvailable(false);
          return;
        }
        Magnetometer.setUpdateInterval(UPDATE_INTERVAL_MS);
        magSub = Magnetometer.addListener(({ x, y, z }) => onMag(x, y, z));
      } else {
        const { magnetometer, SensorTypes, setUpdateIntervalForType } = await import(
          'react-native-sensors'
        );
        if (cancelled) {
          return;
        }
        setUpdateIntervalForType(SensorTypes.magnetometer, UPDATE_INTERVAL_MS);
        magSub = magnetometer.subscribe({
          next: ({ x, y, z }) => onMag(x, y, z),
          error: (error: unknown) => {
            console.error('[useCompass] Magnetometer subscription error:', error);
            setIsAvailable(false);
          },
        });
      }
    } catch (error) {
      console.error('[useCompass] Failed to start sensor compass:', error);
      setIsAvailable(false);
    }
  };

  void start();

  return () => {
    cancelled = true;
    try {
      if (magSub && 'remove' in magSub) {
        magSub.remove();
      } else if (magSub && 'unsubscribe' in magSub) {
        magSub.unsubscribe();
      }
      accSub?.remove();
    } catch (error) {
      console.error('[useCompass] Error stopping sensor compass:', error);
    }
  };
}

/**
 * Subscribes to device compass heading with tilt compensation and true-north when available.
 */
export function useCompass(): UseCompassResult {
  const [heading, setHeading] = useState(0);
  const [isAvailable, setIsAvailable] = useState(false);
  const [isTrueNorth, setIsTrueNorth] = useState(false);
  const sensorRefs = useRef<SensorRefs>({
    filtered: null,
    accel: { x: 0, y: 0, z: -1 },
  });
  const useExpo = isExpoGo();

  useEffect(() => {
    let cancelled = false;
    let headingSubscription: Location.LocationSubscription | null = null;
    let sensorCleanup: (() => void) | null = null;

    const start = async () => {
      try {
        const { status } = await Location.getForegroundPermissionsAsync();
        if (!cancelled && status === Location.PermissionStatus.GRANTED) {
          headingSubscription = await Location.watchHeadingAsync((data) => {
            try {
              const useTrue = data.trueHeading >= 0;
              const raw = useTrue ? data.trueHeading : data.magHeading;
              if (raw < 0) {
                return;
              }
              pushHeading(raw, sensorRefs, setHeading, setIsAvailable);
              setIsTrueNorth(useTrue);
            } catch (error) {
              console.error('[useCompass] Error processing heading update:', error);
            }
          });
          return;
        }
      } catch (error) {
        console.error('[useCompass] watchHeadingAsync unavailable:', error);
      }

      if (!cancelled) {
        sensorCleanup = startSensorCompass(
          sensorRefs,
          setHeading,
          setIsAvailable,
          setIsTrueNorth,
          useExpo,
        );
      }
    };

    void start();

    return () => {
      cancelled = true;
      try {
        headingSubscription?.remove();
        sensorCleanup?.();
      } catch (error) {
        console.error('[useCompass] Cleanup error:', error);
      }
    };
  }, [useExpo]);

  return { heading, isAvailable, isTrueNorth };
}
