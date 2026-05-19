import { Platform } from 'react-native';

/**
 * Normalizes an angle to the range [0, 360).
 */
export function normalizeDegrees(degrees: number): number {
  return ((degrees % 360) + 360) % 360;
}

/**
 * Low-pass filter for angles that handles 0°/360° wrap correctly.
 */
export function smoothAngleDegrees(
  previous: number,
  raw: number,
  alpha: number,
): number {
  const prevRad = (previous * Math.PI) / 180;
  const rawRad = (raw * Math.PI) / 180;
  const x = alpha * Math.cos(rawRad) + (1 - alpha) * Math.cos(prevRad);
  const y = alpha * Math.sin(rawRad) + (1 - alpha) * Math.sin(prevRad);
  return normalizeDegrees((Math.atan2(y, x) * 180) / Math.PI);
}

/**
 * Heading from magnetometer only when the device is held flat (fallback).
 */
function flatMagnetometerHeading(x: number, y: number): number {
  if (Platform.OS === 'ios') {
    return normalizeDegrees((Math.atan2(-x, y) * 180) / Math.PI);
  }
  return normalizeDegrees((Math.atan2(-y, x) * 180) / Math.PI);
}

/**
 * Tilt-compensated magnetic heading using accelerometer + magnetometer (portrait).
 */
export function computeTiltCompensatedHeading(
  mx: number,
  my: number,
  mz: number,
  ax: number,
  ay: number,
  az: number,
): number {
  const accelNorm = Math.sqrt(ax * ax + ay * ay + az * az);
  if (accelNorm < 1e-6) {
    return flatMagnetometerHeading(mx, my);
  }

  const axn = ax / accelNorm;
  const ayn = ay / accelNorm;
  const azn = az / accelNorm;

  const pitch = Math.asin(Math.max(-1, Math.min(1, -axn)));
  const cosPitch = Math.cos(pitch);
  const roll =
    cosPitch > 1e-6
      ? Math.asin(Math.max(-1, Math.min(1, ayn / cosPitch)))
      : 0;

  const cosRoll = Math.cos(roll);
  const sinRoll = Math.sin(roll);
  const sinPitch = Math.sin(pitch);
  const cosPitch2 = Math.cos(pitch);

  const xH = mx * cosPitch2 + mz * sinPitch;
  const yH =
    mx * sinRoll * sinPitch + my * cosRoll - mz * cosPitch2 * sinRoll;

  return flatMagnetometerHeading(xH, yH);
}
