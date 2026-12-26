// npm test: a post must survive the visual editor. What nobody changed keeps its exact text.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { canEditVisually, getField, getTags, joinPost, parseBody, serializeBody, setField, setTags, splitPost } from '../src/editor/markdown.ts';

const posts = ['de', 'en'].flatMap((lang) => readdirSync(`src/content/blog/${lang}`)
  .map((f) => [`${lang}/${f}`, readFileSync(`src/content/blog/${lang}/${f}`, 'utf8').replaceAll('\r\n', '\n')]));
const paragraph = (text, marks) => ({ type: 'paragraph', content: [{ type: 'text', text, marks }] });

test('opening and saving a post changes nothing', () => {
  for (const [name, text] of posts) {
    const { head, body } = splitPost(text);
    assert.ok(canEditVisually(body), name);
    assert.equal(joinPost(setTags(setField(head, 'title', getField(head, 'title')), getTags(head)), serializeBody(parseBody(body), body)), text, name);
  }
});

test('a new paragraph leaves every other line of every post alone', () => {
  for (const [name, text] of posts) {
    const { body } = splitPost(text);
    const doc = parseBody(body);
    doc.content.push(paragraph('Ganz neu & schön'));
    assert.equal(serializeBody(doc, body), `${body.trimEnd()}\n\nGanz neu & schön\n`, name);
  }
});

test('rewritten blocks keep their meaning', () => {
  // Without the original text every block goes through the serializer, as if all of them had been edited
  for (const [name, text] of posts) {
    const { body } = splitPost(text);
    const again = parseBody(serializeBody(parseBody(body), ''));
    assert.deepEqual(plain(again), plain(parseBody(body)), name);
  }
});
// Order of marks and padding do not matter
const plain = (node) => ({ type: node.type, attrs: node.attrs, text: node.text, marks: (node.marks ?? []).map((m) => JSON.stringify(m)).sort(), content: node.content?.map(plain) });

test('text that looks like code or HTML comes back unchanged', () => {
  for (const t of ['a < b && c > d', '<script>alert(1)</script>', 'AT&T &amp; Co', '1 * 2 * 3', '# kein Titel', '- keine Liste', 'snake_case_name', '[x](y)', '~10 `ms`', '1. kein Punkt', '---', '===', '+ x', '> y', '~~~', '```', '-5 Grad', '2026. Ein Jahr', '#hashtag', '![x](y)', 'https://yfserver.de/a_b_c']) {
    const back = parseBody(serializeBody({ type: 'doc', content: [paragraph(t)] }, ''));
    assert.equal(back.content.length, 1, t);
    assert.equal(back.content[0].type, 'paragraph', t);
    assert.equal(back.content[0].content.map((n) => n.text).join(''), t);
  }
  const cell = (type, text) => ({ type, content: [paragraph(text)] });
  const table = parseBody(serializeBody({ type: 'doc', content: [{ type: 'table', content: [{ type: 'tableRow', content: [cell('tableHeader', 'a|b')] }, { type: 'tableRow', content: [cell('tableCell', 'c & d')] }] }] }, '')).content[0];
  assert.deepEqual(table.content.map((r) => r.content.map((c) => c.content[0].content[0].text)), [['a|b'], ['c & d']]);
  const code = { type: 'doc', content: [{ type: 'codeBlock', attrs: { language: 'html' }, content: [{ type: 'text', text: '<b>&amp; & ok</b>' }] }] };
  assert.equal(parseBody(serializeBody(code, '')).content[0].content[0].text, '<b>&amp; & ok</b>');
});

test('posts with content the editor would lose are not opened in it', () => {
  for (const t of ['a <kbd>x</kbd>', '<div>x</div>', '[a]: https://yfserver.de', '- [ ] a', '# a', '#### a']) assert.equal(canEditVisually(t), false, t);
});

test('head fields', () => {
  const head = 'title: Alt\ndescription: "Mit: Punkt"\ndate: 2026-12-26\ntags: [KI, GitHub]\nproject: x\ndraft: true';
  assert.equal(getField(head, 'description'), 'Mit: Punkt');
  assert.equal(setField(head, 'description', 'Mit: Punkt'), head);
  for (const v of ['Neu: "schön"', '2026', "It's", '- a', 'true', 'C# $& $1', '']) assert.equal(getField(setField(head, 'title', v), 'title'), v);
  assert.match(setField(head, 'title', 'Neu: x'), /^title: "Neu: x"\n/);
  assert.equal(setField(head, 'draft', null), head.replace('\ndraft: true', ''));
  assert.equal(setField(setField(head, 'draft', null), 'draft', 'true'), head);
  assert.match(setField(head, 'date', '2027-01-02'), /^date: 2027-01-02$/m);
  assert.deepEqual(getTags(setTags(head, ['C#', 'Self-Hosting'])), ['C#', 'Self-Hosting']);
});
