import React from "react";
import Svg, { Path } from "react-native-svg";

const YELLOW = "#FFC107";

interface IconProps {
  color: string;
  focused?: boolean;
  size?: number;
}

export function TwoDiamondIcon({ color, focused = false, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {/* 2nd base — top center */}
      <Path
        d="M12 3 L16 7 L12 11 L8 7 Z"
        fill={focused ? YELLOW : "none"}
        stroke={focused ? YELLOW : color}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      {/* 3rd base — bottom left */}
      <Path
        d="M8 13 L12 17 L8 21 L4 17 Z"
        fill={focused ? YELLOW : "none"}
        stroke={focused ? YELLOW : color}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      {/* 1st base — bottom right, filled */}
      <Path
        d="M16 13 L20 17 L16 21 L12 17 Z"
        fill={focused ? YELLOW : color}
        stroke={focused ? YELLOW : "none"}
      />
    </Svg>
  );
}
