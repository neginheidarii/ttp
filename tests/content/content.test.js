// Guards against content edits that would break the site: missing images, duplicate ids, bad prices.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { site } from '../../src/content/site.js';
import { events, findEvent, isUpcoming, pastEvents, upcomingEvents } from '../../src/content/events.js';
import { posts } from '../../src/content/posts.js';
import { projects } from '../../src/content/projects.js';
import { donationTargets, findTarget, partners } from '../../src/content/partners.js';

const root = join(import.meta.dirname, '../..');

const unique = (list, key) => {
  const values = list.map((item) => item[key]);
  expect(new Set(values).size, `duplicate ${key}: ${values}`).toBe(values.length);
};

function sourceFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(jsx?|css|html)$/.test(entry.name) ? [path] : [];
  });
}

describe('ids and slugs', () => {
  it('are unique', () => {
    unique(events, 'id');
    unique(posts, 'slug');
    unique(projects, 'id');
    unique(partners, 'id');
    unique(donationTargets, 'id');
  });

  it('are URL-safe', () => {
    for (const slug of [...events.map((e) => e.id), ...posts.map((p) => p.slug)]) {
      expect(slug).toMatch(/^[a-z0-9-]+$/);
    }
  });
});

describe('events', () => {
  it('have valid dates, durations and tiers', () => {
    for (const event of events) {
      expect(event.date).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/);
      if (event.durationMinutes) expect(event.durationMinutes).toBeGreaterThan(0);
      if (!event.tiers) continue;
      unique(event.tiers, 'id');
      for (const tier of event.tiers) {
        expect(Number.isInteger(tier.priceCents)).toBe(true);
        expect(tier.priceCents).toBeGreaterThanOrEqual(event.free ? 0 : 50); // Stripe's minimum charge
      }
    }
  });

  it('split into upcoming and past around a given time', () => {
    const now = new Date('2026-12-01T00:00:00Z');
    const ids = (list) => list.map((e) => e.id);
    expect([...ids(upcomingEvents(now)), ...ids(pastEvents(now))].sort()).toEqual(ids(events).sort());
    for (const e of upcomingEvents(now)) expect(isUpcoming(e, now)).toBe(true);
  });

  it('are found by id', () => {
    expect(findEvent(events[0].id)).toBe(events[0]);
    expect(findEvent('missing')).toBeUndefined();
  });
});

describe('donation targets', () => {
  it('fall back to the first target for unknown ids', () => {
    expect(findTarget('missing')).toBe(donationTargets[0]);
  });
});

describe('site settings', () => {
  it('are complete', () => {
    expect(site.url).toMatch(/^https:\/\/[^/]+$/);
    expect(site.email).toMatch(/@/);
    expect(() => new Intl.DateTimeFormat(site.locale, { timeZone: site.timeZone })).not.toThrow();
    expect(site.donation.min).toBeLessThan(site.donation.max);
  });
});

describe('media', () => {
  it('every /media file referenced in the code exists', () => {
    const missing = new Set();
    for (const file of [
      ...sourceFiles(join(root, 'src')),
      ...sourceFiles(join(root, 'api')),
      join(root, 'index.html'),
    ]) {
      for (const [, path] of readFileSync(file, 'utf8').matchAll(/["'(`](\/media\/[\w./-]+\.\w+)/g)) {
        if (!existsSync(join(root, 'public', path))) missing.add(`${path} (in ${file.slice(root.length)})`);
      }
    }
    expect([...missing]).toEqual([]);
  });
});
