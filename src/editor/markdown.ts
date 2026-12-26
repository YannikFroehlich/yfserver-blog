// Post file <-> visual editor (/edit/). What was not changed in the editor keeps its exact Markdown:
// the head is edited line by line, the body block by block.
import type { JSONContent } from '@tiptap/core';
import Image from '@tiptap/extension-image';
import { Paragraph } from '@tiptap/extension-paragraph';
import { TableKit } from '@tiptap/extension-table';
import { MarkdownManager } from '@tiptap/markdown';
import StarterKit from '@tiptap/starter-kit';

// Posts link their images relative to the Markdown file; the browser gets them from the public repo.
const RELATIVE = '../../../assets/';
const REPO = 'https://raw.githubusercontent.com/YannikFroehlich/yfserver-blog/main/src/assets/';
/** Path in the post -> URL of an image added in this browser. The repo shows it only after the save, and a few minutes late. */
export const added = new Map<string, string>();
export const assetPath = (slug: string, file: string) => `${RELATIVE}blog/${slug}/${file}`;
export const imageUrl = (src: string) => added.get(src) ?? (src.startsWith(RELATIVE) ? REPO + src.slice(RELATIVE.length) : src);
// Back again when an image is moved or copied inside the text
const imagePath = (src: string) => src.startsWith(REPO) ? RELATIVE + src.slice(REPO.length)
  : [...added].find(([, url]) => url === src)?.[0] ?? src;

// The serializer escapes *, _ and the like, but not what turns the start of a line into a heading, a list or a rule
const escapeLineStart = (md: string) => md.replace(/^(\d+)(?=[.)](?:\s|$))|^(?=#{1,6}(?:\s|$)|[-+](?:\s|$)|(?:-+|=+)\s*$)/gm, '$1\\');

export const extensions = [
  // Underline has no Markdown; posts start at h2, the title is the h1
  StarterKit.configure({ paragraph: false, underline: false, heading: { levels: [2, 3] }, link: { openOnClick: false, autolink: false, defaultProtocol: 'https' } }),
  Paragraph.extend({ renderMarkdown: (node, h) => escapeLineStart(h.renderChildren(node.content ?? [])) }),
  TableKit,
  Image.extend({
    addAttributes() {
      return {
        ...this.parent?.(),
        src: { default: null, parseHTML: (el) => imagePath(el.getAttribute('src') ?? ''), renderHTML: (a) => ({ src: imageUrl(a.src ?? '') }) },
      };
    },
  }),
];
const manager = new MarkdownManager({ extensions });

export const parseBody = (body: string): JSONContent => manager.parse(body);

const block = (node: JSONContent) => manager.serialize({ type: 'doc', content: [node] }).trim()
  // The serializer writes every & as &amp;. Only needed where an entity would follow; code stays as it is.
  .replace(/(`+)[\s\S]*?\1|&amp;(?![a-z\d#]+;)/gi, (m) => m.startsWith('`') ? m : '&')
  // A bare address becomes a link on the page, so it must not contain escapes
  .replace(/https?:\/\/[^\s)\]]+/g, (m) => m.replaceAll('\\_', '_'));

/** Things the visual editor does not know and would lose: HTML, link definitions, task lists, other heading levels. */
export function canEditVisually(body: string): boolean {
  let ok = true;
  manager.instance.walkTokens(manager.instance.lexer(body), (t) => {
    if (t.type === 'html' || t.type === 'def' || (t.type === 'list_item' && t.task) || (t.type === 'heading' && t.depth !== 2 && t.depth !== 3)) ok = false;
  });
  return ok;
}

export function serializeBody(doc: JSONContent, original: string): string {
  const known = new Map<string, string>();
  for (const token of manager.instance.lexer(original)) {
    const raw = token.raw.trim();
    const nodes = raw ? parseBody(raw).content ?? [] : [];
    if (nodes.length === 1) known.set(block(nodes[0]), raw);
  }
  const text = (doc.content ?? []).map((node) => {
    const md = block(node);
    return known.get(md) ?? md;
  }).filter(Boolean).join('\n\n');
  return text === original.trim() ? original : text + '\n';
}

export function splitPost(text: string) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n*/);
  return { head: m?.[1] ?? '', body: m ? text.slice(m[0].length) : text };
}
export const joinPost = (head: string, body: string) => `---\n${head}\n---\n\n${body}`;

const line = (name: string) => new RegExp(`^${name}:[ \\t]*(.*)$`, 'm');

export function getField(head: string, name: string): string {
  const raw = head.match(line(name))?.[1].trim() ?? '';
  if (raw.startsWith("'")) return raw.slice(1, -1).replaceAll("''", "'");
  if (!raw.startsWith('"')) return raw;
  try { return JSON.parse(raw); } catch { return raw.slice(1, -1); }
}

// YAML reads these as something else than plain text
const needsQuotes = (v: string) => /^[\s"'#&*!|>%@`{}[\],?-]|:(\s|$)|\s#|\s$/.test(v) || /^(true|false|null|yes|no|on|off|~|[\d.,:+\-_ ]+)$/i.test(v);

/** null removes the line. Untouched values keep their spelling, a new field goes to the end. */
export function setField(head: string, name: string, value: string | null): string {
  const quote = (v: string) => (name === 'title' || name === 'description') && needsQuotes(v) ? JSON.stringify(v) : v;
  if (value === null) return head.replace(new RegExp(`^${name}:.*\\n?`, 'm'), '').trimEnd();
  if (line(name).test(head)) return getField(head, name) === value ? head : head.replace(line(name), () => `${name}: ${quote(value)}`.trimEnd());
  return `${head}\n${name}: ${quote(value)}`;
}

export const getTags = (head: string) => getField(head, 'tags').replace(/^\[|\]$/g, '').split(',').map((t) => t.trim().replace(/^(["'])(.*)\1$/, '$2')).filter(Boolean);
export function setTags(head: string, tags: string[]): string {
  if (tags.join() === getTags(head).join()) return head;
  const value = `tags: [${tags.map((t) => /^[\p{L}\d][\p{L}\d .+/-]*$/u.test(t) ? t : JSON.stringify(t)).join(', ')}]`;
  return line('tags').test(head) ? head.replace(line('tags'), () => value) : `${head}\n${value}`;
}
