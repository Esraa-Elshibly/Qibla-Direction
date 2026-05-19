export const en = {
  fetchingLocation: 'Fetching location...',
  permissionDenied: 'Location permission is required to find Qibla direction.',
  openSettings: 'Open Settings',
  fallbackBanner: 'Using approximate location',
  bearingLabel: 'Qibla bearing',
  back: 'Back',
  mosquesNearYou: 'Mosques near you',
  north: 'North',
  south: 'South',
  east: 'East',
  west: 'West',
} as const;

export type TranslationKeys = keyof typeof en;
