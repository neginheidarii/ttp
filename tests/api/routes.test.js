// The form and checkout endpoints, with Stripe, Resend and Mailchimp replaced by fakes.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { call } from '../helpers/http.js';
import { site } from '../../src/content/site.js';

const stripe = { checkout: { sessions: { create: vi.fn() } } };
vi.mock('../../api/_lib/stripe.js', () => ({ getStripe: vi.fn(() => stripe) }));
vi.mock('../../api/_lib/mailchimp.js', () => ({ mailchimpReady: vi.fn(() => true), upsertMember: vi.fn() }));

const { getStripe } = await import('../../api/_lib/stripe.js');
const mailchimp = await import('../../api/_lib/mailchimp.js');
const donate = (await import('../../api/donate.js')).default;
const tickets = (await import('../../api/tickets.js')).default;
const volunteer = (await import('../../api/volunteer.js')).default;
const subscribe = (await import('../../api/subscribe.js')).default;

const fetchMock = vi.fn();
const sentEmails = () => fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-01T12:00:00Z') });
  vi.stubGlobal('fetch', fetchMock.mockResolvedValue({ ok: true, text: async () => '' }));
  vi.stubEnv('RESEND_API_KEY', 'test-key');
  vi.stubEnv('FROM_EMAIL', 'site@example.org');
  vi.stubEnv('TEAM_INBOX', 'team@example.org');
  vi.stubEnv('SITE_URL', 'https://example.org');
  stripe.checkout.sessions.create.mockReset().mockResolvedValue({ url: 'https://checkout.stripe.com/c/test' });
  getStripe.mockImplementation(() => stripe);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  fetchMock.mockReset();
});

const donation = { amount: 50, frequency: 'once', firstName: 'Sam', email: 'sam@example.com', partner: '' };

describe('POST /api/donate', () => {
  it('rejects GET', async () => {
    expect((await call(donate, { method: 'GET' })).statusCode).toBe(405);
  });

  it.each([
    [{ amount: site.donation.min - 1 }, 'amount'],
    [{ amount: site.donation.max + 1 }, 'amount'],
    [{ frequency: 'weekly' }, 'monthly or one time'],
    [{ firstName: '' }, 'first name'],
    [{ email: 'nope' }, 'email'],
  ])('validates %o', async (change, message) => {
    const res = await call(donate, { body: { ...donation, ...change } });
    expect(res.statusCode).toBe(400);
    expect(res.body.error.toLowerCase()).toContain(message);
  });

  it('quietly accepts bots without charging', async () => {
    const res = await call(donate, { body: { ...donation, company: 'bot' } });
    expect(res.body).toEqual({ ok: true });
    expect(stripe.checkout.sessions.create).not.toHaveBeenCalled();
  });

  it('runs in demo mode without a Stripe key', async () => {
    getStripe.mockReturnValue(null);
    expect((await call(donate, { body: donation })).body).toEqual({ demo: true });
  });

  it('creates a one-time payment session in cents', async () => {
    const res = await call(donate, { body: donation });
    expect(res.body.url).toMatch(/^https:\/\/checkout\.stripe\.com/);
    const args = stripe.checkout.sessions.create.mock.calls[0][0];
    expect(args.mode).toBe('payment');
    expect(args.line_items[0].price_data.unit_amount).toBe(5000);
    expect(args.success_url).toBe('https://example.org/thank-you?type=donation&session_id={CHECKOUT_SESSION_ID}');
  });

  it('creates a monthly subscription', async () => {
    await call(donate, { body: { ...donation, frequency: 'monthly' } });
    const args = stripe.checkout.sessions.create.mock.calls[0][0];
    expect(args.mode).toBe('subscription');
    expect(args.line_items[0].price_data.recurring).toEqual({ interval: 'month' });
  });

  it('reports Stripe failures as 502', async () => {
    stripe.checkout.sessions.create.mockRejectedValue(new Error('down'));
    expect((await call(donate, { body: donation })).statusCode).toBe(502);
  });
});

const order = { eventId: 'film-night-2027', name: 'Sam Lee', email: 'sam@example.com', quantities: { general: 2 } };

