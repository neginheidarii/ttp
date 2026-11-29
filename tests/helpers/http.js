// Minimal stand-ins for the Vercel request and response objects.
export function mockReq({ method = 'POST', body = {}, headers = {}, rawBody } = {}) {
  return { method, body, rawBody, headers: { host: 'localhost:5173', 'x-forwarded-proto': 'http', ...headers } };
}

export function mockRes() {
  const res = { statusCode: 200, headers: {}, body: undefined };
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (data) => {
    res.body = data;
    return res;
  };
  res.setHeader = (key, value) => {
    res.headers[key] = value;
  };
  return res;
}

export async function call(handler, reqOptions) {
  const res = mockRes();
  await handler(mockReq(reqOptions), res);
  return res;
}
