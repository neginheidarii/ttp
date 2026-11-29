import { Link, useSearchParams } from 'react-router-dom';
import { findEvent } from '../content/events.js';
import { useDocumentTitle } from '../lib/hooks.js';
import { CheckIcon } from '../components/Icons.jsx';
import AddToCalendar from '../components/AddToCalendar.jsx';
import { EventCover, EventSummary } from '../components/TicketModal.jsx';

// Stripe sends people here after a successful checkout.
export default function ThankYou() {
  useDocumentTitle('Thank you');
  const [params] = useSearchParams();
  const isTickets = params.get('type') === 'tickets';
  const event = isTickets ? findEvent(params.get('event')) : null;

  if (event) {
    return (
      <section className="section thanks thanks--ticket" aria-labelledby="thanks-title">
        <div className="container">
          <div className="thanks__intro">
            <span className="tflow__check">
              <CheckIcon width={28} height={28} />
            </span>
            <h1 id="thanks-title" className="display-2">
              You're going
            </h1>
            <p className="lede">
              Your ticket, receipt and calendar invite are on their way by email. We'll check you in by name at the
              door.
            </p>
          </div>
          <article className="tconfirm">
            <EventCover event={event} />
            <div className="tflow__main">
              <EventSummary event={event} as="h2" />
              <AddToCalendar event={event} />
              <div className="thanks__actions">
                <Link to="/events" className="btn btn--navy">
                  Back to events
                </Link>
                <Link to="/volunteer" className="text-link">
                  Volunteer with us
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>
    );
  }

  const title = isTickets ? "You're going" : 'Thank you for your donation';
  const text = isTickets
    ? "Your ticket and receipt are on their way by email. We'll check you in by name at the door."
    : 'Your receipt is on its way by email. Your support goes to partner NGOs working to end learning poverty.';

  return (
    <section className="section thanks" aria-labelledby="thanks-title">
      <div className="container thanks__inner">
        <span className="form-done__icon form-done__icon--lg">
          <CheckIcon width={30} height={30} />
        </span>
        <h1 id="thanks-title" className="display-2">
          {title}
        </h1>
        <p className="lede">{text}</p>
        <div className="thanks__actions">
          <Link to="/" className="btn btn--navy btn--lg">
            Back to our story
          </Link>
          <Link to="/volunteer" className="text-link">
            Volunteer with us
          </Link>
        </div>
      </div>
    </section>
  );
}
