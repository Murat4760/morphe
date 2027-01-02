export function formatVenueTime(instant: number, timeZone: string) {
  const date = new Date(instant);
  if (!Number.isFinite(date.getTime()) || !timeZone.trim()) return null;

  try {
    const day = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date);
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZoneName: "shortOffset",
    }).formatToParts(date);
    const time = parts.filter(({ type }) => type === "hour" || type === "minute").map(({ value }) => value).join(":");
    const offset = parts.find(({ type }) => type === "timeZoneName")?.value.replace("GMT", "UTC");
    return { day, time, offset, dateTime: date.toISOString() };
  } catch (error) {
    if (error instanceof RangeError) return null;
    throw error;
  }
}
