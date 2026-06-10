import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import {
  Sun,
  Brain,
  Coffee,
  Dumbbell,
  Moon,
  Bed,
  CheckCircle,
  Clock,
  Sparkles,
} from 'lucide-react-native';

import DynamicBackground from '@/components/DynamicBackground';
import { getSolarTimes, getSunAltitude } from '@/utils/sun';
import { calculateCircadianPhases, CalculatedPhaseInstance } from '@/utils/circadian';

const DEFAULT_LAT = 40.7128;
const DEFAULT_LON = -74.0060;

const iconMap: { [key: string]: any } = {
  Sun: Sun,
  Brain: Brain,
  Coffee: Coffee,
  Dumbbell: Dumbbell,
  MoonStar: Moon,
  BedDouble: Bed,
};

export default function InsightScreen() {
  const [coords, setCoords] = useState({ latitude: DEFAULT_LAT, longitude: DEFAULT_LON });
  const [wakeTime, setWakeTime] = useState('07:00');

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
  const phases = calculateCircadianPhases(wakeTime, now);

  const formatPhaseTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  return (
    <DynamicBackground altitude={altitude}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Circadian Timeline</Text>
            <Text style={styles.subtitle}>
              Your biological timeline based on waking at {wakeTime}. Align tasks with your hormones for natural energy.
            </Text>
          </View>

          {/* Timeline Cards */}
          <View style={styles.timelineContainer}>
            {phases.map((phase, index) => {
              const IconComponent = iconMap[phase.icon] || Sun;
              const isActive = phase.status === 'active';
              const isPast = phase.status === 'past';

              return (
                <View
                  key={phase.id}
                  style={[
                    styles.phaseCard,
                    isActive && [styles.activeCard, { borderColor: phase.color }],
                    isPast && styles.pastCard,
                  ]}
                >
                  {/* Left Accent line */}
                  <View style={[styles.timelineLine, { backgroundColor: phase.color }]} />

                  {/* Card Content */}
                  <View style={styles.cardMain}>
                    <View style={styles.cardHeader}>
                      <View style={[styles.iconWrapper, { backgroundColor: `${phase.color}15` }]}>
                        <IconComponent size={18} color={phase.color} />
                      </View>
                      <View style={styles.titleContainer}>
                        <Text style={styles.phaseName}>{phase.name}</Text>
                        <Text style={styles.phaseTime}>
                          {formatPhaseTime(phase.startTime)} – {formatPhaseTime(phase.endTime)}
                        </Text>
                      </View>
                      {isActive && (
                        <View style={[styles.statusBadge, { backgroundColor: phase.color }]}>
                          <Text style={styles.statusBadgeText}>ACTIVE</Text>
                        </View>
                      )}
                    </View>

                    <Text style={styles.phaseState}>{phase.state}</Text>

                    {/* Progress Bar for Active Phase */}
                    {isActive && (
                      <View style={styles.progressContainer}>
                        <View style={styles.progressBarBg}>
                          <View
                            style={[
                              styles.progressBarFill,
                              { backgroundColor: phase.color, width: `${phase.progress * 100}%` },
                            ]}
                          />
                        </View>
                        <Text style={styles.progressText}>
                          {(phase.progress * 100).toFixed(0)}% complete
                        </Text>
                      </View>
                    )}

                    <View style={styles.actionBox}>
                      <Text style={styles.actionLabel}>ACTION</Text>
                      <Text style={styles.actionText}>{phase.action}</Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>

          {/* Science Secrets Summary */}
          <View style={styles.scienceSection}>
            <View style={styles.scienceSectionHeader}>
              <Sparkles size={18} color="#FFD29D" />
              <Text style={styles.scienceSectionTitle}>TOP 1% CIRCADIAN SECRETS</Text>
            </View>

            <View style={styles.secretCard}>
              <Text style={styles.secretNum}>01</Text>
              <View style={styles.secretContent}>
                <Text style={styles.secretTitle}>The 90-Minute Caffeine Rule</Text>
                <Text style={styles.secretDesc}>
                  Adenosine builds up while you sleep, causing drowsiness. Caffeine blocks adenosine receptors. If you drink coffee immediately on waking, you block them artificially. Once caffeine wears off, all accumulated adenosine hits you at once—the "afternoon crash." Delay caffeine 90 mins to allow adenosine to clear naturally!
                </Text>
              </View>
            </View>

            <View style={styles.secretCard}>
              <Text style={styles.secretNum}>02</Text>
              <View style={styles.secretContent}>
                <Text style={styles.secretTitle}>Overhead Light Sensitivity</Text>
                <Text style={styles.secretDesc}>
                  Receptors that signal daytime to the brain are located in the bottom half of your retina. This means lights *above* you (overhead bulbs, office lights) trigger them easily. Dim lights at eye level or floor level after 10 PM to protect melatonin levels.
                </Text>
              </View>
            </View>

            <View style={styles.secretCard}>
              <Text style={styles.secretNum}>03</Text>
              <View style={styles.secretContent}>
                <Text style={styles.secretTitle}>The Window Filter Effect</Text>
                <Text style={styles.secretDesc}>
                  Modern window glass filters out ultraviolet wavelengths. Outside, on a clear day, light is 10,000+ lux. Indoors behind a window, it drops to 500 lux or less. Step outside for light; window viewing takes 50x longer to trigger the same biological clock setup!
                </Text>
              </View>
            </View>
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
    marginBottom: 24,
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
  timelineContainer: {
    width: '100%',
    gap: 16,
  },
  phaseCard: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  activeCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.09)',
    borderWidth: 1.5,
    shadowColor: '#FFF',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  pastCard: {
    opacity: 0.45,
  },
  timelineLine: {
    width: 4,
    height: '100%',
  },
  cardMain: {
    flex: 1,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  iconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  titleContainer: {
    flex: 1,
  },
  phaseName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFF',
  },
  phaseTime: {
    fontSize: 10,
    color: '#E2E8F0',
    opacity: 0.6,
    marginTop: 2,
    fontWeight: '600',
  },
  statusBadge: {
    paddingVertical: 3,
    paddingHorizontal: 6,
    borderRadius: 8,
  },
  statusBadgeText: {
    fontSize: 8,
    color: '#0B132B',
    fontWeight: '900',
  },
  phaseState: {
    fontSize: 12,
    lineHeight: 16,
    color: '#FFF',
    opacity: 0.85,
    marginBottom: 12,
    fontWeight: '600',
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressBarBg: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 9,
    color: '#FFF',
    opacity: 0.5,
    marginTop: 4,
    fontWeight: '600',
  },
  actionBox: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.03)',
  },
  actionLabel: {
    fontSize: 8,
    fontWeight: '900',
    color: '#FFD29D',
    letterSpacing: 1,
    marginBottom: 4,
  },
  actionText: {
    fontSize: 11,
    color: '#FFF',
    lineHeight: 14,
    fontWeight: '500',
  },
  scienceSection: {
    width: '100%',
    marginTop: 30,
    gap: 12,
  },
  scienceSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  scienceSectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FFD29D',
    letterSpacing: 1.5,
  },
  secretCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.04)',
    gap: 12,
  },
  secretNum: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFD29D',
    opacity: 0.3,
  },
  secretContent: {
    flex: 1,
  },
  secretTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFF',
    marginBottom: 4,
  },
  secretDesc: {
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
