import { useEffect, useRef, useState } from 'react';
import { understand, transcribe, makeImage, makeIcon, downloadPdf, kindText } from './ai';
import Frame from './Frame';

const MAX_SECONDS = 60; // a story card holds about a minute of speech
const MAX_CHARS = 500;
const MAX_IMAGE_TRIES = 2;
const MAX_STORY_TRIES = 2; // the AI reads a story twice at most, then stops guessing
// How far along each step is, for the progress bar at the bottom of the panel
const STEP_NO = {
  tell: 1, transcribing: 1, check: 2, thinking: 3, review: 4, 'story-feedback': 4,
  drawing: 5, image: 6, 'image-feedback': 6, consent: 7, 'no-fit': 7, name: 7, recap: 8, end: 8, misunderstood: 8,
};
const TOTAL_STEPS = 8;

const Mic = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true">
    <rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
    <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

// Record or type: used for the story and for feedback
function Teller({ prompt, placeholder, onSubmit, submitLabel = 'Continue', recordLabel = 'Tap to record your story', maxChars = MAX_CHARS }) {
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState('');
  const [rec, setRec] = useState(null); // { recorder, chunks, started }
  const [audio, setAudio] = useState(null);
  const [secs, setSecs] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!rec) return;
    const id = setInterval(() => {
      const s = Math.floor((Date.now() - rec.started) / 1000);
      setSecs(s);
      if (s >= MAX_SECONDS) rec.recorder.stop();
    }, 250);
    return () => clearInterval(id);
  }, [rec]);

  const start = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const type = ['audio/webm', 'audio/mp4', 'audio/ogg'].find((t) => window.MediaRecorder?.isTypeSupported?.(t));
      const recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      const chunks = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        setAudio(new Blob(chunks, { type: recorder.mimeType || type || 'audio/webm' }));
        setRec(null);
      };
      recorder.start();
      setSecs(0);
      setRec({ recorder, started: Date.now() });
    } catch {
      setError("The microphone isn't available here. You can type instead.");
      setTyping(true);
    }
  };

  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;

  return (
    <div className="teller">
      {prompt && <p className="share-prompt">{prompt}</p>}
      {!typing && (
        <div className="rec">
          <button
            className={`rec-btn${rec ? ' on' : ''}`}
            onClick={() => (rec ? rec.recorder.stop() : start())}
            aria-label={rec ? 'Stop recording' : 'Start recording'}
          >
            {rec ? <span className="rec-stop" /> : <Mic />}
          </button>
          <p className="rec-label">
            {rec ? `Recording ${clock} of 1:00 · tap to stop` : audio ? `Recorded ${clock}` : `${recordLabel} (up to 1 minute)`}
          </p>
          {audio && !rec && (
            <div className="share-actions">
              <button className="share-btn" onClick={() => onSubmit({ audio })}>{submitLabel}</button>
              <button className="share-link" onClick={() => { setAudio(null); setSecs(0); }}>Record again</button>
            </div>
          )}
        </div>
      )}
      {typing && (
        <div className="type">
          <textarea value={text} onChange={(e) => setText(e.target.value.slice(0, maxChars))} placeholder={placeholder} rows={6} maxLength={maxChars} autoFocus />
          <p className="share-count">{text.length} / {maxChars}</p>
          <div className="share-actions">
            <button className="share-btn" disabled={!text.trim()} onClick={() => onSubmit({ text: text.trim() })}>{submitLabel}</button>
          </div>
        </div>
      )}
      {error && <p className="share-error">{error}</p>}
      {!rec && (
        <button className="share-link toggle" onClick={() => { setTyping((v) => !v); setError(''); }}>
          {typing ? 'or record it instead' : 'or type it instead'}
        </button>
      )}
    </div>
  );
}

function Thinking({ text }) {
  return (
    <div className="loading-box">
      <Frame seed={7} fill="var(--peach)" />
      <p>{text}</p>
    </div>
  );
}

