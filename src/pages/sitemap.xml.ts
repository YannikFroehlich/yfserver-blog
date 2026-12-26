// sitemap.xml from the same data as the pages: home, blog, posts and featured projects in both languages.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { langs, url } from '../i18n';
import { projects } from '../data/projects';

export const GET: APIRoute = async ({ site }) => {
  const posts = await getCollection('blog', (p) => !p.data.draft);
  const paths = langs.flatMap((lang) => [
    url(lang),
    url(lang, 'blog'),
    url(lang, 'projects'),
    url(lang, 'about'),
    url(lang, 'apps'),
    url(lang, 'changelog'),
    url(lang, 'status'),
    url(lang, '2026'),
    ...posts.filter((p) => p.id.startsWith(lang + '/')).map((p) => url(lang, `blog/${p.id.split('/')[1]}`)),
    ...projects.filter((p) => p.featured).map((p) => url(lang, `projects/${p.slug}`)),
  ]);
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${new URL(p, site)}</loc></url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
