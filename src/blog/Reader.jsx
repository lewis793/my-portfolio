import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { marked } from 'marked';
import Cover from './Cover.jsx';
import ToolLines from './ToolLines.jsx';
import { BLOG_PROJECTS, formatDate } from '../data/posts.js';
import { links } from '../data/content.js';
import { gsap, SplitText, reducedMotion, scrollToTarget } from '../lib/motion.js';
import { BASE, home, postUrl, slugify, toolsOf, workProject } from './shared.js';

// Live demos a post can drop in with a line like `::demo f1`. They load only when a post uses them.
const F1Demo = lazy(() => import('../components/demos/F1Demo.jsx'));
const Desktop = lazy(() => import('../components/Desktop.jsx'));
const DEMOS = {
  f1: { label: 'F1 strategy planner', note: 'Live: the model’s 2026 data', render: () => <div className="cs-stage cs-stage-f1"><div className="sc-slot on"><F1Demo active /></div></div> },
  desktop: { label: 'Mini desktop', note: 'Live: the same component as the home page', render: () => <div className="post-desk"><Desktop skip={['platform']} /></div> },
};

// Posts are our own Markdown, so the HTML is trusted. Headings get ids for the contents list, and
// links to other sites open in a new tab.
const renderer = new marked.Renderer();
renderer.heading = function ({ tokens, depth }) {
  const text = this.parser.parseInline(tokens);
  return `<h${depth} id="${slugify(text)}">${text}</h${depth}>`;
};
renderer.link = function ({ href, title, tokens }) {
  const text = this.parser.parseInline(tokens);
  const external = /^https?:\/\//.test(href);
  return `<a href="${href}"${title ? ` title="${title}"` : ''}${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${text}</a>`;
};

const DEMO_LINE = /^::demo\s+(\w+)\s*$/m;

function Demo({ kind }) {
  const d = DEMOS[kind];
  if (!d) return null;
  return (
    <figure className="post-demo">
      <figcaption><span><i />{d.label}</span><small>{d.note}</small></figcaption>
      <Suspense fallback={<div className="post-demo-wait">Loading the demo…</div>}>{d.render()}</Suspense>
    </figure>
  );
}

// Reading position over the article: 0 at the top, 1 at the end.
function useProgress(ref) {
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight * 0.6;
      setP(Math.round(Math.min(1, Math.max(0, (window.innerHeight * 0.25 - r.top) / span)) * 200) / 200);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, [ref]);
  return p;
}

// The section you're reading: the last heading that has scrolled above the top third of the screen.
// Worked out on every scroll, so a fast scroll can't skip past a heading unnoticed.
function useActiveHeading(ids) {
  const [active, setActive] = useState(ids[0] ?? null);
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const line = window.innerHeight * 0.35;
      let current = ids[0] ?? null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, [ids]);
  return active;
}

function Ring({ p }) {
  const c = 2 * Math.PI * 20;
  return (
    <svg viewBox="0 0 48 48" className="hud-ring" aria-hidden="true">
      <circle cx="24" cy="24" r="20" className="hud-ring-track" />
      <circle cx="24" cy="24" r="20" className="hud-ring-fill" strokeDasharray={c} strokeDashoffset={c * (1 - p)} />
      <text x="24" y="28.5" textAnchor="middle">{Math.round(p * 100)}</text>
    </svg>
  );
}

