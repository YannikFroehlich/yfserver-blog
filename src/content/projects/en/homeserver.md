A retired laptop (i3, 8 GB RAM, HDD) is my server. It runs all my web apps, each as a production and a development instance, plus monitoring and a status page.

## What I built

- **One login for everything:** Keycloak as the identity provider, every app signs in via OpenID Connect. Google sign-in is a linked provider, registration is invite-only.
- **No open ports:** everything public goes through Cloudflare Tunnel. Development instances are also behind Cloudflare Access.
- **Deploy on push:** systemd timers pull new commits and rebuild the apps. `develop` goes to the test instance, `main` to production.
- **Backups:** nightly database dumps and encrypted offsite backups with restic to Cloudflare R2.
- **Portal:** a start page behind oauth2-proxy with the live status of every app, built on my own design system.

## What I learned

How much operations work hides behind "it just runs": certificates, permissions, updates, logs, testing restores. And that good documentation is half of maintenance.
