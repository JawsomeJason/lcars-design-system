import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: 'test',
  outputDir: 'node_modules/.cache/playwright',
  timeout: 15_000,
  workers: 4,
  fullyParallel: true,
  reporter: 'line',
  snapshotPathTemplate: '{testDir}/pictures/{arg}{ext}',
  projects: [
    { name: 'checks', testMatch: /\.check\.mjs$/ },
    { name: 'pictures', testMatch: 'pictures.mjs', timeout: 40_000 },
    ...['Desktop Chrome', 'Desktop Firefox', 'Desktop Safari'].map((name) => ({ name: `full ${name.split(' ')[1]}`, testMatch: /\.(check|full)\.mjs$/, timeout: 60_000, use: { ...devices[name], viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 } })),
  ],
});
