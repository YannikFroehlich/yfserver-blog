export const langs = ['de', 'en'] as const;
export type Lang = (typeof langs)[number];

export const site = {
  name: 'Yannik Fröhlich',
  email: 'kontakt@yfserver.de',
  github: 'https://github.com/YannikFroehlich',
};

export const t = {
  de: {
    locale: 'de-DE',
    role: 'Softwareentwicklung · Web, Windows, Android · Self-Hosting',
    intro: 'Ich entwickle Web-Apps, Windows-Tools und Android-Apps und betreibe die Infrastruktur dafür selbst: vom Datenbankschema über das Frontend bis zum Server, auf dem alles läuft.',
    seeProjects: 'Projekte ansehen',
    writeMe: 'E-Mail schreiben',
    featured: 'Ausgewählte Projekte',
    more: 'Weitere Projekte',
    career: 'Werdegang',
    today: 'heute',
    stack: 'Technologien',
    latest: 'Neu im Blog',
    allPosts: 'Alle Beiträge →',
    contactTitle: 'Lust auf ein Gespräch?',
    contactText: 'Ich freue mich über Nachrichten zu Jobs, Projekten oder Fragen zu etwas, das du hier gesehen hast.',
    live: 'Live ansehen',
    code: 'Code',
    details: 'Details',
    privateRepo: 'Code privat',
    groups: { server: 'Web-Apps', windows: 'Windows', android: 'Android', web: 'Web' },
    blogTagline: 'Projekte, ein Homeserver und was beim Basteln so schiefgeht.',
    empty: 'Noch keine Beiträge.',
    back: '← Alle Beiträge',
    backHome: '← Zur Startseite',
    minutes: 'Min.',
    language: 'Sprache',
    nav: { projects: 'Projekte', blog: 'Blog' },
  },
  en: {
    locale: 'en-GB',
    role: 'Software development · Web, Windows, Android · Self-hosting',
    intro: 'I build web apps, Windows tools and Android apps and run the infrastructure for them myself: from the database schema and the frontend to the server everything runs on.',
    seeProjects: 'See projects',
    writeMe: 'Send an email',
    featured: 'Selected projects',
    more: 'More projects',
    career: 'Background',
    today: 'present',
    stack: 'Technologies',
    latest: 'Latest posts',
    allPosts: 'All posts →',
    contactTitle: 'Want to talk?',
    contactText: 'I am happy to hear about jobs, projects or questions about anything you saw here.',
    live: 'Open live',
    code: 'Code',
    details: 'Details',
    privateRepo: 'Private code',
    groups: { server: 'Web apps', windows: 'Windows', android: 'Android', web: 'Web' },
    blogTagline: 'Projects, a home server and what goes wrong while tinkering.',
    empty: 'No posts yet.',
    back: '← All posts',
    backHome: '← Home',
    minutes: 'min read',
    language: 'Language',
    nav: { projects: 'Projects', blog: 'Blog' },
  },
};

export const other = (lang: Lang): Lang => (lang === 'de' ? 'en' : 'de');

// German is the default and has no prefix: /blog/x/ vs. /en/blog/x/
export const url = (lang: Lang, path = '') => (lang === 'de' ? '/' : '/en/') + (path ? path + '/' : '');

// short: "28. Nov." for the post list, long: "28. November 2026" on the post
export const formatDate = (lang: Lang, date: Date, short = false) =>
  new Intl.DateTimeFormat(t[lang].locale, short ? { day: 'numeric', month: 'short', timeZone: 'Europe/Berlin' } : { dateStyle: 'long', timeZone: 'Europe/Berlin' }).format(date);
