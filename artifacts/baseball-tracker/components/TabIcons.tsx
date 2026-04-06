import React from "react";
import Svg, { Circle, Line, Path, Rect } from "react-native-svg";

interface IconProps {
  color: string;
  size?: number;
}

export function HomePlateIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 3 L20 10 V18 H4 V10 Z"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function ClockIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle
        cx="12"
        cy="12"
        r="9"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Path
        d="M12 7v6l4 2"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function BarChartIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Line
        x1="4"
        y1="20"
        x2="20"
        y2="20"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Rect x="6" y="12" width="2.5" height="8" rx="1" fill={color} />
      <Rect x="10.75" y="8" width="2.5" height="12" rx="1" fill={color} />
      <Rect x="15.5" y="4" width="2.5" height="16" rx="1" fill={color} />
    </Svg>
  );
}

export function ScoreboardIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {/* Rounded rectangle drawn as a path — avoids Rect native rendering issues */}
      <Path
        d="M5 5 h14 a2 2 0 0 1 2 2 v10 a2 2 0 0 1 -2 2 h-14 a2 2 0 0 1 -2 -2 v-10 a2 2 0 0 1 2 -2 z"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Line
        x1="3"
        y1="10"
        x2="21"
        y2="10"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Circle cx="8" cy="15" r="1.5" fill={color} />
      <Circle cx="16" cy="15" r="1.5" fill={color} />
    </Svg>
  );
}
