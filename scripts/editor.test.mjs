// npm test: sign-in and saving of the editor against a fake Keycloak and a fake GitHub.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { test, beforeEach } from 'node:test';
import { check, onRequest } from '../functions/api/editor/[[path]].ts';

const origin = 'https://yfserver.de';
const issuer = 'https://auth.yfserver.de/realms/yfserver';
const env = { OIDC_CLIENT_SECRET: 'test-secret', GITHUB_TOKEN: 'test-token' };
const post = '---\ntitle: Test\ndescription: Text\ndate: 2026-12-26\ndraft: true\n---\n\nHällo\n';

let claims, calls, files, challenge; // files: what exists on main besides the post
globalThis.fetch = async (url, init = {}) => {
  calls.push({ url, ...init });
  if (url === `${issuer}/protocol/openid-connect/token`) {
    assert.equal(createHash('sha256').update(init.body.get('code_verifier')).digest('base64url'), challenge);
    assert.equal(init.body.get('redirect_uri'), `${origin}/api/editor/callback`);
    return Response.json({ access_token: `x.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.x` });
  }
  assert.ok(url.startsWith('https://api.github.com/'), url);
  assert.equal(init.headers.Authorization, 'Bearer test-token');
  const { query, variables } = JSON.parse(init.body);
  if (query.startsWith('mutation')) return Response.json({ data: { createCommitOnBranch: { commit: { file: { oid: 'new' } } } } });
  if (query.includes('entries')) return Response.json({ data: { repository: { object: { entries: [{ name: 'de', object: { entries: [{ name: 'a.md', object: { oid: '1', text: post } }] } }] } } } });
  const repository = { ref: { target: { oid: 'head' } } };
  for (const [, alias, path] of query.matchAll(/(\w+): object\(expression: "main:([^"]+)"/g)) repository[alias] = files[path] ? { oid: files[path] } : null;
  return Response.json({ data: { repository } });
};
beforeEach(() => {
  calls = [];
  files = { 'src/content/blog/de/a.md': '1' };
  claims = { iss: issuer, azp: 'yfserver-blog', resource_access: { 'yfserver-blog': { roles: ['editor'] } } };
});

const call = (path, { method = 'GET', cookie = '', headers = {}, body } = {}, e = env) =>
  onRequest({ env: e, request: new Request(`${origin}/api/editor/${path}`, { method, headers: { Cookie: cookie, ...headers }, body: body && JSON.stringify(body) }) });
const commit = () => calls.map((c) => typeof c.body === 'string' && JSON.parse(c.body)).find((b) => b?.query?.startsWith('mutation'))?.variables.input;
const cookies = (r) => r.headers.getSetCookie().filter((c) => !c.includes('Max-Age=0;')).map((c) => c.split(';')[0]).join('; ');

async function signIn(state) {
  const start = await call('login');
  const query = new URL(start.headers.get('Location')).searchParams;
  challenge = query.get('code_challenge');
  return call(`callback?code=c&state=${state ?? query.get('state')}`, { cookie: cookies(start) });
}
const save = async (body, headers = { Origin: origin }) =>
  call('posts', { method: 'PUT', cookie: cookies(await signIn()), headers, body: { lang: 'de', slug: 'a', text: post, ...body } });

test('nothing works without the two secrets', async () => {
  for (const path of ['login', 'posts']) assert.equal((await call(path, {}, { OIDC_CLIENT_SECRET: 'x' })).status, 503);
});

test('the editor role opens the list', async () => {
  const r = await signIn();
  assert.equal(r.headers.get('Location'), '/edit/');
  const list = await call('posts', { cookie: cookies(r) });
  assert.deepEqual(await list.json(), [{ lang: 'de', slug: 'a', sha: '1', text: post }]);
});

test('no session without the role, for another client or with a wrong state', async () => {
  claims.resource_access = {};
  assert.equal((await signIn()).headers.get('Location'), '/edit/?error=role');
  assert.equal(cookies(await signIn()), '');
  claims = { iss: issuer, azp: 'lunora', resource_access: { 'yfserver-blog': { roles: ['editor'] } } };
  assert.equal(cookies(await signIn()), '');
  assert.equal(cookies(await signIn('wrong')), '');
});

test('missing, forged and expired sessions are rejected', async () => {
  const good = cookies(await signIn());
  const forged = Buffer.from(JSON.stringify({ exp: Date.now() * 2 })).toString('base64url');
  for (const cookie of ['', good.replace(/=[^.]+/, `=${forged}`), good.split('.')[0], `${good.split('.')[0]}.%%`])
    assert.equal((await call('posts', { cookie })).status, 401);
  assert.equal((await call('posts', { cookie: good }, { ...env, OIDC_CLIENT_SECRET: 'other' })).status, 401);
  const now = Date.now;
  Date.now = () => now() + 9 * 3600_000;
  try { assert.equal((await call('posts', { cookie: good })).status, 401); } finally { Date.now = now; }
});

test('a save becomes a commit on main', async () => {
  const r = await save({ sha: '1', text: post.replaceAll('\n', '\r\n') });
  assert.equal(r.status, 200);
  const { branch, expectedHeadOid, fileChanges: { additions } } = commit();
  assert.deepEqual([branch.branchName, expectedHeadOid, additions.length], ['main', 'head', 1]);
  assert.equal(additions[0].path, 'src/content/blog/de/a.md');
  assert.equal(Buffer.from(additions[0].contents, 'base64').toString(), post);
  assert.deepEqual(await r.json(), { sha: 'new', text: post });
});

test('new images and the preview are part of the same commit', async () => {
  const text = post.replace('draft: true', 'cover: ../../../assets/blog/a/cover.webp') + '\n![x](../../../assets/blog/a/x-1.webp)\n';
  const images = { 'cover.webp': 'UklGRa', 'x-1.webp': 'UklGRb' };
  assert.equal((await (await save({ sha: '1', text, images })).json()).error, 'og');
  assert.equal((await (await save({ sha: '1', text, images: { 'cover.webp': 'UklGRa' }, og: 'iVBORw0KGgo' })).json()).error, 'image');
  assert.equal(commit(), undefined);
  assert.equal((await save({ sha: '1', text, images, og: 'iVBORw0KGgo' })).status, 200);
  assert.deepEqual(commit().fileChanges.additions.map((f) => f.path),
    ['src/content/blog/de/a.md', 'src/assets/blog/a/cover.webp', 'src/assets/blog/a/x-1.webp', 'public/og/blog/de-a.png']);
  files['src/assets/blog/a/cover.webp'] = files['src/assets/blog/a/x-1.webp'] = files['public/og/blog/de-a.png'] = '2';
  assert.equal((await save({ sha: '1', text })).status, 200);
});

test('other origins and paths outside the blog folder are rejected', async () => {
  for (const headers of [{}, { Origin: 'https://lunora.yfserver.de' }]) assert.equal((await save({}, headers)).status, 403);
  for (const bad of [{ slug: '../../x' }, { slug: 'a/b' }, { slug: '' }, { lang: '..' }, { text: 1 },
    { images: { '../x.webp': 'UklGRa' } }, { images: { 'x.svg': 'UklGRa' } }, { images: { 'x.webp': 'PHN2Zz4' } }, { images: null }, { og: 'PHN2Zz4' }]) assert.equal((await save(bad)).status, 400);
  assert.equal(commit(), undefined);
});

test('conflicts and posts that would stop the build are not saved', async () => {
  for (const sha of [undefined, 'old']) assert.equal((await save({ sha })).status, 409);
  files = {};
  assert.equal((await save({ sha: '1' })).status, 409);
  assert.equal(commit(), undefined);
  const live = post.replace('draft: true', 'cover: ./cover.webp');
  assert.equal(check(live), null);
  assert.equal(check(post.replace('draft: true\n', '')), 'cover');
  assert.equal(check(post.replace('title: Test', 'title: A: B')), 'quotes');
  assert.equal(check(post.replace('title: Test', 'title: ')), 'title');
  assert.equal(check('no head'), 'frontmatter');
});

test('every existing post passes the check', () => {
  for (const lang of ['de', 'en']) for (const f of readdirSync(`src/content/blog/${lang}`))
    assert.equal(check(readFileSync(`src/content/blog/${lang}/${f}`, 'utf8').replaceAll('\r\n', '\n')), null, `${lang}/${f}`);
});
