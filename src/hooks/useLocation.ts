import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as Location from 'expo-location';
import { isExpoGo } from '../utils/expoGo';

export type LocationStatus = 'loading' | 'active' | 'denied' | 'fallback';

export type UseLocationResult = {
  lat: number;
  lng: number;
  status: LocationStatus;
};

type UseLocationOptions = {
  defaultLatitude: number;
  defaultLongitude: number;
};

/**
 * Fetches GPS using expo-location (Expo Go compatible).
 */
async function fetchExpoLocation(
  applyFallback: () => void,
  setLat: (lat: number) => void,
  setLng: (lng: number) => void,
  setStatus: (status: LocationStatus) => void,
): Promise<void> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== Location.PermissionStatus.GRANTED) {
      setStatus('denied');
      return;
    }

    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    setLat(position.coords.latitude);
    setLng(position.coords.longitude);
    setStatus('active');
    if (__DEV__) {
      console.log('[useLocation] Expo position acquired');
    }
  } catch (error) {
    console.error('[useLocation] Expo location error:', error);
    applyFallback();
  }
}

/**
 * Fetches GPS using @react-native-community/geolocation (native builds).
 */
function fetchNativeLocation(
  applyFallback: () => void,
  setLat: (lat: number) => void,
  setLng: (lng: number) => void,
  setStatus: (status: LocationStatus) => void,
): void {
  void (async () => {
    try {
      const Geolocation = (await import('@react-native-community/geolocation')).default;
      const { PERMISSIONS, RESULTS, check, request } = await import(
        'react-native-permissions'
      );

      const permission =
        Platform.OS === 'ios'
          ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
          : Platform.OS === 'android'
            ? PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
            : null;

      if (!permission) {
        applyFallback();
        return;
      }

      const current = await check(permission);
      let result = current;
      if (current === RESULTS.DENIED) {
        result = await request(permission);
      }

      if (result !== RESULTS.GRANTED && result !== RESULTS.LIMITED) {
        setStatus('denied');
        return;
      }

      Geolocation.getCurrentPosition(
        (position) => {
          try {
            setLat(position.coords.latitude);
            setLng(position.coords.longitude);
            setStatus('active');
            if (__DEV__) {
              console.log('[useLocation] Native position acquired');
            }
          } catch (error) {
            console.error('[useLocation] Error reading position:', error);
            applyFallback();
          }
        },
        (error) => {
          console.error('[useLocation] Geolocation error:', error);
          applyFallback();
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        },
      );
    } catch (error) {
      console.error('[useLocation] Native permission error:', error);
      setStatus('denied');
    }
  })();
}

/**
 * Requests GPS location with permission handling and fallback coordinates.
 * Uses expo-location in Expo Go; geolocation + react-native-permissions otherwise.
 */
export function useLocation(options: UseLocationOptions): UseLocationResult {
  const { defaultLatitude, defaultLongitude } = options;
  const [lat, setLat] = useState(defaultLatitude);
  const [lng, setLng] = useState(defaultLongitude);
  const [status, setStatus] = useState<LocationStatus>('loading');
  const useExpo = isExpoGo();

  const applyFallback = useCallback(() => {
    setLat(defaultLatitude);
    setLng(defaultLongitude);
    setStatus('fallback');
  }, [defaultLatitude, defaultLongitude]);

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      if (cancelled) {
        return;
      }

      if (useExpo) {
        await fetchExpoLocation(applyFallback, setLat, setLng, setStatus);
      } else {
        fetchNativeLocation(applyFallback, setLat, setLng, setStatus);
      }
    };

    void init();

    return () => {
      cancelled = true;
    };
  }, [applyFallback, useExpo]);

  return { lat, lng, status };
}
