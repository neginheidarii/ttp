import { googleCalendarUrl, icsDataUrl, outlookCalendarUrl } from '../lib/calendar.js';
import { CalendarIcon, DownloadIcon } from './Icons.jsx';

export default function AddToCalendar({ event }) {
  const url = typeof window !== 'undefined' ? `${window.location.origin}/events` : undefined;
  return (
    <div className="addcal">
      <p className="addcal__label">
        <CalendarIcon /> Add to your calendar
      </p>
      <div className="addcal__options">
        <a href={googleCalendarUrl(event, url)} target="_blank" rel="noreferrer">
          Google
        </a>
        <a href={outlookCalendarUrl(event, url)} target="_blank" rel="noreferrer">
          Outlook
        </a>
        <a href={icsDataUrl(event, { url })} download={`${event.id}.ics`}>
          <DownloadIcon /> Apple and others
        </a>
      </div>
    </div>
  );
}
