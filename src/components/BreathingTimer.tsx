import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Dimensions } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  withRepeat,
} from 'react-native-reanimated';
import { Play, Pause, RotateCcw, Sun, Cloud, CloudRain } from 'lucide-react-native';

interface BreathingTimerProps {
  onComplete: () => void;
}

type WeatherPreset = 'sunny' | 'cloudy' | 'overcast';

const PRESETS = {
  sunny: 10 * 60,      // 10 minutes in seconds
  cloudy: 20 * 60,     // 20 minutes
  overcast: 30 * 60,   // 30 minutes
  test: 30,            // 30 seconds for quick testing
};

export default function BreathingTimer({ onComplete }: BreathingTimerProps) {
  const [preset, setPreset] = useState<WeatherPreset | 'test'>('sunny');
  const [timeLeft, setTimeLeft] = useState(PRESETS.sunny);
  const [isActive, setIsActive] = useState(false);
  const [breathState, setBreathState] = useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale');
  const [breathSec, setBreathSec] = useState(0);

  // Reanimated values for the pulsing circle
  const scale = useSharedValue(1.0);
  const opacity = useSharedValue(0.4);

  // SVG configurations
  const screenWidth = Dimensions.get('window').width;
  const size = Math.min(220, screenWidth - 100);
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Initialize/reset timer when preset changes
  useEffect(() => {
    setTimeLeft(PRESETS[preset]);
    setIsActive(false);
    setBreathSec(0);
    setBreathState('Inhale');
    scale.value = withTiming(1.0, { duration: 300 });
    opacity.value = withTiming(0.4, { duration: 300 });
  }, [preset]);

  // Main timer loop
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleFinished();
            return 0;
          }
          return prev - 1;
        });

        setBreathSec((prevSec) => {
          const nextSec = (prevSec + 1) % 10;
          
          // Breathing cycle: 0-3 (Inhale), 4-5 (Hold), 6-9 (Exhale)
          if (nextSec < 4) {
            setBreathState('Inhale');
            // Animate inhale: pulse outward
            if (nextSec === 0) {
              scale.value = withTiming(1.5, { duration: 4000, easing: Easing.out(Easing.ease) });
              opacity.value = withTiming(0.8, { duration: 4000 });
            }
            triggerHaptic('light');
          } else if (nextSec < 6) {
            setBreathState('Hold');
            if (nextSec === 4) {
              scale.value = withTiming(1.5, { duration: 2000 });
              opacity.value = withTiming(0.9, { duration: 2000 });
              triggerHaptic('medium');
            }
          } else {
            setBreathState('Exhale');
            // Animate exhale: contract inward
            if (nextSec === 6) {
              scale.value = withTiming(1.0, { duration: 4000, easing: Easing.inOut(Easing.ease) });
              opacity.value = withTiming(0.3, { duration: 4000 });
              triggerHaptic('medium');
            }
            triggerHaptic('light');
          }

          return nextSec;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive]);

  const triggerHaptic = async (type: 'light' | 'medium' | 'success') => {
    try {
      if (type === 'light') {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } else if (type === 'medium') {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } else if (type === 'success') {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (e) {
      // Ignore haptics fail in simulator/browser
    }
  };

  const handleStartPause = () => {
    triggerHaptic('medium');
    setIsActive(!isActive);
  };

  const handleReset = () => {
    triggerHaptic('medium');
    setIsActive(false);
    setTimeLeft(PRESETS[preset]);
    setBreathSec(0);
    setBreathState('Inhale');
    scale.value = withTiming(1.0, { duration: 500 });
    opacity.value = withTiming(0.4, { duration: 500 });
  };

  const handleFinished = () => {
    setIsActive(false);
    triggerHaptic('success');
    onComplete();
  };

  // Format time (MM:SS)
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Outer progress calculations
  const totalDuration = PRESETS[preset];
  const progressPercent = (totalDuration - timeLeft) / totalDuration;
  const strokeDashoffset = circumference * (1 - progressPercent);

  // Animated style for the pulsing breath guide
  const animatedBreathStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    };
  });

  return (
    <View style={styles.container}>
      {/* Preset Pickers */}
      <View style={styles.presetsRow}>
        <TouchableOpacity
          style={[styles.presetButton, preset === 'sunny' && styles.presetActive]}
          onPress={() => setPreset('sunny')}
        >
          <Sun size={18} color={preset === 'sunny' ? '#FFF' : '#FFD29D'} />
          <Text style={[styles.presetText, preset === 'sunny' && styles.presetTextActive]}>
            Sunny (10m)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.presetButton, preset === 'cloudy' && styles.presetActive]}
          onPress={() => setPreset('cloudy')}
        >
          <Cloud size={18} color={preset === 'cloudy' ? '#FFF' : '#FFD29D'} />
          <Text style={[styles.presetText, preset === 'cloudy' && styles.presetTextActive]}>
            Cloudy (20m)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.presetButton, preset === 'overcast' && styles.presetActive]}
          onPress={() => setPreset('overcast')}
        >
          <CloudRain size={18} color={preset === 'overcast' ? '#FFF' : '#FFD29D'} />
          <Text style={[styles.presetText, preset === 'overcast' && styles.presetTextActive]}>
            Overcast (30m)
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.presetButton, preset === 'test' && styles.presetActive]}
          onPress={() => setPreset('test')}
        >
          <Text style={[styles.presetText, preset === 'test' && styles.presetTextActive]}>
            Test (30s)
          </Text>
        </TouchableOpacity>
      </View>

      {/* Main Timer Display */}
      <View style={[styles.timerCircleWrapper, { width: size + 40, height: size + 40 }]}>
        {/* Pulsing Breathing Background Circle */}
        <Animated.View
          style={[
            styles.breathPulsar,
            { width: size - 30, height: size - 30, borderRadius: (size - 30) / 2 },
            animatedBreathStyle,
          ]}
        />

        {/* Static SVG Rings */}
        <Svg width={size} height={size} style={styles.svgCircle}>
          {/* Background Ring */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Foreground Animated Progress Ring */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#FFF"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            rotation="-90"
            origin={`${size / 2}, ${size / 2}`}
          />
        </Svg>

        {/* Center Labels */}
        <View style={styles.centerLabels}>
          <Text style={styles.timeText}>{formatTime(timeLeft)}</Text>
          <Text style={styles.breathStateText}>{isActive ? breathState : 'READY'}</Text>
          {isActive && (
            <Text style={styles.breathSecText}>
              {breathState === 'Inhale' && `${4 - (breathSec % 10)}s`}
              {breathState === 'Hold' && `${6 - (breathSec % 10)}s`}
              {breathState === 'Exhale' && `${10 - (breathSec % 10)}s`}
            </Text>
          )}
        </View>
      </View>

      {/* Controls Row */}
      <View style={styles.controlsRow}>
        <TouchableOpacity style={styles.controlButtonCircle} onPress={handleReset}>
          <RotateCcw size={22} color="#FFF" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.controlButtonPlay} onPress={handleStartPause}>
          {isActive ? (
            <Pause size={28} color="#0B132B" fill="#0B132B" />
          ) : (
            <Play size={28} color="#0B132B" fill="#0B132B" style={{ marginLeft: 3 }} />
          )}
        </TouchableOpacity>

        <View style={{ width: 50 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 24,
  },
  presetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  presetActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderColor: '#FFF',
  },
  presetText: {
    color: '#FFD29D',
    fontSize: 12,
    fontWeight: '500',
  },
  presetTextActive: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  timerCircleWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginVertical: 15,
  },
  breathPulsar: {
    position: 'absolute',
    backgroundColor: '#FFF7ED',
  },
  svgCircle: {
    position: 'absolute',
  },
  centerLabels: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
  },
  timeText: {
    fontSize: 34,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: 1,
  },
  breathStateText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#FFD29D',
    letterSpacing: 2,
    marginTop: 4,
  },
  breathSecText: {
    fontSize: 11,
    color: '#FFF',
    opacity: 0.6,
    marginTop: 2,
    fontWeight: '600',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    marginTop: 20,
    width: '100%',
  },
  controlButtonCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  controlButtonPlay: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FFF',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
});
