export const langs = ['de', 'en'] as const;
export type Lang = (typeof langs)[number];

export const t = {
  de: {
    locale: 'de-DE',
    tagline: 'Projekte, Homeserver und was beim Basteln so schiefgeht.',
    posts: 'Beiträge',
    empty: 'Noch keine Beiträge.',
    back: '← Alle Beiträge',
    switchTo: 'English',
    theme: 'Farbmodus',
    light: 'hell',
    dark: 'dunkel',
  },
  en: {
    locale: 'en-GB',
    tagline: 'Projects, a home server and what goes wrong while tinkering.',
    posts: 'Posts',
    empty: 'No posts yet.',
    back: '← All posts',
    switchTo: 'Deutsch',
    theme: 'Color mode',
    light: 'light',
    dark: 'dark',
  },
} satisfies Record<Lang, Record<string, string>>;

export const other = (lang: Lang): Lang => (lang === 'de' ? 'en' : 'de');

// German is the default and has no prefix: /slug/ vs. /en/slug/
export const url = (lang: Lang, slug = '') => (lang === 'de' ? '/' : '/en/') + (slug ? slug + '/' : '');

export const formatDate = (lang: Lang, date: Date) =>
  new Intl.DateTimeFormat(t[lang].locale, { dateStyle: 'long', timeZone: 'Europe/Berlin' }).format(date);
