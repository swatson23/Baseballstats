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
        d="M6 5 L10 9 L6 13 L2 9 Z"
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path
        d="M10 13 L14 17 L10 21 L6 17 Z"
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path
        d="M18 13 L22 17 L18 21 L14 17 Z"
        fill={color}
      />
    </Svg>
  );
}
