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

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {/* 2nd base — top center, rotate(45 12 8), rect 3x3 centered at (12,8) */}
      <Path
        d="M12 5.88 L14.12 8 L12 10.12 L9.88 8 Z"
        fill={outlineFill}
        stroke={outlineStroke}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      {/* 3rd base — bottom left, rotate(45 9 14), rect 3x3 centered at (9,14) */}
      <Path
        d="M9 11.88 L11.12 14 L9 16.12 L6.88 14 Z"
        fill={outlineFill}
        stroke={outlineStroke}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      {/* 1st base — bottom right, filled, rotate(45 15 14), rect 3x3 centered at (15,14) */}
      <Path
        d="M15 11.88 L17.12 14 L15 16.12 L12.88 14 Z"
        fill={solidFill}
        stroke={focused ? YELLOW : "none"}
      />
    </Svg>
  );
}
