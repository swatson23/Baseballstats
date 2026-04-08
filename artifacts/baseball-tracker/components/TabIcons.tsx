import React from "react";
import Svg, { Path } from "react-native-svg";

const YELLOW = "#FFC107";

interface IconProps {
  color: string;
  focused?: boolean;
  size?: number;
}

// Converts a 6x6 rounded-rect (rx=1.5) rotated 45° at (cx,cy) into a Path string.
// d = half-diagonal of the 6x6 square rotated 45° = 3√2 ≈ 4.24
// c = corner offset = rx/√2 = 1.5/√2 ≈ 1.06
// Each corner is a circular arc: A 1.5 1.5 0 0 1 ex ey (clockwise, small arc)
function roundedDiamond(cx: number, cy: number): string {
  const d = 4.24;
  const c = 1.06;
  const x1 = +(cx + c).toFixed(2);
  const x2 = +(cx + d - c).toFixed(2);
  const x3 = +(cx - c).toFixed(2);
  const x4 = +(cx - d + c).toFixed(2);
  const y1 = +(cy - d + c).toFixed(2);
  const y2 = +(cy - c).toFixed(2);
  const y3 = +(cy + c).toFixed(2);
  const y4 = +(cy + d - c).toFixed(2);

  return (
    `M ${x1} ${y1}` +
    ` L ${x2} ${y2}` +
    ` A 1.5 1.5 0 0 1 ${x2} ${y3}` +
    ` L ${x1} ${y4}` +
    ` A 1.5 1.5 0 0 1 ${x3} ${y4}` +
    ` L ${x4} ${y3}` +
    ` A 1.5 1.5 0 0 1 ${x4} ${y2}` +
    ` L ${x3} ${y1}` +
    ` A 1.5 1.5 0 0 1 ${x1} ${y1}` +
    ` Z`
  );
}

export function TwoDiamondIcon({ color, focused = false, size = 24 }: IconProps) {
  const outlineFill = focused ? YELLOW : "none";
  const outlineStroke = focused ? YELLOW : color;
  const solidFill = focused ? YELLOW : color;

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {/* 2nd base — top center */}
      <Path
        d={roundedDiamond(12, 7)}
        fill={outlineFill}
        stroke={outlineStroke}
        strokeWidth={1.5}
      />
      {/* 3rd base — bottom left */}
      <Path
        d={roundedDiamond(8, 13)}
        fill={outlineFill}
        stroke={outlineStroke}
        strokeWidth={1.5}
      />
      {/* 1st base — bottom right, filled */}
      <Path
        d={roundedDiamond(16, 13)}
        fill={solidFill}
        stroke={focused ? YELLOW : "none"}
      />
    </Svg>
  );
}
