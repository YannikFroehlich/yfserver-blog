---
title: My home server on an old laptop
description: How four web apps run on a retired laptop with one shared login, no open ports and backups I have actually tested.
date: 2026-11-29
---

My web apps don't run in the cloud but on an old laptop in my room: a fifth-generation Intel i3, just under 8 GB of RAM and a 1 TB hard drive spinning at 5400 rpm. It runs Ubuntu Server, which runs [Lunora](/en/projects/lunora/), [MyTools](/en/projects/mytools/), [RoundRush](/en/projects/roundrush/) and [Nexora](/en/projects/nexora/), each with a production and a test instance. This post describes how it is set up and what I learned along the way.

## Pushing is the deployment

Every app has two branches: `develop` goes to the test instance, `main` to the real site. On the server, small systemd timers check every one to five minutes for new commits and rebuild the app. There is no deploy button and no SSH session to roll out: a merge on GitHub is enough.

The flow is always the same: feature branch, pull request into `develop`, check the test instance, then `develop` into `main`. Tests run in GitHub Actions first.

## No open ports

Not a single port is forwarded on the router. Everything public goes through a Cloudflare Tunnel: a small service on the server opens the connection outwards, and Cloudflare routes requests for `*.yfserver.de` through it. The apps only listen on `127.0.0.1` and cannot be reached from the internet directly.

The test instances also sit behind Cloudflare Access. Anyone who isn't me never even reaches the login page.

## One login for everything

Each app used to have its own accounts. Now they all sign in through [Keycloak](https://www.keycloak.org), a self-hosted identity provider using OpenID Connect. One login, one two-factor prompt, and you are in every app. Nobody can sign up on their own: I create the accounts. Signing in with Google only links existing accounts and never creates new ones.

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

Signing out of the portal still leaves you signed in to the apps. That will change: Keycloak can notify every app directly on sign-out. And at some point the laptop will need an SSD, because you feel a 5400 rpm drive on every Docker build.
