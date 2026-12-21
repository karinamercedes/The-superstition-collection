import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import House from './House';
import Share from './Share';
import Frame from './Frame';
import { ITEMS, SPOTS, STORIES, PANTRY_MS, ROOMS, WORLD_W, WORLD_H, CYCLE_MS, KITCHEN, SIZES, SPOT_MAX, PANTRY_SPOTS, PLACES, sectionOf, visitorHeight } from './data';
import './App.css';

const mod = (n, m) => ((n % m) + m) % m;
// Every picture the house needs, loaded before the house is shown
const ALL_IMAGES = [
  ...new Set([
    'logo.svg',
    'about-this-project.svg',
    ...ITEMS.map((i) => `items/${i.src}.webp`),
    ...STORIES.filter((s) => s.illustration).map((s) => `items/${s.illustration}.webp`),
    ...STORIES.filter((s) => s.photo).map((s) => `photos/${s.photo}`),
  ]),
];
const preload = (src) => new Promise((resolve) => {
  const img = new Image();
  img.onload = img.onerror = resolve;
  img.src = src;
});

const NAV_ROOMS = ['pantry', 'kitchen', 'entrance', 'bedroom', 'bathroom'].map((id) => ROOMS.find((r) => r.id === id));

function useTick(ms) {
  const [t, setT] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setT((v) => v + 1), ms);
    return () => clearInterval(id);
  }, [ms]);
  return t;
}

const entryOf = (sec, pos) => (pos < 0 ? null : sec.cycle[pos % sec.cycle.length].split(':'));
const MOVING = new Set(KITCHEN.sections.flatMap((sec) => sec.cycle.map((c) => c.split(':')[0])));
const byId = Object.fromEntries(STORIES.map((s) => [s.id, s]));
const START = KITCHEN.sections.map((sec) => sec.start);
// left to right across the room: sink, hob, cupboard and shelves, table
const TURN_ORDER = ['sink', 'hob', 'shelves', 'table'].map((id) => KITCHEN.sections.findIndex((s) => s.id === id));

// What is on view in the kitchen for a given position in each section's cycle
// A section given to a visitor's object shows only that object
function kitchenPlaced(positions, taken = new Set()) {
  const placed = {};
  KITCHEN.sections.forEach((sec, i) => {
    if (taken.has(sec.id)) return;
    const entry = entryOf(sec, positions[i]);
    if (entry) placed[entry[1]] = entry[0];
  });
  return placed;
}

// Which stories sit in each spot right now
// Where a story's pictures live: seed files, or images made during the session
const iconSrc = (s) => s.iconUrl || `items/${s.illustration}.webp`;
const photoSrc = (s) => s.photoUrl || (s.photo ? `photos/${s.photo}` : null);

const isPantry = (s) => s.spot?.startsWith('pantry-');

const SPOT_BY_ID = Object.fromEntries(SPOTS.map((s) => [s.id, s]));

// A visitor's object takes over its section: the newest one in a section wins,
// and every other object in that section steps aside.
function sectionOwners(stories) {
  const owners = {};
  stories.filter((s) => s.place).forEach((s) => { owners[`${s.room}:${s.section}`] = s.id; });
  return owners;
}

function placeStories(placed, stories, pantryView = {}) {
  const bySpot = {};
  const add = (spotId, story) => { (bySpot[spotId] ||= []).push(story); };
  const owners = sectionOwners(stories);
  const free = (s) => {
    const spot = s.place ? s : SPOT_BY_ID[s.spot];
    if (!spot) return true;
    const owner = owners[`${spot.room}:${sectionOf(spot.room, spot.x)}`];
    return !owner || owner === s.id;
  };
  stories.filter((s) => !MOVING.has(s.id) && !isPantry(s) && free(s)).forEach((s) => add(s.spot, s));
  // the pantry: each shelf spot shows one picture from the archive at a time
  const pantryById = Object.fromEntries(stories.filter(isPantry).map((s) => [s.id, s]));
  Object.entries(pantryView).forEach(([spot, id]) => { if (pantryById[id]) add(spot, pantryById[id]); });
  Object.entries(placed).forEach(([spot, id]) => { if (id) add(spot, byId[id]); });
  return bySpot;
}

// Objects fade in only when they arrive after the house has settled, not on first load
let houseSettled = false;
function SpotButton({ className, ...rest }) {
  const [fresh] = useState(() => houseSettled);
  return <button className={`${className}${fresh ? ' arrive' : ''}`} {...rest} />;
}

