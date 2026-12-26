---
title: My Most Annoying Server Outage – 50 Drops a Day
description: The home server dropped off the Wi-Fi up to 50 times a day despite a perfect signal. How I looked for the cause and why the alerts had to be rebuilt as well.
date: 2026-12-26T11:00:00Z
cover: ../../../assets/blog/wlan-ausfall/cover.webp
project: homeserver
tags: [Linux, Self-Hosting]
---

My [home server](/en/blog/homeserver/) is an old laptop, and it is connected over Wi-Fi. At the end of November I added push messages that speak up when something fails. Soon after, something kept speaking up again and again.

## The puzzle: full signal, gone anyway

The messages came from the automatic deployments. Every app checks GitHub for new commits every one to five minutes. Again and again one of these runs failed, and the next one worked.

The system log had the reason: the Wi-Fi card lost its connection to the router, up to **50 times a day**. This command counts it:

```bash
journalctl --since -1d | grep -c 'CTRL-EVENT-DISCONNECTED'
```

The signal was not to blame. At -42 dBm it was very good. The reason given was `DISASSOC_LOW_ACK`: the router disconnects because the device no longer acknowledges its packets. So the laptop was there, it just did not answer.

## First attempt: keeping the card awake

The laptop has a Realtek RTL8723BE. On a laptop running on battery it makes sense for the Wi-Fi card to nap now and then. On a server that should always be reachable it does not. On 1 December I switched off the driver's power saving.

## 2 December: connected, but dead

The next day it got worse. This time the system reported a working connection, but for 15 minutes not a single packet got through. For the apps that is the same as pulling the plug. On that day 41 of 1,322 checks failed for Lunora.

The kernel log showed warnings about the card's memory access. That pointed to the next suspect: not only the card itself saves power, but also its link to the mainboard (PCIe ASPM). So I switched that off too. The whole change is one line in `/etc/modprobe.d/rtl8723be.conf`, effective after a reboot:

```ini
options rtl8723be fwlps=0 ips=0 swlps=0 aspm=0
```

## The second problem: the alerts

The outage also showed how badly my alerts were built for exactly this case.

**Every app reported separately.** When the server has no internet, all sites are gone from its point of view, even those that do not run on it. The check now makes use of that: if none of the sites on Cloudflare answers, the problem is the server's own network. Then there is a single message instead of one per app.

**The alert could not get out.** Without internet the server cannot send a push message either. It now tries several times, and [healthchecks.io](https://healthchecks.io) also watches from outside.

**Short dropouts looked like failures.** An alert now waits two and a half minutes and only speaks up if the problem is still there. The deployments also check first whether GitHub can be reached. If not, they skip the round instead of counting as failed.

## And now?

It is not completely gone, but no comparison to before. Between 4 and 25 December there were 32 drops, not counting restarts. 27 of them fell on just two days, 18 and 19 December. Why then, I do not know. On 16 of the 22 days there were none at all.

A network cable would be the more thorough solution. For now the server stays on Wi-Fi, and the number of drops is shown in my portal and in the weekly report. The [status page](/en/status/) shows whether everything is up right now.

## What I learned

- **Count first, then repair.** "The Wi-Fi acts up sometimes" does not help. "50 drops a day, signal -42 dBm" rules out reception straight away.
- **Connected does not mean reachable.** A check has to send a real request to the outside, otherwise it misses exactly the worst cases.
- **An alert has to survive the outage it reports.** And it should say what is broken, not ten times that something is broken.
