import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { APIRoute } from 'astro';
import { readApps, screenshotFile } from '../../lib/apps.ts';
import { languages } from '../../lib/languages.ts';

export const getStaticPaths = () =>
  readApps().flatMap((app) =>
    ['icon.png', ...app.screenshots.flatMap(({ file }) => languages.map((language) => screenshotFile(language, file)))].map((picture) => ({
      params: { app: app.id, picture },
      props: { path: join(app.folder, picture) },
    })),
  );

export const GET: APIRoute = ({ props }) =>
  new Response(new Uint8Array(readFileSync(props.path as string)), { headers: { 'content-type': 'image/png' } });
