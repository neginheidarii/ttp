import { afterEach, describe, expect, it, vi } from 'vitest';
import { allowPost, escapeHtml, isBot, readBody, siteUrl } from '../../api/_lib/http.js';
import { mockReq, mockRes } from '../helpers/http.js';

afterEach(() => vi.unstubAllEnvs());

describe('allowPost', () => {
  it('rejects other methods with 405', () => {
    const res = mockRes();
    expect(allowPost(mockReq({ method: 'GET' }), res)).toBe(false);
    expect(res.statusCode).toBe(405);
    expect(res.headers.Allow).toBe('POST');
  });
});

describe('readBody', () => {
  it('accepts objects and JSON strings, and ignores junk', () => {
    expect(readBody({ body: { a: 1 } })).toEqual({ a: 1 });
    expect(readBody({ body: '{"a":1}' })).toEqual({ a: 1 });
    expect(readBody({ body: 'not json' })).toEqual({});
    expect(readBody({})).toEqual({});
  });
});

describe('siteUrl', () => {
  it('prefers SITE_URL without a trailing slash', () => {
    vi.stubEnv('SITE_URL', 'https://example.org/');
    expect(siteUrl(mockReq())).toBe('https://example.org');
  });

  it('falls back to the request host', () => {
    vi.stubEnv('SITE_URL', '');
    expect(siteUrl(mockReq())).toBe('http://localhost:5173');
  });
});

describe('escapeHtml', () => {
  it('escapes markup', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  });
});

describe('isBot', () => {
  it('flags the hidden honeypot field', () => {
    expect(isBot({ company: 'Acme' })).toBe(true);
    expect(isBot({})).toBe(false);
  });
});
