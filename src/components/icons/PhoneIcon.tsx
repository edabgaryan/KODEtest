import React from "react";
import Svg, { Path } from "react-native-svg";

export function PhoneIcon({
  size = 22,
  color = "#111",
}: {
  size?: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M22 16.92V19a2 2 0 0 1-2.18 2
           19.86 19.86 0 0 1-8.63-3.07
           19.5 19.5 0 0 1-6-6
           A19.86 19.86 0 0 1 2.08 4.18
           2 2 0 0 1 4.06 2h2.09
           a2 2 0 0 1 2 1.72
           c.12.89.37 1.75.72 2.56
           a2 2 0 0 1-.45 2.11L7.09 9.91
           a16 16 0 0 0 6 6l1.52-1.52
           a2 2 0 0 1 2.11-.45
           c.81.35 1.67.6 2.56.72
           a2 2 0 0 1 1.72 2z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
