// POST /api/stripe-webhook: Stripe calls this after a checkout completes.
// Ticket orders: emails the attendee their ticket and calendar invite, and tells the team.
// Donations: emails the donor a thank-you (Stripe sends the payment receipt separately).
// Needs STRIPE_WEBHOOK_SECRET (Stripe > Developers > Webhooks > your endpoint > Signing secret).
import { getStripe } from './_lib/stripe.js';
import { emailReady, sendEmail } from './_lib/email.js';
import { escapeHtml, siteUrl } from './_lib/http.js';
import { ticketEmail, ticketWhen } from './_lib/ticketEmail.js';
import { donationEmail } from './_lib/donationEmail.js';
import { findEvent } from '../src/content/events.js';
import { findTarget } from '../src/content/partners.js';

export const config = { api: { bodyParser: false } };

async function rawBody(req) {
  if (typeof req.rawBody === 'string' || Buffer.isBuffer(req.rawBody)) return req.rawBody;
  const chunks = [];
  for await (const chunk of req) chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  return Buffer.concat(chunks);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return res.status(200).json({ ignored: true });

  let stripeEvent;
  try {
    stripeEvent = stripe.webhooks.constructEvent(await rawBody(req), req.headers['stripe-signature'], secret);
  } catch (err) {
    console.error('Stripe webhook signature check failed', err.message);
    return res.status(400).json({ error: 'Invalid signature.' });
  }

  if (stripeEvent.type !== 'checkout.session.completed') return res.status(200).json({ received: true });

  const session = stripeEvent.data.object;
  if (session.payment_status !== 'paid') return res.status(200).json({ received: true });
  if (!emailReady()) return res.status(200).json({ received: true, email: 'not configured' });

  if (session.metadata?.partner) {
    try {
      const thanks = donationEmail({
        firstName: session.metadata.first_name,
        amount: session.amount_total / 100,
        monthly: session.mode === 'subscription',
        target: findTarget(session.metadata.partner),
        origin: siteUrl(req),
      });
      await sendEmail({
        to: session.customer_details?.email || session.customer_email,
        ...thanks,
        idempotencyKey: `donation-${session.id}`,
      });
    } catch (err) {
      console.error('Donation thank-you failed', err);
      return res.status(500).json({ error: 'Email failed.' }); // Stripe retries.
    }
    return res.status(200).json({ received: true });
  }

  const event = findEvent(session.metadata?.event_id);
  if (!event) return res.status(200).json({ received: true });

  const email = session.customer_details?.email || session.customer_email;
  const name = session.metadata.attendee_name || session.customer_details?.name || 'there';
  const summary = session.metadata.tickets || 'Your tickets';

  try {
    const ticket = ticketEmail({ event, name, summary, origin: siteUrl(req), orderId: session.id });
    await sendEmail({ to: email, ...ticket, idempotencyKey: `ticket-${session.id}` });
  } catch (err) {
    console.error('Ticket email failed', err);
    return res.status(500).json({ error: 'Email failed.' }); // Stripe retries.
  }

  try {
    await sendEmail({
      to: process.env.TEAM_INBOX,
      idempotencyKey: `ticket-team-${session.id}`,
      replyTo: email,
      subject: `Ticket sale: ${event.title} (${session.metadata.ticket_count || summary})`,
      html: `<h2>New ticket order</h2>
        <p><strong>Event:</strong> ${escapeHtml(event.title)}, ${escapeHtml(ticketWhen(event))}</p>
        <p><strong>Name:</strong> ${escapeHtml(name)}<br><strong>Email:</strong> ${escapeHtml(email)}<br>
        <strong>Tickets:</strong> ${escapeHtml(summary)}<br>
        <strong>Paid:</strong> ${(session.amount_total / 100).toFixed(2)} ${String(session.currency).toUpperCase()}</p>`,
    });
  } catch (err) {
    console.error('Team ticket notice failed', err); // The attendee already has their ticket.
  }

  return res.status(200).json({ received: true });
}
