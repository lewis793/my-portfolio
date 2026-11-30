// The top five pit strategies for one race, drawn as stint bars in tyre colours and ranked by time.
// With no safety car chosen, the order is the expected time over every safety-car scenario (what the
// model recommends). With one chosen, it is the time when a safety car starts on that lap, after
// each plan re-plans its remaining stops. Rows slide to their new rank.
const SC_LAPS = 4; // median safety-car length in the model

function stintsOf(plan, laps) {
  const parts = plan.label.split('-');
  const ends = [0, ...plan.pits, laps];
  return parts.map((p, i) => ({ c: p[0], used: p.includes('('), laps: ends[i + 1] - ends[i] }));
}

function gapsAt(race, scLap) {
  if (scLap == null) return race.plans.map((p) => p.gap);
  // Scenarios start every other lap; use the latest one at or before the chosen lap.
  let i = 0;
  race.sc.laps.forEach((l, k) => { if (l <= scLap) i = k; });
  return race.sc.gaps[i];
}

const NAMES = { S: 'Soft', M: 'Medium', H: 'Hard' };
const describe = (plan) => plan.label.split('-').map((p) => (p.includes('(') ? `used ${NAMES[p[0]].toLowerCase()}` : NAMES[p[0]].toLowerCase())).join(', ');

export default function F1Board({ race, scLap = null, compact = false }) {
  const gaps = gapsAt(race, scLap);
  const order = gaps.map((g, i) => [g, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([, i]) => i);
  const rank = Object.fromEntries(order.map((i, r) => [i, r]));
  const N = race.laps;

  return (
    <div className={`fb${compact ? ' fb-compact' : ''}`}>
      <div className="fb-axis" aria-hidden="true">
        <span>Lap 1</span>
        <span style={{ left: `${(Math.round(N / 2) - 1) / N * 100}%` }}>{Math.round(N / 2)}</span>
        <span>{N}</span>
      </div>
      <ol className="fb-list" style={{ '--n': race.plans.length }}>
        {race.plans.map((p, i) => {
          const r = rank[i];
          return (
            <li
              key={p.label}
              className={`fb-row${r === 0 ? ' best' : ''}`}
              style={{ transform: `translateY(${r * 100}%)` }}
              aria-label={`${r + 1}. ${describe(p)}, stopping on lap ${p.pits.join(' and ')}: ${gaps[i] === 0 ? (r === 0 ? 'fastest' : 'tied for fastest') : `${gaps[i].toFixed(1)} seconds slower`}`}
            >
              <span className="fb-label">{p.label}</span>
              <span className="fb-track">
                {stintsOf(p, N).map((s, k) => (
                  <i key={k} className={`fb-st fb-${s.c}${s.used ? ' used' : ''}`} style={{ flexGrow: s.laps }} />
                ))}
                {scLap != null && (
                  <b className="fb-sc" style={{ left: `${(scLap - 1) / N * 100}%`, width: `${Math.min(SC_LAPS, N - scLap + 1) / N * 100}%` }} />
                )}
              </span>
              <span className="fb-gap">{gaps[i] === 0 ? (r === 0 ? 'Fastest' : 'Tied') : `+${gaps[i].toFixed(1)}s`}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
