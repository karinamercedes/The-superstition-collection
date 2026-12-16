// Shared helper for calling the Gemini API from Vercel functions.
// The key stays on the server: set GEMINI_API_KEY in the Vercel project settings.
const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
export const TEXT_MODEL = process.env.GEMINI_TEXT_MODEL || 'gemini-3.5-flash';
export const IMAGE_MODEL = process.env.GEMINI_IMAGE_MODEL || 'gemini-3.1-flash-image';
// Lighter models to fall back on when the main ones are overloaded
const FALLBACK = {
  [TEXT_MODEL]: process.env.GEMINI_TEXT_FALLBACK || 'gemini-3.5-flash-lite',
  [IMAGE_MODEL]: process.env.GEMINI_IMAGE_FALLBACK || 'gemini-3.1-flash-lite-image',
};
const BUSY = new Set([429, 500, 503, 504]);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function call(model, parts, generationConfig) {
  const r = await fetch(`${BASE}/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig }),
  });
  const data = await r.json().catch(() => ({}));
  if (r.ok) return data?.candidates?.[0]?.content?.parts || [];
  const err = new Error(data?.error?.message || `Gemini error ${r.status}`);
  err.busy = BUSY.has(r.status);
  throw err;
}

// Busy model: try again twice with a short pause, then once with the fallback model.
export async function gemini(model, parts, generationConfig = {}) {
  if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY is not set');
  const tries = [[model, 0], [model, 1500], [model, 3500], [FALLBACK[model], 0]].filter(([m]) => m);
  let last;
  for (const [m, pause] of tries) {
    if (pause) await wait(pause);
    try { return await call(m, parts, generationConfig); } catch (e) {
      last = e;
      if (!e.busy) throw e;
    }
  }
  throw new Error("The AI is very busy right now. Please wait a minute and try again.");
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
