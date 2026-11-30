import { useState } from 'react';
import F1Board from '../F1Board.jsx';
import RACES from '../../data/f1.js';

// Pick a 2026 race, then drag the safety car along it: the strategies re-rank by what each would
// have taken if the safety car came out on that lap. The numbers are the model's, exported from the
// strategy site's planner data.
export default function F1Demo() {
  const [ci, setCi] = useState(0);
  const [scLap, setScLap] = useState(null);
  const race = RACES[ci];
  const laps = race.sc.laps;
  const step = laps[1] - laps[0];
  const shown = scLap ?? laps[Math.floor(laps.length * 0.4)];

  const pick = (i) => {
    setCi(i);
    if (scLap != null) setScLap(Math.min(scLap, RACES[i].sc.laps.at(-1)));
  };

  return (
    <div className="fd">
      <div className="fd-head">
        <div className="fd-races" role="group" aria-label="Race">
          {RACES.map((r, i) => (
            <button key={r.id} type="button" className={i === ci ? 'on' : ''} aria-pressed={i === ci} onClick={() => pick(i)}>
              {r.name}
            </button>
          ))}
        </div>
        <span className="fd-meta">2026 · {race.laps} laps</span>
      </div>

      <p className="fd-mode" aria-live="polite">
        {scLap == null
          ? <>Expected time over every safety-car scenario. <b>{Math.round(race.pAny * 100)}%</b> chance of at least one.</>
          : <>Safety car on lap <b>{scLap}</b>. Each plan re-plans its stops after it.</>}
      </p>

      <F1Board race={race} scLap={scLap} />

      <div className="fd-controls">
        <button type="button" className={`fd-exp${scLap == null ? ' on' : ''}`} aria-pressed={scLap == null} onClick={() => setScLap(null)}>
          Expected
        </button>
        <label className={`fd-slider${scLap == null ? ' idle' : ''}`}>
          <span>Safety car on lap</span>
          <input
            type="range"
            min={laps[0]}
            max={laps.at(-1)}
            step={step}
            value={shown}
            onChange={(e) => setScLap(Number(e.target.value))}
            onPointerDown={() => scLap == null && setScLap(shown)}
            style={{ '--p': `${((shown - laps[0]) / (laps.at(-1) - laps[0])) * 100}%` }}
          />
          <output>{scLap ?? '-'}</output>
        </label>
      </div>
    </div>
  );
}
