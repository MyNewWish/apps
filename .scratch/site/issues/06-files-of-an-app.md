# 06: Files that an app loads, starting with SayReady's scenes

Status: done
Blocked by: 03, 04
Spec: `.scratch/site/spec.md`

## What to build

An app can bring its own files and its own check. SayReady's practice scenes are served at `/sayready/scenes/v1/`. This isn't needed for the first release of SayReady.

## Acceptance criteria

- [x] Files in `data/` come out byte for byte, with the right type, and are asked for again each time
- [x] A file with the address of a page is refused
- [x] An app's own check runs with `npm run check`
- [x] SayReady's check fails for a missing file, a wrong checksum, and a missing `v1`
- [x] `v1` is on the list of addresses that must always exist

## Comments

- 2026-12-30: The address that must always exist is the file `/sayready/scenes/v1/index.json`, because the app only knows this one and finds the others in it. The first files are copied by hand; the command that opens a pull request is still to be made where the app is made.
- 2026-12-30: The format changed before any app was released: the index lists the scenes without their sentences, and each scene has a file of its own. The address of the index is the same.
