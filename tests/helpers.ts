import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';

const root = join(import.meta.dirname, '..');

/** The smallest PNG: one pixel. */
export const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

/** An icon or screenshot that says it has this size. */
export function picture(width: number, height: number): Buffer {
  const bytes = Buffer.from(PNG);
  bytes.writeUInt32BE(width, 16);
  bytes.writeUInt32BE(height, 20);
  return bytes;
}
export const ICON = picture(512, 512);

export type Files = Record<string, string | Buffer>;

/** A complete app, as its author would write it. */
export function completeApp(name = 'Sample', json: object = {}): Files {
  return {
    'app.json': JSON.stringify({
      name,
      tagline: { en: `${name} helps you.`, zh: `${name} 帮助你。` },
      color: '#C9284F',
      platforms: ['ios', 'android'],
      stores: { appStore: null, googlePlay: null },
      screenshots: [{ file: '1', alt: { en: 'The first page', zh: '第一页' } }],
      ...json,
    }),
    'en.md': '## What it does\n\nIt helps.\n',
    'zh.md': '## 功能\n\n它会帮助你。\n',
    'support.en.md': '## How do I start?\n\nOpen it.\n',
    'support.zh.md': '## 怎么开始？\n\n打开它。\n',
    'privacy.en.md': 'Last changed: 30 December 2026\n\n## What we collect\n\nNothing.\n',
    'privacy.zh.md': '最后更新：2026 年 12 月 30 日\n\n## 我们收集什么\n\n什么都不收集。\n',
    'icon.png': ICON,
    'screenshots/en-1.png': PNG,
    'screenshots/zh-1.png': PNG,
  };
}

/** A folder with apps, like `apps/` in this repo. */
export function appsFolder(apps: Record<string, Files>): string {
  const folder = mkdtempSync(join(tmpdir(), 'apps-'));
  for (const [app, files] of Object.entries(apps)) {
    for (const [name, content] of Object.entries(files)) {
      const path = join(folder, app, name);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, content);
    }
  }
  writeFileSync(join(folder, 'addresses.txt'), addressesOf(Object.keys(apps)));
  return folder;
}

/** The addresses that must always exist, as an author would list them. */
export const addressesOf = (apps: string[]) =>
  apps.map((app) => `/${app}/privacy/\n/${app}/support/\n/zh/${app}/privacy/\n/zh/${app}/support/\n`).join('');

export function run(script: string, args: string[], env: Record<string, string>) {
  const result = spawnSync('npm', ['run', '--silent', script, '--', ...args], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, NODE_ENV: 'production', VITEST: '', ...env },
  });
  return { ok: result.status === 0, output: result.stdout + result.stderr };
}

/** Builds the site from a folder with apps. */
export function buildFolder(folder: string) {
  const out = mkdtempSync(join(tmpdir(), 'site-'));
  return { out, ...run('build', ['--outDir', out], { APPS_DIR: folder }) };
}

/** Builds the site from these apps and gives access to its files by address. */
export function build(apps: Record<string, Files>) {
  const { out, ...result } = buildFolder(appsFolder(apps));
  if (!result.ok) throw new Error(result.output);
  const file = (address: string) => join(out, address.endsWith('/') ? `${address}index.html` : address);
  return {
    page: (address: string) => readFileSync(file(address), 'utf8'),
    bytes: (address: string) => readFileSync(file(address)),
    addresses: () =>
      readdirSync(out, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => `/${relative(out, join(entry.parentPath, entry.name))}`.replace(/\/index\.html$/, '/')),
  };
}

