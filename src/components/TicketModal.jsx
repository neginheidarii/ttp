import { useState } from 'react';
import Modal from './Modal.jsx';
import AddToCalendar from './AddToCalendar.jsx';
import { postJSON } from '../lib/api.js';
import { isEmail } from '../lib/validate.js';
import { money } from '../lib/format.js';
import { eventBadge, eventDayLabel, eventTimeLabel } from '../lib/calendar.js';
import { site } from '../content/site.js';
import { CalendarIcon, CheckIcon, LockIcon, MinusIcon, PinIcon, PlusIcon, TicketIcon } from './Icons.jsx';

export default function TicketModal({ event, onClose }) {
  return (
    <Modal open={Boolean(event)} onClose={onClose} labelledBy="ticket-title" className="modal__panel--event">
      {event && <TicketFlow key={event.id} event={event} onClose={onClose} />}
    </Modal>
  );
}

export function EventSummary({ event, titleId, as: Title = 'h2' }) {
  return (
    <header className="tflow__head">
      <p className="tflow__host">Hosted by {site.name}</p>
      <Title id={titleId} className="tflow__title">
        {event.title}
      </Title>
      <ul className="tflow__meta">
        <li>
          <span className="tflow__icon">
            <CalendarIcon />
          </span>
          <div>
            <strong>{eventDayLabel(event)}</strong>
            <span>{eventTimeLabel(event)}</span>
          </div>
        </li>
        <li>
          <span className="tflow__icon">
            <PinIcon />
          </span>
          <div>
            <strong>{event.venue}</strong>
            <span>{[event.address, event.city].filter(Boolean).join(', ')}</span>
          </div>
        </li>
      </ul>
    </header>
  );
}

export function EventCover({ event }) {
  const badge = eventBadge(event);
  return (
    <div className="tflow__cover">
      <img src={event.image} alt={event.imageAlt} />
      <div className="tflow__badge" aria-hidden="true">
        <span>{badge.month}</span>
        <strong>{badge.day}</strong>
      </div>
      {event.kind && <span className="tflow__kind">{event.kind}</span>}
    </div>
  );
}

function TicketFlow({ event, onClose }) {
  const [qty, setQty] = useState(() => Object.fromEntries(event.tiers.map((t, i) => [t.id, i === 0 ? 1 : 0])));
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [status, setStatus] = useState('form');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const count = Object.values(qty).reduce((a, b) => a + b, 0);
  const totalCents = event.tiers.reduce((sum, t) => sum + t.priceCents * (qty[t.id] || 0), 0);
  const noun = event.free ? (count === 1 ? 'spot' : 'spots') : count === 1 ? 'ticket' : 'tickets';

  function change(id, delta) {
    setQty((q) => ({ ...q, [id]: Math.max(0, Math.min(10, (q[id] || 0) + delta)) }));
    setError('');
  }

  async function submit(e) {
    e.preventDefault();
    const problem =
      count < 1
        ? `Add at least one ${event.free ? 'spot' : 'ticket'} to continue.`
        : !name.trim()
          ? 'Enter your name.'
          : !isEmail(email)
            ? 'Enter an email address like name@example.com.'
            : '';
    if (problem) {
      setError(problem);
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data = await postJSON('/api/tickets', { eventId: event.id, quantities: qty, name, email, company });
      if (data.url) {
        window.location.assign(data.url);
        return;
      }
      setStatus(data.demo ? 'demo' : 'registered');
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  return (
    <div className="tflow">
      <EventCover event={event} />
      <div className="tflow__main">
        <EventSummary event={event} titleId="ticket-title" />

        {status === 'form' ? (
          <form className="tflow__form" onSubmit={submit} noValidate>
            <fieldset className="tflow__group">
              <legend className="tflow__label">{event.free ? 'Registration' : 'Tickets'}</legend>
              <ul className="ttiers">
                {event.tiers.map((t) => (
                  <li key={t.id} className={`ttier${qty[t.id] ? ' is-on' : ''}`}>
                    <div className="ttier__info">
                      <span className="ttier__name">{t.name}</span>
                      {t.note && <span className="ttier__note">{t.note}</span>}
                    </div>
                    <span className="ttier__price">{event.free ? 'Free' : money(t.priceCents / 100)}</span>
                    <div className="stepper stepper--sm">
                      <button
                        type="button"
                        onClick={() => change(t.id, -1)}
                        aria-label={`Remove one ${t.name}`}
                        disabled={!qty[t.id]}
                      >
                        <MinusIcon />
                      </button>
                      <output aria-live="polite" aria-label={`${t.name} quantity`}>
                        {qty[t.id]}
                      </output>
                      <button
                        type="button"
                        onClick={() => change(t.id, 1)}
                        aria-label={`Add one ${t.name}`}
                        disabled={qty[t.id] >= 10}
                      >
                        <PlusIcon />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </fieldset>

            <fieldset className="tflow__group">
              <legend className="tflow__label">Your details</legend>
              <div className="tflow__fields">
                <label className="field">
                  <span className="field-label">Name</span>
                  <input
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setError('');
                    }}
                  />
                </label>
                <label className="field">
                  <span className="field-label">Email</span>
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                    }}
                  />
                </label>
              </div>
            </fieldset>
            <input
              className="hp"
              type="text"
              name="company"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <div className="tflow__footer">
              <p className="tflow__total">
                <span>
                  {count} {noun}
                </span>
                <strong>{event.free ? 'Free' : money(totalCents / 100)}</strong>
              </p>
              <button type="submit" className="btn btn--coral btn--block" disabled={loading}>
                {loading ? 'One moment…' : event.free ? 'Register' : 'Continue to payment'}
              </button>
              <p className="tflow__fine">
                {event.free ? (
                  "We'll email your confirmation and a calendar invite."
                ) : (
                  <>
                    <LockIcon width={14} height={14} /> Secure payment by Stripe. Your ticket and calendar invite arrive
                    by email.
                  </>
                )}
              </p>
            </div>
          </form>
        ) : (
          <div className="tflow__done" role="status">
            <span className="tflow__check">
              <CheckIcon width={28} height={28} />
            </span>
            <h3 className="tflow__done-title">
              {status === 'demo'
                ? event.free
                  ? "Registration isn't connected yet"
                  : "Ticket sales aren't connected yet"
                : "You're in"}
            </h3>
            <p className="tflow__done-text">
              {status === 'demo'
                ? 'This site is running in demo mode, so nothing was booked or charged.'
                : `A confirmation with your calendar invite is on its way to ${email.trim()}.`}
            </p>
            {status !== 'demo' && (
              <div className="tstub">
                <TicketIcon />
                <div>
                  <strong>
                    {count} {noun}
                  </strong>
                  <span>for {name.trim()}</span>
                </div>
              </div>
            )}
            <AddToCalendar event={event} />
            <button type="button" className="btn btn--navy" onClick={onClose}>
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
