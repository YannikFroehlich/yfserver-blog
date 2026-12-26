// /api/editor/*: sign-in and storage for the post editor (/edit/).
//   GET login, GET callback, GET logout   sign-in with Keycloak (code flow with PKCE)
//   GET posts                             all posts as Markdown, straight from GitHub
//   PUT posts                             saves one post and its new images as one commit; on `main` that is the deploy
// Needs the Pages secrets OIDC_CLIENT_SECRET and GITHUB_TOKEN; without them every route answers 503.
type Env = {
  OIDC_CLIENT_SECRET?: string;
  GITHUB_TOKEN?: string;
  // Only for tests against a fake Keycloak and GitHub
  OIDC_ISSUER?: string;
  GITHUB_API?: string;
};
type Context = { request: Request; env: Env };
type Blob = { oid: string; text: string | null };

const CLIENT = 'yfserver-blog';
const ROLE = 'editor'; // role of the Keycloak client: every realm user can sign in, only this role may write
const REPO = 'YannikFroehlich/yfserver-blog';
const BRANCH = 'main';
const SESSION = '__Host-blog-editor';
const LOGIN = '__Host-blog-login';
const HOURS = 8; // ponytail: stateless session, so a Keycloak logout ends it only after this time
const AGENT = 'yfserver.de editor';

const enc = new TextEncoder();
const b64 = (bytes: Uint8Array) => btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''));
const b64url = (bytes: Uint8Array) => b64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const readJson = (part: string) => JSON.parse(new TextDecoder().decode(unb64url(part)));
const random = () => b64url(crypto.getRandomValues(new Uint8Array(32)));

