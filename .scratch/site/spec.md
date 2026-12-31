# Spec: apps.mynewwish.com

Status: ready-for-agent

Date: 2026-12-30. Agreed with the developer.

## Problem Statement

People who hear about a MyNewWish app have no place to read what it does and where to get it. The App Store and Google Play ask for a privacy policy, and the App Store also for a support page, before an app can be released. Some apps also want to load files from the web, such as new practice scenes, and these need an address that stays the same for years.

More apps will follow. Each time, an agent should be able to add the new app without inventing a page or learning how the site is built.

## Solution

One static website. Its home page shows all apps. Every app has the same kind of page, made from one folder with its texts, pictures and links. An app can also bring its own files, which the site serves unchanged. To add an app, an agent runs one command, fills in the folder, and a check says what is still missing.

## User Stories

1. As a visitor, I want to see all apps on the home page, so that I can find the one I need.
2. As a visitor, I want every app page to have the same order, so that I find things quickly.
3. As a visitor, I want to see pictures of the app before I download it, so that I know what I get.
4. As a visitor, I want a button for the store of my phone, so that I can download the app.
5. As a visitor, I want to read "Coming soon" when an app isn't in the stores yet, so that I don't tap a dead link.
6. As a Chinese speaker, I want every page in Simplified Chinese, so that I understand it.
7. As a visitor, I want to change the language and stay on the same page.
8. As a visitor, I don't want to be counted or followed, so that I can look around freely.
9. As a visitor with a slow connection or without JavaScript, I want to read every page.
10. As a visitor who uses a screen reader, large text or dark mode, I want the site to work for me.
11. As a user of an app, I want to read its privacy policy in plain words.
12. As a user of an app, I want answers to common questions and an address to write to.
13. As a reviewer of the App Store or Google Play, I want the privacy and support addresses to open without signing in.
14. As an installed app, I want my files at the same address for years, so that I still work after a long time without an update.
15. As an installed app, I want the newest index and the files that fit it, so that a download isn't refused.
16. As an agent, I want written steps and one command to add an app, so that I don't have to read the code of the site.
17. As an agent, I want the check to name the file and say what is missing, so that I can fix it at once.
18. As the developer, I want to add an app without changing the code of the site.
19. As the developer, I want each app to decide about its own files and how they are checked.
20. As the developer, I want to decide with one click when what is in `main` goes online.
21. As the developer, I want a change that breaks an address used by a store or an installed app to be refused.
22. As the developer, I want to share the code of the site, but not the content of my apps.

## Implementation Decisions

### Site

- Astro, static pages only, on Cloudflare Workers with static assets, at `apps.mynewwish.com`. Cloudflare deploys the `release` branch. The action "Promote to release" runs the tests and moves `release` forward to `main`; the developer starts it. (Changed by the developer on 2026-12-30; before, a merge to `main` went online.)
- No analytics, no cookies, no request logs, nothing loaded from other sites. No page needs JavaScript.
- Light and dark mode. The font is the one of the phone or computer.
- The footer has the support address, the journal (`mynewwish.com`) and the source code of the site.
- `mynewwish.com` itself keeps opening the journal.

### Addresses

| Address | Page |
|---|---|
| `/` | All apps |
| `/<app>/` | Introduction, screenshots, download |
| `/<app>/privacy/` | Privacy policy |
| `/<app>/support/` | Common questions and contact |
| `/<app>/…` | The app's own files, unchanged |
| `/zh/…` | The same pages in Simplified Chinese. The app's own files have no Chinese copy |

- An address that was once online stays. A list in the repo names the ones that must always exist: the privacy and support pages of every app, and the folders with files that installed apps load. The check fails if one is missing.

### The folder of an app

```
apps/<app>/
  app.json
  en.md             introduction and main features
  zh.md
  support.en.md     common questions
  support.zh.md
  privacy.en.md
  privacy.zh.md
  icon.png
  screenshots/      en-1.png …, zh-1.png …
  data/             optional: the app's own files
  check.ts          optional: the app's own check of data/
```

```json
{
  "name": "SayReady",
  "tagline": { "en": "…", "zh": "…" },
  "color": "#C9284F",
  "platforms": ["ios", "android"],
  "stores": { "appStore": null, "googlePlay": null },
  "links": { "web": "https://…", "itch": "https://….itch.io/…" },
  "screenshots": [{ "file": "1", "alt": { "en": "…", "zh": "…" } }]
}
```

- The name of the folder is the address. Only `a`–`z`, `0`–`9` and `-`. `zh` can't be an app.
- A store that is `null` shows "Coming soon". With an address, it shows the button. `links` is optional and adds buttons for the browser and itch.io. (Added by the developer on 2026-12-30, with the first game.)
- **All app pages have the same layout.** Only the icon, the one color, the texts and the pictures differ. The site makes sure that words on the color can be read.
- All texts are needed in both languages.
- Privacy and support are written for each app, because apps differ. The template starts them with the usual headings and the shared contact.

### The app's own files

- There is no common format. Each app decides, and its plan is written where that app is made.
- The site serves `data/` at `/<app>/…` byte for byte, with the right type, and tells browsers and apps to ask each time if a file changed. So an index and its files always fit together.
- An app's file can't have the address of one of the site's pages. The check refuses it.
- An app may bring its own check. The site runs it with the others and knows nothing else about it.
- **SayReady** will have practice scenes at `https://apps.mynewwish.com/sayready/scenes/v1/`: an `index.json` that lists every scene with its checksum, and one file for each scene, `scenes/<id>.json`. They are written and checked where the app is made, and one command there opens a pull request here. Nobody edits them here by hand. SayReady's check fails if the index names a missing file, a checksum is wrong, or `v1` is gone.

### Adding an app

- `npm run new-app <name>` makes the folder with everything to fill in.
- `npm run check` looks at all apps and says, for each problem, the file and what to do: a missing text or language, words left from the template, a missing picture or description of a picture, a wrong store address. The screenshots may be missing until the app is in a store. An app that fails the check is not built.
- `AGENTS.md` has the steps from an empty folder to a pull request, and the rules: never change or remove an address, no trackers, no personal data, both languages.
- Every pull request runs the check and the build.

### Contact

- `support@mynewwish.com`, forwarded by Cloudflare. No personal address and no contact form.
- The privacy policies name "MyNewWish". If a store shows a person as the seller, the policy names the same person.

### License

- Code of the site and the template: GNU AGPL v3.
- Everything in `apps/`: all rights reserved, except the empty template, and except apps that have their own open license, such as Bear Bright. `apps/LICENSE.md` names them. The README, a file at the top and a file in `apps/` say so.

## Testing Decisions

- **One seam:** the commands. Tests give a folder with apps to the check and the build, and look at the messages and the finished pages. They don't look inside.
- The check: one broken app for each rule, and one that is complete.
- The build: a new app appears on the home page and has all pages in both languages; "Coming soon" and store buttons; files in `data/` come out byte for byte.
- `new-app`: the new folder fails the check with a list of what to fill in, and passes after it is filled in.
- All links inside the site work, and no page loads something from another site.
- By hand: phone and computer, light and dark, large text, a screen reader, Chinese.

## Out of Scope

- Links that open an installed app (`apple-app-site-association`, `assetlinks.json`)
- Accounts, forms, comments, a newsletter, server code
- The website games.mynewwish.com and the journal. A game that is also a phone app, such as Bear Bright, has a page here
- A common format for the files of the apps
