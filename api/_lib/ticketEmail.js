// The attendee's confirmation: event details, calendar buttons and an .ics invite.
import { escapeHtml } from './http.js';
import { C, SERIF, button, emailLayout } from './emailLayout.js';
import { site } from '../../src/content/site.js';
import {
  eventDayLabel,
  eventTimeLabel,
  eventLocation,
  eventIcs,
  googleCalendarUrl,
  outlookCalendarUrl,
} from '../../src/lib/calendar.js';

export function ticketEmail({ event, name, summary, origin, orderId }) {
  const pageUrl = `${origin}/events`;
  const body = `
    <tr><td style="padding:32px 36px 8px">
      <p style="margin:0 0 6px;font-size:13px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#d65b35">You're going to</p>
      <h1 style="margin:0 0 22px;font-family:${SERIF};font-size:28px;font-weight:500;line-height:1.15;color:${C.navy}">${escapeHtml(event.title)}</h1>
      <p style="margin:0 0 4px;font-size:15px;font-weight:600">${escapeHtml(eventDayLabel(event))}</p>
      <p style="margin:0 0 16px;font-size:14px;color:${C.muted}">${escapeHtml(eventTimeLabel(event))}</p>
      <p style="margin:0 0 4px;font-size:15px;font-weight:600">${escapeHtml(event.venue)}</p>
      <p style="margin:0 0 24px;font-size:14px;color:${C.muted}">${escapeHtml([event.address, event.city].filter(Boolean).join(', '))}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1.5px dashed ${C.line};border-radius:14px;background:${C.mist}">
        <tr><td style="padding:16px 18px">
          <p style="margin:0;font-size:15px;font-weight:600">${escapeHtml(summary)}</p>
          <p style="margin:4px 0 0;font-size:14px;color:${C.muted}">For ${escapeHtml(name)}. We'll check you in by name at the door.</p>
        </td></tr>
      </table>
    </td></tr>
    <tr><td style="padding:20px 36px 8px">
      <p style="margin:0 0 10px;font-size:14px;font-weight:600">Add to your calendar</p>
      ${button(googleCalendarUrl(event, pageUrl), 'Google')}${button(outlookCalendarUrl(event, pageUrl), 'Outlook')}
      <p style="margin:4px 0 0;font-size:13px;color:${C.muted}">For Apple Calendar and others, open the attached invite.</p>
    </td></tr>
    <tr><td style="padding:24px 36px 36px;font-size:15px;line-height:1.65;color:${C.soft}">
      Questions? Reply to this email or write to <a href="mailto:${site.email}" style="color:${C.navy}">${site.email}</a>.<br>
      See you there,<br><strong style="color:${C.ink}">${escapeHtml(site.name)}</strong>
    </td></tr>`;

  return {
    subject: `Your ticket: ${event.title}`,
    html: emailLayout({
      origin,
      preheader: `${eventDayLabel(event)} · ${event.venue}`,
      image: event.image,
      imageAlt: event.imageAlt,
      body,
    }),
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
