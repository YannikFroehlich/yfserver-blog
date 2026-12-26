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

let claims, calls, ogStatus, putStatus, challenge;
globalThis.fetch = async (url, init = {}) => {
  calls.push({ url, ...init });
  if (url === `${issuer}/protocol/openid-connect/token`) {
    assert.equal(createHash('sha256').update(init.body.get('code_verifier')).digest('base64url'), challenge);
    assert.equal(init.body.get('redirect_uri'), `${origin}/api/editor/callback`);
    return Response.json({ access_token: `x.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.x` });
  }
  assert.ok(url.startsWith('https://api.github.com/'), url);
  assert.equal(init.headers.Authorization, 'Bearer test-token');
  if (init.method === 'HEAD') return new Response(null, { status: ogStatus });
  if (init.method === 'PUT') return Response.json({ content: { sha: 'new' } }, { status: putStatus });
  return Response.json({ data: { repository: { object: { entries: [{ name: 'de', object: { entries: [{ name: 'a.md', object: { oid: '1', text: post } }] } }] } } } });
};
beforeEach(() => {
  calls = [];
  ogStatus = putStatus = 200;
  claims = { iss: issuer, azp: 'yfserver-blog', resource_access: { 'yfserver-blog': { roles: ['editor'] } } };
});

const call = (path, { method = 'GET', cookie = '', headers = {}, body } = {}, e = env) =>
  onRequest({ env: e, request: new Request(`${origin}/api/editor/${path}`, { method, headers: { Cookie: cookie, ...headers }, body: body && JSON.stringify(body) }) });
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
  const put = calls.at(-1), body = JSON.parse(put.body);
  assert.ok(put.url.endsWith('/contents/src/content/blog/de/a.md'));
  assert.equal(Buffer.from(body.content, 'base64').toString(), post);
  assert.deepEqual([body.branch, body.sha], ['main', '1']);
});

test('other origins and paths outside the blog folder are rejected', async () => {
  for (const headers of [{}, { Origin: 'https://lunora.yfserver.de' }]) assert.equal((await save({}, headers)).status, 403);
  for (const bad of [{ slug: '../../x' }, { slug: 'a/b' }, { slug: '' }, { lang: '..' }, { text: 1 }]) assert.equal((await save(bad)).status, 400);
  assert.ok(!calls.some((c) => c.method === 'PUT'));
});

test('conflicts and posts that would stop the build are not saved', async () => {
  putStatus = 409;
  assert.equal((await save({})).status, 409);
  const live = post.replace('draft: true', 'cover: ./cover.webp');
  ogStatus = 404;
  assert.equal((await (await save({ text: live })).json()).error, 'og');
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
