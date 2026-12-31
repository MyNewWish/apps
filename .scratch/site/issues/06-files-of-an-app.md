# 06: Files that an app loads, starting with SayReady's scenes

Status: ready-for-agent
Blocked by: 03, 04
Spec: `.scratch/site/spec.md`

## What to build

An app can bring its own files and its own check. SayReady's practice scenes are served at `/sayready/scenes/v1/`. This isn't needed for the first release of SayReady.

## Acceptance criteria

- [ ] Files in `data/` come out byte for byte, with the right type, and are asked for again each time
- [ ] A file with the address of a page is refused
- [ ] An app's own check runs with `npm run check`
- [ ] SayReady's check fails for a missing file, a wrong checksum, and a missing `v1`
- [ ] `v1` is on the list of addresses that must always exist

## Comments

- 2026-12-30: the build looks for an `index.html` under each listed address that ends with `/`. A folder of files, such as `/sayready/scenes/v1/`, has none, so list the file `/sayready/scenes/v1/index.json`, or change this together with `data/`. `npm run check` should then also look for listed files in `data/`.
