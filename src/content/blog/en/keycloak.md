---
title: One login for all my apps
description: How I moved four web apps to a shared login with Keycloak, including two-factor, Google sign-in and a sign-out that really signs you out everywhere.
date: 2026-11-29T21:00:00Z
cover: ../../../assets/blog/keycloak/cover.webp
tags: [Self-Hosting, Keycloak, Security]
project: homeserver
---

My [home server](/en/blog/homeserver/) runs four web apps: [Lunora](/en/projects/lunora/), [MyTools](/en/projects/mytools/), [RoundRush](/en/projects/roundrush/) and [Nexora](/en/projects/nexora/). For a long time each of them had its own accounts, its own password and its own two-factor prompt. Four logins for the same person are annoying, and four places that store passwords are four places to secure. Today there is one login for everything. This post describes how it is built and where it got stuck.

## Why Keycloak

[Keycloak](https://www.keycloak.org) is an open-source identity provider. It keeps users, passwords and two-factor devices in one place, and the apps ask it over OpenID Connect who is sitting in front of them. I did not want a cloud service for this, because all the apps run on the same server anyway. If the server goes down, everything is gone regardless. A login in the cloud would not change that.

Keycloak runs as a Docker container with its own PostgreSQL database and, like everything else, is only reachable through a Cloudflare Tunnel. The admin console also sits behind Cloudflare Access: anyone who is not me does not even see its sign-in page.

## The setup

There is one realm for everything, and in it one client per app and environment, for example `lunora` and `lunora-dev`. Because production and test instances share the realm, a user has the same ID in both. That matters because the test instances get a copy of the real data every night. With separate realms the account links would break every time.

Each app keeps its own session. The shared login comes from the session at Keycloak: once you are signed in there, the next app lets you through without asking again. Sign-in uses the authorization code flow, and the exchange for tokens always happens on the server. Keycloak's tokens never reach the browser.

The test instances are protected twice. Cloudflare Access only lets me through, and the apps also check that I am in the Keycloak group `dev-access`.

## Four apps, four ways

I started with Nexora, because it had only one account and the least that could break. Nexora keeps its dependencies deliberately small, so I wrote the OpenID Connect part myself: a small module that uses only the Python standard library, starts the sign-in, exchanges the code for tokens and matches the user. Lunora later got a very similar module.

MyTools already uses django-allauth, where the built-in OpenID Connect provider was enough. RoundRush was the trickiest, because its frontend is an Angular app and players often have no account at all. There Keycloak redirects back to the frontend, the frontend sends the code and the PKCE verifier to the backend, and the backend issues its own account token, just like after a password sign-in. Guests still play without an account.

I linked existing accounts by e-mail address, and once by hand in RoundRush, where player accounts have no e-mail.

## Registration, Google and two-factor

Nobody can sign up on their own: I create the accounts. Anyone who has set up two-factor with an authenticator app is asked for the code on every new sign-in, my own account included. Ticking "Remember me" keeps you signed in on that device for 30 days.

Signing in with Google used to live directly in MyTools. Now Google is an identity provider in Keycloak and therefore available in every app. It is set up to only link existing accounts by e-mail address and never to create new ones. A Google account alone gets nobody in.

So that I cannot lock myself out when Keycloak is down, every app has an emergency login with a password. It is only open to administrators; everyone else gets in through Keycloak only.

## Signing out, properly

The portal at `my.yfserver.de` has a "Sign out" button. At first it only ended the session at Keycloak. But the apps had their own sessions and stayed signed in. That is not what anyone expects from signing out.

The fix is called back-channel logout. When a session ends at Keycloak, Keycloak sends every app involved a signed logout token, straight from server to server. The app checks it and ends the matching session. To know which session is meant, it remembers the session ID from the ID token at sign-in.

Because this address has to be reachable from the internet, the checks are the actual core:

- The signature must match the realm's current key. The apps fetch the public keys from Keycloak and cache them.
- Issuer, audience and issue time must be right, and the token must be marked as a logout event.
- An ID token must never pass as a logout token, so any token with a `nonce` is rejected.
- A forged token with an unknown key ID triggers a new fetch from Keycloak at most once a minute. Otherwise anyone could keep Keycloak busy with junk requests.

On the test instances Cloudflare Access was in the way, because Keycloak cannot sign in there. An exception now lets exactly the four logout addresses through and nothing else. That is acceptable because these addresses check the signature themselves.

## Where it got stuck

- **Cloudflare blocked the apps.** Keycloak sits behind Cloudflare, and Cloudflare rejects requests with Python's default user agent (error 1010). Fetching tokens failed until every app sent its own user agent.
- **The content security policy blocked signing out.** Lunora only allowed forms to submit to its own domain. The redirect to Keycloak's logout went through a form and the browser silently dropped it. Keycloak's address is now in `form-action`, and afterwards I checked every app with a CSP for the same problem.
- **allauth does not keep the raw ID token.** Without it, MyTools cannot tell Keycloak who is signing out. So Keycloak asks once whether you really want to sign out.

## Conclusion

The switch took a few days, and most of the time did not go into Keycloak itself but into the many small places where four different apps behave differently. The result is worth it: one account, one two-factor prompt, one sign-out. And when I build a fifth app one day, it gets the login almost for free.
