# 01: Home page and one app from its folder

Status: ready-for-agent
Blocked by: none
Spec: `.scratch/site/spec.md`

## What to build

The home page shows all apps, and each app has its page, made only from its folder. SayReady is the first, with short texts that ticket 05 replaces.

## Acceptance criteria

- [ ] `/` and `/sayready/` in English and Chinese, and a language link that stays on the same page
- [ ] A second app folder appears on the site without a change of the code (shown by a test)
- [ ] "Coming soon" without a store address, the store button with one
- [ ] Light and dark, large text, phone and computer; nothing needs JavaScript or loads from another site
- [ ] The license of the code, and the note that everything in `apps/` is reserved
- [ ] Every pull request runs the build and the tests