const key = (secret: string) =>
  crypto.subtle.importKey('raw', enc.encode(`editor-session:${secret}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);

const cookie = (name: string, value: string, maxAge: number, sameSite: 'Lax' | 'Strict') =>
  `${name}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=${sameSite}`;
const readCookie = (request: Request, name: string) =>
  request.headers.get('Cookie')?.split('; ').find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1);

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
function redirect(to: string, ...cookies: string[]) {
  const headers = new Headers({ Location: to, 'Cache-Control': 'no-store' });
  for (const c of cookies) headers.append('Set-Cookie', c);
  return new Response(null, { status: 302, headers });
}

async function signedIn(request: Request, secret: string) {
  const [data, sig] = (readCookie(request, SESSION) ?? '').split('.');
  if (!data || !sig) return false;
  try {
    return await crypto.subtle.verify('HMAC', await key(secret), unb64url(sig), enc.encode(data)) && readJson(data).exp > Date.now();
  } catch {
    return false;
  }
}

async function login(issuer: string, redirectUri: string) {
  const state = random();
  const verifier = random();
  const challenge = b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(verifier))));
  const query = new URLSearchParams({
    client_id: CLIENT, response_type: 'code', scope: 'openid', redirect_uri: redirectUri,
    state, code_challenge: challenge, code_challenge_method: 'S256',
  });
  // Lax, not Strict: a Google sign-in comes back from another site
  return redirect(`${issuer}/protocol/openid-connect/auth?${query}`, cookie(LOGIN, `${state}.${verifier}`, 600, 'Lax'));
}

async function callback(request: Request, issuer: string, redirectUri: string, secret: string) {
  const query = new URL(request.url).searchParams;
  const [state, verifier] = (readCookie(request, LOGIN) ?? '').split('.');
  const clear = cookie(LOGIN, '', 0, 'Lax');
  const failed = redirect('/edit/?error=login', clear);
  if (!state || !verifier || query.get('state') !== state || !query.get('code')) return failed;

  const r = await fetch(`${issuer}/protocol/openid-connect/token`, {
    method: 'POST',
    headers: { 'User-Agent': AGENT },
    body: new URLSearchParams({
      grant_type: 'authorization_code', client_id: CLIENT, client_secret: secret,
      code: query.get('code')!, redirect_uri: redirectUri, code_verifier: verifier,
    }),
  });
  if (!r.ok) {
    console.error('token request failed', r.status);
    return failed;
  }
  // The token comes straight from Keycloak over TLS, so its signature needs no check (OIDC Core 3.1.3.7).
  const { access_token } = await r.json() as { access_token: string };
  const claims = readJson(access_token.split('.')[1]);
  if (claims.iss !== issuer || claims.azp !== CLIENT) return failed;
  if (!claims.resource_access?.[CLIENT]?.roles?.includes(ROLE)) return redirect('/edit/?error=role', clear);

  const data = b64url(enc.encode(JSON.stringify({ exp: Date.now() + HOURS * 3600_000 })));
  const sig = b64url(new Uint8Array(await crypto.subtle.sign('HMAC', await key(secret), enc.encode(data))));
  return redirect('/edit/', clear, cookie(SESSION, `${data}.${sig}`, HOURS * 3600, 'Strict'));
}

/** GitHub answers most errors with status 200 and `errors`; they are logged here, the caller only looks for its data. */
async function graphql(env: Env, query: string, variables: object): Promise<{ data?: any }> {
  const r = await fetch(`${env.GITHUB_API ?? 'https://api.github.com'}/graphql`, {
    method: 'POST', body: JSON.stringify({ query, variables }),
    headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': AGENT },
  });
  const d = await r.json().catch(() => null) as any;
  if (!r.ok || d?.errors) console.error('GitHub failed', r.status, JSON.stringify(d?.errors ?? null));
  return r.ok && d ? d : {};
}

async function listPosts(env: Env) {
  const [owner, name] = REPO.split('/');
  const query = `query($owner: String!, $name: String!, $path: String!) { repository(owner: $owner, name: $name) { object(expression: $path) {
    ... on Tree { entries { name object { ... on Tree { entries { name object { ... on Blob { oid text } } } } } } } } } }`;
  const d = await graphql(env, query, { owner, name, path: `${BRANCH}:src/content/blog` });
  const folders: { name: string; object: { entries?: { name: string; object: Blob }[] } }[] | undefined = d.data?.repository?.object?.entries;
  if (!folders) return json({ error: 'github' }, 502);
  return json(folders.flatMap((f) => (f.object.entries ?? []).filter((p) => p.name.endsWith('.md'))
    .map((p) => ({ lang: f.name, slug: p.name.slice(0, -3), sha: p.object.oid, text: p.object.text ?? '' }))));
}

// The build stops on a broken post and the site then stays on its old version, so the usual mistakes are caught here.
export function check(text: string): string | null {
  const fm = text.match(/^---\n([\s\S]*?)\n---(\n|$)/)?.[1];
  if (!fm) return 'frontmatter';
  for (const k of ['title', 'description', 'date']) if (!new RegExp(`^${k}:[ \\t]*\\S`, 'm').test(fm)) return k;
  if (!/^date:[ \t]*\d{4}-\d{2}-\d{2}(T[\d:.]+(Z|[+-]\d{2}:\d{2})?)?[ \t]*$/m.test(fm)) return 'date';
  if (/^(title|description):[ \t]*[^"'\s].*(:[ \t]| #|:$)/m.test(fm)) return 'quotes';
  if (!/^draft:[ \t]*true\b/m.test(fm) && !/^cover:[ \t]*\S/m.test(fm)) return 'cover';
  return null;
}

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const isImage = (v: unknown, start: string) => typeof v === 'string' && v.length < 3_000_000 && v.startsWith(start); // base64, about 2 MB

async function savePost(request: Request, env: Env) {
  // images: file name -> WebP for src/assets/blog/<slug>/, og: PNG for the link preview, both base64
  const { lang, slug, text: raw, sha, images = {}, og } = await request.json().catch(() => ({})) as Record<string, any>;
  if ((lang !== 'de' && lang !== 'en') || typeof slug !== 'string' || !SLUG.test(slug) || slug.length > 80
    || typeof raw !== 'string' || raw.length > 200_000 || (sha !== undefined && typeof sha !== 'string')
    || (og !== undefined && !isImage(og, 'iVBORw0KGgo')) || !images || typeof images !== 'object' || Object.keys(images).length > 20
    || !Object.entries(images).every(([name, data]) => name.endsWith('.webp') && SLUG.test(name.slice(0, -5)) && isImage(data, 'UklGR'))) return json({ error: 'input' }, 400);
  const text = raw.replace(/\r\n/g, '\n').trimEnd() + '\n';
  const problem = check(text);
  if (problem) return json({ error: problem }, 422);

  const post = `src/content/blog/${lang}/${slug}.md`, preview = `public/og/blog/${lang}-${slug}.png`;
  const additions = [
    { path: post, contents: b64(enc.encode(text)) },
    ...Object.entries(images).map(([name, contents]) => ({ path: `src/assets/blog/${slug}/${name}`, contents })),
    ...(og ? [{ path: preview, contents: og }] : []),
  ];
  // The build stops when a linked image is missing, or the preview image of a public post (scripts/check-og.mjs)
  const needed = [...new Set([...text.matchAll(/\.\.\/\.\.\/\.\.\/(assets\/[\w./-]+)/g)].map((m) => `src/${m[1]}`))];
  if (!/^draft:[ \t]*true\b/m.test(text.split('\n---')[0])) needed.push(preview);
  const missing = needed.filter((path) => !additions.some((f) => f.path === path));

  const [owner, name] = REPO.split('/');
  const object = (alias: string, path: string) => `${alias}: object(expression: ${JSON.stringify(`${BRANCH}:${path}`)}) { oid }`;
  const state = await graphql(env, `query($owner: String!, $name: String!) { repository(owner: $owner, name: $name) {
    ref(qualifiedName: "refs/heads/${BRANCH}") { target { oid } } ${object('post', post)} ${missing.map((path, i) => object(`f${i}`, path)).join(' ')} } }`, { owner, name });
  const repo = state.data?.repository;
  if (!repo?.ref) return json({ error: 'github' }, 502);
  // The post changed since it was opened, or a new post whose name exists already
  if ((repo.post?.oid ?? null) !== (sha ?? null)) return json({ error: 'conflict' }, 409);
  const lost = missing.find((_, i) => !repo[`f${i}`]);
  if (lost) return json({ error: lost === preview ? 'og' : 'image' }, 422);

  const saved = await graphql(env, 'mutation($input: CreateCommitOnBranchInput!, $post: String!) { createCommitOnBranch(input: $input) { commit { file(path: $post) { oid } } } }', {
    post,
    input: {
      branch: { repositoryNameWithOwner: REPO, branchName: BRANCH }, expectedHeadOid: repo.ref.target.oid,
      message: { headline: `content: ${sha ? 'update' : 'add'} ${lang}/${slug} in the editor` }, fileChanges: { additions },
    },
  });
  const oid = saved.data?.createCommitOnBranch?.commit?.file?.oid;
  return oid ? json({ sha: oid, text }) : json({ error: 'github' }, 502);
}

export const onRequest = async ({ request, env }: Context) => {
  const url = new URL(request.url);
  const route = `${request.method} ${url.pathname.replace(/^\/api\/editor\/?/, '').replace(/\/$/, '')}`;
  const secret = env.OIDC_CLIENT_SECRET;
  if (!secret || !env.GITHUB_TOKEN) return json({ error: 'setup' }, 503);
  const issuer = env.OIDC_ISSUER ?? 'https://auth.yfserver.de/realms/yfserver';
  const redirectUri = `${url.origin}/api/editor/callback`;

  if (route === 'GET login') return login(issuer, redirectUri);
  if (route === 'GET callback') return callback(request, issuer, redirectUri, secret);
  if (route === 'GET logout') {
    const query = new URLSearchParams({ client_id: CLIENT, post_logout_redirect_uri: `${url.origin}/edit/` });
    return redirect(`${issuer}/protocol/openid-connect/logout?${query}`, cookie(SESSION, '', 0, 'Strict'));
  }
  if (route !== 'GET posts' && route !== 'PUT posts') return json({ error: 'not found' }, 404);
  if (!await signedIn(request, secret)) return json({ error: 'login' }, 401);
  if (route === 'GET posts') return listPosts(env);
  // The other *.yfserver.de apps count as the same site for SameSite cookies, so the origin is checked too
  if (request.headers.get('Origin') !== url.origin) return json({ error: 'origin' }, 403);
  return savePost(request, env);
};
