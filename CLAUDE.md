# CLAUDE.md: Lewis Grice portfolio

Vite + React 19, one page. `npm run dev`, `npm run build`, `npm run lint`, `npm run deploy` (builds, then pushes `dist/` to the `gh-pages` branch; live at https://lewis793.github.io/my-portfolio/).

- **Copy lives in `src/data/content.js`.** Adding a project means adding an entry there and, if it gets a plate, a drawing in `src/components/Plates.jsx`.
- **Blog posts are Markdown in `src/posts/`** (slug = file name, front matter: title, date, summary). Drafts go in `src/posts/drafts/`: shown in dev, left out of the build. No GoKarya posts for now. Each published post gets its own `dist/blog/<slug>/index.html` from the plugin in `vite.config.js`.
- **DESIGN.md** holds the tokens, type and principles. Departures are fine; log them in its Decisions Log.
- Claims on the site must be true to the repos (commit counts, test results, features). Check before writing.
- GoKarya work: no client names, no internal screenshots, no repo links. Never name GoKarya's internal platform (call it "GoKarya's delivery platform"); describe it in general terms only.
- The contact form posts to EmailJS with public keys (`src/components/Contact.jsx`).
- `vite.config.js` `base` must match the repo name for GitHub Pages.
