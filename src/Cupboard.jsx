import { useId } from 'react';
import { PANTRY } from './data';
import Frame from './Frame';

const INK = '#2b2b2b';
const box = { left: PANTRY.left, top: PANTRY.top, width: PANTRY.width, height: PANTRY.height };

// The cupboard body, drawn behind the objects on its shelves
export function CupboardBack() {
  const hatch = `hatch-${useId().replace(/:/g, '')}`;
  return (
    <svg className="cupboard" style={box} width={PANTRY.width} height={PANTRY.height} aria-hidden="true">
      <defs>
        <pattern id={hatch} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="7" stroke={INK} strokeWidth="0.8" opacity="0.45" />
        </pattern>
      </defs>
      <path d="M-16 2 L396 1 L395 14 L-15 15 Z" fill="#fff" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M-8 15 L388 14 L387 24 L-7 25 Z" fill="#fff" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M1 25 L379 24 L378 396 L2 397 Z" fill="#fff" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M3 27 L13 27 L13 395 L3 395 Z" fill={`url(#${hatch})`} />
      <path d="M367 27 L377 27 L376 395 L367 395 Z" fill={`url(#${hatch})`} />
      <rect x="14" y="34" width="352" height="354" fill={`url(#${hatch})`} opacity="0.18" />
      <path d="M14 152 L366 151 M14 270 L366 269" stroke={INK} strokeWidth="2" />
      <path d="M14 155 L366 154 M14 273 L366 272" stroke={INK} strokeWidth="0.8" opacity="0.5" />
      <path d="M-6 397 L386 396 L385 409 L-5 409 Z" fill="#fff" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

function Door({ side, open, onClick }) {
  const knob = side === 'l' ? 160 : 16;
  return (
    <button
      className={`door door-${side}${open ? ' open' : ''}`}
      onClick={onClick}
      aria-label={open ? 'Close the pantry doors' : 'Open the pantry doors'}
      aria-expanded={open}
      tabIndex={side === 'l' ? 0 : -1}
    >
      <svg width="176" height="354" viewBox="0 0 176 354" aria-hidden="true">
        <path d="M2 2 L174 3 L173 352 L3 351 Z M17 17 L17 219 L159 219 L159 17 Z" fill="#fff" fillRule="evenodd" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        {/* the glass: what's on the top shelves shows through, faded */}
        <rect x="17" y="17" width="142" height="202" fill="#fff" opacity="0.62" />
        <path d="M30 60 L70 24 M30 84 L94 26" stroke={INK} strokeWidth="1" opacity="0.35" />
        <path d="M24 236 L152 235 L153 336 L23 337 Z" fill="none" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx={knob} cy="228" r="6" fill="#fff" stroke={INK} strokeWidth="2" />
      </svg>
    </button>
  );
}

// The glass doors, the label and the note, drawn in front of the objects
export function CupboardFront({ open, onDoors }) {
  return (
    <>
      <div className="cupboard-front" style={box}>
        <Door side="l" open={open} onClick={onDoors} />
        <Door side="r" open={open} onClick={onDoors} />
        <div className="cupboard-label">AI GOT IT WRONG?!</div>
      </div>
      <div className="open-me" style={{ left: PANTRY.left + PANTRY.width + 95, top: 150 }}>
        <Frame seed={41} fill="var(--peach)" width={1.75} />
        <span>{open
          ? 'This is the archive of the AI\'s mistakes. Click an object to see what it got wrong'
          : 'This is the AI wrong collection. Open the cupboard to see the archive of the AI\'s mistakes'}</span>
      </div>
    </>
  );
}
