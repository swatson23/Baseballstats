import React from "react";
import Svg, { Circle, Line, Path, Rect } from "react-native-svg";

interface IconProps {
  color: string;
  size?: number;
}

export function DiamondIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2 L22 12 L12 22 L2 12 Z"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <Circle cx="12" cy="22" r="1.5" fill={color} />
      <Circle cx="22" cy="12" r="1.5" fill={color} />
      <Circle cx="12" cy="2" r="1.5" fill={color} />
      <Circle cx="2" cy="12" r="1.5" fill={color} />
    </Svg>
  );
}

export function ClockIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle
        cx="12"
        cy="12"
        r="9"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Path
        d="M12 7v6l4 2"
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
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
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

export function FieldIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3 L21 12 L12 21 L3 12 Z"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <Circle cx="12" cy="12" r="2.5" fill={color} />
    </Svg>
  );
}