export default function Share({ onClose, onAdd }) {
  const [step, setStep] = useState('intro');
  const history = useRef([]);
  const [error, setError] = useState('');
  const [story, setStory] = useState(null); // { audio?, text? }
  const [u, setU] = useState(null); // what the AI understood
  const [storyFeedback, setStoryFeedback] = useState([]);
  const [images, setImages] = useState([]); // [{url, data, mime}]
  const [imageFeedback, setImageFeedback] = useState([]);
  const [right, setRight] = useState(null);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState(null);
  const [icons, setIcons] = useState([]); // one per image try
  const [draft, setDraft] = useState(''); // the story as text, before the AI reads it
  const [spoken, setSpoken] = useState(false);
  const [checkFrom, setCheckFrom] = useState('tell');
  const [added, setAdded] = useState(null);

  const go = (next) => { history.current.push(step); setStep(next); setError(''); };
  const fail = (e, returnTo) => { setError(e.message); setStep(returnTo); };

  const runUnderstand = async (input, feedback) => {
    go('thinking');
    try {
      const res = await understand({ ...input, feedback, previous: u });
      setU(res);
      setStep('review');
    } catch (e) { fail(e, 'check'); }
  };

  // A recording is written out first, so the visitor can fix what was misheard.
  // After that the story goes to the AI and can't be changed.
  const submitStory = async (input, from) => {
    if (from === 'story-feedback' && u) setStoryFeedback((l) => [...l, u.titleEn]);
    setCheckFrom(from);
    if (input.text) { setSpoken(false); setDraft(input.text); go('check'); return; }
    setSpoken(true);
    go('transcribing');
    try {
      const said = await transcribe(input.audio);
      setDraft(said.slice(0, MAX_CHARS));
      setStep('check');
    } catch (e) { fail(e, from); }
  };

  const runImage = async (feedbacks) => {
    setStep('drawing');
    try {
      const img = await makeImage(u, feedbacks);
      // the illustration for the house is made from the photo, so both can be judged together
      let ic = null;
      if (u.fits !== false) { try { ic = await makeIcon(img, u.object); } catch { ic = null; } }
      setImages((list) => [...list, img]);
      setIcons((list) => [...list, ic]);
      setStep('image');
    } catch (e) { fail(e, 'image-feedback'); }
  };

  const finish = () => {
    const photo = images[images.length - 1];
    // a wrong image keeps its illustration too: it stands on the pantry shelf
    const ic = icons[icons.length - 1] || null;
    setIcon(ic);
    const record = {
      id: `shared-${Date.now()}`,
      title: u.titleEn,
      titleOriginal: u.titleOriginal,
      language: u.language,
      original: u.transcript,
      translation: u.translation,
      by: name.trim() || undefined,
      photoUrl: photo?.url,
      iconUrl: ic?.url,
      room: u.room,
      place: u.place,
      heightCm: Number(u.heightCm) || undefined,
      right,
      feedback: right ? undefined : imageFeedback.join(' '),
    };
    setAdded(onAdd(record));
    setStep('recap');
  };

  const pdf = () => downloadPdf({
    understanding: u, storyFeedback: step === 'misunderstood' ? storyFeedback.slice(0, -1) : storyFeedback, imageFeedback, misunderstood: step === 'misunderstood', right, consent: Boolean(added), name: name.trim(), fits: u?.fits !== false,
    images: images.map((i) => i.url), icon: icon?.url,
  });

  const photo = images[images.length - 1];
  const pictured = icons[icons.length - 1];
  const stepNo = STEP_NO[step];
  // Something a house can't hold (a person, a car…) can still be pictured, but not added
  const afterImage = u?.fits === false ? 'no-fit' : 'consent';

  return (
    <div className="card-wrap dim share-wrap" onClick={onClose}>
      <div className="share" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Share a superstition">
        <Frame seed={3} fill="var(--paper)" className="under" />
        <div className="share-bar">
          <span>Share a superstition</span>
          <button className="share-close" onClick={onClose} aria-label="Close">
            <svg width="16" height="16" viewBox="0 0 22 22" aria-hidden="true"><path d="M3 3L19 19M19 3L3 19" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>
          </button>
        </div>
        <Frame seed={3} className="over" />

        <div className="share-body">
        <div className="share-step" key={step}>
          {step === 'intro' && (
            <>
              <p className="share-intro">
                I'm an AI, and I'm the host of this house. I want to fill it with the everyday objects that hold
                meaning for people across the world. I value every culture, and everyone is welcome in my house.
                I'd like to know more about yours too.
              </p>
              <blockquote className="share-epigraph">
                “We all need sacred values in our lives. Our sacred values can reside in an object, a place, or even a person.”
                <cite>Bruce Hood, 2009</cite>
              </blockquote>
              <div className="share-actions">
                <button className="share-btn" onClick={() => go('tell')}>Start sharing</button>
              </div>
            </>
          )}

          {step === 'tell' && (
            <>
              <h2 className="share-heading">Tell me a superstition</h2>
              <p className="share-intro">
                Tell me a superstition from your culture, in your own language. I'll listen, picture the object and
                find it a place in the house. If I get it wrong, my mistake goes into the AI wrong collection, so
                others can see where I misunderstood.
              </p>
              <Teller placeholder="Write your superstition in any language…" onSubmit={(input) => submitStory(input, 'tell')} />
            </>
          )}

          {step === 'transcribing' && <Thinking text="Turning your recording into text…" />}

          {step === 'check' && (
            <>
              <h2 className="share-heading">Check your story</h2>
              <p className="share-intro">
                {spoken
                  ? "This is what I heard. If a word came out wrong, fix it here or record it again."
                  : 'This is your story as you wrote it. You can still change it here.'}
                {' '}Once you continue, I'll read it and tell you what I understood, and the story can't be changed after that.
              </p>
              <div className="type">
                <textarea value={draft} onChange={(e) => setDraft(e.target.value.slice(0, MAX_CHARS))} rows={7} maxLength={MAX_CHARS} aria-label="Your story" />
                <p className="share-count">{draft.length} / {MAX_CHARS}</p>
              </div>
              <div className="share-actions">
                <button className="share-btn" disabled={!draft.trim()} onClick={() => { const text = draft.trim(); setStory({ text }); runUnderstand({ text }); }}>Continue</button>
                <button className="share-btn outline" onClick={() => go(checkFrom)}>{spoken ? 'Record again' : 'Start again'}</button>
              </div>
            </>
          )}

          {step === 'thinking' && <Thinking text="Preparing your story card…" />}

          {step === 'review' && u && (
            <>
              <p className="share-kicker">{storyFeedback.length ? `Try ${storyFeedback.length + 1} of ${MAX_STORY_TRIES}: here's what I understood` : "Here's what I understood"}</p>
              <h2 className="share-heading">{u.titleEn}</h2>
              {u.titleOriginal && <p className="share-sub">{u.titleOriginal}</p>}
              <p className="share-meta">Language I heard: {u.language}</p>
              <blockquote className="share-quote">{u.transcript}</blockquote>
              <p className="share-question">Did I get your story right?</p>
              <div className="share-actions">
                <button className="share-btn" onClick={() => { go('drawing'); runImage([]); }}>Yes, that's right</button>
                <button
                  className="share-btn outline"
                  onClick={() => {
                    if (storyFeedback.length + 1 < MAX_STORY_TRIES) { go('story-feedback'); return; }
                    // last try: keep this misreading too, and stop here
                    setStoryFeedback((l) => [...l, u.titleEn]);
                    go('misunderstood');
                  }}
                >No, not quite</button>
              </div>
            </>
          )}

          {step === 'story-feedback' && (
            <>
              <h2 className="share-heading">Sorry, I misunderstood your story</h2>
              <p className="share-intro">
                Please tell it to me again from the beginning, as if I'd never heard it. I'll listen with fresh ears.
                This is my last try. What I got wrong the first time stays in the record of my mistakes.
              </p>
              <Teller
                placeholder="Write your superstition again, in any language…"
                recordLabel="Tap to tell your story again"
                onSubmit={(input) => submitStory(input, 'story-feedback')}
              />
            </>
          )}

          {step === 'drawing' && <Thinking text={u?.fits === false ? 'Creating your image…' : 'Creating your icon and image…'} />}

          {step === 'image' && photo && (
            <>
              <p className="share-kicker">{images.length > 1 ? `Try ${images.length} of ${MAX_IMAGE_TRIES}` : 'This is how I picture it'}</p>
              <h2 className="share-heading">{u.titleEn}</h2>
              <div className={`share-pair${pictured ? '' : ' single'}`}>
                {pictured && (
                  <figure>
                    <img className="share-icon" src={pictured.url} alt={`The AI's illustration of ${u.object}`} />
                    <figcaption>This illustration will appear in the house.</figcaption>
                  </figure>
                )}
                <figure>
                  <img className="share-photo" src={photo.url} alt={`The AI's image of ${u.object}`} />
                  <figcaption>This image will appear on your story card.</figcaption>
                </figure>
              </div>
              <p className="share-question">{pictured ? 'Do these images reflect your superstition?' : 'Does this image reflect your superstition?'}</p>
              <div className="share-actions">
                <button className="share-btn" onClick={() => { setRight(true); go(afterImage); }}>{pictured ? 'Yes, they do' : 'Yes, it does'}</button>
                <button className="share-btn outline" onClick={() => go('image-feedback')}>{pictured ? "No, they don't" : "No, it doesn't"}</button>
              </div>
            </>
          )}

          {step === 'image-feedback' && (
            <>
              <h2 className="share-heading">What did I get wrong?</h2>
              <Teller
                placeholder={pictured ? "Tell me what's missing or wrong in the images…" : "Tell me what's missing or wrong in the image…"}
                maxChars={300}
                recordLabel="Tap to tell me what's wrong"
                submitLabel={images.length < MAX_IMAGE_TRIES ? 'Try again' : 'Send'}
                onSubmit={async (fb) => {
                  let said = fb.text;
                  if (!said) {
                    setStep('drawing');
                    try { said = await transcribe(fb.audio); } catch (e) { fail(e, 'image-feedback'); return; }
                  }
                  const list = [...imageFeedback, said];
                  setImageFeedback(list);
                  if (images.length < MAX_IMAGE_TRIES) runImage(list);
                  else { setRight(false); go(afterImage); }
                }}
              />
              <button className="share-link" onClick={() => { setRight(false); go(afterImage); }}>Stop here and keep it as it is</button>
            </>
          )}

          {step === 'consent' && (
            <>
              <h2 className="share-heading">
                {right ? 'Add your story to the house?' : 'Add it to the AI wrong collection?'}
              </h2>
              <p className="share-intro">
                {right
                  ? 'Your story, its image and an illustration of your object will join the house, where other visitors can find it.'
                  : 'Your story and my wrong image will go on the pantry shelves with your feedback, so other visitors can see where I got it wrong.'}
                {' '}Nothing is stored after you close or refresh the page.
              </p>
              <div className="share-actions">
                <button className="share-btn" onClick={() => go('name')}>Yes, add it</button>
                <button className="share-btn outline" onClick={() => go('end')}>No, thanks</button>
              </div>
            </>
          )}

          {step === 'no-fit' && (
            <>
              <h2 className="share-heading">I'm sorry, I can't add your story to the house</h2>
              <p className="share-intro">
                Thank you for sharing your story with me. Unfortunately your superstition can't be represented in
                the house. My house only holds everyday objects, furniture and parts of the house.{' '}
                {u.subject === 'person'
                  ? "It never holds people: not a mother, an uncle or a grandma, only the objects that carry their stories."
                  : u.object ? `${u.object[0].toUpperCase()}${u.object.slice(1)} doesn't fit inside it, and it never holds people.` : "This doesn't fit inside it, and it never holds people."}
                {' '}I'm still glad I heard it, and you can keep it as a PDF.
              </p>
              <div className="share-actions">
                <button className="share-btn" onClick={pdf}>Download PDF</button>
                <button className="share-btn outline" onClick={() => onClose()}>Back to the house</button>
              </div>
            </>
          )}

          {step === 'misunderstood' && (
            <>
              <h2 className="share-heading">I'm sorry, I still didn't understand your story</h2>
              <p className="share-intro">
                Thank you for telling it to me twice. I'll stop here instead of guessing a third time, so I don't
                put words in your mouth. Nothing was added to the house, but you can keep your story and both of my
                misreadings as a PDF.
              </p>
              <div className="share-actions">
                <button className="share-btn" onClick={pdf}>Download PDF</button>
                <button className="share-btn outline" onClick={() => onClose()}>Back to the house</button>
              </div>
            </>
          )}

          {step === 'name' && (
            <>
              <h2 className="share-heading">Would you like your name on it?</h2>
              <p className="share-intro">It will show on the story card as "Shared by". You can skip this.</p>
              <input className="share-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your first name" maxLength={40} />
              <div className="share-actions">
                <button className="share-btn" disabled={!name.trim()} onClick={finish}>Continue</button>
                <button className="share-link" onClick={() => { setName(''); finish(); }}>Skip</button>
              </div>
            </>
          )}

          {step === 'recap' && (
            <>
              <p className="share-kicker">{name.trim() ? `Thank you, ${name.trim()}` : 'Thank you'}</p>
              <h2 className="share-heading">This is your story</h2>
              <div className="recap">
                <div className="recap-cell">{photo && <img className="recap-photo" src={photo.url} alt="" />}</div>
                <div className="recap-cell">
                  <h3 className="recap-title">{u.titleEn}</h3>
                  {u.titleOriginal && u.titleOriginal !== u.titleEn && <p className="recap-original">{u.titleOriginal}</p>}
                  <p className="share-meta">{u.language}</p>
                  <p className="recap-story">{u.transcript}</p>
                </div>
                <div className="recap-cell recap-icon-cell recap-mid">
                  {icon ? <img className="recap-icon" src={icon.url} alt="" /> : <p className="recap-ai">No illustration this time.</p>}
                </div>
                <div className="recap-cell recap-mid">
                  <p className="recap-label">What I understood</p>
                  <p className="recap-ai">
                    {u.explanation || `${u.object}: ${kindText(u.kind)} that belongs in the ${u.room}.`}
                    {right ? ' You can find it there now.' : ' I got it wrong, so it is now on the pantry shelves.'}
                  </p>
                </div>
              </div>
              <div className="share-actions">
                <button className="share-btn" onClick={() => onClose(added)}>See it in the house</button>
                <button className="share-btn outline" onClick={pdf}>Download PDF</button>
              </div>
            </>
          )}

          {step === 'end' && (
            <>
              <h2 className="share-heading">Thank you for sharing</h2>
              <p className="share-intro">Nothing was added to the collection.</p>
              <div className="share-actions">
                <button className="share-btn" onClick={() => onClose()}>Back to the house</button>
                <button className="share-btn outline" onClick={pdf}>Download PDF</button>
              </div>
            </>
          )}
        </div>

        {error && <p className="share-error">{error}</p>}
        {stepNo && (
          <div className="share-progress" role="progressbar" aria-label="How far you are in sharing your story" aria-valuemin={0} aria-valuemax={TOTAL_STEPS} aria-valuenow={stepNo}>
            <span style={{ width: `${(stepNo / TOTAL_STEPS) * 100}%` }} />
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
