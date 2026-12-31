import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { marked } from 'marked';
import { permanentAddresses, storeAddresses } from './addresses.ts';
import { appIds, appsFolder, dataFiles, isAvailable, pngSize, screenshotFile, topics } from './apps.ts';
import { languages, pageOf, supportAddress } from './languages.ts';

export interface Problem {
  /** Below the folder with all apps. */
  file: string;
  message: string;
}

/** What is wrong with the name of an app's folder, if anything. */
export function problemWithId(id: string): string | undefined {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) return 'the name is part of the address, so use only a–z and 0–9, with single - between them';
  if ([...languages, '404', 'index'].includes(id)) return 'this name is taken by the site; choose another one';
  return undefined;
}

export function checkAll(): Problem[] {
  return [...appIds().flatMap(checkApp), ...checkAddresses()];
}

function checkAddresses(): Problem[] {
  const ids = appIds();
  const listed = permanentAddresses();
  const file = 'addresses.txt';
  return [
    ...ids
      .flatMap(storeAddresses)
      .filter((address) => !listed.includes(address))
      .map((address) => ({ file, message: `add the line ${address}` })),
    ...listed
      .filter((address) => !ids.includes(pageOf(address).split('/')[1]!))
      .map((address) => ({ file, message: `${address} must exist forever, but its app folder is gone; bring the folder back` })),
    ...listed
      .filter((address) => !address.endsWith('/') && ids.includes(address.split('/')[1]!))
      .filter((address) => !dataFiles(join(appsFolder, address.split('/')[1]!)).includes(address.split('/').slice(2).join('/')))
      .map((address) => ({ file, message: `${address} must exist forever, but isn't in data/ of its app` })),
  ];
}

