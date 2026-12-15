export const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

export function getNowMs() {
  return Date.now();
}

export function isPastTime(isoStartTime) {
  return new Date(isoStartTime).getTime() <= getNowMs();
}

export function hasSessionStarted(isoStartTime) {
  return new Date(isoStartTime).getTime() <= getNowMs();
}

export function isAtLeastTwoHoursBefore(isoStartTime) {
  const diffMs = new Date(isoStartTime).getTime() - getNowMs();
  return diffMs >= TWO_HOURS_MS;
}

export function doIntervalsOverlap(startA, durationMinsA, startB, durationMinsB) {
  const a0 = new Date(startA).getTime();
  const a1 = a0 + durationMinsA * 60 * 1000;
  const b0 = new Date(startB).getTime();
  const b1 = b0 + durationMinsB * 60 * 1000;
  return a0 < b1 && b0 < a1;
}

export function formatDateTime(isoString) {
  const d = new Date(isoString);
  return d.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateOnly(isoString) {
  const d = new Date(isoString);
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTimeRange(isoStartTime, durationMins) {
  const start = new Date(isoStartTime);
  const end = new Date(start.getTime() + durationMins * 60 * 1000);
  const opts = { hour: '2-digit', minute: '2-digit' };
  return `${start.toLocaleTimeString(undefined, opts)} – ${end.toLocaleTimeString(undefined, opts)}`;
}

export function offsetFromNow({ days = 0, hours = 0, minutes = 0 }) {
  const ms =
    Date.now() +
    days * 24 * 60 * 60 * 1000 +
    hours * 60 * 60 * 1000 +
    minutes * 60 * 1000;
  const d = new Date(ms);
  d.setSeconds(0, 0);
  return d.toISOString();
}

export function toLocalDateTimeInput(dateObj = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${dateObj.getFullYear()}-${pad(dateObj.getMonth() + 1)}-${pad(
    dateObj.getDate()
  )}T${pad(dateObj.getHours())}:${pad(dateObj.getMinutes())}`;
}
