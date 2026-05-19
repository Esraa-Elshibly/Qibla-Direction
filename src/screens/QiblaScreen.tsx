import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CompassDial } from '../components/CompassDial';
import { colors } from '../constants/theme';

/** Static placeholder — will be driven by magnetometer + GPS in the next step. */
const QIBLA_DEGREES = 176;

export function QiblaScreen() {
  const cardinals = [
    { label: 'South', style: styles.labelSouth },
    { label: 'North', style: styles.labelNorth },
    { label: 'East', style: styles.labelEast },
    { label: 'West', style: styles.labelWest },
  ] as const;
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <Pressable style={styles.backButton} hitSlop={12}>
          <Ionicons name="chevron-back" size={22} color={colors.white} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>
        <Text style={styles.degree}>{QIBLA_DEGREES}°</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.compassSection}>
        {cardinals.map(({ label, style }) => (
          <Text key={label} style={[styles.cardinal, style]}>
            {label}
          </Text>
        ))}
        <CompassDial qiblaDegrees={QIBLA_DEGREES} />
      </View>

      <TouchableOpacity style={styles.mosqueButton} activeOpacity={0.85}>
        <Ionicons name="moon" size={22} color={colors.white} />
        <Text style={styles.mosqueButtonText}>Mosques near you</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    minWidth: 72,
  },
  backText: {
    color: colors.white,
    fontSize: 17,
    fontWeight: '400',
  },
  degree: {
    color: colors.white,
    fontSize: 34,
    fontWeight: '600',
    letterSpacing: -0.5,
  },
  headerSpacer: {
    minWidth: 72,
  },
  compassSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    minHeight: 380,
  },
  cardinal: {
    position: 'absolute',
    color: colors.white,
    fontSize: 15,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
  labelSouth: {
    top: '12%',
    alignSelf: 'center',
  },
  labelNorth: {
    bottom: '12%',
    alignSelf: 'center',
  },
  labelEast: {
    left: '6%',
    top: '50%',
    marginTop: -10,
  },
  labelWest: {
    right: '6%',
    top: '50%',
    marginTop: -10,
  },
  mosqueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: colors.accent,
    marginHorizontal: 28,
    marginBottom: 24,
    paddingVertical: 18,
    borderRadius: 32,
  },
  mosqueButtonText: {
    color: colors.white,
    fontSize: 17,
    fontWeight: '700',
  },
});
