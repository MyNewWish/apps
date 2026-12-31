import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { PNG, addressesOf, appsFolder, buildFolder, completeApp, picture, run, type Files } from './helpers.ts';

const checkFolder = (folder: string) => run('check', [], { APPS_DIR: folder });
const check = (files: Files, id = 'sample') => checkFolder(appsFolder({ [id]: files }));

test('a complete app passes', () => {
  expect(check(completeApp())).toMatchObject({ ok: true });
});

const without = (name: string) => {
  const files = completeApp();
  delete files[name];
  return files;
};

const broken: [problem: string, files: Files, file: string, message: string][] = [
  ['no app.json', without('app.json'), 'app.json', 'is missing'],
  ['app.json is not JSON', { ...completeApp(), 'app.json': '{' }, 'app.json', 'JSON'],
  ['no name', completeApp('', {}), 'app.json', 'name'],
  ['a tagline in one language', completeApp('A', { tagline: { en: 'Hello' } }), 'app.json', 'tagline.zh'],
  ['a color that is not a color', completeApp('A', { color: 'red' }), 'app.json', 'color'],
  ['no platforms', completeApp('A', { platforms: [] }), 'app.json', 'platforms'],
  ['an unknown platform', completeApp('A', { platforms: ['iphone'] }), 'app.json', 'platforms'],
  ['no stores', completeApp('A', { stores: undefined }), 'app.json', 'stores.appStore'],
  ['a wrong App Store address', completeApp('A', { stores: { appStore: 'https://example.com/', googlePlay: null } }), 'app.json', 'stores.appStore'],
  ['a wrong Google Play address', completeApp('A', { stores: { appStore: null, googlePlay: 'https://play.google.com/' } }), 'app.json', 'stores.googlePlay'],
  ['a store for a phone the app is not for', completeApp('A', { platforms: ['ios'], stores: { appStore: null, googlePlay: 'https://play.google.com/store/apps/details?id=a.b' } }), 'app.json', 'stores.googlePlay'],
  ['a text that is missing', without('zh.md'), 'zh.md', 'is missing'],
  ['a privacy policy that is missing', without('privacy.en.md'), 'privacy.en.md', 'is missing'],
  ['an empty text', { ...completeApp(), 'support.zh.md': ' \n' }, 'support.zh.md', 'is empty'],
  ['words left from the template', { ...completeApp(), 'en.md': 'TODO: write this' }, 'en.md', 'TODO'],
  ['words left from the template in app.json', completeApp('TODO: name'), 'app.json', 'TODO'],
  ['a picture inside a text', { ...completeApp(), 'en.md': '![A cat](https://example.com/cat.png)' }, 'en.md', 'picture'],
  ['HTML inside a text', { ...completeApp(), 'en.md': 'Hi <script src="https://example.com/a.js"></script>' }, 'en.md', 'HTML'],
  ['an App Store address without an app', completeApp('A', { stores: { appStore: 'https://apps.apple.com/', googlePlay: null } }), 'app.json', 'stores.appStore'],
  ['a Google Play address without an app', completeApp('A', { stores: { appStore: null, googlePlay: 'https://play.google.com/store/apps/details?id=' } }), 'app.json', 'stores.googlePlay'],
  ['a link that leads nowhere', { ...completeApp(), 'en.md': 'See [this](/nowhere/).' }, 'en.md', '/nowhere/'],
  ['a link with a script', { ...completeApp(), 'en.md': 'See [this](javascript:alert).' }, 'en.md', 'javascript:'],
  ['a private email address', { ...completeApp(), 'support.en.md': 'Write to someone@example.com.' }, 'support.en.md', 'someone@example.com'],
  ['no icon', without('icon.png'), 'icon.png', 'is missing'],
  ['an icon that is not a PNG', { ...completeApp(), 'icon.png': 'GIF89a' }, 'icon.png', 'PNG'],
  ['an icon that is not square', { ...completeApp(), 'icon.png': picture(512, 256) }, 'icon.png', '512 × 512'],
  ['an icon that is too small', { ...completeApp(), 'icon.png': picture(64, 64) }, 'icon.png', '512 × 512'],
  ['a screenshot that is wider than high', { ...completeApp(), 'screenshots/en-1.png': picture(900, 400) }, 'screenshots/en-1.png', 'upright'],
  ['a screenshot missing in one language', without('screenshots/zh-1.png'), 'screenshots/zh-1.png', 'is missing'],
  ['a screenshot that is not described', { ...completeApp('A', { screenshots: [{ file: '1', alt: { en: 'One' } }] }) }, 'app.json', 'screenshots[0].alt.zh'],
  ['a screenshot that no page shows', { ...completeApp(), 'screenshots/en-2.png': PNG }, 'screenshots/en-2.png', 'app.json'],
  [
    'no screenshots although the app is in a store',
    completeApp('A', { screenshots: [], stores: { appStore: 'https://apps.apple.com/app/id1', googlePlay: null } }),
    'app.json',
    'screenshots',
  ],
];