function Spots({ placed, stories, pantryView, tick, open, onOpen, highlight, pantryOpen }) {
  const bySpot = placeStories(placed, stories, pantryView);
  const slow = Math.floor(tick / 2);
  const visitorSpots = stories.filter((s) => s.place).map((s) => ({ id: s.spot, room: s.room, x: s.x, y: s.y, h: visitorHeight(s.heightCm, s.y), archive: 'house' }));
  return [...SPOTS, ...visitorSpots].map((spot) => {
    const here = bySpot[spot.id];
    if (!here || !here.length) return null;
    // an open story keeps its spot still
    const story = open && open.spot === spot.id ? open.story : here[slow % here.length];
    const h = SIZES[story.id] ? Math.min(SIZES[story.id], SPOT_MAX[spot.id] ?? Infinity) : spot.h;
    const style = { left: spot.x, top: spot.y - h, height: h };
    const label = `${story.title}${here.length > 1 ? ` (${here.length} stories)` : ''}`;
    // behind closed doors, the pantry can be seen through the glass but not picked
    const shut = spot.archive === 'pantry' && !pantryOpen;
    const pantryProps = spot.archive === 'pantry' ? { disabled: shut, tabIndex: shut ? -1 : 0 } : {};
    // the pantry shows the AI's illustration of its wrong image; the photo is revealed in the card
    if (!story.illustration && !story.iconUrl) {
      return (
        <SpotButton key={spot.id + story.id} className={`spot pantry-photo${story.id === highlight ? ' just-added' : ''}`} style={style} {...pantryProps}
          onClick={(e) => onOpen(story, e, spot.id)} aria-label={label}>
          <img src={photoSrc(story)} alt="" draggable="false" />
        </SpotButton>
      );
    }
    return (
      <SpotButton key={spot.id + story.id} className={`spot${story.id === highlight ? ' just-added' : ''}`} style={style} {...pantryProps}
        onClick={(e) => onOpen(story, e, spot.id)} aria-label={label}>
        <img src={iconSrc(story)} alt="" draggable="false" />
      </SpotButton>
    );
  });
}

