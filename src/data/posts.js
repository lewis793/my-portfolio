// Blog posts are Markdown files in src/posts with a small front matter block:
//
// ---
// title: The title
// date: 2026-11-30
// summary: One line for the list.
// project: f1               (optional; a key of BLOG_PROJECTS below: sets the colour, cover and filter)
// tools: Rust, WebAssembly  (optional; defaults to the project's stack on the main site)
// ---
//
// A line on its own like `::demo f1` drops a live demo into the post (see DEMOS in src/blog/Blog.jsx).
//
// The file name is the slug: src/posts/mini-desktop.md lives at /blog/mini-desktop/.
// Drafts go in src/posts/drafts/. They show in `npm run dev` only and are left out of the build
// entirely, so their text never ships. To publish one, move it up into src/posts/.
const published = import.meta.glob('../posts/*.md', { query: '?raw', import: 'default', eager: true });
const drafts = import.meta.env.DEV
  ? import.meta.glob('../posts/drafts/*.md', { query: '?raw', import: 'default', eager: true })
  : {};
const files = { ...published, ...drafts };

// Projects posts can belong to. `work` is the project's id in the Work section, when it has one.
export const BLOG_PROJECTS = {
  f1: { label: 'F1 strategy', colour: '#e10600', work: 'f1' },
  portfolio: { label: 'This site', colour: '#2448c9' },
  blocksmash: { label: 'Block Smash', colour: '#e3262f', work: 'blocksmash' },
  whisper: { label: 'Whisper', colour: '#3b4a6b', work: 'whisper' },
  eidolon: { label: 'Eidolon', colour: '#c4623f', work: 'eidolon' },
};

export function parseFrontMatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: raw };
  const meta = Object.fromEntries(
    m[1].split(/\r?\n/).filter((l) => l.includes(':')).map((l) => {
      const i = l.indexOf(':');
      const v = l.slice(i + 1).trim();
      return [l.slice(0, i).trim(), v === 'true' ? true : v === 'false' ? false : v];
    }),
  );
  return { meta, body: m[2] };
}

const words = (s) => s.split(/\s+/).filter(Boolean).length;

export const posts = Object.entries(files)
  .map(([path, raw]) => {
    const { meta, body } = parseFrontMatter(raw);
    return {
      slug: path.split('/').pop().replace(/\.md$/, ''),
      title: meta.title ?? 'Untitled',
      date: meta.date ?? '',
      summary: meta.summary ?? '',
      draft: path.includes('/drafts/'),
      project: BLOG_PROJECTS[meta.project] ? meta.project : null,
      tools: meta.tools ? String(meta.tools).split(',').map((t) => t.trim()).filter(Boolean) : null,
      minutes: Math.max(1, Math.round(words(body) / 220)),
      body,
    };
  })
  .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

export const formatDate = (iso) =>
  iso ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${iso}T12:00:00`)) : '';
