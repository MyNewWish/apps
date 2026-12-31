// npm run new-app <name>: makes the folder of an app, with everything to fill in.
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { addressesFile, storeAddresses } from '../src/lib/addresses.ts';
import { appsFolder } from '../src/lib/apps.ts';
import { problemWithId } from '../src/lib/check.ts';

const id = process.argv[2] ?? '';
const folder = join(appsFolder, id);
const problem = problemWithId(id) ?? (existsSync(folder) ? 'there is already an app with this name' : undefined);

if (problem) {
  console.error(`npm run new-app <name>\n"${id}": ${problem}`);
  process.exitCode = 1;
} else {
  cpSync(join(import.meta.dirname, '../template'), folder, { recursive: true });
  mkdirSync(join(folder, 'screenshots'), { recursive: true });
  const lastLineIsOpen = existsSync(addressesFile) && !/(^|\n)$/.test(readFileSync(addressesFile, 'utf8'));
  appendFileSync(addressesFile, (lastLineIsOpen ? '\n' : '') + storeAddresses(id).join('\n') + '\n');
  console.log(`Made ${relative('.', folder)}. Fill in its files; "npm run check" says what is missing.`);
}
