// Sends email through Resend (https://resend.com). Swap this file to use another provider.
export function emailReady() {
  return Boolean(process.env.RESEND_API_KEY && process.env.FROM_EMAIL && process.env.TEAM_INBOX);
}

// attachments: [{ filename, content (string), contentType }]
// idempotencyKey: Resend skips repeats of the same key for 24 hours (guards against webhook retries).
export async function sendEmail({ to, subject, html, replyTo, attachments, idempotencyKey }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
    },
    body: JSON.stringify({
      from: process.env.FROM_EMAIL,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
      ...(replyTo ? { reply_to: replyTo } : {}),
      ...(attachments?.length
        ? {
            attachments: attachments.map((a) => ({
              filename: a.filename,
              content: Buffer.from(a.content).toString('base64'),
              ...(a.contentType ? { content_type: a.contentType } : {}),
            })),
          }
        : {}),
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}
