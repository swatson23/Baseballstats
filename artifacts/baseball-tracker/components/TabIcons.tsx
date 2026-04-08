import React from "react";
import Svg, { Path } from "react-native-svg";

const YELLOW = "#FFC107";

interface IconProps {
  color: string;
  focused?: boolean;
  size?: number;
}

export function TwoDiamondIcon({ color, focused = false, size = 24 }: IconProps) {
  const outlineFill = focused ? YELLOW : "none";
  const outlineStroke = focused ? YELLOW : color;
  const solidFill = focused ? YELLOW : color;
  const solidStroke = focused ? YELLOW : color;

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {/* 2nd Base (top) */}
      <Path
        d="M12 4 L16 8 L12 12 L8 8 Z"
        stroke={outlineStroke}
        strokeWidth={2.5}
        fill={outlineFill}
        strokeLinejoin="round"
      />
      {/* 3rd Base (bottom-left) */}
      <Path
        d="M6 12 L10 16 L6 20 L2 16 Z"
        stroke={outlineStroke}
        strokeWidth={2.5}
        fill={outlineFill}
        strokeLinejoin="round"
      />
      {/* 1st Base (bottom-right, filled) */}
      <Path
        d="M18 12 L22 16 L18 20 L14 16 Z"
        stroke={solidStroke}
        strokeWidth={2.5}
        fill={solidFill}
        strokeLinejoin="round"
      />
    </Svg>
  );
}
