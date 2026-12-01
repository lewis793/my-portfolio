import { useLayoutEffect, useRef, useState } from 'react';

// The end of a post: the tools it's about as chips, above the places they lead (the project in Work,
// and other posts that use the same tools). Point at a tool and lines draw to everything that uses
// it; point at a destination and lines draw up to its tools. Tap a tool to pin it on touch screens.
// Same idea as the Tools section on the main page.
export default function ToolLines({ tools, targets }) {
  const [tool, setTool] = useState(null);
  const [pinned, setPinned] = useState(null);
  const [target, setTarget] = useState(null);
  const [lines, setLines] = useState([]);
  const box = useRef(null);
  const chips = useRef({});
  const tokens = useRef({});

  const active = tool ?? pinned;
  const litTargets = new Set(active ? targets.filter((t) => t.tools.includes(active)).map((t) => t.id) : target ? [target] : []);
  const litTools = new Set(active ? [active] : target ? targets.find((t) => t.id === target).tools.filter((t) => tools.includes(t)) : []);

  useLayoutEffect(() => {
    const draw = () => {
      const root = box.current?.getBoundingClientRect();
      if (!root || (!active && !target)) { setLines([]); return; }
      const pairs = active ? [...litTargets].map((id) => [active, id]) : [...litTools].map((t) => [t, target]);
      setLines(pairs.map(([t, id]) => {
        const a = chips.current[t]?.getBoundingClientRect();
        const b = tokens.current[id]?.getBoundingClientRect();
        if (!a || !b) return null;
        const x1 = a.left + a.width / 2 - root.left, y1 = a.bottom - root.top;
        const x2 = b.left + b.width / 2 - root.left, y2 = b.top - root.top;
        const mid = (y2 - y1) / 2;
        return { key: `${t}-${id}`, d: `M${x1},${y1} C${x1},${y1 + mid} ${x2},${y2 - mid} ${x2},${y2}`, colour: targets.find((x) => x.id === id).colour };
      }).filter(Boolean));
    };
    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, target]);

  if (!tools.length) return null;
  const touch = typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches;

  return (
    <section className={`tl${active || target ? ' is-tracing' : ''}`} ref={box} aria-labelledby="tl-h">
      <h2 id="tl-h">Built with</h2>
      <svg className="tl-lines" aria-hidden="true">
        {lines.map((l) => <path key={l.key} d={l.d} style={{ stroke: l.colour }} pathLength="1" />)}
      </svg>
      <div className="tl-chips">
        {tools.map((t) => (
          <button
            key={t}
            ref={(el) => { chips.current[t] = el; }}
            type="button"
            className={`tl-chip${litTools.has(t) ? ' on' : ''}`}
            aria-pressed={pinned === t}
            onPointerEnter={(e) => { if (e.pointerType === 'mouse') { setTool(t); setTarget(null); } }}
            onPointerLeave={(e) => { if (e.pointerType === 'mouse') setTool(null); }}
            onFocus={(e) => { if (e.target.matches(':focus-visible')) setTool(t); }}
            onBlur={() => setTool(null)}
            onClick={() => setPinned((p) => (p === t ? null : t))}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="tl-targets">
        {targets.map((t) => (
          <a
            key={t.id}
            ref={(el) => { tokens.current[t.id] = el; }}
            href={t.href}
            target={t.external ? '_blank' : undefined}
            rel={t.external ? 'noopener noreferrer' : undefined}
            className={`tl-target${litTargets.has(t.id) ? ' on' : ''}`}
            style={{ '--dot': t.colour }}
            onPointerEnter={(e) => { if (e.pointerType === 'mouse') { setTarget(t.id); setTool(null); setPinned(null); } }}
            onPointerLeave={(e) => { if (e.pointerType === 'mouse') setTarget(null); }}
          >
            <i />
            <span><small>{t.kind}</small>{t.label}</span>
          </a>
        ))}
      </div>
      <p className="tl-hint">
        {pinned
          ? `${pinned}: ${targets.filter((t) => t.tools.includes(pinned)).map((t) => t.label).join(', ')}.`
          : touch ? 'Tap a tool to see where else it shows up.' : 'Point at a tool to see where else it shows up.'}
      </p>
    </section>
  );
}
