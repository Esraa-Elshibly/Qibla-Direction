import { StyleSheet, Text, View } from 'react-native';
import { getCardinalLabels, type Locale } from '../i18n';

type CardinalLabelsProps = {
  size: number;
  center: number;
  deviceHeading: number;
  locale: Locale;
  labelColor: string;
  /** Gap between the outer ring and the label text (dp). */
  labelGap: number;
};

type CardinalDef = {
  key: 'north' | 'south' | 'east' | 'west';
  bearing: number;
};

const CARDINALS: CardinalDef[] = [
  { key: 'north', bearing: 0 },
  { key: 'east', bearing: 90 },
  { key: 'south', bearing: 180 },
  { key: 'west', bearing: 270 },
];

/**
 * Places N/S/E/W labels around the compass ring — always upright, with gap from the circle.
 */
export function CardinalLabels({
  size,
  center,
  deviceHeading,
  locale,
  labelColor,
  labelGap,
}: CardinalLabelsProps): React.JSX.Element {
  const ringRadius = size / 2 - size * 0.028;
  const ringStroke = Math.max(2, size * 0.011);
  const labelRadius = ringRadius + ringStroke / 2 + labelGap;
  const fontSize = locale === 'ar' ? size * 0.055 : size * 0.054;
  const displayLabels = getCardinalLabels(locale);

  return (
    <View style={[styles.layer, { width: center * 2, height: center * 2 }]} pointerEvents="none">
      {CARDINALS.map(({ key, bearing }) => {
        const angleFromTop = bearing - deviceHeading;
        const rad = (angleFromTop * Math.PI) / 180;
        const x = center + labelRadius * Math.sin(rad);
        const y = center - labelRadius * Math.cos(rad);

        const halfW = locale === 'ar' ? 28 : 24;
        const halfH = fontSize * 0.55;

        return (
          <View
            key={key}
            style={[
              styles.labelBox,
              {
                left: x - halfW,
                top: y - halfH,
                width: halfW * 2,
              },
            ]}
          >
            <Text
              style={[
                styles.label,
                {
                  color: labelColor,
                  fontSize,
                  writingDirection: locale === 'ar' ? 'rtl' : 'ltr',
                },
              ]}
            >
              {displayLabels[key]}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  labelBox: {
    position: 'absolute',
    minWidth: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontWeight: '500',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
});
