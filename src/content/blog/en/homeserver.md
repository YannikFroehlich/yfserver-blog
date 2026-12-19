---
title: My home server on an old laptop
description: How web apps, a smart home and monitoring run on a retired laptop with one shared login, no open ports and backups I have actually tested.
date: 2026-11-29
cover: ../../../assets/blog/homeserver/cover.webp
tags: [Linux, Self-Hosting, Docker]
project: homeserver
---

My web apps don't run in the cloud but on an old laptop in my room: a fifth-generation Intel i3, just under 8 GB of RAM and a 1 TB hard drive spinning at 5400 rpm. It runs Ubuntu Server, which runs [Lunora](/en/projects/lunora/), [MyTools](/en/projects/mytools/), [RoundRush](/en/projects/roundrush/) and [Nexora](/en/projects/nexora/), each with a production and a test instance, plus my smart home and a few other things. This post describes how it is set up and what I learned along the way.

## What runs on it

In total it is just under 30 Docker containers and a handful of services directly on the system:

- **Four web apps**, each with a production and a test instance: Lunora (Django), MyTools (Django), RoundRush (Angular and Django Channels) and Nexora (Django). Plus their databases: PostgreSQL and Redis, partly on the system itself, partly as separate containers per app.
- **Keycloak** for the shared login and a **portal** that shows every app with its live status (more on that below).
- **[Home Assistant](https://www.home-assistant.io)** runs my smart home: lights, air conditioner, TV, Spotify, severe weather warnings from the German weather service and calendars. It is only reachable on my home network.
- **SHDashboard** is my own dashboard for a wall tablet. It has no build step and no dependencies: HTML, CSS and vanilla JavaScript that talk to Home Assistant directly over its WebSocket API. It has a shopping list, calendar, lights, rain radar and a good-night mode. Every push runs a self-test in headless Chrome against a simulated Home Assistant. After a push, the tablet reloads itself within a minute or two.
- **serverdash** is a small dependency-free Python script of my own. It reads straight from the kernel's cgroups how much CPU and memory each app is using right now, next to load, temperature and network for the whole server.

## Pushing is the deployment

Every app has two branches: `develop` goes to the test instance, `main` to the real site. On the server, small systemd timers check every one to five minutes for new commits and rebuild the app. There is no deploy button and no SSH session to roll out: a merge on GitHub is enough.

The flow is always the same: feature branch, pull request into `develop`, check the test instance, then `develop` into `main`. Tests run in GitHub Actions first.

## No open ports

Not a single port is forwarded on the router. Everything public goes through a Cloudflare Tunnel: a small service on the server opens the connection outwards, and Cloudflare routes requests for `*.yfserver.de` through it. The apps only listen on `127.0.0.1` and cannot be reached from the internet directly.

The test instances also sit behind Cloudflare Access. Anyone who isn't me never even reaches the login page.

## One login for everything

Each app used to have its own accounts. Now they all sign in through [Keycloak](https://www.keycloak.org), a self-hosted identity provider using OpenID Connect. One login, one two-factor prompt, and you are in every app. The details are in [One login for all my apps](/en/blog/keycloak/). Nobody can sign up on their own: I create the accounts. Signing in with Google only links existing accounts and never creates new ones. It works the other way round too: signing out of the portal signs you out of every app, because Keycloak notifies each app directly (back-channel logout).

So that a Keycloak outage can't lock me out, every app keeps an emergency password account that only admins can use.

## A portal with live status

`my.yfserver.de` is a small portal with all the apps. A Python script with no external dependencies requests every site once a minute and writes response times and outages to a JSON file. The portal shows the status and a 30-day overview from it.

If an app fails twice in a row, [ntfy](https://ntfy.sh) sends a push message to my phone, and another one when it is back. A dead server can't report itself, though. That's why the script pings [healthchecks.io](https://healthchecks.io) after every round. When the pings stop, healthchecks.io raises the alarm from outside.

## Backups I have actually tested

Every night all databases are backed up locally. Then [restic](https://restic.net) pushes everything, encrypted, into a Cloudflare R2 bucket. The key lives only on the server and offline with me.

A backup you have never restored is just a hope, though. So I tried it: I pulled the latest snapshot from R2 and restored every database into a throwaway container without network access. Then I compared the user counts with the live data. Everything was there. The production databases were never touched.

## Updates without me

Ubuntu updates, Docker and the tunnel service update themselves. If an update needs a reboot, the server restarts early in the morning, after the backups. Container images I update by hand on purpose. For that, a script checks at the start of each month which images have a newer version and shows it on the portal.

## What I learned

- **Caches are everywhere.** Cloudflare and the browser hold on to CSS and JavaScript for hours. Every static file now carries a hash of its content in its URL. When the file changes, so does its address, and nobody has to hard-reload anymore.
- **Other people's limits hit you unexpectedly.** Docker Hub only allows a limited number of anonymous pulls per hour. When the limit was reached, a deployment failed and the old script never tried again. Now it resets to the previous state on failure and retries on the next run.
- **Less is more.** At first every app had its own tunnel. Now everything goes through one, which means fewer things that can break.
- **A shared design saves time.** Every site uses the same small design system, one CSS and one JS file. New pages look right from the start.

## What's next

At some point the laptop will need an SSD, because you feel a 5400 rpm drive on every Docker build.
