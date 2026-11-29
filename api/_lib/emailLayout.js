// Shared frame for emails people receive: logo header, card body and footer.
// Email apps ignore most CSS, so everything is inline and table-based.
import { escapeHtml } from './http.js';
import { site } from '../../src/content/site.js';

export const C = {
  navy: '#363c5d',
  ink: '#262b45',
  coral: '#ff845e',
  mist: '#eef0fc',
  muted: '#6b7090',
  line: '#c9cde6',
  soft: '#4a4f6d',
};
export const SERIF = "Georgia,'Times New Roman',serif";
const SANS = 'Inter,Helvetica,Arial,sans-serif';

export const absolute = (origin, path) => (path?.startsWith('http') ? path : `${origin}${path}`);

export const button = (href, label, primary = false) =>
  primary
    ? `<a href="${escapeHtml(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:13px 24px;border-radius:999px;background:${C.coral};color:${C.ink};font-weight:700;font-size:15px;text-decoration:none">${label}</a>`
    : `<a href="${escapeHtml(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:11px 20px;border:1.5px solid ${C.line};border-radius:999px;color:${C.navy};font-weight:600;font-size:14px;text-decoration:none">${label}</a>`;

export function emailLayout({ origin, preheader = '', image, imageAlt = '', body }) {
  const social = [
    site.social?.instagram && `<a href="${site.social.instagram}" style="color:${C.navy}">Instagram</a>`,
    site.social?.linkedin && `<a href="${site.social.linkedin}" style="color:${C.navy}">LinkedIn</a>`,
    `<a href="${origin}" style="color:${C.navy}">Website</a>`,
  ]
    .filter(Boolean)
    .join(' &nbsp;·&nbsp; ');

  return `
<div style="margin:0;padding:32px 16px;background:${C.mist};font-family:${SANS};color:${C.ink}">
  <span style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(preheader)}</span>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;margin:0 auto;background:#ffffff;border-radius:18px;overflow:hidden">
    <tr><td align="center" style="padding:22px 32px;background:${C.navy}">
      <img src="${absolute(origin, '/media/logo-white.png')}" alt="${escapeHtml(site.name)}" height="64" style="display:block;height:64px;width:auto;border:0">
    </td></tr>
    ${image ? `<tr><td><img src="${escapeHtml(absolute(origin, image))}" alt="${escapeHtml(imageAlt)}" width="580" style="display:block;width:100%;height:240px;object-fit:cover;border:0"></td></tr>` : ''}
    ${body}
  </table>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;margin:0 auto">
    <tr><td align="center" style="padding:24px 16px 0;font-size:13px;line-height:1.7;color:${C.muted}">
      ${social}<br>
      ${escapeHtml(site.name)} · <a href="mailto:${site.email}" style="color:${C.muted}">${site.email}</a><br>
      <span style="font-size:12px">${escapeHtml(site.charityNumber || '')}</span>
    </td></tr>
  </table>
</div>`;
}
