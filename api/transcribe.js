import { gemini, textOf, send, readBody, TEXT_MODEL } from './_gemini.js';

// Write out a short spoken note (feedback) word for word, in its own language.
export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  try {
    const { audio, mime } = await readBody(req);
    const out = await gemini(TEXT_MODEL, [
      { text: 'Write out exactly what is said in this recording, in the language it is spoken. Reply with the words only.' },
      { inline_data: { mime_type: mime || 'audio/webm', data: audio } },
    ]);
    send(res, 200, { text: textOf(out).trim() });
  } catch (e) {
    send(res, 500, { error: e.message });
  }
}
