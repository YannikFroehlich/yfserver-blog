// All projects in one place. `name` = exact GitHub repo name (homeserver: repo is private yfserver-infra). Featured ones get a card on the home page and a detail page
// (text in src/content/projects/<lang>/<slug>.md); the rest are listed compactly by group.
export type Group = 'server' | 'windows' | 'android' | 'games' | 'web';

export interface Project {
  slug: string;
  name: string;
  year: number;
  group: Group;
  featured?: boolean;     // has a detail page
  top?: boolean;          // one of the five on the home page, the first of them gets the wide card
  icon?: string;          // file in public/icons/
  color?: string;         // card accent
  tech: string[];
  live?: string;
  repo?: string;          // only public repos
  summary: { de: string; en: string };
  screens?: { de: string; en: string }[];  // captions; images are public/screens/<slug>-<n>.webp, n from 1
  store?: string;         // Android package in the YFAppstore: link + live version and downloads (StoreBadge)
  win?: string;           // GitHub repo in the store's windows.json: installer link + live version (StoreBadge)
}

const gh = (name: string) => `https://github.com/YannikFroehlich/${name}`;

export const projects: Project[] = [
  {
    slug: 'homeserver', name: 'yfsrv1 Homeserver', year: 2026, group: 'server', featured: true, top: true, icon: 'server.svg', color: '#8b8b87',
    tech: ['Linux', 'Docker', 'Keycloak', 'PostgreSQL', 'Nginx', 'Cloudflare'],
    summary: {
      de: 'Eigener Linux-Server, auf dem alle meine Web-Apps laufen: ein Login für alles, automatische Deploys, verschlüsselte Backups.',
      en: 'My own Linux server running all my web apps: one login for everything, automatic deploys, encrypted backups.',
    },
    screens: [
      { de: 'Das Portal my.yfserver.de mit Live-Status aller Apps', en: 'The portal my.yfserver.de with the live status of every app' },
    ],
  },
  {
    slug: 'roundrush', name: 'RoundRush', year: 2026, group: 'server', featured: true, top: true, icon: 'roundrush.svg', color: '#ff916b',
    tech: ['Angular', 'TypeScript', 'Django Channels', 'WebSockets', 'Redis'], live: 'https://roundrush.yfserver.de',
    summary: {
      de: 'Multiplayer-Spielshow im Browser mit über zehn Spielen in Echtzeit. Gäste spielen ohne Konto mit.',
      en: 'Browser-based multiplayer game show with more than ten real-time games. Guests can join without an account.',
    },
    screens: [
      { de: 'Startseite mit der Spieleauswahl', en: 'Home page with the game selection' },
      { de: 'Lobby: Code oder QR-Code teilen, Freunde treten bei', en: 'Lobby: share the code or QR code, friends join' },
    ],
  },
  {
    slug: 'lunora', name: 'Lunora', year: 2026, group: 'server', featured: true, top: true, icon: 'lunora.svg', color: '#c2a276',
    tech: ['Python', 'Django', 'PostgreSQL', 'JavaScript'], live: 'https://lunora.yfserver.de', repo: gh('Lunora'),
    summary: {
      de: 'Workspace-Dashboard mit Kalender, Gewohnheiten, Ticketsystem, Retrospektive, Planning Poker, Whiteboards und MCP-Server.',
      en: 'Workspace dashboard with calendar, habits, ticketing system, retrospectives, planning poker, whiteboards and MCP server.',
    },
    screens: [
      { de: 'Dashboard im Dunkelmodus mit Terminen, Aufgaben, Gewohnheiten und Wetter (Demo-Daten)', en: 'Dashboard in dark mode with appointments, tasks, habits and weather (demo data)' },
      { de: 'Gewohnheiten-Tracker mit Serien', en: 'Habit tracker with streaks' },
      { de: 'Ticketsystem mit Kanban-Board, Sprints und Backlog (Demo-Daten)', en: 'Ticketing system with Kanban board, sprints and backlog (demo data)' },
      { de: 'Retrospektive-Board mit Spalten, Voting und Maßnahmen (Demo-Daten)', en: 'Retrospective board with columns, voting and action items (demo data)' },
    ],
  },
  {
    slug: 'nexora', name: 'Nexora', year: 2026, group: 'server', featured: true, icon: 'nexora.svg', color: '#14b8a6',
    tech: ['Python', 'Django', 'JavaScript', 'OBS'], live: 'https://nexora.yfserver.de', repo: gh('Nexora'),
    summary: {
      de: 'Overlays für OBS im Browser gestalten. Ein Link pro Overlay, Änderungen erscheinen sofort im Stream.',
      en: 'Design OBS overlays in the browser. One link per overlay, changes show up in the stream instantly.',
    },
    screens: [
      { de: 'Overlays, wie sie im Stream erscheinen: Score, Challenge, Spotify, Follower-Ziel', en: 'Overlays as they appear on stream: score, challenge, Spotify, follower goal' },
      { de: 'Editor mit Live-Vorschau', en: 'Editor with live preview' },
    ],
  },
  {
    slug: 'mytools', name: 'MyTools', year: 2026, group: 'server', featured: true, icon: 'mytools.png', color: '#3b82f6',
    tech: ['Python', 'Django', 'Redis', 'Docker'], live: 'https://mytools.yfserver.de', repo: gh('MyTools'),
    summary: {
      de: 'Persönliches Dashboard mit Widgets, Notizen, Datei-Share, Chats und Multiplayer-Minispielen.',
      en: 'Personal dashboard with widgets, notes, file sharing, chats and multiplayer mini games.',
    },
    screens: [
      { de: 'Startseite mit Verknüpfungen und Widgets (Demo-Daten)', en: 'Start page with shortcuts and widgets (demo data)' },
      { de: 'Notizen mit Tags und angepinnten Einträgen', en: 'Notes with tags and pinned entries' },
    ],
  },
  {
    slug: 'yfremote', name: 'YFRemote.Server', year: 2026, group: 'windows', featured: true, top: true, icon: 'yfremote.png', color: '#6366f1',
    tech: ['C#', '.NET', 'Angular', 'Kotlin', 'WebSocket'], repo: gh('YFRemote.Server'), store: 'de.yfserver.yfremote', win: 'YannikFroehlich/YFRemote.Server',
    summary: {
      de: 'Macht Handy oder Tablet zur Fernbedienung für den PC: Touchpad, Tastatur, Bildschirm, zweiter Monitor, Controller, OBS und Android-Homescreen-Widgets.',
      en: 'Turns a phone or tablet into a remote for the PC: touchpad, keyboard, screen, second monitor, controller, OBS and Android home screen widgets.',
    },
    screens: [
      { de: 'Android-App mit gefundenen PCs, Fernbedienung mit Medienleiste und Touchpad', en: 'Android app with the PCs it found, remote with media bar, and touchpad' },
      { de: 'Bildschirmansicht des PCs, virtuelle Tastatur und Live-Werte von CPU, GPU, RAM und Netzwerk', en: 'Screen view of the PC, virtual keyboard and live CPU, GPU, RAM and network stats' },
      { de: 'Lautstärkemixer pro App, OBS-Steuerung (Stream, Aufnahme, Szenen, Quellen) und Präsentationsmodus', en: 'Per-app volume mixer, OBS control (stream, recording, scenes, sources) and presentation mode' },
      { de: 'Controller-Modus: das Handy wird zum Xbox-Controller für Spiele am PC', en: 'Controller mode: the phone becomes an Xbox controller for PC games' },
      { de: 'Controller-Editor: jede Taste und jeder Stick lässt sich verschieben, skalieren oder ausblenden', en: 'Controller editor: every button and stick can be moved, resized or hidden' },
      { de: 'Eigene Tasten frei im Raster anordnen, Symbol wählen, Energie-Aktionen mit Rückfrage', en: 'Arrange your own buttons on a grid, pick an icon, power actions with confirmation' },
      { de: 'Einstellungen: Maus und Scrollen, Tabs ein- und ausblenden, Layout-Profile mit JSON-Export', en: 'Settings: mouse and scrolling, show and hide tabs, layout profiles with JSON export' },
      { de: 'Drei Stile für dieselbe Oberfläche: Standard, Futuristisch, Minimalistisch', en: 'Three styles for the same interface: Standard, Futuristic, Minimal' },
      { de: 'Android-App: das Handy selbst fernsteuern lassen, Bluetooth-Controller, Verbindungsmenü', en: 'Android app: let the phone itself be remote-controlled, Bluetooth controller, connection menu' },
      { de: 'Zweiter Monitor und Zeichentablett (Beta): Tablet als erweiterter Bildschirm oder Stift-Tablett für den PC', en: 'Second monitor and drawing tablet (beta): a tablet as an extended screen or pen tablet for the PC' },
    ],
  },
  {
    slug: 'yftowntycoon', name: 'YFTownTycoon', year: 2026, group: 'games', featured: true, icon: 'yftowntycoon.png', color: '#b45309',
    tech: ['Godot 4', 'GDScript', 'GLSL', 'Android'], store: 'de.yfserver.stadttycoon',
    summary: {
      de: 'Mittelalterliches Aufbauspiel in 3D ohne Raster: Bezirke malen, und das Dorf wächst von selbst, von fünf Siedlern zur Reichsstadt.',
      en: 'Medieval builder in 3D without a grid: paint districts and the village grows by itself, from five settlers to an imperial city.',
    },
    screens: [
      { de: 'Ein gewachsenes Dorf in der Abendsonne', en: 'A grown village in the evening sun' },
      { de: 'Nacht im Fotomodus: In den Häusern brennt Licht', en: 'Night in photo mode: lights burn in the houses' },
      { de: 'Wohnbezirk malen: Hier bauen sich die Leute ihre Häuser', en: 'Painting a residential district: people build their houses here' },
      { de: 'Abholzungsbezirk: Nur hier werden Bäume gefällt', en: 'Woodcutting district: trees are only felled here' },
      { de: 'Bauen mit Karten, die das fertige Gebäude zeigen', en: 'Building with cards that show the finished building' },
      { de: 'Monumente wie die Kirche entstehen Teil für Teil', en: 'Monuments such as the church grow part by part' },
      { de: 'Fortschritt: neue Gebäude mit Gold oder Einfluss freischalten', en: 'Progress: open new buildings with gold or influence' },
      { de: 'Ein junges Dorf: Zu jedem Haus führt ein Weg', en: 'A young village: a path leads to every house' },
    ],
  },
  {
    slug: 'labryothek', name: 'Labryothek', year: 2026, group: 'games', featured: true, top: true, icon: 'labryothek.svg', color: '#d9a441',
    tech: ['Godot 4', 'C#', '.NET', 'GLSL', 'Windows', 'Android'], repo: gh('Labryothek-Godot'), store: 'de.yfserver.labryothek', win: 'YannikFroehlich/Labryothek-Godot',
    summary: {
      de: 'Horror-Labyrinth in 3D für Windows und Android: mit der Fackel durch eine verfluchte Bibliothek, das goldene Buch finden und dem Geist entkommen, allein oder zu zweit.',
      en: 'Horror maze in 3D for Windows and Android: through a haunted library with a torch, find the golden book and escape the ghost, alone or with a friend.',
    },
    screens: [
      { de: 'Kaminzimmer mit Ledersesseln und Bücherregalen', en: 'Room with a fireplace, leather armchairs and bookshelves' },
      { de: 'Der Geist jagt durch den Gang, am Bildrand läuft Tinte herein', en: 'The ghost hunts through the corridor while ink runs in from the edges' },
      { de: 'Mondlicht fällt durch ein Fenster in einen langen Büchergang', en: 'Moonlight falls through a window into a long corridor of books' },
      { de: 'Überflutetes Archiv im Keller mit Karteischränken und Kronleuchter', en: 'Flooded archive in the cellar with card cabinets and a chandelier' },
      { de: 'Am Ziel: das goldene Buch zwischen Kerzen im Keller', en: 'The goal: the golden book among candles in the cellar' },
      { de: 'Links die Spielfigur mit Fackel, rechts der Geist', en: 'The player with the torch on the left, the ghost on the right' },
      { de: 'Mods installieren: neue Oberflächen, Klänge und Labyrinthe aus der Liste im Spiel', en: 'Installing mods: new interfaces, sounds and mazes from the list in the game' },
      { de: 'Das Hauptmenü mit dem Mod „Blueprint“', en: 'The main menu with the mod “Blueprint”' },
      { de: 'Sternwarte: Mondlicht im Saal, über dem Glasdach die Sterne', en: 'Observatory: moonlight in the hall, the stars above the glass roof' },
      { de: 'Balthasar aus Messing bewegt sich nur, wenn niemand hinsieht', en: 'Balthasar of brass only moves while nobody looks at him' },
    ],
  },
  {
    slug: 'yfpaint', name: 'YFPaint', year: 2026, group: 'android', featured: true, icon: 'yfpaint.png', color: '#eab308',
    tech: ['Kotlin', 'Android', 'AGSL'], repo: gh('YFPaint'), store: 'de.yfserver.paint',
    summary: {
      de: 'Zeichen-App für Android-Handys und -Tablets (inkl. S Pen): druckempfindliche Pinsel, Ebenen, GPU-Effekte, Zeitraffer und 120 fps ohne UI-Framework.',
      en: 'Drawing app for Android phones and tablets (including S Pen): pressure-sensitive brushes, layers, GPU effects, time-lapse and 120 fps without a UI framework.',
    },
    screens: [
      { de: 'Leinwand mit schwebenden Werkzeugleisten', en: 'Canvas with floating toolbars' },
      { de: 'Pinselauswahl mit Probestrich für jede Vorlage', en: 'Brush picker with a sample stroke for every preset' },
      { de: 'Das Ebenen-Panel', en: 'The layers panel' },
      { de: 'Anpassungen und Filter als Kacheln, jede zeigt ihre Wirkung', en: 'Adjustments and filters as tiles, each showing what it does' },
    ],
  },
  {
    slug: 'yfnotes', name: 'YFNotes', year: 2026, group: 'android', featured: true, icon: 'yfnotes.png', color: '#0ea5e9',
    tech: ['Kotlin', 'Android', 'ML Kit'], repo: gh('YFNotes'), store: 'de.yfserver.notes',
    summary: { de: 'Handschrift-Notizen für Tablets mit S Pen: Vektor-Striche, endlose Leinwand, PDF-Import, Handschrift-Suche und Heimnetz-Sync.', en: 'Handwriting notes for tablets with S Pen: vector strokes, endless canvas, PDF import, on-device handwriting search and LAN sync.' },
    screens: [
      { de: 'Lasso: Geschriebenes umkreisen, dann verschieben, drehen oder umfärben', en: 'Lasso: circle what you wrote, then move, rotate or recolor it' },
      { de: 'PDF importieren und direkt darauf schreiben', en: 'Import a PDF and write straight on it' },
      { de: 'Endlose Leinwand auf kariertem Papier im dunklen Design', en: 'Endless canvas on squared paper in the dark theme' },
    ],
  },
  {
    slug: 'yftimetracker', name: 'YFTimeTracker', year: 2026, group: 'windows', featured: true, icon: 'yftimetracker.png', color: '#f97316',
    tech: ['C#', 'WinUI', 'PostgreSQL'], repo: gh('YFTimeTracker'), win: 'YannikFroehlich/YFTimeTracker',
    summary: { de: 'Erfasst Spielzeit automatisch und erkennt alle gängigen Spiele-Launcher, komplett lokal.', en: 'Tracks play time automatically and detects all common game launchers, fully local.' },
    screens: [
      { de: 'Dashboard: laufendes Spiel, Spielzeit heute, diese Woche und insgesamt', en: 'Dashboard: running game, play time today, this week and overall' },
      { de: 'Statistiken: Spielzeit-Trend und Top-Spiele', en: 'Statistics: play time trend and top games' },
      { de: 'Zeitraumvergleich, Spielmuster und Kalender-Heatmap', en: 'Period comparison, play patterns and calendar heatmap' },
      { de: 'Jahresrückblick mit Monatsverlauf und Highlights', en: 'Year in review with monthly trend and highlights' },
      { de: 'Bibliothek mit Spielen aus allen Launchern, Tags und Favoriten', en: 'Library with games from every launcher, tags and favorites' },
      { de: 'Spieldetails mit Verlauf der letzten 30 Tage', en: 'Game details with the last 30 days' },
      { de: 'Sessions durchsuchen, ergänzen und als CSV exportieren', en: 'Search, add and export sessions as CSV' },
    ],
  },

  // ---- further projects ----
  {
    slug: 'yfappcenter', name: 'YFAppCenter', year: 2026, group: 'windows', tech: ['C#', 'WPF'], repo: gh('YFAppCenter'), win: 'YannikFroehlich/YFAppCenter',
    summary: { de: 'Launcher, der Spiele aller Launcher und eigene Programme an einem Ort sammelt.', en: 'Launcher that collects games from every launcher and your own programs in one place.' },
  },
  {
    slug: 'screenstream', name: 'ScreenStream', year: 2026, group: 'windows', tech: ['C#', 'C', 'FFmpeg', 'NVENC', 'OBS-Plugin'],
    summary: { de: 'Überträgt den Bildschirm mit sehr geringer Verzögerung über LAN direkt als Quelle in OBS.', en: 'Streams the screen over LAN with very low latency straight into OBS as a source.' },
  },
  {
    slug: 'songquiz', name: 'SongQuiz', year: 2026, group: 'android', tech: ['Kotlin', 'Android', 'REST-APIs'], store: 'com.yfroe.songquiz',
    summary: { de: 'Partyspiel für ein Handy: Künstler, Titel und Jahr raten, auch im Hitster-Modus.', en: 'Party game for one phone: guess artist, title and year, also in a Hitster mode.' },
  },
  // ---- games (Godot 4, Android, in the YFAppstore) ----
  {
    slug: 'frontline-forge', name: 'YFFrontlineForge', year: 2026, group: 'games', tech: ['Godot 4', 'GDScript', 'Android'], repo: gh('frontline-forge'), store: 'io.github.yannikfroehlich.frontlineforge',
    summary: { de: 'Actionspiel für Android mit modularem Waffensystem.', en: 'Action game for Android with a modular weapon system.' },
  },
  {
    slug: 'yfblockpuzz', name: 'YFBlockPuzz', year: 2026, group: 'games', tech: ['Godot 4', 'GDScript', 'Android'], store: 'de.yfserver.blockypuzz',
    summary: { de: 'Das 9×9-Blockpuzzle mit sieben Modi: 120 Abenteuer-Level in sechs Welten, 90 Puzzle-Level und eigene Musik für jedes der acht Themen.', en: 'The 9×9 block puzzle with seven modes: 120 adventure levels in six worlds, 90 puzzle levels and its own music for each of the eight themes.' },
  },
  {
    slug: 'yfstackyup', name: 'YFStackyUp', year: 2026, group: 'games', tech: ['Godot 4', 'GDScript', 'Android'], store: 'de.yfserver.stackyup',
    summary: { de: 'Im richtigen Moment tippen und Block auf Block stapeln, jetzt in 3D: acht Modi bis zum Duell zu zweit, 90 Level und 18 Kulissen mit eigener Musik.', en: 'Tap at the right moment and stack block on block, now in 3D: eight modes up to a two-player duel, 90 levels and 18 sceneries with their own music.' },
  },
  {
    slug: 'yfcomponents', name: 'YFComponents', year: 2026, group: 'web', tech: ['CSS', 'JavaScript', 'Playwright'], repo: gh('YFComponents'),
    summary: {
      de: 'Framework-unabhängige UI-Komponenten-Bibliothek im yfserver-Design für alle meine Web-Apps: Formulare, Picker, Tabellen, Modals und Toasts.',
      en: 'Framework-free UI component library in the yfserver design for all my web apps: forms, pickers, tables, modals and toasts.',
    },
  },
  {
    slug: 'yftimetracker-web', name: 'YFTimeTracker-Web', year: 2026, group: 'web', tech: ['TypeScript', 'Supabase'],
    summary: { de: 'Website zum Tracker mit Spielzeiten, Bestenlisten und Profilen. Macht seit Dezember 2026 Pause.', en: 'Website for the tracker with play times, leaderboards and profiles. On a break since December 2026.' },
  },
  {
    slug: 'media-hub', name: 'media-hub', year: 2026, group: 'web', tech: ['TypeScript', 'Angular', 'SCSS'], live: 'https://media.yfserver.de', repo: gh('media-hub'),
    summary: { de: 'TV-taugliches Dashboard für Medien und Websites mit mehreren Profilen und Stilen.', en: 'TV-friendly dashboard for media and websites with several profiles and styles.' },
  },
  {
    slug: 'yfstart', name: 'YFStart', year: 2026, group: 'web', tech: ['JavaScript', 'Chrome-Erweiterung'], repo: gh('YFStart'),
    summary: { de: 'Eigene Startseite für neue Tabs in Chrome mit Suche, Shortcuts und Wetter.', en: 'Custom new-tab page for Chrome with search, shortcuts and weather.' },
  },
];