test.each(broken)('names the file and the problem: %s', (_, files, file, message) => {
  const { ok, output } = check(files);
  expect(ok).toBe(false);
  const line = output.split('\n').find((line) => line.includes(`sample/${file}: `) && line.includes(message));
  expect(line, output).toBeDefined();
});

test('texts may link to other sites and to the support address', () => {
  const text = 'See [Apple](https://www.apple.com/) or write to support@mynewwish.com.';
  expect(check({ ...completeApp(), 'en.md': text })).toMatchObject({ ok: true });
});

test('an app that is not in a store yet may have no screenshots', () => {
  const files = completeApp('A', { screenshots: [] });
  delete files['screenshots/en-1.png'];
  delete files['screenshots/zh-1.png'];
  expect(check(files)).toMatchObject({ ok: true });
});

test('lists all problems at once', () => {
  const files = without('icon.png');
  delete files['en.md'];
  const { output } = check(files);
  expect(output).toContain('sample/icon.png');
  expect(output).toContain('sample/en.md');
});

test.each(['zh', 'My App', 'app_1', '-', '404', 'index'])('refuses the folder name "%s"', (id) => {
  const { ok, output } = check(completeApp(), id);
  expect(ok).toBe(false);
  expect(output).toContain(`${id}: `);
});

describe('addresses that must always exist', () => {
  test('the pages of every app have to be on the list', () => {
    const folder = appsFolder({ sample: completeApp() });
    writeFileSync(join(folder, 'addresses.txt'), '/sample/privacy/\n');
    const { ok, output } = checkFolder(folder);
    expect(ok).toBe(false);
    expect(output).toContain('/zh/sample/support/');
  });

  test('an app on the list cannot be removed', () => {
    const folder = appsFolder({ sample: completeApp(), other: completeApp() });
    rmSync(join(folder, 'other'), { recursive: true });
    const { ok, output } = checkFolder(folder);
    expect(ok).toBe(false);
    expect(output).toContain('/other/privacy/');
  });
});

test('an app that fails the check is not built', () => {
  const { ok, output } = buildFolder(appsFolder({ sample: without('zh.md') }));
  expect(ok).toBe(false);
  expect(output).toContain('sample/zh.md');
});

describe('new-app', () => {
  const newApp = (folder: string, ...args: string[]) => run('new-app', args, { APPS_DIR: folder });

  test('makes a folder that says what to fill in, and passes when it is filled in', () => {
    const folder = appsFolder({ sample: completeApp() });
    expect(newApp(folder, 'my-app')).toMatchObject({ ok: true });

    const unfinished = checkFolder(folder);
    expect(unfinished.ok).toBe(false);
    for (const file of ['app.json', 'en.md', 'zh.md', 'support.en.md', 'support.zh.md', 'privacy.en.md', 'privacy.zh.md', 'icon.png']) {
      expect(unfinished.output).toContain(`my-app/${file}: `);
    }
    expect(unfinished.output).not.toContain('addresses.txt');

    mkdirSync(join(folder, 'my-app/screenshots'), { recursive: true });
    for (const [name, content] of Object.entries(completeApp('My app'))) writeFileSync(join(folder, 'my-app', name), content);
    expect(checkFolder(folder)).toMatchObject({ ok: true });
  });

  test('adds its addresses on lines of their own, also when the last line of the list has no end', () => {
    const folder = appsFolder({ sample: completeApp() });
    writeFileSync(join(folder, 'addresses.txt'), addressesOf(['sample']).trimEnd());
    newApp(folder, 'my-app');
    expect(checkFolder(folder).output).not.toContain('addresses.txt');
  });

  test('does not touch an app that exists', () => {
    const folder = appsFolder({ sample: completeApp() });
    const { ok, output } = newApp(folder, 'sample');
    expect(ok).toBe(false);
    expect(output).toContain('sample');
    expect(checkFolder(folder)).toMatchObject({ ok: true });
  });

  test.each([[], ['My App'], ['zh'], ['../x']])('refuses a name that cannot be an address: %s', (...args) => {
    expect(newApp(appsFolder({}), ...args).ok).toBe(false);
  });
});
