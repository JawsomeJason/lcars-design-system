import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'test',
  outputDir: 'node_modules/.cache/playwright',
  timeout: 15_000,
  workers: 4,
  fullyParallel: true,
  reporter: 'line',
  projects: [
    { name: 'checks', testMatch: /\.check\.mjs$/ },
  ],
});
