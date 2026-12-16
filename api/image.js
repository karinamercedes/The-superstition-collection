import { gemini, imageOf, send, readBody, IMAGE_MODEL } from './_gemini.js';

// A realistic photo of the object for the story card.
export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  try {
    const { understanding: u, feedbacks = [] } = await readBody(req);
    const where = u.place && u.place !== 'floor' ? `on a ${u.place} in a ${u.room}` : `in a ${u.room}`;
    let prompt = `An editorial still-life photograph of ${u.object}, ${where}. It must clearly show: ${u.detail}. Natural soft indoor daylight, clean minimalist composition, no people, no text.
This is for the superstition "${u.titleEn}": ${u.translation}`;
    if (feedbacks.length) prompt += `\nPrevious attempts were wrong. The visitor said: ${feedbacks.join(' / ')}. Fix this.`;
    const out = await gemini(IMAGE_MODEL, [{ text: prompt }], { responseModalities: ['IMAGE'] });
    const img = imageOf(out);
    if (!img) throw new Error('No image came back');
    send(res, 200, img);
  } catch (e) {
    send(res, 500, { error: e.message });
  }
}
