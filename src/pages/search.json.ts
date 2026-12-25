// /search.json: German blog posts and project pages for the search on my.yfserver.de (public/_headers lets it read the file).
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { url } from '../i18n';
import { projects } from '../data/projects';

export const GET: APIRoute = async ({ site }) => {
  const posts = (await getCollection('blog', (p) => !p.data.draft && p.id.startsWith('de/')))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  return new Response(JSON.stringify([
    ...projects.filter((p) => p.featured).map((p) => ({ area: 'Projekt', title: p.name, text: `${p.summary.de} ${p.tech.join(' ')}`, url: new URL(url('de', `projects/${p.slug}`), site).href })),
    ...posts.map((p) => ({ area: 'Blog', title: p.data.title, text: `${p.data.description} ${p.data.tags.join(' ')}`, url: new URL(url('de', `blog/${p.id.split('/')[1]}`), site).href })),
  ]), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
