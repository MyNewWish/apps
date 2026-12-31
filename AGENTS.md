# Rules and steps for agents

This is the website apps.mynewwish.com. Each app is one folder in `apps/`; the site makes all pages from it. To add or change an app, you never change the code of the site.

## Add an app

1. `npm install`, then `npm run new-app <name>`. The name is the address, such as `apps.mynewwish.com/sayready/`. It can never change, so ask the developer if you don't know it. The command also adds four lines to `apps/addresses.txt`; they belong to your change.
2. Fill in every file of the new folder (see below). Use `apps/sayready/` as the example.
3. `npm run check` names every file that is missing or wrong. Repeat until it passes.
4. `npm run dev`, and look at the pages in both languages, light and dark, narrow and wide. Headless Chrome can take the pictures (`--force-dark-mode` for dark; for a narrow page, put it in a frame 375 wide, because the window can't be that small).
5. `npm test` and `npm run build`, then open a pull request. A merge to `main` isn't online yet: the developer runs the action **Promote to release**. Don't run it or push to `release` yourself, unless the developer asks for it.

## The files of an app

| File | What to write |
|---|---|
| `app.json` | `name`; `tagline`: one short sentence; `color`: the main color, like `#C9284F`; `platforms`: `ios`, `android` or both; `stores`: the address in each store, or `null` while the app isn't there (the page then says "Coming soon"), also for a store of phones that the app isn't for, and for a closed test, because only testers can open that address; `links` (optional): `web` if it runs in the browser, and `itch` for itch.io; `screenshots`: see below |
| `en.md`, `zh.md` | Who the app is for, its main features, and which phones it needs |
| `support.en.md`, `support.zh.md` | Questions that users ask, each as a `##` heading, with the answer |
| `privacy.en.md`, `privacy.zh.md` | The privacy policy |
| `icon.png` | Square, 512 × 512 |
| `data/` (optional) | Files that the app loads, served unchanged: `data/a/b.json` is at `/<app>/a/b.json`. There is no common format. Add the addresses that installed apps use to `apps/addresses.txt` |
| `check.ts` (optional) | The app's own check of `data/`. `npm run check` runs it in the app's folder. It writes one line for each problem, such as `data/a/b.json: is empty`, and then ends with an exit code other than 0 |
| `screenshots/en-1.png`, `zh-1.png`, … | Upright phone screenshots. Each needs a line in `app.json`: `{ "file": "1", "alt": { "en": "…", "zh": "…" } }`, where `alt` says what the picture shows. The list may be empty until people can use the app |

- Texts are Markdown with `##` headings, without pictures or HTML. The page adds the title, the icon and the contact address.
- `zh` is Simplified Chinese. All texts are needed in both languages, and say the same.
- **Privacy policy:** look up in the app's code what it saves, sends and asks permission for. Don't copy another app's policy and don't guess. The code of the apps is in a private repo: if you can't open it, or something isn't clear, ask the developer.

## Rules

- **Never change or remove an address.** Stores and installed apps use them for years. `apps/addresses.txt` lists them: add lines, but never change or remove one, also not to make a check pass.
- **Don't edit `apps/sayready/data/`.** Its scenes are made and checked in the private repo of the app, and copied here as a whole.
- Nothing from other sites: no trackers, statistics, fonts or scripts. No page may need JavaScript.
- No personal data: no private email addresses, names of people or account numbers. The contact is `support@mynewwish.com`. One exception: if a store shows a person as the seller of the app, the privacy policy has to name the same person. Ask the developer first.
- This repo is public. Don't write about unreleased plans, costs or accounts.
- Plain, short sentences. Don't promise what the app can't do.

## Change the site itself

- All app pages have the same layout. A wish of one app isn't a reason to change it for all; ask the developer.
- The tests run the commands (`check`, `build`, `new-app`) on made-up apps and look at the result. Write the test first.
- `npm run typecheck`, `npm test` and `npm run build` must pass.
- Tickets are in `.scratch/<feature>/issues/`. When one is finished, tick its criteria and set `Status: done`.
