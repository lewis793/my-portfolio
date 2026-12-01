import { useEffect, useMemo, useState } from 'react';
import ThemeToggle from '../components/ThemeToggle.jsx';
import CommandPalette from '../components/CommandPalette.jsx';
import Files from './Files.jsx';
import Reader from './Reader.jsx';
import { posts, formatDate, BLOG_PROJECTS } from '../data/posts.js';
import { startSmoothScroll } from '../lib/motion.js';
import { switchTheme } from '../lib/theme.js';
import { BASE, home, postUrl } from './shared.js';
import '../App.css';
import '../motion.css';
import '../casestudy.css';
import './blog.css';

// /my-portfolio/blog/ is the Files window; /my-portfolio/blog/<slug>/ opens that post in a reader.
function currentSlug() {
  const rest = window.location.pathname.slice(`${BASE}blog/`.length).replace(/(index\.html)?\/?$/, '');
  return rest || null;
}

const go = (href) => () => { window.location.href = href; };

export default function Blog() {
  const slug = currentSlug();
  const post = slug ? posts.find((p) => p.slug === slug) : null;
  const [paletteOpen, setPaletteOpen] = useState(false);
  const kbd = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K';

  useEffect(() => startSmoothScroll(), []);

  const commands = useMemo(() => [
    ...posts.map((p) => ({ group: 'Posts', label: p.title, hint: `${BLOG_PROJECTS[p.project]?.label ?? ''} · ${formatDate(p.date)}`, run: go(postUrl(p.slug)) })),
    { group: 'Go to', label: 'All posts', run: go(`${BASE}blog/`) },
    { group: 'Go to', label: 'Main site', run: go(home()) },
    { group: 'Go to', label: 'Work', run: go(home('#work')) },
    { group: 'Go to', label: 'Get in touch', run: go(home('#contact')) },
    { group: 'Settings', label: 'Switch light or dark mode', run: () => switchTheme() },
  ], []);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="grain" aria-hidden="true" />
      <CommandPalette open={paletteOpen} setOpen={setPaletteOpen} commands={commands} placeholder="Jump to a post or page" />

      <header className="topbar">
        <div className="wrap topbar-inner">
          <a href={home()} className="wordmark">Lewis Grice</a>
          <nav aria-label="Site" className="nav">
            <a href={home('#work')}>Work</a>
            <a href={home('#university')} className="nav-uni">University</a>
            <a href={home('#contact')}>Contact</a>
            <a href={`${BASE}blog/`} aria-current="page" className="nav-here">Blog</a>
          </nav>
          <div className="topbar-tools">
            <button type="button" className="kbd-button" onClick={() => setPaletteOpen(true)} aria-label="Open command menu">
              <span>{kbd}</span>
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="main" className="wrap blog">
        {slug && !post ? (
          <div className="blog-missing">
            <h1>Post not found</h1>
            <p>It may have moved. <a href={`${BASE}blog/`}>See all posts</a>.</p>
          </div>
        ) : post ? <Reader post={post} posts={posts} /> : <Files posts={posts} openPalette={() => setPaletteOpen(true)} />}
      </main>

      <footer className="footer">
        <div className="wrap">
          <p className="footer-name" aria-hidden="true">Lewis Grice</p>
          <div className="footer-meta">
            <span>&copy; {new Date().getFullYear()} Lewis Grice</span>
            <span><a href={home()}>Back to the main site</a></span>
          </div>
        </div>
      </footer>
    </>
  );
}
