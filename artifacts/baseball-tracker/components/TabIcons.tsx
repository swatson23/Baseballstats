import React from "react";
import Svg, { Path } from "react-native-svg";

const YELLOW = "#FFC107";

interface IconProps {
  color: string;
  focused?: boolean;
  size?: number;
}

export function TwoDiamondIcon({ color, focused = false, size = 24 }: IconProps) {
  const stroke = focused ? YELLOW : color;
  const fill = focused ? YELLOW : color;

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {/* Upper-left outlined diamond */}
      <Path
        d="M7 4 L11 8 L7 12 L3 8 Z"
        fill={focused ? YELLOW : "none"}
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      {/* Lower-center outlined diamond */}
      <Path
        d="M11 11 L15 15 L11 19 L7 15 Z"
        fill={focused ? YELLOW : "none"}
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      {/* Right filled diamond */}
      <Path
        d="M18 11 L22 15 L18 19 L14 15 Z"
        fill={fill}
      />
    </Svg>
  );
}
