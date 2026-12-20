import { useEffect, useRef } from 'react';
import rough from 'roughjs';
import { CupboardBack, CupboardFront } from './Cupboard';
import {
  WORLD_W, WORLD_H, CEILING, SKIRTING, DIVIDERS, ROOMS, ITEMS,
} from './data';

const INK = '#2b2b2b';

// Hand-drawn structure: ceiling, skirting, floor, corners, dividers, pantry shelving.
function Structure() {
  const ref = useRef(null);
  useEffect(() => {
    const svg = ref.current;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const rc = rough.svg(svg);
    const o = { stroke: INK, strokeWidth: 2, roughness: 1.1, bowing: 0.6, seed: 7 };
    const thin = { ...o, strokeWidth: 1.2, roughness: 0.8 };
    const add = (n) => svg.appendChild(n);

    add(rc.line(0, 10, WORLD_W, 10, o));
    add(rc.line(0, CEILING, WORLD_W, CEILING, o));
    add(rc.line(0, SKIRTING, WORLD_W, SKIRTING, thin));
    add(rc.line(0, SKIRTING + 8, WORLD_W, SKIRTING + 8, thin));
    add(rc.line(0, WORLD_H - 8, WORLD_W, WORLD_H - 8, o));

    // One single line between rooms
    DIVIDERS.forEach((x) => add(rc.line(x, CEILING, x, WORLD_H - 8, o)));

  }, []);
  return <svg ref={ref} className="structure" width={WORLD_W} height={WORLD_H} viewBox={`0 0 ${WORLD_W} ${WORLD_H}`} />;
}

function place({ x, y, h }) {
  return { left: x, top: y - h, height: h };
}

export function Item({ item }) {
  return (
    <img
      className={`item${item.flip ? ' flip' : ''}`}
      src={`items/${item.src}.webp`}
      alt=""
      draggable="false"
      style={place(item)}
    />
  );
}

export default function House({ spotsLayer, pantryOpen, onDoors }) {
  return (
    <div className="house" style={{ width: WORLD_W, height: WORLD_H }}>
      <Structure />
      {ROOMS.map((r) => (
        <div key={r.id} className="room-label" style={{ left: r.label ?? (r.from + r.to) / 2, top: 26 }}>
          {r.name}
        </div>
      ))}
      {ITEMS.map((it) => <Item key={it.id} item={it} />)}
      <CupboardBack />
      {spotsLayer}
      <CupboardFront open={pantryOpen} onDoors={onDoors} />
    </div>
  );
}
