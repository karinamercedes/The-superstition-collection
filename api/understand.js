import { gemini, textOf, send, readBody, TEXT_MODEL } from './_gemini.js';

// The host listens to the visitor's story (audio or text) and says what it understood.
const PROMPT = `You are the host of "The Superstition Collection", a house of everyday objects that carry superstitions.
A visitor is telling you a superstition in their own language. Listen to it directly, in that language.
Reply with JSON only, with these fields:
- "transcript": the visitor's exact words, in their language. Do not correct, translate or rewrite them. If they typed, copy their text.
- "language": the language they used, in English (for example "Italian", "Cantonese").
- "titleEn": a short title for the superstition in English, 2 to 6 words.
- "titleOriginal": the same title in the visitor's language.
- "translation": a plain English translation of the transcript.
- "object": the single main object the superstition is about, in English, in its state if the state matters (for example "a spilled salt shaker"). Only the protagonist: never the furniture or surface it rests on (for a hat left on a bed, the object is "a hat", not "a hat on a bed").
- "kind": "object", "furniture" or "part of the house" (for example a door, a window, a threshold).
- "room": one of "kitchen", "entrance", "bedroom", "bathroom": where this object would be in a home.
- "place": where the object sits in that room. Pick exactly one of: kitchen: "table", "counter", "hob", "cupboard", "shelf", "floor"; entrance: "console", "hook", "floor"; bedroom: "bed", "bedside table", "drawers", "wardrobe", "floor"; bathroom: "shelf", "sink", "floor". If the story names where it goes (on the bed, on the table), use that.
- "heightCm": the typical real-world height of the object in centimetres, as a number (for example a mug 10, a salt shaker 8, a hat 15, a stepladder 180, a door 210).
- "detail": the one detail an image must show for the superstition to make sense.
- "fits": true if the superstition is about something that can be in a home (an everyday object, a piece of furniture or a part of the house such as a door, a ceiling or a floor); false if it is about a person (a relative, a friend, anyone), an animal, a place outside the home, a vehicle, a time, a number or anything else a house cannot hold. The house never holds people.
- "subject": "person" if the superstition is about a person or what a person does without an object at its centre (for example an aunt who never dances), otherwise "thing".
- "culture": the culture or region the superstition comes from, as far as you can tell from the story and the language (for example "Cantonese, southern China").
- "explanation": two or three short sentences, in English, in your own voice as the host ("I"), about how you understood this object: what kind of thing it is, which room you put it in and why, which culture the belief comes from, and what the superstition says it does. At most 60 words. Plain, warm, no exclamation marks.
Use your own judgement. The visitor may call things by names you do not expect.`;

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  try {
    const { audio, mime, text, feedback, previous } = await readBody(req);
    const parts = [{ text: PROMPT }];
    if (audio) parts.push({ inline_data: { mime_type: mime || 'audio/webm', data: audio } });
    if (text) parts.push({ text: `The visitor's story:\n${text}` });
    if (feedback) {
      parts.push({ text: `Your previous understanding was:\n${JSON.stringify(previous)}\nThe visitor says this is wrong because:\n${feedback}\nUnderstand the story again, taking their correction into account. Keep the transcript as their own words.` });
    }
    const out = await gemini(TEXT_MODEL, parts, { responseMimeType: 'application/json' });
    send(res, 200, JSON.parse(textOf(out)));
  } catch (e) {
    send(res, 500, { error: e.message });
  }
}
