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
        stroke={focused ? YELLOW : color}
        strokeWidth={2.5}
        fill={solidFill}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function HistoryIcon({ color, focused = false, size = 24 }: IconProps) {
  const stroke = focused ? YELLOW : color;

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {/* Scorecard outline */}
      <Path
        d="M4 5 L20 5 L20 19 L4 19 Z"
        stroke={stroke}
        strokeWidth={2.5}
        fill="none"
        strokeLinejoin="round"
      />
      {/* X mark — top stroke */}
      <Path
        d="M7 9 L11 13"
        stroke={stroke}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      {/* X mark — bottom stroke */}
      <Path
        d="M11 9 L7 13"
        stroke={stroke}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      {/* Hit line */}
      <Path
        d="M13 12 L18 12"
        stroke={stroke}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function StatsIcon({ color, focused = false, size = 24 }: IconProps) {
  const stroke = focused ? YELLOW : color;

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {/* Strike zone outer box */}
      <Path
        d="M6 5 L18 5 L18 19 L6 19 Z"
        stroke={stroke}
        strokeWidth={2.5}
        fill="none"
      />
      {/* Horizontal dividers */}
      <Path d="M6 10 L18 10" stroke={stroke} strokeWidth={2} />
      <Path d="M6 14 L18 14" stroke={stroke} strokeWidth={2} />
      {/* Vertical dividers */}
      <Path d="M10 5 L10 19" stroke={stroke} strokeWidth={2} />
      <Path d="M14 5 L14 19" stroke={stroke} strokeWidth={2} />
    </Svg>
  );
}

export function GamesIcon({ color, focused = false, size = 24 }: IconProps) {
  const stroke = focused ? YELLOW : color;
  const fill = focused ? YELLOW : color;

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {/* Diamond field outline */}
      <Path
        d="M12 4 L20 12 L12 20 L4 12 Z"
        stroke={stroke}
        strokeWidth={2.5}
        fill="none"
        strokeLinejoin="round"
      />
      {/* Home plate */}
      <Path
        d="M11 16 L13 16 L14 18 L10 18 Z"
        stroke={stroke}
        strokeWidth={2}
        fill={fill}
        strokeLinejoin="round"
      />
    </Svg>
  );
}