function checkApp(id: string): Problem[] {
  const problems: Problem[] = [];
  const folder = join(appsFolder, id);
  const report = (file: string, message: string) => void problems.push({ file: `${id}/${file}`, message });

  const wrongId = problemWithId(id);
  if (wrongId) problems.push({ file: id, message: wrongId });

  for (const name of languages.flatMap((language) => [language, ...topics.map((topic) => `${topic}.${language}`)])) {
    checkText(`${name}.md`);
  }
  const icon = checkPicture('icon.png');
  if (icon && (icon.width !== 512 || icon.height !== 512)) report('icon.png', `must be 512 × 512, but is ${icon.width} × ${icon.height}`);
  checkAppFile();
  checkData();
  runOwnCheck();
  return problems;

  function checkData() {
    const taken = [...topics, 'icon.png', 'screenshots', 'index.html'] as string[];
    for (const file of dataFiles(folder)) {
      if (!file.split('/').every((part) => /^[A-Za-z0-9_-][A-Za-z0-9._-]*$/.test(part))) {
        report(`data/${file}`, 'the name is part of the address, so use only a–z, 0–9, ., _ and -');
      }
      if (taken.includes(file.split('/')[0]!)) report(`data/${file}`, 'has an address that the site uses itself');
      else if (/\.html?$/i.test(file)) report(`data/${file}`, 'is a page; data/ is only for files that the app loads');
    }
  }

  /** Every line it writes is a problem, such as "data/list.json: is empty". */
  function runOwnCheck() {
    if (!existsSync(join(folder, 'check.ts'))) return;
    const result = spawnSync(process.execPath, ['check.ts'], { cwd: folder, encoding: 'utf8' });
    if (result.status === 0) return;
    const lines = (result.stdout + result.stderr).split('\n').filter((line) => line.trim());
    if (lines.length === 0) return report('check.ts', `stopped with the code ${result.status}`);
    for (const line of lines) {
      const [, file, message] = /^(\S+): (.*)$/.exec(line) ?? [undefined, 'check.ts', line];
      report(file!, message!);
    }
  }

  function checkText(file: string) {
    if (!existsSync(join(folder, file))) return report(file, 'is missing');
    const text = readFileSync(join(folder, file), 'utf8');
    if (!text.trim()) return report(file, 'is empty');
    if (text.includes('TODO')) report(file, 'write the text where it says TODO');
    for (const [address] of text.matchAll(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g)) {
      if (address !== supportAddress) report(file, `has the email address ${address}; use only ${supportAddress}`);
    }
    marked.walkTokens(marked.lexer(text), (token) => {
      if (token.type === 'image') report(file, 'has a picture; pictures go into screenshots/');
      if (token.type === 'link' && !token.href.startsWith('https://') && token.href !== `mailto:${supportAddress}`) {
        report(file, `has a link to ${token.href}; links must begin with https://`);
      }
      if (token.type === 'html') report(file, `has HTML (${token.raw.trim()}); use only Markdown`);
    });
  }

  function checkPicture(file: string): { width: number; height: number } | undefined {
    if (!existsSync(join(folder, file))) return report(file, 'is missing'), undefined;
    const size = pngSize(join(folder, file));
    if (!size) report(file, 'is not a PNG picture');
    return size;
  }

  function checkAppFile() {
    const file = 'app.json';
    if (!existsSync(join(folder, file))) return report(file, 'is missing');
    const source = readFileSync(join(folder, file), 'utf8');
    if (source.includes('TODO')) report(file, 'write the text where it says TODO');
    let app: any;
    try {
      app = JSON.parse(source);
    } catch (error) {
      return report(file, `is not JSON: ${(error as Error).message}`);
    }

    const isText = (value: unknown) => typeof value === 'string' && value.trim() !== '';
    const translated = (value: any, field: string) => {
      for (const language of languages) if (!isText(value?.[language])) report(file, `${field}.${language} is missing`);
    };
    if (!isText(app?.name)) report(file, 'name is missing');
    translated(app?.tagline, 'tagline');
    if (!/^#[0-9a-f]{6}$/i.test(app?.color)) report(file, 'color must look like #C9284F');

    const platforms: unknown[] = Array.isArray(app?.platforms) ? app.platforms : [];
    if (platforms.length === 0 || platforms.some((platform) => platform !== 'ios' && platform !== 'android')) {
      report(file, 'platforms must be ["ios"], ["android"] or ["ios", "android"]');
    }
    const stores = [
      { field: 'appStore', platform: 'ios', form: /^https:\/\/apps\.apple\.com\/\S*\bid\d+/, example: 'https://apps.apple.com/app/id123456789' },
      { field: 'googlePlay', platform: 'android', form: /^https:\/\/play\.google\.com\/store\/apps\/details\?id=\w+/, example: 'https://play.google.com/store/apps/details?id=com.example.app' },
    ];
    for (const { field, platform, form, example } of stores) {
      const address: unknown = app?.stores?.[field];
      if (address === null) continue;
      if (typeof address !== 'string' || !form.test(address)) {
        report(file, `stores.${field} must look like ${example}, or be null while the app isn't there`);
      } else if (!platforms.includes(platform)) {
        report(file, `stores.${field} has an address, but platforms doesn't have "${platform}"`);
      }
    }

    const links: Record<string, { form: RegExp; example: string }> = {
      web: { form: /^https:\/\/[^\s/]+\.[^\s/]+\//, example: 'https://example.com/' },
      itch: { form: /^https:\/\/[a-z0-9-]+\.itch\.io\/\S+/, example: 'https://name.itch.io/app' },
    };
    for (const [name, address] of Object.entries(app?.links ?? {})) {
      const link = links[name];
      if (!link) report(file, `links.${name} isn't known; use ${Object.keys(links).join(' or ')}`);
      else if (typeof address !== 'string' || !link.form.test(address)) report(file, `links.${name} must look like ${link.example}`);
    }

    const screenshots: any[] = Array.isArray(app?.screenshots) ? app.screenshots : [];
    if (!Array.isArray(app?.screenshots)) report(file, 'screenshots must be a list, which may be empty: []');
    else if (screenshots.length === 0 && app?.stores && isAvailable(app)) {
      report(file, 'screenshots is empty, but an app that people can use needs some');
    }
    const shown = new Set<string>();
    screenshots.forEach((screenshot, index) => {
      if (!isText(screenshot?.file)) return report(file, `screenshots[${index}].file is missing`);
      translated(screenshot.alt, `screenshots[${index}].alt`);
      for (const language of languages) {
        const picture = screenshotFile(language, screenshot.file);
        shown.add(picture);
        const size = checkPicture(picture);
        if (size && size.width > size.height) report(picture, 'must be an upright phone screenshot');
      }
    });
    if (!existsSync(join(folder, 'screenshots'))) return;
    for (const name of readdirSync(join(folder, 'screenshots'))) {
      if (!name.startsWith('.') && !shown.has(`screenshots/${name}`)) report(`screenshots/${name}`, `isn't listed under screenshots in app.json`);
    }
  }
}
