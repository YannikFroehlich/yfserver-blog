Ein ausgedienter Laptop (i3, 8 GB RAM, HDD) ist mein Server. Darauf laufen alle meine Web-Apps, jeweils als Produktions- und Entwicklungsinstanz, dazu Monitoring und eine Statusseite.

## Was ich aufgebaut habe

- **Ein Login für alles:** Keycloak als Identity Provider, alle Apps melden sich per OpenID Connect an. Google-Login läuft als verknüpfter Anbieter, Registrierung nur auf Einladung.
- **Keine offenen Ports:** Alles Öffentliche geht über Cloudflare Tunnel. Entwicklungsinstanzen liegen zusätzlich hinter Cloudflare Access.
- **Deploy per Push:** systemd-Timer holen neue Commits und bauen die Apps neu. `develop` landet auf der Testinstanz, `main` in Produktion.
- **Backups:** nächtliche Datenbank-Dumps und verschlüsselte Offsite-Backups mit restic in Cloudflare R2.
- **Portal:** eine Startseite hinter oauth2-proxy mit Live-Status aller Apps, gebaut auf meinem eigenen Designsystem.

## Was ich dabei gelernt habe

Wie viel Betrieb hinter „läuft einfach“ steckt: Zertifikate, Rechte, Updates, Logs, Wiederherstellung testen. Und dass gute Dokumentation die halbe Wartung ist.
