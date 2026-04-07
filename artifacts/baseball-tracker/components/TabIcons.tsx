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
        d="M8 4 L13 9 L8 14 L3 9 Z"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path
        d="M15 11 L20 16 L15 21 L10 16 Z"
        fill={color}
      />
    </Svg>
  );
}
