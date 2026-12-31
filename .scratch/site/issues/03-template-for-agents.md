# 03: Template, check and steps for adding an app

Status: ready-for-agent
Blocked by: 02
Spec: `.scratch/site/spec.md`

## What to build

An agent adds an app with one command and the steps in `AGENTS.md`, without reading the code of the site.

## Acceptance criteria

- [ ] `npm run new-app <name>` makes a folder with everything to fill in
- [ ] `npm run check` names the file and says what to do for every problem in the spec, and runs on every pull request
- [ ] `AGENTS.md` has the steps and the rules
- [ ] Tried for real: an agent that knows only this repo adds a made-up app, and the check passes. The made-up app isn't merged
