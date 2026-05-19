import { getMagneticDeclination } from './declination';

const KAABA_LAT = 21.4225;
const KAABA_LNG = 39.8262;

/**
 * Normalizes an angle to the range [0, 360).
 *
 * @param degrees - Angle in degrees
 * @returns Normalized angle in [0, 360)
 */
function normalizeDegrees(degrees: number): number {
  return ((degrees % 360) + 360) % 360;
}

/**
 * Computes true-north great-circle bearing from the user to the Kaaba (Qibla).
 *
 * @param userLat - User latitude in decimal degrees
 * @param userLng - User longitude in decimal degrees
 * @returns True bearing to Qibla in degrees [0, 360)
 */
export function getQiblaTrueBearing(userLat: number, userLng: number): number {
  const phi1 = (userLat * Math.PI) / 180;
  const phi2 = (KAABA_LAT * Math.PI) / 180;
  const lambda1 = (userLng * Math.PI) / 180;
  const lambda2 = (KAABA_LNG * Math.PI) / 180;
  const deltaLambda = lambda2 - lambda1;

  const y = Math.sin(deltaLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);

  return normalizeDegrees((Math.atan2(y, x) * 180) / Math.PI);
}

/**
 * Computes magnetic bearing to Qibla (for raw magnetometer heading without true-north API).
 *
 * @param userLat - User latitude in decimal degrees
 * @param userLng - User longitude in decimal degrees
 * @returns Magnetic bearing to Qibla in degrees [0, 360)
 */
export function getQiblaBearing(userLat: number, userLng: number): number {
  const trueBearing = getQiblaTrueBearing(userLat, userLng);
  const declination = getMagneticDeclination(userLat, userLng);
  return normalizeDegrees(trueBearing - declination);
}
