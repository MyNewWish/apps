import { defineConfig } from 'vitest/config';

// Each build of the site takes a few seconds.
export default defineConfig({ test: { include: ['tests/**/*.test.ts'], testTimeout: 60_000, hookTimeout: 60_000 } });
