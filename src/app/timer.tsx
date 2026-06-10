import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { Lightbulb, CheckCircle2, Sparkles, AlertTriangle } from 'lucide-react-native';

import DynamicBackground from '@/components/DynamicBackground';
import BreathingTimer from '@/components/BreathingTimer';
import { getSolarTimes, getSunAltitude, getSunProgress } from '@/utils/sun';

const DEFAULT_LAT = 40.7128;
const DEFAULT_LON = -74.0060;

export default function TimerScreen() {
  const [coords, setCoords] = useState({ latitude: DEFAULT_LAT, longitude: DEFAULT_LON });
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    async function requestLocation() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const loc = await Location.getCurrentPositionAsync({});
          setCoords({
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
          });
        }
      } catch (err) {
        // Fallback silently
      }
    }
    requestLocation();
  }, []);

  const now = new Date();
  const altitude = getSunAltitude(now, coords.latitude, coords.longitude);
  const { isDay } = getSunProgress(now, coords.latitude, coords.longitude);

  const handleTimerComplete = () => {
    setIsCompleted(true);
  };

  const handleResetComplete = () => {
    setIsCompleted(false);
  };

  return (
    <DynamicBackground altitude={altitude}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Sunlight Guide</Text>
            <Text style={styles.subtitle}>
              Align your body clock. Step outside, face towards the sun (never stare directly), and follow the haptic breathing.
            </Text>
          </View>

          {/* Warning if it is night */}
          {!isDay && (
            <View style={styles.warningBox}>
              <AlertTriangle size={18} color="#FFD29D" style={styles.warningIcon} />
              <View style={styles.warningTextContainer}>
                <Text style={styles.warningTitle}>Sun is Currently Down</Text>
                <Text style={styles.warningDescription}>
                  Morning/day light exposure is key. Doing this at night will not sync your clock. Focus on dimming lights now!
                </Text>
              </View>
            </View>
          )}

          {/* Main Timer Area */}
          {!isCompleted ? (
            <View style={styles.timerContainer}>
              <BreathingTimer onComplete={handleTimerComplete} />
            </View>
          ) : (
            <View style={styles.successCard}>
              <Sparkles size={40} color="#FFF" style={styles.successIcon} />
              <Text style={styles.successTitle}>Session Complete!</Text>
              <Text style={styles.successDescription}>
                You have successfully registered your light exposure for today.
              </Text>

              <View style={styles.scienceSummary}>
                <CheckCircle2 size={16} color="#FFF" style={styles.summaryIcon} />
                <Text style={styles.summaryText}>
                  Your brain's master clock (SNC) has suppressed melatonin and triggered a cortisol rise, anchoring your alertness.
                </Text>
              </View>

              <View style={styles.scienceSummary}>
                <CheckCircle2 size={16} color="#FFF" style={styles.summaryIcon} />
                <Text style={styles.summaryText}>
                  A biological timer is now running. Melatonin secretion is scheduled to start in approximately 16 hours.
                </Text>
              </View>

              <TouchableOpacity style={styles.againButton} onPress={handleResetComplete}>
                <Text style={styles.againButtonText}>Log Another Session</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Circadian Tip Box */}
          <View style={styles.tipCard}>
            <View style={styles.tipHeader}>
              <Lightbulb size={16} color="#FFD29D" />
              <Text style={styles.tipHeaderTitle}>DID YOU KNOW?</Text>
            </View>
            <Text style={styles.tipContent}>
              Looking through a window takes 50x longer to trigger the same biological benefits because glass filters out key blue/UV wavelengths. Always try to step outside!
            </Text>
          </View>

          <View style={styles.bottomSpacer} />
        </ScrollView>
      </SafeAreaView>
    </DynamicBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    width: '100%',
    marginBottom: 20,
    marginTop: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFF',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 16,
    color: '#E2E8F0',
    opacity: 0.8,
    textAlign: 'center',
    paddingHorizontal: 10,
    fontWeight: '500',
  },
  warningBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    borderRadius: 16,
    padding: 12,
    marginBottom: 20,
    width: '100%',
    gap: 10,
  },
  warningIcon: {
    marginTop: 2,
  },
  warningTextContainer: {
    flex: 1,
  },
  warningTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 2,
  },
  warningDescription: {
    fontSize: 10,
    color: '#E2E8F0',
    lineHeight: 14,
    opacity: 0.9,
  },
  timerContainer: {
    width: '100%',
    alignItems: 'center',
    marginVertical: 10,
  },
  successCard: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    marginVertical: 15,
  },
  successIcon: {
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFF',
    marginBottom: 8,
  },
  successDescription: {
    fontSize: 13,
    color: '#FFF',
    opacity: 0.8,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 18,
    fontWeight: '500',
  },
  scienceSummary: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    padding: 12,
    borderRadius: 16,
    alignSelf: 'stretch',
    borderLeftWidth: 3,
    borderLeftColor: '#FFF',
  },
  summaryIcon: {
    marginTop: 2,
  },
  summaryText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 15,
    color: '#FFF',
    fontWeight: '500',
  },
  againButton: {
    marginTop: 10,
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#FFF',
    borderRadius: 20,
    shadowColor: '#FFF',
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  againButtonText: {
    color: '#0B132B',
    fontSize: 12,
    fontWeight: '700',
  },
  tipCard: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 20,
    padding: 16,
    marginTop: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.04)',
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  tipHeaderTitle: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFD29D',
    letterSpacing: 1.5,
  },
  tipContent: {
    fontSize: 11,
    lineHeight: 15,
    color: '#E2E8F0',
    opacity: 0.7,
    fontWeight: '500',
  },
  bottomSpacer: {
    height: 100,
  },
});
