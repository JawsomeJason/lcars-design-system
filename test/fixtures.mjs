// Serves the repo at http://lcars.test/ from disk, so no test needs a server or a port.
import { test as base } from '@playwright/test';
import { fileURLToPath } from 'node:url';
export { expect } from '@playwright/test';
const root = fileURLToPath(new URL('..', import.meta.url));
export const test = base.extend({
  context: async ({ context }, use) => {
    await context.route('http://lcars.test/**', (route) => route.fulfill({ path: root + new URL(route.request().url()).pathname.slice(1) }));
    await use(context);
  },
});
