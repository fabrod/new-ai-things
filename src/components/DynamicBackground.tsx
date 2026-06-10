import React from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface DynamicBackgroundProps {
  altitude: number; // in radians, from -1.57 (midnight) to 1.57 (solar noon)
  children?: React.ReactNode;
  style?: ViewStyle;
}

/**
 * Maps the sun's altitude in radians to a set of premium sky gradient colors.
 * - Noon: Bright energetic blue/cyan.
 * - Golden Hour / Sunrise / Sunset: Warm orange/peach to deep violet.
 * - Twilight / Dusk: Soft indigo to dark violet.
 * - Night: Deep obsidian to dark blue.
 */
export function getSkyColors(altitude: number): [string, string, ...string[]] {
  // Convert altitude to degrees for easier thresholding
  const deg = (altitude * 180) / Math.PI;

  if (deg > 20) {
    // Bright Daylight (Noon/Afternoon)
    // Energetic cyan/teal to deep sky blue
    return ['#06B6D4', '#3B82F6', '#1D4ED8'];
  } else if (deg > 2) {
    // Golden Hour / Late Afternoon
    // Golden yellow to warm coral and violet
    return ['#F59E0B', '#EF4444', '#7C3AED'];
  } else if (deg >= -6) {
    // Sunset/Sunrise & Dawn/Dusk (Civil twilight)
    // Fiery orange-pink fading into dark indigo
    return ['#F97316', '#EC4899', '#31108F'];
  } else if (deg >= -18) {
    // Deep Twilight (Nautical/Astronomical twilight)
    // Dark amethyst purple to deep indigo
    return ['#4C1D95', '#1E1B4B', '#090525'];
  } else {
    // Deep Night
    // Space black to deep midnight blue
    return ['#030712', '#0B132B', '#01040D'];
  }
}

export default function DynamicBackground({ altitude, children, style }: DynamicBackgroundProps) {
  const colors = getSkyColors(altitude);

  return (
    <LinearGradient
      colors={colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={[styles.container, style]}
    >
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
});
