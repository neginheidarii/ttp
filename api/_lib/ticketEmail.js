// The attendee's confirmation: event details, calendar buttons and an .ics invite.
import { escapeHtml } from './http.js';
import { site } from '../../src/content/site.js';
import {
  eventDayLabel, eventTimeLabel, eventLocation, eventIcs, googleCalendarUrl, outlookCalendarUrl,
} from '../../src/lib/calendar.js';

const button = (href, label) =>
  `<a href="${escapeHtml(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border:1.5px solid #c9cde6;border-radius:999px;color:#363c5d;font-weight:600;font-size:14px;text-decoration:none">${label}</a>`;

export function ticketEmail({ event, name, summary, origin, orderId }) {
  const pageUrl = `${origin}/events`;
  const image = event.image?.startsWith('http') ? event.image : `${origin}${event.image}`;
  const html = `
<div style="margin:0;padding:32px 16px;background:#eef0fc;font-family:Inter,Helvetica,Arial,sans-serif;color:#262b45">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:18px;overflow:hidden">
    <tr><td><img src="${escapeHtml(image)}" alt="" width="560" style="display:block;width:100%;height:220px;object-fit:cover"></td></tr>
    <tr><td style="padding:32px 32px 8px">
      <p style="margin:0 0 6px;font-size:13px;font-weight:600;color:#6b7090">You're going to</p>
      <h1 style="margin:0 0 20px;font-family:Georgia,serif;font-size:28px;font-weight:500;line-height:1.15;color:#363c5d">${escapeHtml(event.title)}</h1>
      <p style="margin:0 0 4px;font-size:15px;font-weight:600">${escapeHtml(eventDayLabel(event))}</p>
      <p style="margin:0 0 16px;font-size:14px;color:#6b7090">${escapeHtml(eventTimeLabel(event))}</p>
      <p style="margin:0 0 4px;font-size:15px;font-weight:600">${escapeHtml(event.venue)}</p>
      <p style="margin:0 0 24px;font-size:14px;color:#6b7090">${escapeHtml([event.address, event.city].filter(Boolean).join(', '))}</p>
      <div style="padding:16px 18px;border:1.5px dashed #c9cde6;border-radius:14px;background:#eef0fc">
        <p style="margin:0;font-size:15px;font-weight:600">${escapeHtml(summary)}</p>
        <p style="margin:4px 0 0;font-size:14px;color:#6b7090">For ${escapeHtml(name)}. We'll check you in by name at the door.</p>
      </div>
    </td></tr>
    <tr><td style="padding:20px 32px 8px">
      <p style="margin:0 0 10px;font-size:14px;font-weight:600">Add to your calendar</p>
      ${button(googleCalendarUrl(event, pageUrl), 'Google')}${button(outlookCalendarUrl(event, pageUrl), 'Outlook')}
      <p style="margin:4px 0 0;font-size:13px;color:#6b7090">For Apple Calendar and others, open the attached invite.</p>
    </td></tr>
    <tr><td style="padding:24px 32px 32px;font-size:14px;line-height:1.6;color:#4a4f6d">
      Questions? Reply to this email or write to <a href="mailto:${site.email}" style="color:#363c5d">${site.email}</a>.<br>
      See you there,<br>${escapeHtml(site.name)}
    </td></tr>
  </table>
</div>`;
  return {
    subject: `Your ticket: ${event.title}`,
    html,
    attachments: [
      {
        filename: 'invite.ics',
        content: eventIcs(event, { url: pageUrl, uid: `${orderId || event.id}@theteachproject` }),
        contentType: 'text/calendar; charset=utf-8; method=PUBLISH',
      },
    ],
  };
}

export const ticketWhen = (event) => `${eventDayLabel(event)}, ${eventTimeLabel(event)} at ${eventLocation(event)}`;
