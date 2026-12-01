import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'

const BASE = '/my-portfolio/'
const POSTS = path.resolve('src/posts')

// Reads each published post's front matter (drafts in src/posts/drafts are skipped) so the build can give it its own page and <title>.
function readPosts() {
  if (!fs.existsSync(POSTS)) return []
  return fs.readdirSync(POSTS).filter((f) => f.endsWith('.md')).map((f) => {
    const raw = fs.readFileSync(path.join(POSTS, f), 'utf8')
    const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? ''
    const get = (k) => fm.match(new RegExp(`^${k}:\\s*(.*)$`, 'm'))?.[1].trim() ?? ''
    return { slug: f.replace(/\.md$/, ''), title: get('title'), summary: get('summary') }
  })
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// GitHub Pages has no rewrites, so every post gets a copy of the blog page at blog/<slug>/index.html.
// In dev, /blog/<slug>/ is served the blog page and the app picks the post from the URL.
function blogPages() {
  return {
    name: 'blog-pages',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (/^\/my-portfolio\/blog\/[^/.]+\/?(\?.*)?$/.test(req.url)) req.url = `${BASE}blog/index.html`
        next()
      })
    },
    closeBundle() {
      const dist = path.resolve('dist/blog')
      const page = path.join(dist, 'index.html')
      if (!fs.existsSync(page)) return
      const html = fs.readFileSync(page, 'utf8')
      for (const p of readPosts()) {
        const out = html
          .replace(/<title>.*?<\/title>/, `<title>${esc(p.title)} · Lewis Grice</title>`)
          .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(p.summary)}`)
          .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(p.title)}`)
        fs.mkdirSync(path.join(dist, p.slug), { recursive: true })
        fs.writeFileSync(path.join(dist, p.slug, 'index.html'), out)
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), blogPages()],
  base: BASE,
  build: {
    rollupOptions: {
      input: { main: path.resolve('index.html'), blog: path.resolve('blog/index.html') },
    },
  },
})
