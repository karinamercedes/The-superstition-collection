# The Superstition Collection (MVP)

React + Vite. The house is a looping 360° panorama; visitors can share a superstition with the AI host.

## Run locally
`npm install`, then `npm run dev`. Without the server functions the share journey runs in **demo mode** (placeholder answers, clearly labelled).

## Deploy on Vercel (live AI)
1. Import this folder into Vercel (framework preset: Vite).
2. In Project Settings → Environment Variables add `GEMINI_API_KEY`.
   Optional: `GEMINI_TEXT_MODEL` and `GEMINI_IMAGE_MODEL` if Google renames the models.
3. Set a spending limit on the key in Google AI Studio: the page is public, so anyone with the link can use it.

## Where things are
- `src/data.js`: items, story spots, seed stories, kitchen sections.
- `src/Share.jsx`: the share journey, step by step. `src/ai.js`: calls to the server, demo mode, PDF.
- `api/`: Vercel functions that call Gemini (understand, transcribe, image, icon). The key never reaches the browser.
- Shared stories live only in the browser session: a refresh clears them.
