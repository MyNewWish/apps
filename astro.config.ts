import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { defineConfig } from 'astro/config';
import { missingIn } from './src/lib/addresses.ts';

/** Refuses a site without an address that a store or an installed app uses. */
const permanentAddresses: AstroIntegration = {
  name: 'permanent-addresses',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const missing = missingIn(fileURLToPath(dir));
      if (missing.length > 0) throw new Error(`These addresses in apps/addresses.txt must always exist, but are missing:\n${missing.join('\n')}`);
    },
  },
};

export default defineConfig({
  site: 'https://apps.mynewwish.com',
  output: 'static',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  integrations: [permanentAddresses],
});
