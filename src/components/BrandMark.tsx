import Svg, { Path, Circle } from "react-native-svg";
import { colors } from "../theme/tokens";

/**
 * Marka işareti: "M"in eksik sağ bacağını kehribar kanıt noktası tamamlar.
 * scripts/make-icons.js ile aynı geometri — değişirse ikisini de güncelle.
 */
export function BrandMark({ size = 22 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 1024 1024">
      <Path
        d="M 296 688 L 296 384 L 512 600 L 728 384 L 728 520"
        fill="none"
        stroke={colors.sage400}
        strokeWidth={96}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx={728} cy={688} r={52} fill={colors.amber} />
    </Svg>
  );
}
