// Events. Dates, venues and prices below are EXAMPLES: replace them before launch.
// An event drops off the page once its date passes. Add a recap to history.js to keep it.
// Prices are in cents (15000 = 150.00). Set free: true for free registration with no payment.
// durationMinutes sets the end time used in calendar invites.
import { zonedToUtc } from '../lib/calendar.js';

export const events = [
  {
    id: 'teach-gala-2026',
    title: 'The TEACH Gala',
    kind: 'Gala',
    date: '2026-11-21T19:00:00',
    durationMinutes: 240,
    venue: '[Venue name]',
    city: '[City]',
    summary:
      'An evening of stories from our partner NGOs, with dinner, a short film and a live auction. All proceeds support education.',
    image: '/media/mountain-class.jpg',
    imageAlt: 'Children gathered outdoors in the mountains',
    free: false,
    tiers: [
      { id: 'general', name: 'General admission', note: 'Dinner, film and auction', priceCents: 15000 },
      { id: 'supporter', name: 'Supporter ticket', note: 'Includes a gift to our partner NGOs', priceCents: 25000 },
    ],
  },
  {
    id: 'film-night-2027',
    title: 'Film night: Inside the classroom',
    kind: 'Screening',
    date: '2027-01-28T19:00:00',
    durationMinutes: 150,
    venue: '[Venue name]',
    city: '[City]',
    summary: 'Footage from partner classrooms on the big screen, followed by a conversation with our team.',
    image: '/media/desk-feet.jpg',
    imageAlt: "Students' feet beneath classroom desks",
    free: false,
    tiers: [{ id: 'general', name: 'General admission', note: 'Screening and conversation', priceCents: 2500 }],
  },
];

// Event times are local to site.timeZone, wherever this code runs.
export const isUpcoming = (event, now = new Date()) => zonedToUtc(event.date) >= now;
export const findEvent = (id) => events.find((e) => e.id === id);
export const upcomingEvents = (now = new Date()) =>
  events.filter((e) => isUpcoming(e, now)).sort((a, b) => new Date(a.date) - new Date(b.date));
export const pastEvents = (now = new Date()) =>
  events.filter((e) => !isUpcoming(e, now)).sort((a, b) => new Date(b.date) - new Date(a.date));
