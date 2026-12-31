import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { appsFolder, topics } from './apps.ts';
import { languages, pathOf } from './languages.ts';

/** The addresses that stores and installed apps use, one on each line. They must exist forever. */
export const addressesFile = join(appsFolder, 'addresses.txt');

export function permanentAddresses(): string[] {
  if (!existsSync(addressesFile)) return [];
  return readFileSync(addressesFile, 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));
}

/** The addresses of an app that the stores ask for. */
export const storeAddresses = (id: string) =>
  languages.flatMap((language) => topics.map((topic) => pathOf(language, `/${id}/${topic}/`)));

/** The ones that are missing in the finished site. */
export const missingIn = (site: string) =>
  permanentAddresses().filter((address) => !existsSync(join(site, address.endsWith('/') ? `${address}index.html` : address)));
