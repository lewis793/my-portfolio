import { useRef, useState } from 'react';
import { Clock } from '../components/Desktop.jsx';
import Cover from './Cover.jsx';
import { BLOG_PROJECTS, formatDate } from '../data/posts.js';
import { BASE, postUrl, toolsOf } from './shared.js';

// The blog index is a Files window on the same wallpaper as the hero desktop. Projects down the
// side filter the list; pointing at (or arrowing to) a file previews it on the right.
function DocIcon({ colour }) {
  return (
    <svg viewBox="0 0 28 34" aria-hidden="true" className="fl-icon">
      <path d="M3 1h15l7 7v23a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2Z" fill="var(--surface)" stroke="var(--line)" />
      <path d="M18 1v5a2 2 0 0 0 2 2h5" fill="none" stroke="var(--line)" />
      <rect x="5" y="14" width="16" height="2.4" rx="1.2" fill={colour} />
      <rect x="5" y="19.5" width="13" height="2" rx="1" fill="var(--line)" />
      <rect x="5" y="24" width="10" height="2" rx="1" fill="var(--line)" />
    </svg>
  );
}

export default function Files({ posts, openPalette }) {
  const [filter, setFilter] = useState('all');
  const [sel, setSel] = useState(0);
  const rows = useRef([]);

  const used = Object.keys(BLOG_PROJECTS).filter((k) => posts.some((p) => p.project === k));
  const list = filter === 'all' ? posts : posts.filter((p) => p.project === filter);
  const current = list[Math.min(sel, list.length - 1)];
  const colour = (p) => BLOG_PROJECTS[p.project]?.colour ?? 'var(--muted)';

  const onKeyDown = (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const i = Math.max(0, Math.min(list.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1)));
    setSel(i);
    rows.current[i]?.focus();
  };

  const pick = (k) => { setFilter(k); setSel(0); };

  return (
    <div className="bos">
      <div className="dt-bar">
        <span className="dt-brand"><i aria-hidden="true" />lewis</span>
        <span className="bos-menu" aria-hidden="true"><b>Files</b><span>~/blog</span></span>
        <Clock />
      </div>

      <nav className="bos-icons" aria-label="Shortcuts">
        <a href={BASE}><svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="var(--surface)" /><path d="M11 20 20 12l9 8v9H11Z" fill="none" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" /></svg><span>Home</span></a>
        <a href={`${BASE}#work`}><svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#13161c" /><rect x="9" y="11" width="10" height="8" rx="2" fill="#e10600" /><rect x="21" y="11" width="10" height="8" rx="2" fill="#ffcd03" /><rect x="9" y="21" width="10" height="8" rx="2" fill="#1e6fd9" /><rect x="21" y="21" width="10" height="8" rx="2" fill="#2bb34a" /></svg><span>Work</span></a>
        <a href={`${BASE}#contact`}><svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="var(--accent)" /><rect x="9" y="12" width="22" height="16" rx="3" fill="none" stroke="var(--accent-ink)" strokeWidth="2" /><path d="M10 14 20 21 30 14" fill="none" stroke="var(--accent-ink)" strokeWidth="2" strokeLinejoin="round" /></svg><span>Contact me</span></a>
        <button type="button" onClick={openPalette}><svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="var(--surface)" /><circle cx="18" cy="18" r="6.5" fill="none" stroke="var(--ink)" strokeWidth="2" /><path d="m23 23 6 6" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" /></svg><span>Search</span></button>
      </nav>

      <section className="bos-win files" aria-labelledby="files-h">
        <header className="dt-title">
          <span id="files-h">Blog</span>
          <a className="dt-close" href={BASE} aria-label="Close the blog and go to the main site">
            <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </a>
        </header>

        <div className="fl-body">
          <aside className="fl-side" aria-label="Filter by project">
            <h2>Projects</h2>
            <button type="button" aria-pressed={filter === 'all'} onClick={() => pick('all')}>
              <i style={{ background: 'var(--ink)' }} />All posts<small>{posts.length}</small>
            </button>
            {used.map((k) => (
              <button key={k} type="button" aria-pressed={filter === k} onClick={() => pick(k)}>
                <i style={{ background: BLOG_PROJECTS[k].colour }} />{BLOG_PROJECTS[k].label}
                <small>{posts.filter((p) => p.project === k).length}</small>
              </button>
            ))}
          </aside>

          <div className="fl-main">
            <div className="fl-cols" aria-hidden="true"><span>Name</span><span>Date</span><span>Read</span></div>
            {list.length === 0 ? (
              <p className="fl-empty">No posts yet. The first one is on its way.</p>
            ) : (
              <ul className="fl-list" onKeyDown={onKeyDown}>
                {list.map((p, i) => (
                  <li key={p.slug}>
                    <a
                      ref={(el) => { rows.current[i] = el; }}
                      href={postUrl(p.slug)}
                      className={`fl-row${current === p ? ' is-sel' : ''}`}
                      onPointerEnter={() => setSel(i)}
                      onFocus={() => setSel(i)}
                    >
                      <DocIcon colour={colour(p)} />
                      <span className="fl-name">
                        <span className="fl-title">{p.title}{p.draft && <em className="bl-draft">Draft</em>}</span>
                        <span className="fl-file">{p.slug}.md</span>
                      </span>
                      <time dateTime={p.date}>{formatDate(p.date)}</time>
                      <span className="fl-min">{p.minutes} min</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {current && (
            <aside className="fl-preview" aria-label="Preview">
              <div className={`cover cover-${current.project ?? 'none'}`} key={current.slug}>
                <Cover project={current.project} />
              </div>
              <div className="fl-pv-text">
                <span className="fl-pv-meta">
                  {current.project && <><i style={{ background: colour(current) }} />{BLOG_PROJECTS[current.project].label} · </>}
                  {formatDate(current.date)}
                </span>
                <h3>{current.title}</h3>
                <p>{current.summary}</p>
                <ul className="fl-tags" aria-label="Tools">
                  {toolsOf(current).slice(0, 5).map((t) => <li key={t}>{t}</li>)}
                </ul>
                <a className="button button-solid" href={postUrl(current.slug)}>Read it</a>
              </div>
            </aside>
          )}
        </div>

        <footer className="fl-status">
          <span>{list.length} {list.length === 1 ? 'post' : 'posts'}</span>
          <span className="fl-keys">↑↓ to move · Enter to open</span>
          <button type="button" className="link-button" onClick={openPalette}>Ctrl K</button>
        </footer>
      </section>
    </div>
  );
}
