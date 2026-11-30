// GET /en/changelog.xml: English changelog feed of the store apps, built live (see src/store.ts).
import { changelogRss } from '../../src/store';

export const onRequestGet = async ({ request }: { request: Request }) =>
  new Response(await changelogRss('en', new URL(request.url).origin), {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=900' },
  });
