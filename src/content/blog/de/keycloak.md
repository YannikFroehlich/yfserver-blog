---
title: Ein Login für alle meine Apps
description: Wie ich vier Web-Apps mit Keycloak auf einen gemeinsamen Login umgestellt habe, inklusive Zwei-Faktor, Google-Anmeldung und einem Abmelden, das wirklich überall abmeldet.
date: 2026-11-29T21:00:00Z
cover: ../../../assets/blog/keycloak/cover.webp
tags: [Self-Hosting, Keycloak, Security]
project: homeserver
---

Auf meinem [Homeserver](/blog/homeserver/) laufen vier Web-Apps: [Lunora](/projects/lunora/), [MyTools](/projects/mytools/), [RoundRush](/projects/roundrush/) und [Nexora](/projects/nexora/). Lange hatte jede davon ihre eigenen Konten, ihr eigenes Passwort und ihre eigene Zwei-Faktor-Abfrage. Vier Logins für dieselbe Person sind lästig, und vier Stellen, an denen Passwörter gespeichert werden, sind vier Stellen, die man absichern muss. Heute gibt es einen Login für alles. Hier beschreibe ich, wie das aufgebaut ist und wo es gehakt hat.

## Warum Keycloak

[Keycloak](https://www.keycloak.org) ist ein Open-Source-Identity-Provider. Er verwaltet Benutzer, Passwörter und Zwei-Faktor-Geräte an einer Stelle, und die Apps fragen ihn per OpenID Connect, wer gerade vor ihnen sitzt. Ich wollte keinen Cloud-Dienst dafür, denn die Apps laufen ohnehin alle auf demselben Server. Fällt der Server aus, ist sowieso alles weg. Ein Login in der Cloud würde daran nichts ändern.

Keycloak läuft bei mir als Docker-Container mit eigener PostgreSQL-Datenbank und ist wie alles andere nur über einen Cloudflare Tunnel erreichbar. Die Admin-Konsole liegt zusätzlich hinter Cloudflare Access: Wer nicht ich ist, sieht dort nicht einmal die Anmeldeseite.

## Der Aufbau

Es gibt einen Realm für alles und darin einen Client pro App und Umgebung, also zum Beispiel `lunora` und `lunora-dev`. Weil Produktiv- und Testinstanz im selben Realm hängen, hat ein Benutzer in beiden dieselbe ID. Das ist wichtig, weil die Testinstanzen jede Nacht eine Kopie der echten Daten bekommen. Mit getrennten Realms würden die Verknüpfungen dabei jedes Mal kaputtgehen.

Jede App behält ihre eigene Sitzung. Der gemeinsame Login entsteht über die Sitzung bei Keycloak: Wer dort angemeldet ist, wird von der nächsten App ohne weitere Frage durchgewunken. Die Anmeldung selbst läuft über den Authorization Code Flow, und den Tausch gegen Tokens macht immer der Server. Die Tokens von Keycloak landen nie im Browser.

Die Testinstanzen sind doppelt geschützt. Cloudflare Access lässt nur mich durch, und die Apps prüfen zusätzlich, ob ich in der Keycloak-Gruppe `dev-access` bin.

## Vier Apps, vier Wege

Angefangen habe ich mit Nexora, weil es dort nur ein Konto gab und am wenigsten kaputtgehen konnte. Nexora hält seine Abhängigkeiten bewusst klein, also habe ich den OpenID-Connect-Teil selbst geschrieben: ein kleines Modul, das nur die Python-Standardbibliothek nutzt, das den Login startet, den Code gegen Tokens tauscht und den Benutzer zuordnet. Lunora hat danach ein ganz ähnliches Modul bekommen.

MyTools nutzt schon django-allauth, dort reichte der eingebaute OpenID-Connect-Provider. RoundRush war am kniffligsten, weil das Frontend eine Angular-App ist und Spieler oft gar kein Konto haben. Dort leitet Keycloak zurück ins Frontend, das Frontend schickt Code und PKCE-Verifier ans Backend, und das Backend stellt wie beim Passwort-Login einen eigenen Konto-Token aus. Gäste spielen weiter ohne Konto.

Bestehende Konten habe ich über die E-Mail-Adresse verknüpft, bei RoundRush einmal von Hand, weil Spielerkonten dort keine E-Mail haben.

## Registrierung, Google und Zwei-Faktor

Registrieren kann sich niemand selbst, Konten lege ich an. Wer Zwei-Faktor per Authenticator-App eingerichtet hat, wird bei jeder neuen Anmeldung nach dem Code gefragt, mein eigenes Konto eingeschlossen. Wer bei der Anmeldung „Angemeldet bleiben“ ankreuzt, muss sich auf diesem Gerät 30 Tage lang nicht neu anmelden.

Die Anmeldung mit Google lief früher direkt in MyTools. Heute ist Google ein Identity Provider in Keycloak und damit in allen Apps verfügbar. Er ist so eingestellt, dass er nur bestehende Konten über die E-Mail-Adresse verknüpft und nie neue anlegt. Ein Google-Konto allein bringt also niemanden hinein.

Damit ich mich bei einem Keycloak-Ausfall nicht aussperre, hat jede App einen Notfallzugang mit Passwort. Er ist nur für Administratoren offen, alle anderen kommen ausschließlich über Keycloak hinein.

## Abmelden, aber richtig

Das Portal unter `my.yfserver.de` hat einen Knopf „Abmelden“. Anfangs beendete der nur die Sitzung bei Keycloak. Die Apps hatten aber ihre eigenen Sitzungen und blieben eingeloggt. Wer sich abmeldet, erwartet etwas anderes.

Die Lösung heißt Back-Channel Logout. Endet eine Sitzung bei Keycloak, schickt Keycloak jeder beteiligten App direkt vom Server aus ein signiertes Logout-Token. Die App prüft es und beendet die passende Sitzung. Damit sie weiß, welche Sitzung gemeint ist, merkt sie sich beim Login die Sitzungs-ID aus dem ID-Token.

Weil diese Adresse öffentlich erreichbar sein muss, ist die Prüfung der eigentliche Kern:

- Die Signatur muss zum aktuellen Schlüssel des Realms passen. Die Apps holen die öffentlichen Schlüssel bei Keycloak und speichern sie zwischen.
- Aussteller, Empfänger und Ausstellungszeit müssen stimmen, und das Token muss als Logout-Ereignis gekennzeichnet sein.
- Ein ID-Token darf nie als Logout-Token durchgehen. Deshalb wird jedes Token mit einer `nonce` abgelehnt.
- Ein gefälschtes Token mit unbekannter Schlüssel-ID löst höchstens einmal pro Minute einen neuen Abruf bei Keycloak aus. Sonst könnte jemand mit Unsinn-Anfragen Keycloak beschäftigen.

Bei den Testinstanzen stand Cloudflare Access im Weg, denn Keycloak kann sich dort nicht anmelden. Eine Ausnahme lässt jetzt genau die vier Logout-Adressen durch und sonst nichts. Das ist vertretbar, weil diese Adressen die Signatur selbst prüfen.

## Was gehakt hat

- **Cloudflare blockte die Apps.** Keycloak liegt hinter Cloudflare, und Cloudflare lehnt Anfragen mit dem Standard-User-Agent von Python ab (Fehler 1010). Der Token-Abruf scheiterte, bis jede App einen eigenen User-Agent mitschickte.
- **Die Content Security Policy blockte das Abmelden.** Lunora erlaubte Formulare nur an die eigene Domain. Die Weiterleitung zum Logout bei Keycloak lief über ein Formular und wurde vom Browser still verworfen. Jetzt steht die Keycloak-Adresse in `form-action`. Das musste ich danach bei jeder App mit CSP prüfen.
- **allauth speichert das rohe ID-Token nicht.** Ohne das Token kann MyTools Keycloak beim Abmelden nicht sagen, wer gemeint ist. Keycloak fragt deshalb einmal nach, ob man sich wirklich abmelden will.

## Fazit

Der Umbau hat ein paar Tage gedauert, und die meiste Zeit ging nicht in Keycloak selbst, sondern in die vielen kleinen Stellen, an denen vier unterschiedliche Apps unterschiedlich ticken. Das Ergebnis lohnt sich: ein Konto, eine Zwei-Faktor-Abfrage, ein Abmelden. Und wenn ich irgendwann eine fünfte App baue, bekommt sie den Login fast geschenkt.
