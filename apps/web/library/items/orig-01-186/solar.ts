export type SunPosition = {
  elevation: number;
  azimuth: number;
};

export type SunnyInterval = {
  start: number;
  end: number;
};

export type SunCalculation = {
  sunrise: number;
  sunset: number;
  solarNoon: number;
  dayLength: number;
  maxElevation: number;
  positions: Array<{ time: number } & SunPosition>;
  sunnyIntervals: SunnyInterval[];
  polar: "none" | "day" | "night";
};

const radians = Math.PI / 180;
const degrees = 180 / Math.PI;
const zenith = 90.833 * radians;

function parseDate(date: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const value = new Date(Date.UTC(year, month - 1, day, 12));
  if (value.getUTCFullYear() !== year || value.getUTCMonth() !== month - 1 || value.getUTCDate() !== day) return null;
  return value;
}

function dayOfYear(date: Date) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 1);
  return Math.floor((date.getTime() - start) / 86_400_000) + 1;
}

function solarConstants(date: Date) {
  const gamma = ((2 * Math.PI) / 365) * (dayOfYear(date) - 1);
  const equationTime = 229.18 * (
    0.000075 +
    0.001868 * Math.cos(gamma) -
    0.032077 * Math.sin(gamma) -
    0.014615 * Math.cos(2 * gamma) -
    0.040849 * Math.sin(2 * gamma)
  );
  const declination =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);
  return { equationTime, declination };
}

export function sunPosition(
  minutes: number,
  latitude: number,
  longitude: number,
  utcOffsetMinutes: number,
  equationTime: number,
  declination: number,
): SunPosition {
  const lat = latitude * radians;
  const trueSolarTime = minutes + equationTime + 4 * longitude - utcOffsetMinutes;
  const hourAngle = (trueSolarTime / 4 - 180) * radians;
  const elevation = Math.asin(
    Math.sin(lat) * Math.sin(declination) + Math.cos(lat) * Math.cos(declination) * Math.cos(hourAngle),
  ) * degrees;
  const azimuth = (Math.atan2(
    Math.sin(hourAngle),
    Math.cos(hourAngle) * Math.sin(lat) - Math.tan(declination) * Math.cos(lat),
  ) * degrees + 180 + 360) % 360;
  return { elevation, azimuth };
}

export function angleDifference(a: number, b: number) {
  return Math.abs(((a - b + 540) % 360) - 180);
}

function mergeIntervals(intervals: SunnyInterval[]) {
  const merged: SunnyInterval[] = [];
  for (const interval of intervals) {
    const last = merged[merged.length - 1];
    if (last && interval.start - last.end <= 5) last.end = interval.end;
    else merged.push({ ...interval });
  }
  return merged;
}

export function calculateSunTimes({
  latitude,
  longitude,
  date,
  utcOffsetMinutes,
  facingDegrees,
  facingArcDegrees = 120,
}: {
  latitude: number;
  longitude: number;
  date: string;
  utcOffsetMinutes: number;
  facingDegrees: number;
  facingArcDegrees?: number;
}): SunCalculation | null {
  const parsed = parseDate(date);
  if (!parsed || !Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (Math.abs(latitude) > 89.5 || !Number.isFinite(utcOffsetMinutes)) return null;

  const { equationTime, declination } = solarConstants(parsed);
  const lat = latitude * radians;
  const cosHourAngle =
    Math.cos(zenith) / (Math.cos(lat) * Math.cos(declination)) - Math.tan(lat) * Math.tan(declination);
  const solarNoon = 720 - 4 * longitude - equationTime + utcOffsetMinutes;

  if (cosHourAngle > 1) {
    return {
      sunrise: solarNoon,
      sunset: solarNoon,
      solarNoon,
      dayLength: 0,
      maxElevation: 0,
      positions: [],
      sunnyIntervals: [],
      polar: "night",
    };
  }
  if (cosHourAngle < -1) {
    return {
      sunrise: 0,
      sunset: 1439,
      solarNoon,
      dayLength: 1439,
      maxElevation: 90 - Math.abs(latitude - declination * degrees),
      positions: [],
      sunnyIntervals: [],
      polar: "day",
    };
  }

  const hourAngle = Math.acos(cosHourAngle) * degrees;
  const sunrise = solarNoon - 4 * hourAngle;
  const sunset = solarNoon + 4 * hourAngle;
  const positions: Array<{ time: number } & SunPosition> = [];
  const intervals: SunnyInterval[] = [];
  let open: SunnyInterval | null = null;
  const halfArc = Math.max(20, Math.min(180, facingArcDegrees)) / 2;

  for (let time = Math.floor(sunrise); time <= Math.ceil(sunset); time += 2) {
    const position = sunPosition(time, latitude, longitude, utcOffsetMinutes, equationTime, declination);
    positions.push({ time, ...position });
    const sunny = position.elevation > 2 && angleDifference(position.azimuth, facingDegrees) <= halfArc;
    if (sunny && !open) open = { start: time, end: time };
    if (sunny && open) open.end = time;
    if (!sunny && open) {
      intervals.push(open);
      open = null;
    }
  }
  if (open) intervals.push(open);

  const noonPosition = sunPosition(solarNoon, latitude, longitude, utcOffsetMinutes, equationTime, declination);

  return {
    sunrise,
    sunset,
    solarNoon,
    dayLength: sunset - sunrise,
    maxElevation: Math.max(1, noonPosition.elevation),
    positions,
    sunnyIntervals: mergeIntervals(intervals),
    polar: "none",
  };
}
