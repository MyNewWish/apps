import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { marked } from 'marked';
import { permanentAddresses, storeAddresses } from './addresses.ts';
import { appIds, appsFolder, screenshotFile, topics } from './apps.ts';
import { languages } from './languages.ts';

export interface Problem {
  /** Below the folder with all apps. */
  file: string;
  message: string;
}

/** What is wrong with the name of an app's folder, if anything. */
export function problemWithId(id: string): string | undefined {
  if (!/^[a-z0-9-]+$/.test(id)) return 'the name is part of the address, so use only a–z, 0–9 and -';
  if ((languages as readonly string[]).includes(id)) return 'this name is taken by a language; choose another one';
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
      .filter((address) => !ids.includes(address.replace(/^\/zh\//, '/').split('/')[1]!))
      .map((address) => ({ file, message: `${address} must exist forever, but its app folder is gone; bring the folder back` })),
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
  if (icon && icon.width !== icon.height) report('icon.png', `must be square, but is ${icon.width} × ${icon.height}`);
  checkAppFile();
  return problems;

  function checkText(file: string) {
    if (!existsSync(join(folder, file))) return report(file, 'is missing');
    const text = readFileSync(join(folder, file), 'utf8');
    if (!text.trim()) return report(file, 'is empty');
    if (text.includes('TODO')) report(file, 'write the text where it says TODO');
    marked.walkTokens(marked.lexer(text), (token) => {
      if (token.type === 'image') report(file, 'has a picture; pictures go into screenshots/');
      if (token.type === 'html') report(file, `has HTML (${token.raw.trim()}); use only Markdown`);
    });
  }

  function checkPicture(file: string): { width: number; height: number } | undefined {
    if (!existsSync(join(folder, file))) return report(file, 'is missing'), undefined;
    const bytes = readFileSync(join(folder, file));
    if (bytes.length < 24 || bytes.toString('latin1', 1, 4) !== 'PNG') return report(file, 'is not a PNG picture'), undefined;
    return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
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
      { field: 'appStore', platform: 'ios', start: 'https://apps.apple.com/' },
      { field: 'googlePlay', platform: 'android', start: 'https://play.google.com/store/apps/details?id=' },
    ];
    for (const { field, platform, start } of stores) {
      const address: unknown = app?.stores?.[field];
      if (address === null) continue;
      if (typeof address !== 'string' || !address.startsWith(start)) {
        report(file, `stores.${field} must begin with ${start}, or be null while the app isn't there`);
      } else if (!platforms.includes(platform)) {
        report(file, `stores.${field} has an address, but platforms doesn't have "${platform}"`);
      }
    }

    const screenshots: any[] = Array.isArray(app?.screenshots) ? app.screenshots : [];
    if (!Array.isArray(app?.screenshots)) report(file, 'screenshots must be a list, which may be empty: []');
    else if (screenshots.length === 0 && (app?.stores?.appStore || app?.stores?.googlePlay)) {
      report(file, 'screenshots is empty, but an app in a store needs some');
    }
    const shown = new Set<string>();
    screenshots.forEach((screenshot, index) => {
      if (!isText(screenshot?.file)) return report(file, `screenshots[${index}].file is missing`);
      translated(screenshot.alt, `screenshots[${index}].alt`);
      for (const language of languages) {
        const picture = screenshotFile(language, screenshot.file);
        shown.add(picture);
        checkPicture(picture);
      }
    });
    if (!existsSync(join(folder, 'screenshots'))) return;
    for (const name of readdirSync(join(folder, 'screenshots'))) {
      if (!name.startsWith('.') && !shown.has(`screenshots/${name}`)) report(`screenshots/${name}`, `isn't listed under screenshots in app.json`);
    }
  }
}
