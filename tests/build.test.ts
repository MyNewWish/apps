import { appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, test } from 'vitest';
import { ICON, PNG, appsFolder, build, buildFolder, completeApp } from './helpers.ts';

describe('the site made from two app folders', () => {
  let site: ReturnType<typeof build>;
  beforeAll(() => {
    site = build({ first: completeApp('First'), second: completeApp('Second') });
  });

  test('the home page shows every app and links to its page', () => {
    expect(site.page('/')).toContain('First helps you.');
    expect(site.page('/')).toContain('href="/second/"');
  });

  test('an app has its own page made from its texts', () => {
    expect(site.page('/second/')).toMatch(/<h1[^>]*>Second<\/h1>/);
    expect(site.page('/second/')).toMatch(/<h2[^>]*>What it does<\/h2>/);
  });

  test('every page is there in Chinese, with a link to the same page in the other language', () => {
    expect(site.page('/zh/')).toContain('First 帮助你。');
    expect(site.page('/zh/')).toContain('href="/zh/second/"');
    expect(site.page('/zh/second/')).toMatch(/<h2[^>]*>功能<\/h2>/);
    expect(site.page('/zh/second/')).toContain('lang="zh-Hans"');
    expect(site.page('/zh/second/')).toMatch(/<a[^>]*href="\/second\/"[^>]*>English<\/a>/);
    expect(site.page('/second/')).toMatch(/<a[^>]*href="\/zh\/second\/"[^>]*>中文<\/a>/);
  });

  test('an app page shows its pictures in the language of the page, with a description', () => {
    expect(site.page('/first/')).toMatch(/<img[^>]*src="\/first\/icon.png"/);
    expect(site.page('/first/')).toMatch(/<img[^>]*src="\/first\/screenshots\/en-1.png"[^>]*alt="The first page"/);
    expect(site.page('/zh/first/')).toMatch(/<img[^>]*src="\/first\/screenshots\/zh-1.png"[^>]*alt="第一页"/);
    expect(site.bytes('/first/screenshots/zh-1.png').equals(PNG)).toBe(true);
    expect(site.bytes('/first/icon.png').equals(ICON)).toBe(true);
  });

  test('every app has a privacy and a support page in both languages, linked from its page', () => {
    expect(site.page('/first/')).toContain('href="/first/privacy/"');
    expect(site.page('/zh/first/')).toContain('href="/zh/first/support/"');
    expect(site.page('/first/privacy/')).toMatch(/<h1[^>]*>Privacy policy<\/h1>/);
    expect(site.page('/first/privacy/')).toContain('Nothing.');
    expect(site.page('/zh/first/privacy/')).toContain('什么都不收集。');
    expect(site.page('/first/support/')).toContain('How do I start?');
    expect(site.page('/zh/first/support/')).toContain('怎么开始？');
  });

  test('the privacy and support pages say where to write to', () => {
    for (const address of ['/first/privacy/', '/first/support/', '/zh/first/privacy/', '/zh/first/support/']) {
      const main = site.page(address).split('<main')[1]!.split('</main>')[0];
      expect(main).toContain('href="mailto:support@mynewwish.com"');
    }
  });

  test('an unknown address gets a page in both languages that leads to all apps', () => {
    const page = site.page('/404.html');
    expect(page).toContain('This page doesn’t exist');
    expect(page).toContain('没有这个页面');
    expect(page).toContain('href="/zh/"');
  });

  test('no page has a script or loads something from another site', () => {
    const pages = site.addresses().filter((address) => address.endsWith('/'));
    expect(pages).toContain('/zh/first/');
    for (const address of pages) {
      const page = site.page(address);
      expect(page).not.toContain('<script');
      expect(page).not.toMatch(/(src|srcset)="(https?:)?\/\//);
      expect(page).not.toMatch(/url\(["']?(https?:)?\/\//);
      expect(page).not.toMatch(/<link(?![^>]*rel="(canonical|alternate)")[^>]*href="(https?:)?\/\//);
    }
  });

  test('all links inside the site work', () => {
    const addresses = new Set(site.addresses());
    for (const address of addresses) {
      if (!address.endsWith('/')) continue;
      for (const [, link] of site.page(address).matchAll(/(?:href|src)="(\/[^"#]*)"/g)) {
        expect(addresses, `${link} on ${address}`).toContain(link);
      }
    }
  });
});

describe('the download part of an app', () => {
  const appStore = 'https://apps.apple.com/app/id123';
  const googlePlay = 'https://play.google.com/store/apps/details?id=com.example';
  let site: ReturnType<typeof build>;
  beforeAll(() => {
    site = build({
      waiting: completeApp('Waiting'),
      released: completeApp('Released', { stores: { appStore, googlePlay } }),
      half: completeApp('Half', { stores: { appStore, googlePlay: null } }),
      web: completeApp('Web', { links: { web: 'https://play.example.com/', itch: 'https://someone.itch.io/game' } }),
      iphone: completeApp('Iphone', { platforms: ['ios'] }),
      yellow: completeApp('Yellow', { color: '#FFE9A8', stores: { appStore, googlePlay } }),
    });
  });

  test('says "Coming soon" while the app is not in a store', () => {
    expect(site.page('/waiting/')).toContain('Coming soon to the App Store and Google Play');
    expect(site.page('/zh/waiting/')).toContain('即将登陆 App Store 和 Google Play');
    expect(site.page('/waiting/')).not.toContain('apps.apple.com');
  });

  test('has a button for each store with an address', () => {
    expect(site.page('/released/')).toContain(`href="${appStore}"`);
    expect(site.page('/released/')).toContain(`href="${googlePlay}"`);
    expect(site.page('/released/')).not.toContain('Coming soon');
  });

  test('can have a button for one store and "Coming soon" for the other', () => {
    expect(site.page('/half/')).toContain(`href="${appStore}"`);
    expect(site.page('/half/')).toContain('Coming soon to Google Play');
  });

  test('names only the store of the phones that the app is for', () => {
    expect(site.page('/iphone/')).toContain('Coming soon to the App Store');
    expect(site.page('/iphone/')).not.toContain('Google Play');
  });

  test('can offer the app in the browser and on itch.io, also before it is in a store', () => {
    expect(site.page('/web/')).toMatch(/<a[^>]*href="https:\/\/play.example.com\/"[^>]*>Open in the browser<\/a>/);
    expect(site.page('/zh/web/')).toContain('在浏览器中打开');
    expect(site.page('/web/')).toMatch(/<a[^>]*href="https:\/\/someone.itch.io\/game"[^>]*>itch.io<\/a>/);
    expect(site.page('/web/')).toContain('Coming soon to the App Store and Google Play');
  });

  test('the home page says "Coming soon" only for apps that nobody can use yet', () => {
    const cards = site.page('/').split('<li');
    expect(cards.find((card) => card.includes('href="/waiting/"'))).toContain('Coming soon');
    expect(cards.find((card) => card.includes('href="/web/"'))).not.toContain('Coming soon');
  });

  test('words on the color of the app can be read', () => {
    expect(site.page('/released/')).toContain('--on-color:#ffffff');
    expect(site.page('/yellow/')).toContain('--on-color:#000000');
  });
});

test('the build fails when an address that must always exist is missing', () => {
  const folder = appsFolder({ first: completeApp() });
  appendFileSync(join(folder, 'addresses.txt'), '/first/scenes/v1/index.json\n');
  const { ok, output } = buildFolder(folder);
  expect(ok).toBe(false);
  expect(output).toContain('/first/scenes/v1/index.json');
});

test('the files in data/ come out byte for byte under the address of the app', () => {
  const list = '{\r\n  "name": "文件"\r\n}';
  const bytes = Buffer.from([0, 255, 13, 10, 128]);
  const site = build({ first: { ...completeApp(), 'data/lists/v1/index.json': list, 'data/sound.bin': bytes, 'data/.DS_Store': 'x' } });
  expect(site.bytes('/first/lists/v1/index.json').toString()).toBe(list);
  expect(site.bytes('/first/sound.bin').equals(bytes)).toBe(true);
  expect(site.addresses()).not.toContain('/first/.DS_Store');
});
