// A hand-drawn rectangle in the style of Michi's UI: one slightly wobbly ink line.
// It stretches to fill its parent (which needs position: relative); the line keeps
// its thickness at any size.

function rand(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280 - 0.5;
  };
}

function wobbly(seed, steps = 9, amp = 5) {
  const r = rand(seed);
  const pts = [];
  const edge = (x0, y0, x1, y1) => {
    for (let i = 0; i < steps; i += 1) {
      const t = i / steps;
      const nx = y0 === y1 ? 0 : 1; // wobble across the edge
      const ny = y0 === y1 ? 1 : 0;
      const d = i === 0 ? 0 : r() * amp;
      pts.push([x0 + (x1 - x0) * t + nx * d, y0 + (y1 - y0) * t + ny * d]);
    }
  };
  edge(0, 0, 1000, 0);
  edge(1000, 0, 1000, 1000);
  edge(1000, 1000, 0, 1000);
  edge(0, 1000, 0, 0);
  return `M${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L')} Z`;
}

export default function Frame({ seed = 1, fill = 'none', stroke = 'var(--ink)', width = 2, className = '' }) {
  return (
    <svg className={`frame ${className}`} viewBox="-6 -6 1012 1012" preserveAspectRatio="none" aria-hidden="true">
      <path d={wobbly(seed)} fill={fill} stroke={stroke} strokeWidth={width} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}
