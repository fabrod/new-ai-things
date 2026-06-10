import SunCalc from 'suncalc';

export interface SolarTimes {
  sunrise: Date;
  sunset: Date;
  solarNoon: Date;
  goldenHour: Date;
  dawn: Date;
  dusk: Date;
}

/**
 * Calculates solar times for a given date and GPS coordinates.
 * Includes fallbacks for extreme latitudes (polar day/night).
 */
export function getSolarTimes(date: Date, latitude: number, longitude: number): SolarTimes {
  try {
    const times = SunCalc.getTimes(date, latitude, longitude);
    
    // Validate dates. If they are Invalid Date (NaN), apply reasonable fallbacks.
    const isInvalid = (d: Date) => isNaN(d.getTime());
    
    let sunrise = times.sunrise;
    let sunset = times.sunset;
    let solarNoon = times.solarNoon;
    let goldenHour = times.goldenHour;
    let dawn = times.dawn;
    let dusk = times.dusk;

    if (isInvalid(sunrise) || isInvalid(sunset)) {
      // Fallback: 12-hour day centered around solar noon
      const baseNoon = isInvalid(solarNoon)
        ? new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0)
        : solarNoon;
        
      sunrise = new Date(baseNoon.getTime() - 6 * 60 * 60 * 1000); // 6 AM
      sunset = new Date(baseNoon.getTime() + 6 * 60 * 60 * 1000);  // 6 PM
      solarNoon = baseNoon;
      goldenHour = new Date(sunset.getTime() - 45 * 60 * 1000);    // 45 min before sunset
      dawn = new Date(sunrise.getTime() - 30 * 60 * 1000);          // 30 min before sunrise
      dusk = new Date(sunset.getTime() + 30 * 60 * 1000);           // 30 min after sunset
    }

    return {
      sunrise,
      sunset,
      solarNoon,
      goldenHour,
      dawn,
      dusk,
    };
  } catch (error) {
    // Ultimate fallback if anything blows up
    const baseNoon = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
    return {
      sunrise: new Date(baseNoon.getTime() - 6 * 60 * 60 * 1000),
      sunset: new Date(baseNoon.getTime() + 6 * 60 * 60 * 1000),
      solarNoon: baseNoon,
      goldenHour: new Date(baseNoon.getTime() + 5.25 * 60 * 60 * 1000),
      dawn: new Date(baseNoon.getTime() - 6.5 * 60 * 60 * 1000),
      dusk: new Date(baseNoon.getTime() + 6.5 * 60 * 60 * 1000),
    };
  }
}

/**
 * Returns the sun's current altitude (angle above/below horizon) in radians.
 * Positive is above the horizon, negative is below.
 */
export function getSunAltitude(date: Date, latitude: number, longitude: number): number {
  try {
    const position = SunCalc.getPosition(date, latitude, longitude);
    return position.altitude; // in radians
  } catch (error) {
    // Mock altitude based on time of day (12 PM is high, 12 AM is low)
    const hour = date.getHours() + date.getMinutes() / 60;
    const angle = ((hour - 6) / 24) * 2 * Math.PI;
    return Math.sin(angle) * (Math.PI / 4); // Max 45 degrees
  }
}

/**
 * Calculates current progress of the sun.
 * If daytime: returns a value from 0 (sunrise) to 1 (sunset).
 * If nighttime: returns a value from 0 (sunset) to 1 (next sunrise).
 * Also returns whether it is currently day or night.
 */
export function getSunProgress(
  date: Date,
  latitude: number,
  longitude: number
): { progress: number; isDay: boolean } {
  const times = getSolarTimes(date, latitude, longitude);
  const now = date.getTime();
  const sunriseTime = times.sunrise.getTime();
  const sunsetTime = times.sunset.getTime();

  if (now >= sunriseTime && now < sunsetTime) {
    // Day progress: mapping [sunrise, sunset] to [0, 1]
    const dayDuration = sunsetTime - sunriseTime;
    const progress = (now - sunriseTime) / dayDuration;
    return { progress, isDay: true };
  } else {
    // Night progress: mapping [sunset, next sunrise] to [0, 1]
    let prevSunset = sunsetTime;
    let nextSunrise = sunriseTime;

    if (now >= sunsetTime) {
      // It is night, and we are after today's sunset, looking towards tomorrow's sunrise
      const tomorrowTimes = getSolarTimes(new Date(date.getTime() + 24 * 60 * 60 * 1000), latitude, longitude);
      nextSunrise = tomorrowTimes.sunrise.getTime();
    } else {
      // It is night, and we are before today's sunrise (early morning hours), looking back at yesterday's sunset
      const yesterdayTimes = getSolarTimes(new Date(date.getTime() - 24 * 60 * 60 * 1000), latitude, longitude);
      prevSunset = yesterdayTimes.sunset.getTime();
    }

    const nightDuration = nextSunrise - prevSunset;
    const elapsed = now - prevSunset;
    const progress = Math.max(0, Math.min(1, elapsed / nightDuration));
    return { progress, isDay: false };
  }
}
