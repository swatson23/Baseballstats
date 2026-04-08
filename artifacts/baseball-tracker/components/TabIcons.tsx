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
        d="M12 4 L15 7 L12 10 L9 7 Z"
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <Path
        d="M9 11 L12 14 L9 17 L6 14 Z"
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <Path
        d="M15 11 L18 14 L15 17 L12 14 Z"
        fill={color}
      />
    </Svg>
  );
}
