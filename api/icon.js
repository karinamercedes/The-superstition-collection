import { gemini, imageOf, send, readBody, IMAGE_MODEL } from './_gemini.js';

// Turn the approved photo into an illustration in Michi's style for the house.
const STYLE = `Redraw the main object from the last image as an illustration in the exact drawing style of the first two images: hand-drawn black ink line art, slightly wobbly confident lines, light diagonal hatching for shadows, flat muted colour fills, no gradients, no realistic shading. Straight-on front view, no perspective. Draw ONLY the main object named below, alone. Do not draw the furniture or surface it rests on (no bed, table, shelf, pillow or floor) and no other objects. Single isolated object, centred, fully visible, on a solid flat bright green (#00FF00) background. No floor, no shadow, no text.`;

async function asPart(url) {
  const r = await fetch(url);
  const buf = Buffer.from(await r.arrayBuffer());
  return { inline_data: { mime_type: 'image/png', data: buf.toString('base64') } };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  try {
    const { photo, mime, object } = await readBody(req);
    const origin = `https://${req.headers.host}`;
    const refs = await Promise.all(['obj_pear.png', 'kitchen_teapot.png'].map((f) => asPart(`${origin}/items/${f}`)));
    const parts = [...refs, { inline_data: { mime_type: mime || 'image/png', data: photo } }, { text: `${STYLE}\nThe object is: ${object}.` }];
    const out = await gemini(IMAGE_MODEL, parts, { responseModalities: ['IMAGE'] });
    const img = imageOf(out);
    if (!img) throw new Error('No image came back');
    send(res, 200, img);
  } catch (e) {
    send(res, 500, { error: e.message });
  }
}
