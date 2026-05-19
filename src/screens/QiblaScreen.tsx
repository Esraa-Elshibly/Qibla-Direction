import { useMemo, useState } from 'react';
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
import QiblaCompass from '../QiblaCompass';
import { colors, layout } from '../constants/theme';
import { getTranslations, resolveLocale } from '../i18n';

function BackButton({
  label,
  isRtl,
}: {
  label: string;
  isRtl: boolean;
}): React.JSX.Element {
  return (
    <Pressable
      style={[styles.backButton, isRtl && styles.backButtonAr]}
      hitSlop={12}
    >
      {isRtl ? (
        <>
          <Text style={[styles.backText, styles.backTextAr]}>{label}</Text>
          <Ionicons name="chevron-forward" size={22} color={colors.white} />
        </>
      ) : (
        <>
          <Ionicons name="chevron-back" size={22} color={colors.white} />
          <Text style={styles.backText}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

export function QiblaScreen() {
  const [deviceHeading, setDeviceHeading] = useState(0);
  const locale = useMemo(() => resolveLocale(), []);
  const t = useMemo(() => getTranslations(locale), [locale]);
  const isRtl = locale === 'ar';

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <View style={styles.headerSlot}>
          {!isRtl ? <BackButton label={t.back} isRtl={false} /> : null}
        </View>
        <Text style={styles.degree}>{deviceHeading}°</Text>
        <View style={[styles.headerSlot, styles.headerSlotEnd]}>
          {isRtl ? <BackButton label={t.back} isRtl /> : null}
        </View>
      </View>

      <View style={styles.compassSection}>
        <QiblaCompass
          defaultLatitude={21.4225}
          defaultLongitude={39.8262}
          compassSize={layout.compassSize}
          needleColor={colors.accent}
          accentColor={colors.accent}
          compassFillColor={colors.compassFill}
          secondaryNeedleColor={colors.white}
          alignmentThreshold={5}
          showBearingLabel={false}
          locale={locale}
          onDeviceHeadingChange={setDeviceHeading}
        />
      </View>

      <TouchableOpacity style={styles.mosqueButton} activeOpacity={0.85}>
        <Ionicons name="moon" size={22} color={colors.white} />
        <Text style={styles.mosqueButtonText}>{t.mosquesNearYou}</Text>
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
  headerSlot: {
    minWidth: 72,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerSlotEnd: {
    justifyContent: 'flex-end',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  backButtonAr: {
    flexDirection: 'row',
  },
  backText: {
    color: colors.white,
    fontSize: 17,
    fontWeight: '400',
  },
  backTextAr: {
    writingDirection: 'rtl',
  },
  degree: {
    color: colors.white,
    fontSize: 34,
    fontWeight: '600',
    letterSpacing: -0.5,
  },
  compassSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 380,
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
