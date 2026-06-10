export interface CircadianPhase {
  id: string;
  name: string;
  startHourOffset: number; // Hours offset from wake time
  endHourOffset: number;   // Hours offset from wake time
  state: string;           // Physical/mental state
  action: string;          // Actionable advice
  science: string;         // Scientific background info
  color: string;           // Theme color for UI indicators
  icon: string;            // Icon name (matches lucide icons)
}

export interface CalculatedPhaseInstance extends CircadianPhase {
  startTime: Date;
  endTime: Date;
  status: 'past' | 'active' | 'upcoming';
  progress: number; // 0 to 1 if active, otherwise 0 or 1
}

// Define the static template for our 1% biological clock phases
export const CIRCADIAN_PHASES_TEMPLATE: CircadianPhase[] = [
  {
    id: 'cortisol_rise',
    name: 'Cortisol & Sunlight Alignment',
    startHourOffset: 0,
    endHourOffset: 1.5,
    state: 'Waking hormones rising, adenosine clearing.',
    action: 'Get 10-20 mins of direct sunlight. Delay caffeine for 90 mins to prevent afternoon crash.',
    science: 'Bright light triggers cortisol release, anchoring your circadian clock and setting up melatonin production 16 hours later.',
    color: '#FDB813', // Golden sunrise
    icon: 'Sun',
  },
  {
    id: 'cognitive_peak',
    name: 'Peak Cognitive Focus',
    startHourOffset: 2.5,
    endHourOffset: 6.0,
    state: 'Peak dopamine, norepinephrine, and cortisol level plateau.',
    action: 'Perform deep work, strategic planning, or difficult creative tasks.',
    science: 'As sleep inertia completely fades and body temperature rises, cognitive performance, memory recall, and concentration reach daily peaks.',
    color: '#3B82F6', // Focus blue
    icon: 'Brain',
  },
  {
    id: 'midday_dip',
    name: 'Midday Recharging Window',
    startHourOffset: 7.0,
    endHourOffset: 9.0,
    state: 'Slight dip in core body temperature and alertness.',
    action: 'Take a 20-min power nap, practice NSDR (Non-Sleep Deep Rest), or handle low-cognition tasks.',
    science: 'A secondary circadian sleepiness drive naturally occurs about 8 hours after waking. High cortisol drops, making it the optimal time for rest.',
    color: '#8B5CF6', // Purple rest
    icon: 'Coffee',
  },
  {
    id: 'physical_peak',
    name: 'Physical Peak & Reaction Time',
    startHourOffset: 9.5,
    endHourOffset: 12.5,
    state: 'Peak core body temperature, joint flexibility, and muscle strength.',
    action: 'Schedule intense workouts, physical activities, or collaborative meetings.',
    science: 'Peak physical performance, coordination, and reaction time coincide with the highest core body temperature, typically 10-12 hours after waking.',
    color: '#EF4444', // Active red/orange
    icon: 'Dumbbell',
  },
  {
    id: 'melatonin_onset',
    name: 'Melatonin Window & Wind-down',
    startHourOffset: 13.5,
    endHourOffset: 15.5,
    state: 'Body temperature declines, melatonin starts to secrete.',
    action: 'Dim overhead lights. Avoid bright blue screens and stop calorie consumption.',
    science: 'Bright blue light from screens/overhead bulbs after dark suppresses melatonin secretion, delaying your sleep onset and decreasing deep sleep.',
    color: '#EC4899', // Evening rose
    icon: 'MoonStar',
  },
  {
    id: 'sleep_gate',
    name: 'Sleep Gate & Repair',
    startHourOffset: 16.0,
    endHourOffset: 24.0, // Loops through wake time
    state: 'Melatonin peaks, cellular repair active, deep sleep stages.',
    action: 'Sleep in a dark, cool room (65°F/18°C). Keep phone outside the bedroom.',
    science: 'Core temperature drops to its lowest, and human growth hormone is released to repair tissues. Deep and REM sleep cycles restore brain function.',
    color: '#1E1B4B', // Dark indigo
    icon: 'BedDouble',
  },
];

/**
 * Calculates concrete start/end Dates for each phase based on user's wake time today.
 */
export function calculateCircadianPhases(
  wakeTimeStr: string, // format "HH:MM", e.g., "07:30"
  referenceDate: Date = new Date()
): CalculatedPhaseInstance[] {
  const [wakeHour, wakeMinute] = wakeTimeStr.split(':').map(Number);
  
  // Create a base Date at the wake time today
  const wakeDate = new Date(referenceDate);
  wakeDate.setHours(wakeHour, wakeMinute, 0, 0);

  const nowMs = referenceDate.getTime();

  return CIRCADIAN_PHASES_TEMPLATE.map((phase) => {
    // Calculate start/end dates
    const startTime = new Date(wakeDate.getTime() + phase.startHourOffset * 60 * 60 * 1000);
    const endTime = new Date(wakeDate.getTime() + phase.endHourOffset * 60 * 60 * 1000);
    
    // Adjust dates if the current time makes us look at a phase that crosses midnight
    // e.g. if wake time was yesterday and now we are in early morning.
    // We want to align the phases around the most recent/applicable sleep cycle.
    let adjustedStart = startTime;
    let adjustedEnd = endTime;

    const startMs = adjustedStart.getTime();
    const endMs = adjustedEnd.getTime();

    let status: 'past' | 'active' | 'upcoming' = 'upcoming';
    let progress = 0;

    if (nowMs >= startMs && nowMs < endMs) {
      status = 'active';
      progress = (nowMs - startMs) / (endMs - startMs);
    } else if (nowMs >= endMs) {
      status = 'past';
      progress = 1;
    } else {
      status = 'upcoming';
      progress = 0;
    }

    return {
      ...phase,
      startTime: adjustedStart,
      endTime: adjustedEnd,
      status,
      progress,
    };
  });
}

/**
 * Gets the currently active circadian phase.
 */
export function getActiveCircadianPhase(
  wakeTimeStr: string,
  referenceDate: Date = new Date()
): CalculatedPhaseInstance | undefined {
  const phases = calculateCircadianPhases(wakeTimeStr, referenceDate);
  return phases.find((p) => p.status === 'active');
}
