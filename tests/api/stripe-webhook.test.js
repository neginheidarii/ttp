import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { call } from '../helpers/http.js';

const stripe = { webhooks: { constructEvent: vi.fn() } };
vi.mock('../../api/_lib/stripe.js', () => ({ getStripe: vi.fn(() => stripe) }));
const webhook = (await import('../../api/stripe-webhook.js')).default;

const fetchMock = vi.fn();
const sentEmails = () =>
  fetchMock.mock.calls.map(([, init]) => ({ key: init.headers['Idempotency-Key'], ...JSON.parse(init.body) }));

const completed = (session) => ({
  type: 'checkout.session.completed',
  data: { object: { id: 'cs_test_1', payment_status: 'paid', customer_email: 'sam@example.com', ...session } },
});
const deliver = () => call(webhook, { rawBody: '{}', headers: { 'stripe-signature': 'sig' } });

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock.mockResolvedValue({ ok: true, text: async () => '' }));
  vi.stubEnv('STRIPE_WEBHOOK_SECRET', 'whsec_test');
  vi.stubEnv('RESEND_API_KEY', 'test-key');
  vi.stubEnv('FROM_EMAIL', 'site@example.org');
  vi.stubEnv('TEAM_INBOX', 'team@example.org');
  vi.stubEnv('SITE_URL', 'https://example.org');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  fetchMock.mockReset();
  stripe.webhooks.constructEvent.mockReset();
});

describe('POST /api/stripe-webhook', () => {
  it('rejects bad signatures', async () => {
    stripe.webhooks.constructEvent.mockImplementation(() => {
      throw new Error('bad signature');
    });
    expect((await deliver()).statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('is ignored until the signing secret is set', async () => {
    vi.stubEnv('STRIPE_WEBHOOK_SECRET', '');
    expect((await deliver()).body).toEqual({ ignored: true });
  });

  it('acknowledges other event types without emailing', async () => {
    stripe.webhooks.constructEvent.mockReturnValue({ type: 'invoice.paid', data: { object: {} } });
    expect((await deliver()).statusCode).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('skips unpaid sessions', async () => {
    stripe.webhooks.constructEvent.mockReturnValue(completed({ payment_status: 'unpaid' }));
    await deliver();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sends one thank-you per donation', async () => {
    stripe.webhooks.constructEvent.mockReturnValue(
      completed({ mode: 'payment', amount_total: 5000, metadata: { partner: 'where-needed', first_name: 'Sam' } })
    );
    expect((await deliver()).statusCode).toBe(200);
    const mails = sentEmails();
    expect(mails).toHaveLength(1);
    expect(mails[0]).toMatchObject({ to: ['sam@example.com'], key: 'donation-cs_test_1' });
    expect(mails[0].html).toContain('Sam');
  });

  it('sends the ticket with a calendar invite, then tells the team', async () => {
    stripe.webhooks.constructEvent.mockReturnValue(
      completed({
        amount_total: 5000,
        currency: 'cad',
        metadata: { event_id: 'film-night-2027', attendee_name: 'Sam', tickets: '2 x General admission' },
      })
    );
    await deliver();
    const [ticket, team] = sentEmails();
    expect(ticket).toMatchObject({ to: ['sam@example.com'], key: 'ticket-cs_test_1' });
    expect(ticket.attachments[0].filename).toMatch(/\.ics$/);
    expect(Buffer.from(ticket.attachments[0].content, 'base64').toString()).toContain('BEGIN:VCALENDAR');
    expect(team).toMatchObject({ to: ['team@example.org'], key: 'ticket-team-cs_test_1' });
    expect(team.html).toContain('50.00 CAD');
  });

  it('asks Stripe to retry when the attendee email fails', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500, text: async () => 'error' });
    stripe.webhooks.constructEvent.mockReturnValue(completed({ metadata: { event_id: 'film-night-2027' } }));
    expect((await deliver()).statusCode).toBe(500);
  });
});
