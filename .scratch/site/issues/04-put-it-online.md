# 04: Put the site online

Status: ready-for-human
Blocked by: 01
Spec: `.scratch/site/spec.md`

## What to build

The site is at `apps.mynewwish.com`, and mail to `support@mynewwish.com` arrives. The developer does the steps in Cloudflare; an agent prepares the files and checks the result.

## Acceptance criteria

- [ ] The repo is connected in Cloudflare with `release` as its production branch, and "Promote to release" puts `main` online
- [ ] `https://apps.mynewwish.com` works; `mynewwish.com` still opens the journal
- [ ] Request logs and analytics are off
- [ ] A test mail to `support@mynewwish.com` arrived

## Comments

- 2026-12-30: The first deploy in Cloudflare failed, very likely because the settings file `wrangler.jsonc` was missing. It is added, with the address, no request logs, and a page for unknown addresses. The Worker in Cloudflare has to be called `apps`, like in the file.
