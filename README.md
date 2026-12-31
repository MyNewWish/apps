# MyNewWish apps

The website [apps.mynewwish.com](https://apps.mynewwish.com): one page for each MyNewWish phone app, with its privacy policy, its support page and the files that the app loads.

## Work on it

You need Node 24.

```
npm install
npm run dev             look at the site while you change it
npm run check           what is missing or wrong in the app folders
npm test
npm run typecheck
npm run build           the finished site, in dist/
npm run new-app <name>  start a new app
```

Each app is one folder in `apps/`, and all pages are made from it. [AGENTS.md](AGENTS.md) explains how to add one. The plan is in [the spec](.scratch/site/spec.md), with its tickets beside it in `.scratch/site/issues/`.

## Put it online

Cloudflare deploys the `release` branch. When `main` is right, open **Actions → Promote to release → Run workflow** on GitHub. It runs all tests and then moves `release` forward to `main`. Never commit to `release` directly.

The apps themselves are made in another repo, which is private.

## License

- **Code** of the site, and the `template/` for apps: [GNU AGPL v3](LICENSE).
- **Everything in `apps/`** (texts, practice scenes, screenshots, icons, characters and names): [© MyNewWish, all rights reserved](apps/LICENSE.md), except the parts of Bear Bright, which is open source. You may look at it here, but not use it in your own product.
