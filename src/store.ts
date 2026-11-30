// Live data from the YFAppstore repo (repo.yfserver.de, public apps only, CORS open). Used in the browser by
// the /apps/ and /changelog/ pages and on Cloudflare by the changelog RSS function (functions/), so a new
// app version shows up without a rebuild of the site.
export const REPO = 'https://repo.yfserver.de/repo';
export const STORE = 'https://apps.yfserver.de';

export interface StoreVersion { name: string; code: number; added: number; size: number; notes: string }
export interface StoreApp { pkg: string; name: string; summary: string; icon: string; shots: string[]; versions: StoreVersion[] }
export interface Change { app: StoreApp; version: StoreVersion }

// Store metadata is German only; English pages show it as it is.
const pick = (o: any) => o && (o.de ?? o['de-DE'] ?? o['en-US'] ?? Object.values(o)[0]);

/** lang: which release notes (German changelogs.json, English changelogs-en.json; both rewritten for users
 *  by the store's scripts/notes.py, raw text where that has not run). */
export async function loadStore(lang: 'de' | 'en' = 'de'): Promise<StoreApp[]> {
  const [index, notes] = await Promise.all([
    fetch(`${REPO}/index-v2.json`).then((r) => { if (!r.ok) throw new Error(`index ${r.status}`); return r.json(); }),
    fetch(`${REPO}/${lang === 'en' ? 'changelogs-en.json' : 'changelogs.json'}`).then((r) => (r.ok ? r.json() : {})).catch(() => ({})),  // optional
  ]);
  return Object.entries<any>(index.packages ?? {}).map(([pkg, { metadata: m, versions }]) => ({
    pkg,
    name: pick(m.name) || pkg,
    summary: pick(m.summary) || '',
    icon: pick(m.icon)?.name ? REPO + pick(m.icon).name : '',
    shots: (pick(m.screenshots?.phone) || []).map((f: any) => REPO + f.name),
    versions: Object.values<any>(versions)
      .map((v) => ({ name: v.manifest.versionName, code: v.manifest.versionCode, added: v.added, size: v.file.size, notes: notes[pkg]?.[v.manifest.versionCode] || '' }))
      .sort((a, b) => b.code - a.code),
  })).filter((a) => a.versions.length)
    .sort((a, b) => b.versions[0].added - a.versions[0].added);
}

/** Every published version that has notes, newest first. */
export const changes = (apps: StoreApp[]): Change[] => apps
  .flatMap((app) => app.versions.filter((v) => v.notes).map((version) => ({ app, version })))
  .sort((a, b) => b.version.added - a.version.added);

export const appLink = (pkg: string) => `${STORE}/#/${pkg}`;

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Release notes / commit subjects as HTML: "- "/"* " lists, "### " headings, **bold**, `code`, "---" dropped. */
export function notesHtml(text: string): string {
  const inline = (t: string) => esc(t).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
  return text.trim().split(/\n\s*\n/).map((block) => {
    const lines = block.trim().split('\n').filter((l) => !/^-{3,}$/.test(l.trim()));
    if (!lines.length) return '';
    if (lines.length === 1 && /^#+ /.test(lines[0])) return `<h4>${inline(lines[0].replace(/^#+ /, ''))}</h4>`;
    if (lines.every((l) => /^\s*[-*] /.test(l))) return `<ul>${lines.map((l) => `<li>${inline(l.replace(/^\s*[-*] /, ''))}</li>`).join('')}</ul>`;
    return `<p>${inline(lines.join(' '))}</p>`;
  }).join('');
}

/** Plain text for RSS: markup characters gone, one line per entry. */
export const notesText = (text: string) => text.split('\n')
  .map((l) => l.replace(/^#+ /, '').replace(/^\s*[-*] /, '• ').replace(/\*\*|`/g, '').trim())
  .filter((l) => l && !/^-{3,}$/.test(l)).join('\n');

/** Changelog feed: /changelog.xml (German) and /en/changelog.xml, built by functions/. */
export async function changelogRss(lang: 'de' | 'en', site: string): Promise<string> {
  const x = (s: string) => esc(s);
  const items = changes(await loadStore(lang)).slice(0, 40).map(({ app, version }) => `    <item>
      <title>${x(`${app.name} ${version.name}`)}</title>
      <link>${appLink(app.pkg)}</link>
      <guid isPermaLink="false">${x(`${app.pkg}@${version.code}`)}</guid>
      <description>${x(notesText(version.notes))}</description>
      <pubDate>${new Date(version.added).toUTCString()}</pubDate>
    </item>`);
  const de = lang === 'de';
  const page = new URL(de ? '/changelog/' : '/en/changelog/', site).href;
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${de ? 'App-Änderungen · Yannik Fröhlich' : 'App changes · Yannik Fröhlich'}</title>
    <link>${page}</link>
    <description>${de ? 'Neue Versionen meiner Android-Apps im YFAppstore.' : 'New versions of my Android apps in YFAppstore.'}</description>
    <language>${lang}</language>
    <atom:link href="${new URL(de ? '/changelog.xml' : '/en/changelog.xml', site).href}" rel="self" type="application/rss+xml"/>
${items.join('\n')}
  </channel>
</rss>
`;
}