export default function Reader({ post, posts }) {
  const article = useRef(null);
  const prose = useRef(null);
  const [copied, setCopied] = useState(false);

  const { segments, toc } = useMemo(() => {
    const parts = post.body.split(DEMO_LINE);
    // split() with a capture group alternates text, demo name, text, ...
    const segs = parts.map((part, i) => (i % 2 ? { demo: part } : { html: marked.parse(part, { renderer }) }));
    const heads = marked.lexer(post.body.replace(new RegExp(DEMO_LINE, 'gm'), ''))
      .filter((t) => t.type === 'heading' && t.depth === 2)
      .map((t) => ({ id: slugify(marked.parseInline(t.text)), text: t.text.replace(/`/g, '') }));
    return { segments: segs, toc: heads };
  }, [post]);

  const ids = useMemo(() => toc.map((t) => t.id), [toc]);
  const p = useProgress(article);
  const active = useActiveHeading(ids);
  const left = Math.ceil(post.minutes * (1 - p));
  const meta = BLOG_PROJECTS[post.project];

  const i = posts.indexOf(post);
  const newer = posts[i - 1];
  const older = posts[i + 1];

  // Where this post's tools lead: the project in Work and its links, then other posts.
  const tools = toolsOf(post);
  const targets = useMemo(() => {
    const out = [];
    const wp = workProject(post.project);
    if (wp) {
      out.push({ id: 'work', kind: 'Project', label: wp.name, href: home(`#${wp.id}`), tools, colour: meta.colour });
      wp.links.forEach((l, k) => out.push({ id: `link-${k}`, kind: 'Link', label: l.label, href: l.href, external: true, tools, colour: meta.colour }));
    } else if (post.project === 'portfolio') {
      out.push({ id: 'home', kind: 'Project', label: 'This site', href: home(), tools, colour: meta.colour });
    }
    posts.filter((o) => o !== post).forEach((o) => {
      const shared = toolsOf(o).filter((t) => tools.includes(t));
      if (shared.length) out.push({ id: o.slug, kind: 'Post', label: o.title, href: postUrl(o.slug), tools: shared, colour: BLOG_PROJECTS[o.project]?.colour ?? 'var(--muted)' });
    });
    return out;
  }, [post, posts, tools, meta]);

  useEffect(() => { document.title = `${post.title} · Lewis Grice`; }, [post]);

  // Copy buttons on code blocks.
  useEffect(() => {
    const added = [];
    prose.current?.querySelectorAll('pre').forEach((pre) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'code-copy';
      b.textContent = 'Copy';
      b.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(pre.querySelector('code')?.innerText ?? pre.innerText); b.textContent = 'Copied'; }
        catch { b.textContent = 'Press Ctrl C'; }
        setTimeout(() => { b.textContent = 'Copy'; }, 1600);
      });
      pre.appendChild(b);
      added.push(b);
    });
    return () => added.forEach((b) => b.remove());
  }, [segments]);

  // The window opens, the title and section headings rise in line by line.
  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.reader', { y: 24, scale: 0.985, opacity: 0, duration: 0.8, ease: 'expo.out' });
      gsap.from('.reader .cover', { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut', delay: 0.1 });
      const title = SplitText.create('.post-head h1', { type: 'lines,chars', mask: 'lines' });
      gsap.from(title.chars, { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.012, delay: 0.25 });
      gsap.utils.toArray('.prose h2').forEach((el) => {
        const s = SplitText.create(el, { type: 'lines,chars', mask: 'lines' });
        gsap.from(s.chars, { yPercent: 110, rotate: 3, duration: 1, ease: 'expo.out', stagger: 0.018, scrollTrigger: { trigger: el, start: 'top 88%' } });
      });
      gsap.utils.toArray('.post-demo, .tl').forEach((el) => {
        gsap.from(el, { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
      });
    });
    return () => ctx.revert();
  }, [post]);

  const copyLink = async () => {
    try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* no clipboard */ }
  };

  return (
    <div className="bos bos-post">
      <article className="bos-win reader" ref={article} style={{ '--tint': meta?.colour ?? 'var(--accent)' }}>
        <header className="dt-title reader-title">
          <a className="reader-back" href={`${BASE}blog/`}>
            <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M7.5 2.5 4 6l3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            All posts
          </a>
          <span className="reader-file">{post.slug}.md</span>
          <span className="reader-pct" aria-hidden="true">{Math.round(p * 100)}%</span>
          <a className="dt-close" href={`${BASE}blog/`} aria-label="Close and go back to all posts">
            <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </a>
          <span className="reader-bar" style={{ transform: `scaleX(${p})` }} aria-hidden="true" />
        </header>

        {post.project && <div className={`cover cover-${post.project}`}><Cover project={post.project} /></div>}

        <div className="reader-inner">
          <header className="post-head">
            {meta && <span className="post-project"><i />{meta.label}</span>}
            <h1>{post.title}</h1>
            <p className="post-meta">
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              <span aria-hidden="true">·</span>
              <span>{post.minutes} min read</span>
              {post.draft && <em className="bl-draft">Draft</em>}
            </p>
          </header>

          <div className="reader-grid">
            <div className="prose" ref={prose}>
              {segments.map((s, k) => (s.demo
                ? <Demo key={k} kind={s.demo} />
                : <div key={k} className="prose-part" dangerouslySetInnerHTML={{ __html: s.html }} />))}
            </div>

            <aside className="hud" aria-label="Reading">
              <div className="hud-box">
                <div className="hud-top">
                  <Ring p={p} />
                  <span>
                    <b>{p >= 0.99 ? 'Finished' : `${left} min left`}</b>
                    <small>{post.minutes} min read</small>
                  </span>
                </div>
                {toc.length > 0 && (
                  <nav className="hud-toc" aria-label="Contents">
                    <h2>Contents</h2>
                    <ol>
                      {toc.map((t) => (
                        <li key={t.id}>
                          <a
                            href={`#${t.id}`}
                            aria-current={active === t.id ? 'true' : undefined}
                            onClick={(e) => { e.preventDefault(); scrollToTarget(`#${CSS.escape(t.id)}`); history.replaceState(null, '', `#${t.id}`); }}
                          >
                            {t.text}
                          </a>
                        </li>
                      ))}
                    </ol>
                  </nav>
                )}
                <div className="hud-actions">
                  <button type="button" className="link-button" onClick={copyLink}>{copied ? 'Link copied' : 'Copy link'}</button>
                  <button type="button" className="link-button" onClick={() => scrollToTarget(article.current)}>Back to top</button>
                </div>
              </div>
            </aside>
          </div>

          <ToolLines tools={tools} targets={targets} />

          <footer className="post-foot">
            <p>
              Questions or thoughts? <a href={home('#contact')}>Send me a message</a> or find me on{' '}
              <a href={links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>.
            </p>
            {(newer || older) && (
              <nav className="post-pager" aria-label="More posts">
                {older ? <a href={postUrl(older.slug)}><span>Older</span>{older.title}</a> : <span />}
                {newer ? <a href={postUrl(newer.slug)} className="next"><span>Newer</span>{newer.title}</a> : <span />}
              </nav>
            )}
          </footer>
        </div>
      </article>
    </div>
  );
}
