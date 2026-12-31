// SayReady's own check of the practice scenes that the app loads. `npm run check` runs it in this folder.
// The scenes and their index are made and checked where the app is made; this only makes sure that they arrived whole.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { crc32 } from 'node:zlib';

const folder = 'data/scenes/v1';

function problems(): string[] {
  const index = join(folder, 'index.json');
  if (!existsSync(index)) return [`${index}: is missing, but installed apps load it`];
  let scenes: { id: string; checksum: string }[];
  try {
    scenes = JSON.parse(readFileSync(index, 'utf8')).scenes;
  } catch (error) {
    return [`${index}: is not JSON: ${(error as Error).message}`];
  }
  if (!Array.isArray(scenes) || scenes.length === 0) return [`${index}: names no scene`];

  const listed = scenes.flatMap(({ id, checksum }) => {
    const file = join(folder, 'scenes', `${id}.json`);
    if (!existsSync(file)) return [`${file}: is missing, but the index names it`];
    // the same rule as in the app: line ends and an invisible mark at the start don't count
    const text = readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    const real = crc32(text).toString(16).padStart(8, '0');
    return real === checksum ? [] : [`${file}: its checksum is ${real}, but the index says ${checksum}; copy all files again`];
  });
  const known = new Set(['index.json', 'scenes', ...scenes.map(({ id }) => join('scenes', `${id}.json`))]);
  const others = readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter((name) => !basename(name).startsWith('.') && !known.has(name));
  return [...listed, ...others.map((name) => `${join(folder, name)}: isn't in the index`)];
}

for (const problem of problems()) {
  console.error(problem);
  process.exitCode = 1;
}
