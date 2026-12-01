import { BLOG_PROJECTS } from '../data/posts.js';
import { projects, work } from '../data/content.js';

export const BASE = import.meta.env.BASE_URL; // '/my-portfolio/'
export const home = (hash = '') => `${BASE}${hash}`;
export const postUrl = (slug) => `${BASE}blog/${slug}/`;

// The project on the main site a blog project points at, if any.
export const workProject = (key) => {
  const id = BLOG_PROJECTS[key]?.work;
  return id ? [...work, ...projects].find((p) => p.id === id) : null;
};

// A post's tools: its own list, or its project's stack from the main site.
export const toolsOf = (post) => {
  if (post.tools) return post.tools;
  const p = workProject(post.project);
  return p ? [...p.stack, ...(p.uses ?? [])] : [];
};

export const slugify = (s) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;|&#\d+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
