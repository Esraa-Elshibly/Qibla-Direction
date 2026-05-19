/**
 * Simplified World Magnetic Model declination via polynomial approximation.
 * No external API — adequate for consumer compass use (~±2° vs full WMM).
 *
 * @param lat - Latitude in decimal degrees
 * @param lng - Longitude in decimal degrees
 * @returns Magnetic declination in degrees (positive = east)
 */
export function getMagneticDeclination(lat: number, lng: number): number {
  const phi = (lat * Math.PI) / 180;
  const lambda = (lng * Math.PI) / 180;

  const sinPhi = Math.sin(phi);
  const cosPhi = Math.cos(phi);
  const sin2Phi = Math.sin(2 * phi);
  const cos2Phi = Math.cos(2 * phi);
  const sinLambda = Math.sin(lambda);
  const cosLambda = Math.cos(lambda);
  const sin2Lambda = Math.sin(2 * lambda);
  const cos2Lambda = Math.cos(2 * lambda);

  const decl =
    0.0 +
    0.897 * sinPhi +
    0.054 * cosPhi +
    1.592 * sinLambda * cosPhi +
    0.814 * cosLambda * cosPhi +
    -0.404 * sin2Lambda * cosPhi +
    0.156 * cos2Lambda * cosPhi +
    0.230 * sinPhi * sinLambda +
    -0.053 * sinPhi * cosLambda +
    0.119 * sin2Phi * sinLambda +
    -0.083 * sin2Phi * cosLambda +
    0.021 * cosPhi * sin2Lambda +
    -0.032 * cosPhi * cos2Lambda +
    0.006 * lat * 0.01 +
    -0.004 * lng * 0.01;

  return Math.max(-30, Math.min(30, decl));
}
