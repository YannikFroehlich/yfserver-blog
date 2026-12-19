---
title: Mein eigener App-Store
description: Wie ich für meine Android-Apps einen eigenen Store gebaut habe, mit Web-Seite, eigener App und automatischen Updates, und was Google dazu sagt.
date: 2026-12-01T19:00:00Z
cover: ../../../assets/blog/yfappstore/cover.webp
tags: [Android, Self-Hosting, Cloudflare]
---

Ich habe inzwischen eine Handvoll Android-Apps: [YFRemote](/projects/yfremote/), eine Zeichen-App, ein Musik-Quiz und ein paar Spiele. Keine davon liegt im Play Store. Lange hieß das: neue Version bauen, APK von GitHub laden, antippen, installieren, und das für jede App und jedes Handy von Hand. Jetzt gibt es dafür den [YFAppstore](https://apps.yfserver.de): eine Web-Seite, eine eigene App und Updates, die sich von selbst installieren.

## Das Fundament: ein F-Droid-Repository

Einen Store von Grund auf zu bauen, wäre viel Arbeit gewesen. [F-Droid](https://f-droid.org) hat das Problem längst gelöst, und zwar mit einem offenen Format: Ein Repository ist nur ein Ordner mit APKs und einem signierten Index, der beschreibt, welche Apps es in welchen Versionen gibt. Mit dem Werkzeug `fdroidserver` lässt sich so ein Repository für eigene Apps erzeugen.

Bei mir läuft das komplett ohne meinen Server. Jede App veröffentlicht neue Versionen als GitHub-Release. Alle 15 Minuten schaut ein GitHub-Actions-Workflow nach, ob es irgendwo eine neue Version gibt. Wenn ja, baut er den Index neu, signiert ihn und lädt alles in einen Cloudflare-R2-Speicher. Ein kleiner Cloudflare Worker liefert das Ganze unter `repo.yfserver.de` aus. Es gibt ein öffentliches Repository und ein privates hinter Benutzername und Passwort, für Apps, die nicht jeder sehen soll.

## Eine Oberfläche für Web und App

Für den Anfang reichte ein F-Droid-Client wie Droid-ify auf dem Handy. Er zeigt das Repository an und installiert Updates. Aber er sieht eben aus wie Droid-ify und nicht wie meine anderen Seiten. Also habe ich eine eigene Oberfläche gebaut, im selben Design wie [yfserver.de](/) und mein Portal.

Der Trick dabei: Es ist nur eine Oberfläche. Im Browser läuft sie unter `apps.yfserver.de` und zeigt die Apps mit Beschreibung, Screenshots, Versionen und einem Download-Knopf. Die Android-App „YFAppstore“ zeigt genau dieselben Dateien in einer WebView an und gibt ihnen über eine kleine Schnittstelle Zugriff auf das, was nur eine App kann: installieren, aktualisieren, öffnen, deinstallieren. Ändere ich etwas an der Seite, ändert sich beides.

## Was die App kann

- **Signatur prüfen:** Die App akzeptiert den Index nur, wenn er mit dem Schlüssel des Repositorys signiert ist, dessen Fingerabdruck fest in der App steht. Jede APK wird vor der Installation gegen ihre Prüfsumme im Index geprüft. Ein Index, der älter ist als der zuletzt gesehene, wird abgelehnt. So kann niemand eine alte Version mit bekannter Lücke unterschieben.
- **Updates im Hintergrund:** Alle 30 Minuten sucht die App nach neuen Versionen, standardmäßig nur im WLAN. Ab Android 12 darf ein Store Apps, die er selbst installiert hat, ohne Rückfrage aktualisieren. Jede App bekommt eine Benachrichtigung mit Fortschrittsbalken.
- **Was ist neu:** Zu jeder Version steht, was sich geändert hat. Wenn ein Update etwas kaputt macht, lässt sich eine ältere Version wieder installieren.
- **Selbst-Update:** Der YFAppstore liegt selbst im Store und aktualisiert sich damit selbst.

## Wo es gehakt hat

**Signaturen.** Android installiert ein Update nur, wenn es mit demselben Schlüssel signiert ist wie die installierte Version. Bei der Bestandsaufnahme kam heraus: Eine App wurde in GitHub Actions jedes Mal mit einem neuen, zufälligen Debug-Schlüssel signiert, konnte also nie aktualisiert werden. Bei einer anderen war der Schlüssel schlicht verloren. Beide haben jetzt feste Schlüssel, und die mussten einmal neu installiert werden.

**Icons.** `fdroidserver` holt die Icons nicht mehr aus den APKs. Sie müssen als eigene Dateien neben den Metadaten liegen, und Vektor-Icons musste ich dafür erst in PNG umwandeln.

**Android 17.** Die erste Version der App stürzte beim Start sofort ab. Android 17 verlangt für Hintergrund-Jobs mit Netzwerkbedingung eine zusätzliche Berechtigung, die vorher nicht nötig war.

## Und dann kam Google

Google führt gerade die „Android Developer Verification“ ein. Ab 2027 sollen sich auf zertifizierten Android-Geräten nur noch Apps von registrierten Entwicklern installieren lassen, auch außerhalb des Play Stores. Wer Apps selbst verteilt, meldet sich in der Android Developer Console an und registriert dort seine Paketnamen samt Signaturschlüsseln.

Für Hobbyprojekte gibt es eine kostenlose Variante für bis zu 50 Geräte, ohne Ausweis. Ihr Haken: Man kann damit nur Paketnamen registrieren, die noch nie auf einem Android-Gerät installiert waren. Meine Apps waren natürlich schon installiert, mindestens bei mir. Also haben fünf von ihnen neue Paketnamen bekommen und mussten auf meinem Handy einmal neu installiert werden. Danach waren alle registriert, und die Frage „App-Scan empfohlen“ von Google Play Protect kommt bei neuen Installationen nicht mehr.

Nur der Store selbst hat ein Problem: Play Protect hat ein Update des YFAppstore als „schädliche App“ blockiert. Begründung: Die App kann andere Apps ohne Erlaubnis installieren. Das stimmt, genau dafür ist sie da, und Google kann von außen nicht erkennen, dass sie nur meine eigenen, signierten Apps installiert. Der Einspruch bei Google läuft noch.

## Was ich dabei gelernt habe

- **Offene Formate sparen viel Arbeit.** Das F-Droid-Format hat mir Index, Signatur und Versionsverwaltung geschenkt. Mein Teil war nur noch die Oberfläche.
- **Schlüssel sind das Wichtigste am ganzen Store.** Wer den Signaturschlüssel einer App verliert, kann sie nie wieder aktualisieren. Deshalb gehört jeder Schlüssel samt Passwort offline gesichert, nicht nur auf den PC.
- **Auf Android ist Freiheit Verhandlungssache.** Technisch kann jeder seinen eigenen Store bauen. Ob Google ihn durchlässt, entscheidet am Ende Google.

Die Apps gibt es unter [apps.yfserver.de](https://apps.yfserver.de), den Quellcode von Store, App und Pipeline auf [GitHub](https://github.com/YannikFroehlich/yf-apps).
