// RSS feed per language: /rss.xml (German) and /en/rss.xml, from the same posts as the blog list.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { langs, t, url, site as person, type Lang } from '../../i18n';

export const getStaticPaths = () => langs.map((lang) => ({ params: { lang: lang === 'de' ? undefined : lang } }));

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async ({ params, site }) => {
  const lang = (params.lang ?? 'de') as Lang;
  const posts = (await getCollection('blog', (p) => !p.data.draft && p.id.startsWith(lang + '/')))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  const items = posts.map((p) => {
    const link = new URL(url(lang, `blog/${p.id.split('/')[1]}`), site).href;
    return `    <item>
      <title>${esc(p.data.title)}</title>
      <link>${link}</link>
      <guid>${link}</guid>
      <description>${esc(p.data.description)}</description>
      <pubDate>${p.data.date.toUTCString()}</pubDate>
    </item>`;
  });
  const self = new URL(lang === 'de' ? '/rss.xml' : `/${lang}/rss.xml`, site).href;
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(`Blog · ${person.name}`)}</title>
    <link>${new URL(url(lang, 'blog'), site).href}</link>
    <description>${esc(t[lang].blogTagline)}</description>
    <language>${lang}</language>
    <atom:link href="${self}" rel="self" type="application/rss+xml"/>
${items.join('\n')}
  </channel>
</rss>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
