import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'test',
  outputDir: 'node_modules/.cache/playwright',
  workers: 4,
  fullyParallel: true,
  reporter: 'line',
  projects: [
    { name: 'checks', testMatch: /\.check\.mjs$/ },
  ],
});
