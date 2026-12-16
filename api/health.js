import { send } from './_gemini.js';

export default function handler(req, res) {
  send(res, 200, { ok: true, ai: Boolean(process.env.GEMINI_API_KEY) });
}
