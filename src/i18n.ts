export const langs = ['de', 'en'] as const;
export type Lang = (typeof langs)[number];

export const t = {
  de: {
    locale: 'de-DE',
    tagline: 'Projekte, ein Homeserver und was beim Basteln so schiefgeht.',
    posts: 'Beiträge',
    empty: 'Noch keine Beiträge.',
    back: '← Alle Beiträge',
    minutes: 'Min.',
    language: 'Sprache',
  },
  en: {
    locale: 'en-GB',
    tagline: 'Projects, a home server and what goes wrong while tinkering.',
    posts: 'Posts',
    empty: 'No posts yet.',
    back: '← All posts',
    minutes: 'min read',
    language: 'Language',
  },
} satisfies Record<Lang, Record<string, string>>;

export const other = (lang: Lang): Lang => (lang === 'de' ? 'en' : 'de');

// German is the default and has no prefix: /slug/ vs. /en/slug/
export const url = (lang: Lang, slug = '') => (lang === 'de' ? '/' : '/en/') + (slug ? slug + '/' : '');

// short: "28. Nov." for the post list, long: "28. November 2026" on the post
export const formatDate = (lang: Lang, date: Date, short = false) =>
  new Intl.DateTimeFormat(t[lang].locale, short ? { day: 'numeric', month: 'short', timeZone: 'Europe/Berlin' } : { dateStyle: 'long', timeZone: 'Europe/Berlin' }).format(date);
