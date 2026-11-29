import { describe, expect, it } from 'vitest';
import {
  eventBadge,
  eventIcs,
  eventLocation,
  eventTimes,
  googleCalendarUrl,
  icsDataUrl,
  outlookCalendarUrl,
  zonedToUtc,
} from '../../src/lib/calendar.js';

const event = {
  id: 'sample',
  title: 'Film night; with friends, family',
  summary: 'A screening and conversation.',
  date: '2027-01-28T19:00:00',
  durationMinutes: 150,
  venue: 'Hall',
  address: '1 Main St',
  city: 'Toronto',
};

describe('zonedToUtc', () => {
  it('converts winter (EST) local time', () => {
    expect(zonedToUtc('2027-01-28T19:00:00', 'America/Toronto').toISOString()).toBe('2027-01-29T00:00:00.000Z');
  });

  it('converts summer (EDT) local time', () => {
    expect(zonedToUtc('2026-07-01T09:30:00', 'America/Toronto').toISOString()).toBe('2026-07-01T13:30:00.000Z');
  });

  it('handles other zones', () => {
    expect(zonedToUtc('2026-07-01T09:00:00', 'UTC').toISOString()).toBe('2026-07-01T09:00:00.000Z');
  });
});

describe('event times', () => {
  it('uses durationMinutes for the end time', () => {
    const { start, end } = eventTimes(event);
    expect(end - start).toBe(150 * 60000);
  });

  it('defaults to three hours', () => {
    const { start, end } = eventTimes({ ...event, durationMinutes: undefined });
    expect(end - start).toBe(180 * 60000);
  });

  it('builds the badge in the site time zone', () => {
    expect(eventBadge(event)).toEqual({ month: 'JAN', day: '28' });
  });

  it('joins the location parts that exist', () => {
    expect(eventLocation(event)).toBe('Hall, 1 Main St, Toronto');
    expect(eventLocation({ city: 'Toronto' })).toBe('Toronto');
  });
});

describe('calendar links', () => {
  it('builds a Google Calendar link in UTC', () => {
    const url = new URL(googleCalendarUrl(event, 'https://example.org/events'));
    expect(url.hostname).toBe('calendar.google.com');
    expect(url.searchParams.get('dates')).toBe('20270129T000000Z/20270129T023000Z');
    expect(url.searchParams.get('details')).toContain('https://example.org/events');
  });

  it('builds an Outlook link', () => {
    const url = new URL(outlookCalendarUrl(event));
    expect(url.searchParams.get('startdt')).toBe('2027-01-29T00:00:00.000Z');
    expect(url.searchParams.get('location')).toBe('Hall, 1 Main St, Toronto');
  });
});

describe('eventIcs', () => {
  const ics = eventIcs(event, { url: 'https://example.org/events', uid: 'order-1' });
  const lines = ics.split('\r\n');

  it('is a valid VCALENDAR with CRLF line endings', () => {
    expect(lines[0]).toBe('BEGIN:VCALENDAR');
    expect(lines.at(-1)).toBe('END:VCALENDAR');
    expect(ics).not.toMatch(/[^\r]\n/);
  });

  it('includes the event details and a reminder', () => {
    expect(ics).toContain('UID:order-1');
    expect(ics).toContain('DTSTART:20270129T000000Z');
    expect(ics).toContain('TRIGGER:-PT2H');
  });

  it('escapes commas and semicolons', () => {
    expect(ics).toContain('SUMMARY:Film night\\; with friends\\, family');
  });

  it('folds long lines', () => {
    expect(lines.every((line) => line.length <= 75)).toBe(true);
  });

  it('can be offered as a download link', () => {
    expect(icsDataUrl(event)).toMatch(/^data:text\/calendar;charset=utf-8,BEGIN%3AVCALENDAR/);
  });
});
