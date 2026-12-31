import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { APIRoute } from 'astro';
import { dataFiles, readApps, screenshotFile } from '../../lib/apps.ts';
import { languages } from '../../lib/languages.ts';

/** The pictures of every app, and the files in its `data/`, unchanged. */
export const getStaticPaths = () =>
  readApps().flatMap((app) => {
    const pictures = ['icon.png', ...app.screenshots.flatMap(({ file }) => languages.map((language) => screenshotFile(language, file)))];
    return [
      ...pictures.map((file) => ({ params: { app: app.id, file }, props: { path: join(app.folder, file) } })),
      ...dataFiles(app.folder).map((file) => ({ params: { app: app.id, file }, props: { path: join(app.folder, 'data', file) } })),
    ];
  });

// The type only matters for `npm run dev`. Online, Cloudflare takes it from the end of the name.
const types: Record<string, string> = { png: 'image/png', json: 'application/json' };

export const GET: APIRoute = ({ props }) => {
  const path = props.path as string;
  const type = types[path.split('.').pop()!] ?? 'application/octet-stream';
  return new Response(new Uint8Array(readFileSync(path)), { headers: { 'content-type': type } });
};
