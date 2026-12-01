import { PlateBody } from '../components/Plates.jsx';

// A post's cover: the project's own living drawing (the same plates as the hero desktop), or for
// posts about this site, a tiny desktop whose windows open and restack.
const PLATE_KINDS = new Set(['f1', 'blocksmash', 'whisper', 'eidolon']);

function DesktopCover() {
  return (
    <div className="mini-desk" aria-hidden="true">
      <div className="md-bar"><i /><span /></div>
      <div className="md-icons">{['#13161c', '#9b5c33', '#1a2133', '#101012'].map((c) => <b key={c} style={{ background: c }} />)}</div>
      <div className="md-win md-a"><header /><div className="md-f1"><i /><i /><i /></div></div>
      <div className="md-win md-b"><header /><div className="md-bricks"><i /><i /><i /><i /></div></div>
      <div className="md-win md-c"><header /><div className="md-wave">{[5, 9, 6, 11, 4, 8, 6].map((h, i) => <i key={i} style={{ height: h * 3 }} />)}</div></div>
    </div>
  );
}

export default function Cover({ project, active = true }) {
  if (project === 'portfolio') return <DesktopCover />;
  if (PLATE_KINDS.has(project)) return <PlateBody kind={project} active={active} />;
  return null;
}
