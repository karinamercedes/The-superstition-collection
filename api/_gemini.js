// Shared helper for calling the Gemini API from Vercel functions.
// The key stays on the server: set GEMINI_API_KEY in the Vercel project settings.
const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
export const TEXT_MODEL = process.env.GEMINI_TEXT_MODEL || 'gemini-3.5-flash';
export const IMAGE_MODEL = process.env.GEMINI_IMAGE_MODEL || 'gemini-3.1-flash-image';

export async function gemini(model, parts, generationConfig = {}) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY is not set');
  const r = await fetch(`${BASE}/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data?.error?.message || `Gemini error ${r.status}`);
  return data?.candidates?.[0]?.content?.parts || [];
}

export const textOf = (parts) => parts.map((p) => p.text || '').join('');
export const imageOf = (parts) => {
  const p = parts.find((x) => x.inlineData || x.inline_data);
  const d = p && (p.inlineData || p.inline_data);
  return d ? { data: d.data, mime: d.mimeType || d.mime_type || 'image/png' } : null;
};

export function send(res, status, body) {
  res.status(status).setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

export async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  let raw = '';
  for await (const chunk of req) raw += chunk;
  return raw ? JSON.parse(raw) : {};
}
