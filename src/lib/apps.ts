import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { marked } from 'marked';
import { langParam, languages, type Language } from './languages.ts';

export type Platform = 'ios' | 'android';
export type Translated = Record<Language, string>;

/** The pages that the stores ask for. Their names are part of addresses that never change. */
export const topics = ['privacy', 'support'] as const;
export type Topic = (typeof topics)[number];

/** What an author writes in `app.json`. */
export interface AppFile {
  name: string;
  tagline: Translated;
  color: string;
  platforms: Platform[];
  stores: { appStore: string | null; googlePlay: string | null };
  /** Other places where everybody can use the app now. */
  links?: { web?: string; itch?: string };
  screenshots: { file: string; alt: Translated }[];
}

export interface App extends AppFile {
  /** The name of the folder, and the address of the app on the site. */
  id: string;
  folder: string;
}

/** The folder with one folder for each app. Tests use their own. */
export const appsFolder = resolve(process.env.APPS_DIR ?? 'apps');

export function appIds(folder = appsFolder): string[] {
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

export function readApps(): App[] {
  return appIds().map((id) => {
    const folder = join(appsFolder, id);
    return { ...(JSON.parse(readFileSync(join(folder, 'app.json'), 'utf8')) as AppFile), id, folder };
  });
}

/** The app's own files, by their address below the app. Hidden files, such as those of the Mac, don't count. */
export function dataFiles(folder: string): string[] {
  const data = join(folder, 'data');
  if (!existsSync(data)) return [];
  return readdirSync(data, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => relative(data, join(entry.parentPath, entry.name)).split(sep).join('/'))
    .sort();
}

/** Whether everybody can use the app somewhere. */
export const isAvailable = ({ stores, links }: AppFile) => Boolean(stores.appStore || stores.googlePlay || links?.web || links?.itch);

/** One of the app's texts as HTML. */
export function textOf(app: App, name: string): string {
  return marked.parse(readFileSync(join(app.folder, `${name}.md`), 'utf8'), { async: false });
}

export interface AppPageProps {
  app: App;
  language: Language;
}

/** For Astro: a page of every app in every language. */
export const appPages = () =>
  readApps().flatMap((app) =>
    languages.map((language) => ({ params: { lang: langParam(language), app: app.id }, props: { app, language } satisfies AppPageProps })),
  );

export const screenshotFile = (language: Language, file: string) => `screenshots/${language}-${file}.png`;

/** The size of a PNG, or undefined if the file is something else. */
export function pngSize(path: string): { width: number; height: number } | undefined {
  const bytes = readFileSync(path);
  if (bytes.length < 24 || bytes.toString('latin1', 1, 4) !== 'PNG') return undefined;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}
