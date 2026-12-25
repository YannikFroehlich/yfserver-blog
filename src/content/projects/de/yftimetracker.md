YFTimeTracker erfasst unter Windows 11 automatisch, wie lange du welches Spiel spielst. Die App arbeitet lokal, ein Konto ist nicht nötig.

## Funktionen

- **Automatisch erkennen:** Die App merkt, wenn ein Spiel startet und endet. Sie kennt die Installationen von Steam, Epic Games, GOG, Xbox, Battle.net, Ubisoft Connect, EA app, Riot, Rockstar, Amazon Games, itch.io und Humble App. Eigene Programme lassen sich von Hand ergänzen.
- **Dashboard:** laufendes Spiel, Spielzeit heute, diese Woche und insgesamt.
- **Statistiken:** freie Zeiträume, Vergleiche, Tageszeiten und eine Kalender-Heatmap für jedes Jahr.
- **Jahresrückblick:** Monatsverlauf, Rekorde und Top-Spiele, als Bild exportierbar.
- **Bibliothek:** Tags, Favoriten, eigene Cover und Spielzeit aus der Zeit vor der Aufzeichnung.
- **Limits:** Auf Wunsch gibt es ein Tages- oder Wochenlimit pro Spiel mit einer Benachrichtigung.
- **Sessions:** suchen, ergänzen, bearbeiten und als CSV exportieren.

## Daten

Spielzeiten liegen auf dem eigenen PC und werden täglich gesichert. Wer mehrere PCs nutzt, kann sie freiwillig über ein Konto abgleichen, auf Wunsch mit Zwei-Faktor-Anmeldung. Die zugehörige Website mit Bestenlisten macht seit Dezember 2026 Pause, die Windows-App läuft normal weiter.

## Technik

C# und WinUI, die Launcher werden über lokale Installationsdaten erkannt und nicht über Web-APIs. Der freiwillige Abgleich nutzt PostgreSQL bei Supabase. Neue Versionen installieren sich über die App selbst.

Den Rückblick auf App und Website gibt es im [Blogbeitrag](/blog/yftimetracker/).
