// Talks to the server functions in /api. When they are not there (the preview
// link, or no API key yet), the journey runs in demo mode with placeholder answers.

let mode = null; // 'live' | 'demo'

export async function aiMode() {
  if (mode) return mode;
  try {
    const r = await fetch('api/health');
    const j = await r.json();
    mode = j.ai ? 'live' : 'demo';
  } catch {
    mode = 'demo';
  }
  return mode;
}

async function post(path, body) {
  const r = await fetch(`api/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || 'Something went wrong');
  return j;
}

export const blobToBase64 = (blob) => new Promise((resolve, reject) => {
  const fr = new FileReader();
  fr.onload = () => resolve(String(fr.result).split(',')[1]);
  fr.onerror = reject;
  fr.readAsDataURL(blob);
});

// Understand a story (audio or text), optionally with feedback on a previous try
export async function understand({ audio, text, feedback, previous }) {
  if ((await aiMode()) === 'demo') {
    await wait(1200);
    return {
      transcript: text || previous?.transcript || '(Your recording would be written out here.)',
      language: previous?.language || 'Not detected (demo)',
      titleEn: 'Your superstition',
      titleOriginal: '',
      translation: text || '',
      object: 'an everyday object',
      kind: 'object',
      room: 'kitchen',
      detail: '',
      culture: '',
      explanation: '',
      fits: true,
      place: 'table',
      subject: 'thing',
      demo: true,
    };
  }
  const body = { text, feedback, previous };
  if (audio) Object.assign(body, { audio: await blobToBase64(audio), mime: audio.type });
  return post('understand', body);
}

export async function transcribe(audio) {
  if ((await aiMode()) === 'demo') { await wait(600); return '(spoken feedback, written out when the AI is connected)'; }
  const { text } = await post('transcribe', { audio: await blobToBase64(audio), mime: audio.type });
  return text;
}

export async function makeImage(understanding, feedbacks) {
  if ((await aiMode()) === 'demo') {
    await wait(1500);
    return { url: placeholder('Demo: the AI image would appear here', '#efe9e1'), demo: true };
  }
  const { data, mime } = await post('image', { understanding, feedbacks });
  return { url: `data:${mime};base64,${data}`, data, mime };
}

export async function makeIcon(photo, object) {
  if ((await aiMode()) === 'demo') {
    await wait(1200);
    return { url: placeholder('Demo icon', null, true), demo: true };
  }
  const { data, mime } = await post('icon', { photo: photo.data, mime: photo.mime, object });
  return { url: await keyOutGreen(`data:${mime};base64,${data}`) };
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// A plain card used only in demo mode, labelled as such
function placeholder(label, bg, round = false) {
  const c = document.createElement('canvas');
  c.width = 480; c.height = 360;
  const g = c.getContext('2d');
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, 480, 360); }
  g.strokeStyle = '#2b2b2b'; g.lineWidth = 3;
  if (round) { g.beginPath(); g.arc(240, 180, 120, 0, Math.PI * 2); g.fillStyle = '#ecc29f'; g.fill(); g.stroke(); }
  else g.strokeRect(20, 20, 440, 320);
  g.fillStyle = '#2b2b2b'; g.font = '22px sans-serif'; g.textAlign = 'center';
  g.fillText(label, 240, 186);
  return c.toDataURL('image/png');
}

// The icon comes back on bright green; turn the green transparent
function keyOutGreen(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      const g = c.getContext('2d');
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height);
      const px = d.data;
      for (let i = 0; i < px.length; i += 4) {
        const r = px[i], gr = px[i + 1], b = px[i + 2];
        const greenness = gr - Math.max(r, b);
        if (greenness > 60) px[i + 3] = 0;
        else if (greenness > 20) { px[i + 3] = Math.round(255 * (1 - (greenness - 20) / 40)); px[i + 1] = Math.max(r, b); }
      }
      g.putImageData(d, 0, 0);
      resolve(c.toDataURL('image/png'));
    };
    img.src = src;
  });
}

// One PDF page laid out like a story card: the AI's image and the story on top,
// the illustration and what the AI understood below. Drawn from HTML so any
// script (Cantonese, Arabic…) and the page fonts come out right.
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const kindText = (kind) => (kind === 'furniture' ? 'a piece of furniture' : kind === 'part of the house' ? 'a part of the house' : 'an everyday object');

export async function downloadPdf(record) {
  const [{ jsPDF }, { default: html2canvas }] = await Promise.all([import('jspdf'), import('html2canvas')]);
  const u = record.understanding || {};
  const images = record.images || [];
  const photo = images[images.length - 1];
  const list = (items) => items.map((t, i) => `<li><span>Try ${i + 1}:</span> ${esc(t)}</li>`).join('');
  const page = document.createElement('div');
  page.className = `pdf-page ${record.right ? 'pdf-right' : 'pdf-wrong'}`;
  page.innerHTML = `
    <div class="pdf-card">
      <div class="pdf-row">
        <div class="pdf-cell pdf-img">${photo ? `<img src="${photo}" alt="" />` : ''}</div>
        <div class="pdf-cell">
          <p class="pdf-kicker">The Superstition Collection</p>
          <h1>${esc(u.titleOriginal || u.titleEn)}</h1>
          <p class="pdf-meta">${esc(u.language)}</p>
          <p class="pdf-story">${esc(u.transcript)}</p>
          ${u.translation && u.translation !== u.transcript ? `<p class="pdf-label">Translation into English</p><p class="pdf-small">${esc(u.translation)}</p>` : ''}
          ${record.name ? `<p class="pdf-by">Shared by ${esc(record.name)}</p>` : ''}
        </div>
      </div>
      <div class="pdf-row">
        <div class="pdf-cell pdf-icon">
          ${record.icon ? `<img src="${record.icon}" alt="" />` : record.fits === false || record.misunderstood ? '' : '<p class="pdf-small">No illustration: this object went to the AI wrong collection.</p>'}
          ${images.length > 1 ? `<div class="pdf-tries">${images.map((src) => `<img src="${src}" alt="" />`).join('')}</div><p class="pdf-small">Every image the AI made</p>` : ''}
        </div>
        <div class="pdf-cell">
          <p class="pdf-label">${record.misunderstood ? 'What the AI understood on its last try' : 'What the AI understood'}</p>
          <p class="pdf-small">${esc(u.explanation || `${u.object}, ${kindText(u.kind)} that belongs in the ${u.room}.`)}</p>
          ${u.detail ? `<p class="pdf-small">The detail that matters: ${esc(u.detail)}</p>` : ''}
          ${record.storyFeedback?.length ? `<p class="pdf-label">What the AI misunderstood before</p><ul>${list(record.storyFeedback)}</ul>` : ''}
          ${record.imageFeedback?.length ? `<p class="pdf-label">What was wrong in the images</p><ul>${list(record.imageFeedback)}</ul>` : ''}
          <p class="pdf-label">Result</p>
          <p class="pdf-small">${record.misunderstood
            ? 'The AI misunderstood the story twice, so it stopped there. No image was made and nothing was added to the collection.'
            : record.fits === false
            ? "This superstition can't be represented in the house, so it was not added to the collection."
            : `${record.right ? 'The AI got it right: the object joined the house.' : 'The AI got it wrong.'} ${record.consent ? 'Added to the collection with consent.' : 'Not added to the collection.'}`}</p>
          <p class="pdf-by">${esc(new Date().toLocaleString())}</p>
        </div>
      </div>
    </div>`;
  document.body.appendChild(page);
  await Promise.all([...page.querySelectorAll('img')].map((img) => (img.complete ? null : new Promise((r) => { img.onload = r; img.onerror = r; }))));
  // The PDF renderer ignores object-fit, so crop photos to their box by hand
  const cover = async (img) => {
    const box = img.parentElement.classList.contains('pdf-img') ? img.parentElement : img;
    const { width: w, height: h } = box.getBoundingClientRect();
    if (!w || !h || !img.naturalWidth) return;
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const sw = w / scale, sh = h / scale;
    const c = document.createElement('canvas');
    c.width = Math.round(w * 2); c.height = Math.round(h * 2);
    c.getContext('2d').drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, c.width, c.height);
    try {
      img.src = c.toDataURL('image/jpeg', 0.92);
      img.style.width = `${w}px`; img.style.height = `${h}px`;
      await new Promise((r) => { if (img.complete) r(); else { img.onload = r; img.onerror = r; } });
    } catch { /* leave it as it was */ }
  };
  await Promise.all([...page.querySelectorAll('.pdf-img img, .pdf-tries img')].map(cover));
  try {
    const canvas = await html2canvas(page, { scale: 2, backgroundColor: '#ffffff' });
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    doc.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, 297);
    doc.save('superstition-story.pdf');
  } finally {
    page.remove();
  }
}
