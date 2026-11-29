// Calendar links and .ics invites for events. Shared by the browser and the API.
import { site } from '../content/site.js';

const DEFAULT_MINUTES = 180;

// '2027-01-28T19:00:00' in site.timeZone, as a real moment in time.
export function zonedToUtc(local, timeZone = site.timeZone) {
  const [day, time = '00:00'] = local.split('T');
  const [y, m, d] = day.split('-').map(Number);
  const [h, min] = time.split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, h, min);
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
      .formatToParts(new Date(guess))
      .map((p) => [p.type, p.value])
  );
  const seen = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour % 24, +parts.minute);
  return new Date(guess - (seen - guess));
}

export function eventTimes(event) {
  const start = zonedToUtc(event.date);
  const end = new Date(start.getTime() + (event.durationMinutes || DEFAULT_MINUTES) * 60000);
  return { start, end };
}

export const eventLocation = (event) => [event.venue, event.address, event.city].filter(Boolean).join(', ');

export function eventDayLabel(event) {
  return eventTimes(event).start.toLocaleDateString(site.locale, {
    timeZone: site.timeZone,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function eventTimeLabel(event) {
  const { start, end } = eventTimes(event);
  const fmt = new Intl.DateTimeFormat(site.locale, {
    timeZone: site.timeZone,
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  });
  return fmt.formatRange ? fmt.formatRange(start, end) : `${fmt.format(start)} – ${fmt.format(end)}`;
}

export function eventBadge(event) {
  const { start } = eventTimes(event);
  const opts = { timeZone: site.timeZone };
  return {
    month: start.toLocaleDateString('en-US', { ...opts, month: 'short' }).toUpperCase(),
    day: start.toLocaleDateString('en-US', { ...opts, day: 'numeric' }),
  };
}

const stamp = (date) =>
  date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');

function details(event, url) {
  return [event.summary, url && `Details: ${url}`].filter(Boolean).join('\n\n');
}

export function googleCalendarUrl(event, url) {
  const { start, end } = eventTimes(event);
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${stamp(start)}/${stamp(end)}`,
    details: details(event, url),
    location: eventLocation(event),
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export function outlookCalendarUrl(event, url) {
  const { start, end } = eventTimes(event);
  const q = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: event.title,
    startdt: start.toISOString(),
    enddt: end.toISOString(),
    body: details(event, url),
    location: eventLocation(event),
  });
  return `https://outlook.live.com/calendar/0/action/compose?${q}`;
}

const icsText = (value) =>
  String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/([,;])/g, '\\$1');

// Lines over 75 octets must be folded for strict calendar apps.
const fold = (line) => line.match(/.{1,73}/g).join('\r\n ');

export function eventIcs(event, { url, uid } = {}) {
  const { start, end } = eventTimes(event);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${site.name}//Events//EN`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid || `${event.id}@theteachproject`}`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${icsText(event.title)}`,
    `DESCRIPTION:${icsText(details(event, url))}`,
    `LOCATION:${icsText(eventLocation(event))}`,
    ...(url ? [`URL:${url}`] : []),
    `ORGANIZER;CN=${icsText(site.name)}:mailto:${site.email}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${icsText(event.title)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
    .map(fold)
    .join('\r\n');
}

export const icsDataUrl = (event, opts) =>
  `data:text/calendar;charset=utf-8,${encodeURIComponent(eventIcs(event, opts))}`;