export const stack = {
  de: [
    ['Sprachen', ['Python', 'TypeScript', 'C#', 'Kotlin', 'JavaScript', 'SQL']],
    ['Frameworks', ['Django', 'Angular', '.NET / WPF', 'Android', 'Astro']],
    ['Infrastruktur', ['Linux', 'Docker', 'PostgreSQL', 'Redis', 'Nginx', 'Keycloak / OIDC', 'Cloudflare', 'GitHub Actions']],
  ],
  en: [
    ['Languages', ['Python', 'TypeScript', 'C#', 'Kotlin', 'JavaScript', 'SQL']],
    ['Frameworks', ['Django', 'Angular', '.NET / WPF', 'Android', 'Astro']],
    ['Infrastructure', ['Linux', 'Docker', 'PostgreSQL', 'Redis', 'Nginx', 'Keycloak / OIDC', 'Cloudflare', 'GitHub Actions']],
  ],
} as const;

// Career, newest first. Empty = section hidden.
export const career: { from: number; to?: number; what: { de: string; en: string }; where?: string }[] = [
  { from: 2025, what: { de: 'Ausbildung zum Fachinformatiker für Anwendungsentwicklung', en: 'Apprenticeship as an IT specialist for application development' }, where: 'Solarlux GmbH, Melle' },
  { from: 2021, to: 2024, what: { de: 'Informationstechnischer Assistent / Fachhochschulreife', en: 'Information technology assistant / university entrance qualification (Fachhochschulreife)' }, where: 'August-Griese-Berufskolleg Löhne' },
  { from: 2015, to: 2021, what: { de: 'Realschule', en: 'Secondary school (Realschule)' }, where: 'Realschule Enger' },
];
