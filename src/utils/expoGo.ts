import Constants, { ExecutionEnvironment } from 'expo-constants';

/**
 * True when the app runs inside the Expo Go client (e.g. tunnel QR scan).
 * Native modules like react-native-sensors are not available there.
 */
export function isExpoGo(): boolean {
  return Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
}
