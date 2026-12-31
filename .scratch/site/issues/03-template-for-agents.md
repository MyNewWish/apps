# 03: Template, check and steps for adding an app

Status: done
Blocked by: 02
Spec: `.scratch/site/spec.md`

## What to build

An agent adds an app with one command and the steps in `AGENTS.md`, without reading the code of the site.

## Acceptance criteria

- [x] `npm run new-app <name>` makes a folder with everything to fill in
- [x] `npm run check` names the file and says what to do for every problem in the spec, and runs on every pull request
- [x] `AGENTS.md` has the steps and the rules
- [x] Tried for real: an agent that knows only this repo adds a made-up app, and the check passes. The made-up app isn't merged

## Comments

- 2026-12-30: Tried with an agent that knew only this repo. It added a made-up "Tea Timer" without reading the code of the site, and the check, the tests and the build passed. It found that pictures were missing in `npm run dev`, and five unclear places in the steps. All are fixed.
