# 04: Put the site online

Status: ready-for-human
Blocked by: 01
Spec: `.scratch/site/spec.md`

## What to build

The site is at `apps.mynewwish.com`, and mail to `support@mynewwish.com` arrives. The developer does the steps in Cloudflare; an agent prepares the files and checks the result.

## Acceptance criteria

- [ ] The repo is connected in Cloudflare, and a merge to `main` goes online by itself
- [ ] `https://apps.mynewwish.com` works; `mynewwish.com` still opens the journal
- [ ] Request logs and analytics are off
- [ ] A test mail to `support@mynewwish.com` arrived