describe('POST /api/tickets', () => {
  it('rejects past or unknown events', async () => {
    for (const eventId of ['teach-gala-2026', 'missing']) {
      const res = await call(tickets, { body: { ...order, eventId } });
      expect(res.statusCode).toBe(400);
    }
  });

  it.each([{ general: 0 }, { general: 11 }, { general: 1.5 }, { general: -1 }])(
    'rejects quantities %o',
    async (quantities) => {
      expect((await call(tickets, { body: { ...order, quantities } })).statusCode).toBe(400);
    }
  );

  it('registers free events by email without Stripe', async () => {
    const { events } = await import('../../src/content/events.js');
    const film = events.find((e) => e.id === 'film-night-2027');
    const original = { free: film.free, tiers: film.tiers };
    Object.assign(film, { free: true, tiers: [{ id: 'spot', name: 'Spot', priceCents: 0 }] });
    try {
      const res = await call(tickets, { body: { ...order, quantities: { spot: 3 } } });
      expect(res.body).toEqual({ registered: true });
      const [team, guest] = sentEmails();
      expect(team).toMatchObject({ to: ['team@example.org'], subject: expect.stringContaining('(3)') });
      expect(guest.to).toEqual(['sam@example.com']);
      expect(guest.attachments[0].filename).toMatch(/\.ics$/);
      expect(stripe.checkout.sessions.create).not.toHaveBeenCalled();
    } finally {
      Object.assign(film, original);
    }
  });

  it('takes prices from the server, never the browser', async () => {
    await call(tickets, { body: { ...order, quantities: { general: 2 }, priceCents: 1 } });
    const [item] = stripe.checkout.sessions.create.mock.calls[0][0].line_items;
    expect(item).toMatchObject({ quantity: 2, price_data: { unit_amount: 2500 } });
  });

  it('records the order in metadata for the webhook', async () => {
    await call(tickets, { body: order });
    const args = stripe.checkout.sessions.create.mock.calls[0][0];
    expect(args.metadata).toMatchObject({ event_id: 'film-night-2027', attendee_name: 'Sam Lee', ticket_count: '2' });
    expect(args.line_items[0].price_data.product_data.images[0]).toMatch(/^https:\/\/example\.org\/media\//);
  });
});

const application = { name: 'Sam Lee', email: 'sam@example.com', services: ['Events'], notes: '<b>hi</b>' };

describe('POST /api/volunteer', () => {
  it('requires at least one role', async () => {
    expect((await call(volunteer, { body: { ...application, services: [] } })).statusCode).toBe(400);
  });

  it('runs in demo mode without email settings', async () => {
    vi.stubEnv('RESEND_API_KEY', '');
    expect((await call(volunteer, { body: application })).body).toEqual({ demo: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('emails the team with escaped answers and reply-to set', async () => {
    const res = await call(volunteer, { body: application });
    expect(res.body).toEqual({ ok: true });
    const [mail] = sentEmails();
    expect(mail).toMatchObject({ to: ['team@example.org'], reply_to: 'sam@example.com' });
    expect(mail.html).toContain('&lt;b&gt;hi&lt;/b&gt;');
    expect(mailchimp.upsertMember).not.toHaveBeenCalled();
  });

  it('adds opted-in volunteers to Mailchimp', async () => {
    await call(volunteer, { body: { ...application, optIn: true } });
    expect(mailchimp.upsertMember).toHaveBeenCalledWith('sam@example.com', {
      tags: ['volunteer'],
      firstName: 'Sam',
      lastName: 'Lee',
    });
  });

  it('reports email failures', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500, text: async () => 'error' });
    expect((await call(volunteer, { body: application })).statusCode).toBe(502);
  });
});

describe('POST /api/subscribe', () => {
  it('validates the email', async () => {
    expect((await call(subscribe, { body: { email: 'x' } })).statusCode).toBe(400);
  });

  it('adds the address with the newsletter tag', async () => {
    const res = await call(subscribe, { body: { email: 'sam@example.com' } });
    expect(res.body).toEqual({ ok: true });
    expect(mailchimp.upsertMember).toHaveBeenCalledWith('sam@example.com', { tags: ['newsletter'] });
  });
});
