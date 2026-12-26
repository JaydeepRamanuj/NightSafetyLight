import React from "react";
import Svg, { Circle, Line, Path, Rect } from "react-native-svg";

const Icon = ({ color, size = 26, children }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    {children}
  </Svg>
);

// A Belisha beacon: globe on a striped pole.
export const CrossIcon = ({ color }) => (
  <Icon color={color}>
    <Circle cx={12} cy={7} r={4.5} fill={color} />
    <Line x1={12} y1={12} x2={12} y2={22} strokeDasharray="2.5 3.6" />
    <Line x1={7} y1={22} x2={17} y2={22} />
  </Icon>
);

export const SignIcon = ({ color }) => (
  <Icon color={color}>
    <Rect x={2.5} y={5} width={19} height={11} rx={2} />
    <Line x1={7} y1={10.5} x2={17} y2={10.5} />
    <Line x1={12} y1={16} x2={12} y2={21} />
  </Icon>
);

export const HelpIcon = ({ color }) => (
  <Icon color={color}>
    <Path d="M12 3 22 20H2Z" />
    <Line x1={12} y1={10} x2={12} y2={14} />
    <Line x1={12} y1={17} x2={12} y2={17.01} />
  </Icon>
);

export const SettingsIcon = ({ color }) => (
  <Icon color={color}>
    <Line x1={3} y1={7} x2={21} y2={7} />
    <Line x1={3} y1={17} x2={21} y2={17} />
    <Circle cx={9} cy={7} r={2.6} fill={color} />
    <Circle cx={15} cy={17} r={2.6} fill={color} />
  </Icon>
);

export const PhoneIcon = ({ color, size = 30, down }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color} style={down && { transform: [{ rotate: "135deg" }] }}>
    <Path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.4 11.4 0 0 0 .57 3.6 1 1 0 0 1-.25 1Z" />
  </Svg>
);
