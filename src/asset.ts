import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const versions = new Map<string, string>();

/** URL of a file in public/ plus `?v=<content hash>`: browsers cache static files for hours,
 *  so a changed file needs a new URL. Runs at build time only. */
export function asset(path: string): string {
  let v = versions.get(path);
  if (!v) {
    v = createHash('sha1').update(readFileSync(`public${path}`)).digest('hex').slice(0, 10);
    versions.set(path, v);
  }
  return `${path}?v=${v}`;
}
