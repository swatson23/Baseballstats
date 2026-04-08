import React from "react";
import Svg, { Path } from "react-native-svg";

const YELLOW = "#FFC107";

interface IconProps {
  color: string;
  focused?: boolean;
  size?: number;
}

export function TwoDiamondIcon({ color, focused = false, size = 24 }: IconProps) {
  const activeColor = focused ? YELLOW : color;
  const outlineColor = focused ? YELLOW : color;

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {/* 2nd base — top center, always outlined */}
      <Path
        d="M12 4 L15 7 L12 10 L9 7 Z"
        fill={focused ? YELLOW : "none"}
        stroke={outlineColor}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      {/* 3rd base — bottom left, always outlined */}
      <Path
        d="M9 11 L12 14 L9 17 L6 14 Z"
        fill={focused ? YELLOW : "none"}
        stroke={outlineColor}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      {/* 1st base — bottom right, filled by default */}
      <Path
        d="M15 11 L18 14 L15 17 L12 14 Z"
        fill={activeColor}
        stroke={focused ? YELLOW : "none"}
        strokeWidth={focused ? 1.8 : 0}
      />
    </Svg>
  );
}
