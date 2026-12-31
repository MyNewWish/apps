# 01: Home page and one app from its folder

Status: done
Blocked by: none
Spec: `.scratch/site/spec.md`

## What to build

The home page shows all apps, and each app has its page, made only from its folder. SayReady is the first, with short texts that ticket 05 replaces.

## Acceptance criteria

- [x] `/` and `/sayready/` in English and Chinese, and a language link that stays on the same page
- [x] A second app folder appears on the site without a change of the code (shown by a test)
- [x] "Coming soon" without a store address, the store button with one
- [x] Light and dark, large text, phone and computer; nothing needs JavaScript or loads from another site
- [x] The license of the code, and the note that everything in `apps/` is reserved
- [x] Every pull request runs the build and the tests

## Comments

- 2026-12-30: SayReady has no screenshots yet, so the check allows an empty list until an app is in a store. The store buttons say "App Store" and "Google Play" in plain words; the official badges need the stores' own artwork.
