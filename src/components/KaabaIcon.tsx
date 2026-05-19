import Svg, { Path, Rect } from 'react-native-svg';
import { colors } from '../constants/theme';

type Props = {
  size?: number;
  iconColor?: string;
};

export function KaabaIcon({ size = 18, iconColor = colors.background }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={4} y={8} width={16} height={12} rx={1} fill={iconColor} />
      <Path
        d="M4 10h16M12 8v12M8 10l4-2 4 2"
        stroke={iconColor}
        strokeWidth={1.2}
      />
      <Rect
        x={3}
        y={7}
        width={18}
        height={13}
        rx={1.5}
        stroke={iconColor}
        strokeWidth={1.5}
        fill="none"
      />
    </Svg>
  );
}
