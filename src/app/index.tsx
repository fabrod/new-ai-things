import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { Sun, MoonStar, Info, MapPin, Clock } from 'lucide-react-native';

import DynamicBackground from '@/components/DynamicBackground';
import SunArcVisualizer from '@/components/SunArcVisualizer';
import { getSolarTimes, getSunAltitude, getSunProgress } from '@/utils/sun';
import { calculateCircadianPhases, getActiveCircadianPhase } from '@/utils/circadian';

// Default: New York City
const DEFAULT_LAT = 40.7128;
const DEFAULT_LON = -74.0060;

export default function DashboardScreen() {
  const [coords, setCoords] = useState<{ latitude: number; longitude: number }>({
    latitude: DEFAULT_LAT,
    longitude: DEFAULT_LON,
  });
  const [locationName, setLocationName] = useState('New York City (Default)');
  const [wakeTime, setWakeTime] = useState('07:00');
  
  // Real time & simulation states
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isSimulated, setIsSimulated] = useState(false);
  const [simHour, setSimHour] = useState(12); // Simulated hour of the day

  // Get location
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
          setLocationName('GPS Located');
        }
      } catch (err) {
        // Fallback silently to New York
      }
    }
    requestLocation();
  }, []);

  // Update clock every second if not simulated
  useEffect(() => {
    if (isSimulated) return;

    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, [isSimulated]);

  // Handle simulation changes
  const handleSimulate = (hour: number) => {
    setIsSimulated(true);
    setSimHour(hour);
    const mockDate = new Date();
    mockDate.setHours(hour, 0, 0, 0);
    setCurrentTime(mockDate);
  };

  const handleResetTime = () => {
    setIsSimulated(false);
    setCurrentTime(new Date());
  };

  // Solar and circadian calculations
  const sunTimes = getSolarTimes(currentTime, coords.latitude, coords.longitude);
  const altitude = getSunAltitude(currentTime, coords.latitude, coords.longitude);
  const { progress, isDay } = getSunProgress(currentTime, coords.latitude, coords.longitude);

  const activePhase = getActiveCircadianPhase(wakeTime, currentTime);
  const allPhases = calculateCircadianPhases(wakeTime, currentTime);
  
  // Helper for formatting time (HH:MM:SS)
  const formatClockTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  };

  // Format sunrise/sunset
  const formatSolarTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  // Find next phase
  const activeIndex = allPhases.findIndex((p) => p.status === 'active');
  const nextPhase = allPhases[(activeIndex + 1) % allPhases.length];

  return (
    <DynamicBackground altitude={altitude}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.locationContainer}>
              <MapPin size={12} color="#FFF" opacity={0.7} />
              <Text style={styles.locationText}>{locationName}</Text>
            </View>
            {isSimulated && (
              <TouchableOpacity style={styles.simBadge} onPress={handleResetTime}>
                <Text style={styles.simBadgeText}>Simulated (Reset)</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Time & Sun Status Display */}
          <View style={styles.timeSection}>
            <Text style={styles.clockText}>{formatClockTime(currentTime)}</Text>
            <View style={styles.statusRow}>
              {isDay ? (
                <Sun size={14} color="#FFF" style={styles.statusIcon} />
              ) : (
                <MoonStar size={14} color="#FFF" style={styles.statusIcon} />
              )}
              <Text style={styles.statusText}>
                {isDay ? 'Sun is up' : 'Sun is down'} • Altitude: {((altitude * 180) / Math.PI).toFixed(0)}°
              </Text>
            </View>
          </View>

          {/* SVG Sun Arc Visualizer */}
          <SunArcVisualizer
            progress={progress}
            isDay={isDay}
            sunriseStr={formatSolarTime(sunTimes.sunrise)}
            sunsetStr={formatSolarTime(sunTimes.sunset)}
          />

          {/* Main Circadian Phase Card */}
          {activePhase && (
            <View style={[styles.phaseCard, { borderColor: `${activePhase.color}30` }]}>
              <View style={styles.phaseCardHeader}>
                <View style={[styles.phaseIndicator, { backgroundColor: activePhase.color }]} />
                <Text style={styles.phaseCardTitle}>{activePhase.name}</Text>
              </View>

              <Text style={styles.phaseCardState}>{activePhase.state}</Text>
              
              <View style={styles.tipBox}>
                <Info size={16} color={activePhase.color} style={styles.tipIcon} />
                <Text style={styles.tipText}>{activePhase.action}</Text>
              </View>

              <Text style={styles.scienceText}>{activePhase.science}</Text>
            </View>
          )}

          {/* Next Phase Indicator */}
          {nextPhase && (
            <View style={styles.nextPhaseRow}>
              <Clock size={12} color="#E2E8F0" opacity={0.6} />
              <Text style={styles.nextPhaseText}>
                Next: {nextPhase.name} (Starts at {nextPhase.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })})
              </Text>
            </View>
          )}

          {/* Wake Time Configurator */}
          <View style={styles.configCard}>
            <Text style={styles.configLabel}>WAKE TIME TODAY</Text>
            <View style={styles.wakeTimeSelector}>
              {['06:00', '07:00', '08:00', '09:00'].map((time) => (
                <TouchableOpacity
                  key={time}
                  style={[styles.wakeTimeBtn, wakeTime === time && styles.wakeTimeBtnActive]}
                  onPress={() => setWakeTime(time)}
                >
                  <Text style={[styles.wakeTimeBtnText, wakeTime === time && styles.wakeTimeBtnTextActive]}>
                    {time}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Simulation Tools */}
          <View style={styles.configCard}>
            <Text style={styles.configLabel}>PREVIEW THE SKY Gradient (SIMULATION)</Text>
            <View style={styles.simTimesRow}>
              {[
                { label: 'Dawn', hr: 5 },
                { label: 'Morning', hr: 9 },
                { label: 'Noon', hr: 12 },
                { label: 'Sunset', hr: 19 },
                { label: 'Night', hr: 23 },
              ].map((timeOption) => (
                <TouchableOpacity
                  key={timeOption.label}
                  style={[
                    styles.simTimeBtn,
                    isSimulated && simHour === timeOption.hr && styles.simTimeBtnActive,
                  ]}
                  onPress={() => handleSimulate(timeOption.hr)}
                >
                  <Text style={styles.simTimeBtnText}>{timeOption.label}</Text>
                </TouchableOpacity>
              ))}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 20,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  locationText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
    opacity: 0.8,
  },
  simBadge: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderWidth: 1,
    borderColor: '#EF4444',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  simBadgeText: {
    color: '#FEE2E2',
    fontSize: 9,
    fontWeight: '700',
  },
  timeSection: {
    alignItems: 'center',
    marginVertical: 10,
  },
  clockText: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: 0.5,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 20,
  },
  statusIcon: {
    marginRight: 4,
    opacity: 0.8,
  },
  statusText: {
    color: '#FFF',
    fontSize: 11,
    opacity: 0.8,
    fontWeight: '600',
  },
  phaseCard: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    marginTop: 15,
  },
  phaseCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  phaseIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  phaseCardTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800',
  },
  phaseCardState: {
    color: '#FFF',
    opacity: 0.9,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    marginBottom: 15,
  },
  tipBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    padding: 12,
    borderRadius: 16,
    marginBottom: 15,
    borderLeftWidth: 3,
    borderLeftColor: 'rgba(255, 255, 255, 0.1)',
  },
  tipIcon: {
    marginRight: 8,
    marginTop: 1,
  },
  tipText: {
    flex: 1,
    color: '#FFF',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  scienceText: {
    color: '#E2E8F0',
    fontSize: 10,
    lineHeight: 14,
    opacity: 0.6,
  },
  nextPhaseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    marginBottom: 10,
  },
  nextPhaseText: {
    color: '#E2E8F0',
    fontSize: 10,
    fontWeight: '500',
    opacity: 0.65,
  },
  configCard: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 20,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.04)',
  },
  configLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFD29D',
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  wakeTimeSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  wakeTimeBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  wakeTimeBtnActive: {
    backgroundColor: '#FFF',
    borderColor: '#FFF',
  },
  wakeTimeBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFD29D',
  },
  wakeTimeBtnTextActive: {
    color: '#0B132B',
  },
  simTimesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  simTimeBtn: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  simTimeBtnActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  simTimeBtnText: {
    fontSize: 10,
    color: '#FFF',
    fontWeight: '600',
  },
  bottomSpacer: {
    height: 100,
  },
});