function StoryCard({ story, pos, lit, onClose }) {
  const [showTranslation, setShowTranslation] = useState(false);
  useEffect(() => setShowTranslation(false), [story]);
  const isPantry = Boolean(story.feedback) || story.right === false;
  const img = photoSrc(story) || iconSrc(story);
  const asPhoto = !story.illustration && !story.iconUrl;
  return (
    <div className={`card-wrap centred${isPantry ? ' pantry-wrap' : ''}`} onClick={onClose}>
      {lit && (
        <img className={`lit${asPhoto ? ' lit-photo' : ''}`} src={asPhoto ? img : iconSrc(story)} alt="" style={lit} />
      )}
      <div className={`card${isPantry ? ' card-pantry' : ''}`} style={pos} onClick={(e) => e.stopPropagation()}>
        <button className="card-close" onClick={onClose} aria-label="Close"><svg width="16" height="16" viewBox="0 0 22 22" aria-hidden="true"><path d="M3 3L19 19M19 3L3 19" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg></button>
        <div className={`card-img${photoSrc(story) ? '' : ' illus'}`}><img src={img} alt="" /></div>
        <div className="card-body">
          <h2>{story.title}</h2>
          {story.language && story.source !== 'web' && <p className="card-meta">{story.titleOriginal ? `${story.titleOriginal} · ` : ''}{story.language}</p>}
          {story.askedIn && <p className="card-meta">Asked in {story.askedIn}</p>}
          {story.pending && !isPantry && <p className="card-text">This object's story is still to be added.</p>}
          {story.pending && isPantry && (
            <p className="card-text">This is a placeholder for the MVP. When a visitor agrees to share it, the object the AI got wrong shows here, with their story and their feedback on what the AI missed.</p>
          )}
          {isPantry && !story.pending && (
            <>
              {story.feedback && <p className="card-label">What the AI got wrong</p>}
              {story.feedback && <p className="card-text">{story.feedback}</p>}
              {!story.original && story.by && <p className="card-by">Shared by {story.by}</p>}
              <p className="card-note">Kept in the pantry with the visitor's consent.</p>
            </>
          )}
          {story.original && (
            <>
              <p lang="" className="card-text">{showTranslation ? story.translation : story.original}</p>
              {showTranslation && <p className="card-note">Translation into English</p>}
              <div className="card-actions">
                {!/^english\b/i.test(story.language || '') && story.translation && (
                  <button className="btn-small" onClick={() => setShowTranslation((v) => !v)}>
                    {showTranslation ? `Read in ${story.language}` : 'Read in English'}
                  </button>
                )}
                {story.by && <span className="card-by">Shared by {story.by}</span>}
                {story.source === 'web' && <span className="card-by">Found on the web{story.from ? ` · ${story.from}` : ''}</span>}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Modal({ title, children, onClose }) {
  return (
    <div className="card-wrap dim" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="card-close" onClick={onClose} aria-label="Close"><svg width="16" height="16" viewBox="0 0 22 22" aria-hidden="true"><path d="M3 3L19 19M19 3L3 19" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg></button>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

export default function App() {
  const viewRef = useRef(null);
  const [size, setSize] = useState(null);
  const [offset, setOffset] = useState(0);
  const target = useRef(null);
  const current = useRef(0);
  const [open, setOpen] = useState(null);
  const [shared, setShared] = useState([]); // stories added during this session
  const [highlight, setHighlight] = useState(null);
  const [pantryOpen, setPantryOpen] = useState(false); // the cupboard's glass doors
  const stories = useMemo(() => [...STORIES, ...shared], [shared]);
  const addShared = (r) => {
    let spot;
    const room = r.right && PLACES[r.room] ? r.room : 'kitchen';
    if (r.right) {
      // on the surface the AI picked, falling back to the room's first one
      const at = PLACES[room][r.place] || Object.values(PLACES[room])[0];
      const story = { ...r, room, place: r.place in PLACES[room] ? r.place : Object.keys(PLACES[room])[0], spot: `visitor-${r.id}`, x: at[0], y: at[1], section: sectionOf(room, at[0]) };
      setShared((list) => [...list, story]);
      return { id: story.id, room };
    }
    // a wrong image goes to the first free pantry spot
    const used = new Set(stories.map((s) => s.spot));
    spot = PANTRY_SPOTS.find((p) => !used.has(p)) || PANTRY_SPOTS[0];
    const story = { ...r, place: undefined, spot };
    setShared((list) => [...list, story]);
    return { id: story.id, room: 'pantry' };
  };
  const [modal, setModal] = useState(null);
  const tick = useTick(CYCLE_MS);
  const [ready, setReady] = useState(false);
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    let done = false;
    const show = () => { if (!done) { done = true; setReady(true); setTimeout(() => { houseSettled = true; setSettled(true); }, 1200); } };
    Promise.all(ALL_IMAGES.map(preload)).then(show);
    const t = setTimeout(show, 6000); // never wait longer than this
    return () => clearTimeout(t);
  }, []);
  const [positions, setPositions] = useState(START);
  const turn = useRef(0);
  const openRef = useRef(null);
  const taken = useMemo(() => new Set(shared.filter((s) => s.place && s.room === 'kitchen').map((s) => s.section)), [shared]);
  const takenRef = useRef(taken);
  takenRef.current = taken;
  useEffect(() => { openRef.current = open; }, [open]);
  useEffect(() => {
    if (tick === 0) return;
    // the next section in turn changes, unless its object is open in a card
    let i = TURN_ORDER[turn.current % TURN_ORDER.length];
    turn.current += 1;
    // a section holding a visitor's object no longer changes: skip its turn
    for (let k = 0; k < TURN_ORDER.length && takenRef.current.has(KITCHEN.sections[i].id); k += 1) {
      i = TURN_ORDER[turn.current % TURN_ORDER.length];
      turn.current += 1;
    }
    const lockedSpot = openRef.current?.spot;
    const sec = KITCHEN.sections[i];
    if (takenRef.current.has(sec.id)) return;
    const cur = entryOf(sec, positions[i]);
    if (cur && cur[1] === lockedSpot) return;
    setPositions((p) => p.map((v, j) => (j === i ? v + 1 : v)));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  // The pantry archive: every wrong image starts on its own shelf spot. Then, one spot
  // at a time, a spot changes to another picture from the archive: never the one it
  // already shows, and if possible one that isn't on view elsewhere.
  const [pantryView, setPantryView] = useState({});
  const pantryTurn = useRef(null); // the spot that changed last
  useEffect(() => {
    setPantryView((view) => {
      const shown = new Set(Object.values(view));
      const next = { ...view };
      // every object starts on its own spot; a newly added one takes its spot straight away
      stories.filter(isPantry).forEach((s) => { if (!shown.has(s.id) && !next[s.spot]) next[s.spot] = s.id; });
      const newest = stories.filter((s) => isPantry(s) && !STORIES.includes(s)).pop();
      if (newest && !shown.has(newest.id)) next[newest.spot] = newest.id;
      return next;
    });
  }, [stories]);
  // Like the kitchen: one shelf spot changes at a time, at the house's pace. The object
  // that has waited longest off the shelves comes in, away from the spot that changed last,
  // and the one it replaces waits its turn. Never two look-alikes on view at once.
  const pantryTick = useTick(PANTRY_MS);
  const pantryQueue = useRef([]);
  useEffect(() => {
    if (pantryTick === 0) return;
    setPantryView((view) => {
      const byId = Object.fromEntries(stories.filter(isPantry).map((s) => [s.id, s]));
      const look = (id) => byId[id]?.iconUrl || byId[id]?.illustration || id;
      const onView = new Set(Object.values(view));
      // waiting objects, longest first
      const queue = [...pantryQueue.current.filter((id) => byId[id] && !onView.has(id)),
        ...Object.keys(byId).filter((id) => !onView.has(id) && !pantryQueue.current.includes(id))];
      if (!queue.length) return view;
      // prefer one that looks different from everything on view, so the change can be seen
      const shownLooks = new Set(Object.values(view).map(look));
      const next = queue.find((id) => !shownLooks.has(look(id))) || queue[0];
      const where = ([c, r]) => [Number(c), Number(r)];
      const pos = (sp) => where(sp.replace('pantry-s', '').split('-'));
      const last = pantryTurn.current ? pos(pantryTurn.current) : null;
      const far = (sp) => !last || Math.max(Math.abs(pos(sp)[0] - last[0]), Math.abs(pos(sp)[1] - last[1])) > 1;
      // a look-alike (like the other salt try) swaps in its twin's spot
      const twin = Object.keys(view).find((sp) => look(view[sp]) === look(next));
      let spot = twin;
      if (!spot) {
        const free = Object.keys(view).filter((sp) => sp !== openRef.current?.spot);
        const away = free.filter(far);
        const choice = away.length ? away : free;
        spot = choice[Math.floor(Math.random() * choice.length)];
      }
      if (!spot || spot === openRef.current?.spot) return view;
      pantryQueue.current = [...queue.filter((id) => id !== next), view[spot]];
      pantryTurn.current = spot;
      return { ...view, [spot]: next };
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pantryTick]);

  const scale = size ? size.h / WORLD_H : 1;
  const viewW = size ? size.w / scale : 1000;

  // Measure the viewport
  useEffect(() => {
    const el = viewRef.current;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Start centred on the kitchen
  useEffect(() => {
    if (target.current === null && size) {
      const start = 500 - viewW / 2;
      target.current = start; current.current = start; setOffset(start);
    }
  }, [size, viewW]);

  // Smooth movement towards the target
  useEffect(() => {
    let raf;
    const loop = () => {
      const t = target.current ?? 0;
      const d = t - current.current;
      if (Math.abs(d) > 0.2) {
        current.current += d * 0.14;
        setOffset(current.current);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const [, setMoved] = useState(false);
  const nudge = useCallback((dx) => { target.current = (target.current ?? 0) + dx; setMoved(true); }, []);

  // Wheel → sideways
  useEffect(() => {
    const el = viewRef.current;
    const onWheel = (e) => {
      e.preventDefault();
      nudge((Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) / scale);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [nudge, scale]);

  // Drag
  const drag = useRef(null);
  const onPointerDown = (e) => { drag.current = { x: e.clientX, moved: 0 }; };
  const onPointerMove = (e) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    drag.current.x = e.clientX; drag.current.moved += Math.abs(dx);
    target.current -= dx / scale; current.current -= dx / scale; setOffset(current.current);
    if (drag.current.moved > 20) setMoved(true);
  };
  const onPointerUp = () => { setTimeout(() => { drag.current = null; }, 0); };

  // Keys
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') nudge(250);
      if (e.key === 'ArrowLeft') nudge(-250);
      if (e.key === 'Escape') { setOpen(null); setModal(null); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nudge]);

  const openStory = (story, e, spot) => {
    if (drag.current && drag.current.moved > 6) return;
    const r = e.currentTarget.getBoundingClientRect();
    const width = Math.min(540, window.innerWidth - 32);
    const mid = r.left + r.width / 2;
    let left = mid < window.innerWidth / 2 ? r.right + 28 : r.left - 28 - width;
    left = Math.max(16, Math.min(left, window.innerWidth - width - 16));
    const pos = { width, left };
    const lit = { left: r.left, top: r.top, width: r.width, height: r.height };
    setOpen({ story, pos, lit, spot });
  };

  const goTo = (roomId) => {
    const room = ROOMS.find((r) => r.id === roomId);
    const centre = (room.from + room.to) / 2 - viewW / 2;
    // shortest way round the loop
    const cur = target.current ?? 0;
    const diff = mod(centre - cur + WORLD_W / 2, WORLD_W) - WORLD_W / 2;
    target.current = cur + diff;
  };

  const o = mod(offset, WORLD_W);
  const centreX = mod(offset + viewW / 2, WORLD_W);
  const here = ROOMS.find((r) => centreX >= r.from && centreX < r.to)?.id;

  const placed = kitchenPlaced(positions, taken);
  const spots = useMemo(() => (
    <Spots placed={placed} stories={stories} pantryView={pantryView} tick={tick} open={open} highlight={highlight} pantryOpen={pantryOpen} onOpen={(s, e, spot) => openStory(s, e, spot)} />
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [tick, viewW, positions, open, stories, highlight, pantryOpen]);
  const toggleDoors = () => {
    if (drag.current && drag.current.moved > 6) return;
    setPantryOpen((v) => !v);
  };

  return (
    <div className={`app${modal === 'about' ? ' about-open' : ''}`}>
      <header className="top">
        <div className="top-buttons">
          <button className="btn btn-green" onClick={() => goTo('kitchen')}><Frame seed={11} fill="var(--btn-fill)" width={1.75} /><span>Explore the house</span></button>
          <button className="btn btn-peach" onClick={() => goTo('pantry')}><Frame seed={23} fill="var(--btn-fill)" width={1.75} /><span>AI wrong collection</span></button>
        </div>
        <h1 className="title">
          <img src="logo.svg" alt="The Superstition Collection" />
        </h1>
        <button className="about-tab" onClick={() => setModal('share')}><Frame seed={37} fill="var(--orange)" width={1.75} /><span>Share a superstition</span></button>
      </header>

      <main
        className="view"
        ref={viewRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      >
 {!ready && <p className="loading">Opening the house…</p>}
        {size && <div className={`world${ready ? ' ready' : ''}${settled ? ' settled' : ''}`} style={{ transform: `scale(${scale}) translateX(${-o}px)` }}>
          <House spotsLayer={spots} pantryOpen={pantryOpen} onDoors={toggleDoors} />
          <div style={{ position: 'absolute', left: WORLD_W, top: 0 }}>
            <House spotsLayer={spots} pantryOpen={pantryOpen} onDoors={toggleDoors} />
          </div>
        </div>}
      </main>

      <nav className="rooms">
        <div className="room-group">
        <div className="hint-row"><p className="hint pulse"><span className="hint-desk">Scroll or drag to look around</span><span className="hint-touch">Swipe left or right to look around<br />Tap a coloured object to discover its story</span><span className="hint-more"> · Select a coloured object to discover its story</span></p></div>
        <div className="room-row">
        <button className="arrow" onClick={() => nudge(-400)} aria-label="Look left"><svg width="14" height="22" viewBox="0 0 14 22" aria-hidden="true"><path d="M11 2L3 11L11 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
        {NAV_ROOMS.map((r) => (
          <button key={r.id} className={`room-dot${here === r.id ? ' on' : ''}`} onClick={() => goTo(r.id)}>
            {r.id === 'pantry' ? 'Pantry' : r.name}
          </button>
        ))}
        <button className="arrow" onClick={() => nudge(400)} aria-label="Look right"><svg width="14" height="22" viewBox="0 0 14 22" aria-hidden="true"><path d="M3 2L11 11L3 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
        </div>
        </div>
        <span className="nav-break" />
        <button className="about-link" onClick={() => setModal('about')}><img src="about-this-project.svg" alt="About this project" /></button>
      </nav>

      {open && <StoryCard story={open.story} pos={open.pos} lit={open.lit} onClose={() => setOpen(null)} />}

      {modal === 'about' && (
        <Modal title={<>Ab<span className="o1">o</span>ut this pr<span className="o2">o</span>ject</>} onClose={() => setModal(null)}>
          <p>The Superstition Collection is a house of everyday objects and the small stories they carry: a pear, a salt shaker, a flip-flop. The same object can mean something different to every person who shares it, so every version stays, side by side, instead of being merged into one.</p>
          <p>An AI host listens to each story in the visitor's own language and imagines the object. When it gets it right, the object joins the house. When it gets it wrong, and the visitor agrees, it goes to the pantry with their feedback, so the AI's mistakes become part of the archive.</p>
          <p className="card-note">A group project for OL71011A Collaborative Prototyping and Practice, Goldsmiths, University of London.</p>
        </Modal>
      )}
      {modal === 'share' && (
        <Share
          onAdd={addShared}
          onClose={(added) => { setModal(null); if (added) { goTo(added.room); if (added.room === 'pantry') setPantryOpen(true); setHighlight(added.id); setTimeout(() => setHighlight(null), 6000); } }}
        />
      )}
    </div>
  );
}
