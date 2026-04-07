import React from "react";
import Svg, { Path } from "react-native-svg";

interface IconProps {
  color: string;
  size?: number;
}

export function TwoDiamondIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M6 3 L10 7 L6 11 L2 7 Z"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path
        d="M13 9 L17 13 L13 17 L9 13 Z"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path
        d="M18 14 L22 18 L18 22 L14 18 Z"
        fill={color}
      />
    </Svg>
  );
}
