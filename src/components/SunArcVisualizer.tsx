import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path, Circle, Line, Text as SvgText, Defs, LinearGradient, Stop } from 'react-native-svg';

interface SunArcVisualizerProps {
  progress: number; // 0 to 1
  isDay: boolean;
  sunriseStr: string; // e.g. "06:14"
  sunsetStr: string;  // e.g. "20:32"
}

export default function SunArcVisualizer({
  progress,
  isDay,
  sunriseStr,
  sunsetStr,
}: SunArcVisualizerProps) {
  // SVG Dimensions
  const screenWidth = Dimensions.get('window').width;
  const svgWidth = Math.min(320, screenWidth - 60);
  const svgHeight = 160;

  // Path coordinates
  const paddingX = 25;
  const horizonY = 110;
  const p0_x = paddingX;
  const p0_y = horizonY;
  const p2_x = svgWidth - paddingX;
  const p2_y = horizonY;
  const p1_day_x = svgWidth / 2;
  const p1_day_y = 15; // Peak height for day arc
  const p1_night_x = svgWidth / 2;
  const p1_night_y = 205; // Low height for night arc

  // Calculate Bezier points for the sun cursor
  const t = Math.max(0, Math.min(1, progress));
  let sunX = 0;
  let sunY = 0;

  if (isDay) {
    // Quadratic Bezier interpolation for daytime: P0 -> P1_day -> P2
    sunX = (1 - t) * (1 - t) * p0_x + 2 * (1 - t) * t * p1_day_x + t * t * p2_x;
    sunY = (1 - t) * (1 - t) * p0_y + 2 * (1 - t) * t * p1_day_y + t * t * p2_y;
  } else {
    // Quadratic Bezier interpolation for nighttime: P2 -> P1_night -> P0
    // Starts at Sunset (P2) and goes to Sunrise (P0)
    sunX = (1 - t) * (1 - t) * p2_x + 2 * (1 - t) * t * p1_night_x + t * t * p0_x;
    sunY = (1 - t) * (1 - t) * p2_y + 2 * (1 - t) * t * p1_night_y + t * t * p0_y;
  }

  // Generate SVG path strings
  const dayPath = `M ${p0_x},${p0_y} Q ${p1_day_x},${p1_day_y} ${p2_x},${p2_y}`;
  const nightPath = `M ${p2_x},${p2_y} Q ${p1_night_x},${p1_night_y} ${p0_x},${p0_y}`;

  return (
    <View style={styles.container}>
      <Svg width={svgWidth} height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
        <Defs>
          {/* Day Arc Gradient */}
          <LinearGradient id="dayGrad" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0%" stopColor="#FDB813" stopOpacity="0.4" />
            <Stop offset="50%" stopColor="#FF7B54" stopOpacity="1" />
            <Stop offset="100%" stopColor="#FDB813" stopOpacity="0.4" />
          </LinearGradient>
          {/* Night Arc Gradient */}
          <LinearGradient id="nightGrad" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0%" stopColor="#4F46E5" stopOpacity="0.2" />
            <Stop offset="50%" stopColor="#1E1B4B" stopOpacity="0.6" />
            <Stop offset="100%" stopColor="#4F46E5" stopOpacity="0.2" />
          </LinearGradient>
          {/* Sun Glow */}
          <LinearGradient id="sunGlow" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#FFF7ED" />
            <Stop offset="100%" stopColor="#FDB813" />
          </LinearGradient>
        </Defs>

        {/* Horizon Line */}
        <Line
          x1={5}
          y1={horizonY}
          x2={svgWidth - 5}
          y2={horizonY}
          stroke="#FFFFFF"
          strokeOpacity={0.2}
          strokeWidth={1}
          strokeDasharray="4 4"
        />

        {/* Night Arc (dashed when not active, solid gradient when active) */}
        <Path
          d={nightPath}
          fill="none"
          stroke="url(#nightGrad)"
          strokeWidth={isDay ? 1.5 : 2.5}
          strokeDasharray={isDay ? "5 5" : undefined}
          strokeOpacity={isDay ? 0.3 : 0.8}
        />

        {/* Day Arc */}
        <Path
          d={dayPath}
          fill="none"
          stroke="url(#dayGrad)"
          strokeWidth={isDay ? 2.5 : 1.5}
          strokeDasharray={isDay ? undefined : "5 5"}
          strokeOpacity={isDay ? 0.9 : 0.2}
        />

        {/* Sunrise Marker */}
        <Circle cx={p0_x} cy={p0_y} r={4} fill="#FDB813" fillOpacity={0.8} />
        <SvgText
          x={p0_x}
          y={horizonY + 18}
          fill="#E2E8F0"
          fillOpacity={0.7}
          fontSize={10}
          fontWeight="bold"
          textAnchor="middle"
        >
          🌅 {sunriseStr}
        </SvgText>

        {/* Sunset Marker */}
        <Circle cx={p2_x} cy={p2_y} r={4} fill="#E94560" fillOpacity={0.8} />
        <SvgText
          x={p2_x}
          y={horizonY + 18}
          fill="#E2E8F0"
          fillOpacity={0.7}
          fontSize={10}
          fontWeight="bold"
          textAnchor="middle"
        >
          🌇 {sunsetStr}
        </SvgText>

        {/* Glowing Sun Cursor */}
        <Circle
          cx={sunX}
          cy={sunY}
          r={isDay ? 12 : 8}
          fill="url(#sunGlow)"
        />
        {/* Inner sun core */}
        <Circle
          cx={sunX}
          cy={sunY}
          r={isDay ? 6 : 4}
          fill="#FFFFFF"
        />
        
        {/* Sun status text */}
        <SvgText
          x={svgWidth / 2}
          y={horizonY - 12}
          fill="#FFFFFF"
          fillOpacity={0.4}
          fontSize={9}
          letterSpacing={1.5}
          textAnchor="middle"
          fontWeight="600"
        >
          {isDay ? "DAY CYCLE" : "NIGHT RECOVERY"}
        </SvgText>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 20,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
});
