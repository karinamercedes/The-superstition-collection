import { useEffect, useRef, useState } from 'react';
import { understand, transcribe, makeImage, makeIcon, downloadPdf, kindText } from './ai';

const MAX_SECONDS = 60; // a story card holds about a minute of speech
const MAX_CHARS = 500;
const MAX_IMAGE_TRIES = 2;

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
    <div className="thinking">
      <span className="dot" /><span className="dot" /><span className="dot" />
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
  const [added, setAdded] = useState(null);

  const go = (next) => { history.current.push(step); setStep(next); setError(''); };
  const fail = (e, returnTo) => { setError(e.message); setStep(returnTo); };

  const runUnderstand = async (input, feedback) => {
    go('thinking');
    try {
      const res = await understand({ ...input, feedback, previous: u });
      setU(res);
      setStep('review');
    } catch (e) { fail(e, feedback ? 'story-feedback' : 'tell'); }
  };

  const runImage = async (feedbacks) => {
    setStep('drawing');
    try {
      const img = await makeImage(u, feedbacks);
      setImages((list) => [...list, img]);
      setStep('image');
    } catch (e) { fail(e, 'image-feedback'); }
  };

  const finish = async () => {
    go('icon');
    const photo = images[images.length - 1];
    let ic = null;
    if (right) {
      try { ic = await makeIcon(photo, u.object); } catch { ic = null; }
    }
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
      right,
      feedback: right ? undefined : imageFeedback.join(' '),
    };
    setAdded(onAdd(record));
    setStep('recap');
  };

  const pdf = () => downloadPdf({
    understanding: u, storyFeedback, imageFeedback, right, consent: Boolean(added), name: name.trim(), fits: u?.fits !== false,
    images: images.map((i) => i.url), icon: icon?.url,
  });

  const photo = images[images.length - 1];
  // Something a house can't hold (a person, a car…) can still be pictured, but not added
  const afterImage = u?.fits === false ? 'no-fit' : 'consent';

  return (
    <div className="card-wrap dim share-wrap" onClick={onClose}>
      <div className="share" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Share a superstition">
        <button className="card-close" onClick={onClose} aria-label="Close">
          <svg width="16" height="16" viewBox="0 0 22 22" aria-hidden="true"><path d="M3 3L19 19M19 3L3 19" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>
        </button>

        <div className="share-step" key={step}>
          {step === 'intro' && (
            <>
              <h2 className="share-title">Share a superstiti<span className="oo">o</span>n</h2>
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
              <Teller placeholder="Write your superstition in any language…" onSubmit={(input) => { setStory(input); runUnderstand(input); }} />
            </>
          )}

          {step === 'thinking' && <Thinking text="Listening to your story…" />}

          {step === 'review' && u && (
            <>
              <p className="share-kicker">Here's what I understood</p>
              <h2 className="share-heading">{u.titleEn}</h2>
              {u.titleOriginal && <p className="share-sub">{u.titleOriginal}</p>}
              <p className="share-meta">Language I heard: {u.language}</p>
              <blockquote className="share-quote">{u.transcript}</blockquote>
              <p className="share-question">Did I get your story right?</p>
              <div className="share-actions">
                <button className="share-btn" onClick={() => { go('drawing'); runImage([]); }}>Yes, that's right</button>
                <button className="share-btn outline" onClick={() => go('story-feedback')}>No, not quite</button>
              </div>
            </>
          )}

          {step === 'story-feedback' && (
            <>
              <h2 className="share-heading">Sorry, I misunderstood your story</h2>
              <p className="share-intro">
                Please tell it to me again from the beginning, as if I'd never heard it. I'll listen with fresh ears.
                What I got wrong the first time stays in the record of my mistakes.
              </p>
              <Teller
                placeholder="Write your superstition again, in any language…"
                recordLabel="Tap to tell your story again"
                onSubmit={(input) => {
                  setStoryFeedback((l) => [...l, u.titleEn]);
                  setStory(input);
                  history.current.pop();
                  runUnderstand(input);
                }}
              />
            </>
          )}

          {step === 'drawing' && <Thinking text="Imagining your object…" />}

          {step === 'image' && photo && (
            <>
              <p className="share-kicker">{images.length > 1 ? `Try ${images.length} of ${MAX_IMAGE_TRIES}` : 'This is how I picture it'}</p>
              <h2 className="share-heading">{u.titleEn}</h2>
              <img className="share-photo" src={photo.url} alt={`The AI's image of ${u.object}`} />
              <p className="share-question">Does this image reflect your superstition?</p>
              <div className="share-actions">
                <button className="share-btn" onClick={() => { setRight(true); go(afterImage); }}>Yes, it does</button>
                <button className="share-btn outline" onClick={() => go('image-feedback')}>No, it doesn't</button>
              </div>
            </>
          )}

          {step === 'image-feedback' && (
            <>
              <h2 className="share-heading">What did I get wrong?</h2>
              <Teller
                placeholder="Tell me what's missing or wrong in the image…"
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

          {step === 'icon' && <Thinking text={right ? 'Drawing your object for the house…' : 'Putting it on the pantry shelf…'} />}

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
                  {icon ? <img className="recap-icon" src={icon.url} alt="" /> : <p className="recap-ai">No illustration: this one goes to the AI wrong collection.</p>}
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
      </div>
    </div>
  );
}
