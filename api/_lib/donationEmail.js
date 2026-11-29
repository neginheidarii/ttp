// The donor's thank-you email, sent by /api/stripe-webhook after a successful donation.
import { escapeHtml } from './http.js';
import { C, SERIF, button, emailLayout } from './emailLayout.js';
import { money } from '../../src/lib/format.js';
import { site } from '../../src/content/site.js';

export function donationEmail({ firstName, amount, monthly, target, origin }) {
  const name = escapeHtml(firstName || 'friend');
  const gift = monthly ? `${money(amount)} every month` : `${money(amount)} gift`;
  const where =
    target?.id && target.id !== 'most' ? `Supporting ${escapeHtml(target.label)}` : "Going where it's needed most";

  const body = `
    <tr><td style="padding:36px 36px 8px">
      <p style="margin:0 0 10px;font-size:13px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#d65b35">Thank you</p>
      <h1 style="margin:0 0 22px;font-family:${SERIF};font-size:30px;font-weight:500;line-height:1.2;color:${C.navy}">${name}, thank you for standing with children's education.</h1>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-radius:14px;background:${C.mist}">
        <tr><td style="padding:18px 22px">
          <p style="margin:0;font-family:${SERIF};font-size:26px;color:${C.ink}">${escapeHtml(gift)}</p>
          <p style="margin:4px 0 0;font-size:14px;color:${C.muted}">${where}</p>
        </td></tr>
      </table>

      <p style="margin:26px 0 0;font-size:16px;line-height:1.65;color:${C.soft}">
        Your generosity helps children in underserved communities learn in safe, welcoming classrooms.
        It goes to our partner NGOs, the people on the ground who know their communities best.
      </p>
      ${
        monthly
          ? `<p style="margin:16px 0 0;font-size:16px;line-height:1.65;color:${C.soft}">
        Because you give monthly, our partners can plan ahead with confidence. If you ever need to change
        or pause your gift, just reply to this email.
      </p>`
          : ''
      }
      <p style="margin:16px 0 0;font-size:16px;line-height:1.65;color:${C.soft}">
        We'll share stories from the classroom along the way, so you can see what your support makes possible.
      </p>
    </td></tr>

    <tr><td style="padding:26px 36px 4px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        <tr><td style="padding:4px 0 4px 20px;border-left:3px solid ${C.coral}">
          <p style="margin:0;font-family:${SERIF};font-size:20px;line-height:1.45;color:${C.navy}">
            "Every child deserves the opportunity to learn and grow, regardless of background or geography."
          </p>
        </td></tr>
      </table>
    </td></tr>

    <tr><td style="padding:28px 36px 8px">
      ${button(`${origin}/impact`, 'See our impact', true)}${button(`${origin}/volunteer`, 'Volunteer with us')}
    </td></tr>

    <tr><td style="padding:16px 36px 36px;font-size:15px;line-height:1.65;color:${C.soft}">
      With gratitude,<br><strong style="color:${C.ink}">The ${escapeHtml(site.name.replace(/^The /, ''))} team</strong>
      <p style="margin:18px 0 0;font-size:13px;color:${C.muted}">Your payment receipt from Stripe arrives in a separate email.</p>
    </td></tr>`;

  return {
    subject: `Thank you, ${firstName || 'friend'}`,
    html: emailLayout({
      origin,
      preheader: `Your ${gift} is already making a difference.`,
      image: '/media/tree-gathering.jpg',
      imageAlt: 'Students lined up beneath a large tree with their teachers',
      body,
    }),
  };
}
